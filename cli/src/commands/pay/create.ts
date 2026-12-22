import {Flags} from "@oclif/core";
import chalk from "chalk";
import {ApiClient} from "../../lib/api-client.js";
import {formatBankLabel} from "../../lib/banks.js";
import {BaseCommand} from "../../lib/base-command.js";
import {fetchClientBanks} from "../../lib/client-banks.js";
import {envPathFlag, readSandboxEnv} from "../../lib/env-file.js";
import {formatCurrency, info, kvLine, success} from "../../lib/formatters.js";
import {
	promptAmount,
	promptBankFromList,
	promptNote,
} from "../../lib/prompts.js";
import {validateAmount, validatePaymentContent} from "../../lib/validators.js";

export default class PayCreate extends BaseCommand {
	static override description =
		"Generate a one-shot payment request. Reusable Commerce links are created in the dashboard (https://my.apipay.vn/integrations/commerce).";

	static override flags = {
		...BaseCommand.baseFlags,
		"bank-public-id": Flags.string({
			description: "Bank account to receive the money. Default: your only active bank",
		}),
		amount: Flags.string({
			description: "Amount in VND, digits only. Omit to let the customer choose",
		}),
		content: Flags.string({
			description: "Transfer content, for example your order number",
		}),
		sandbox: Flags.boolean({
			description:
				"Create a test payment request with the test key and bank in the env file",
			default: false,
		}),
		"env-path": envPathFlag,
		"custom-domain-id": Flags.string({
			description: "Custom domain ID for the payment page",
		}),
	};

	static override examples = [
		"<%= config.bin %> pay:create",
		"<%= config.bin %> pay:create --sandbox --amount 10000 --content ORDER1",
		"<%= config.bin %> pay:create --bank-public-id bnk_abc123 --amount 50000 --content ORDER123",
		"<%= config.bin %> pay:create --custom-domain-id cml8x1domain0000000",
	];

	async run(): Promise<void> {
		const {flags} = await this.parse(PayCreate);
		for (const check of [
			validateAmount(flags.amount ?? ""),
			validatePaymentContent(flags.content ?? ""),
		]) {
			if (check !== true) this.error(check, {exit: 1});
		}

		const sandbox = flags.sandbox ? readSandboxEnv(flags["env-path"]) : undefined;
		if (!sandbox) {
			this.requireAuth();
			this.requireApiKey();
		}
		const interactive =
			process.stdin.isTTY &&
			!sandbox &&
			[flags["bank-public-id"], flags.amount, flags.content].every(
				(value) => value === undefined,
			);

		console.log("");
		console.log(chalk.bold("  Generate Payment Link"));
		console.log(chalk.gray("  ─────────────────────"));
		console.log("");

		const bankPublicId =
			flags["bank-public-id"] ??
			sandbox?.APIPAY_BANK_PUBLIC_ID ??
			(await this.chooseBank(interactive));
		const amount = flags.amount ?? (interactive ? await promptAmount() : "");
		const note = flags.content ?? (interactive ? await promptNote() : "");

		const payload: Record<string, any> = {
			bankPublicId,
		};

		if (amount.trim() !== "") {
			payload.amount = amount.trim();
		}

		if (note.trim() !== "") {
			payload.content = note.trim();
		}

		if (flags["custom-domain-id"]) {
			payload.customDomainId = flags["custom-domain-id"].trim();
		}

		this.spinner.start("Generating payment link...");

		const api = sandbox
			? new ApiClient(undefined, {
					accessKey: sandbox.APIPAY_ACCESS_KEY,
					secretKey: sandbox.APIPAY_SECRET_KEY,
				})
			: this.api;

		try {
			const result = await api.post(
				"/client/payment-requests",
				payload,
				"apikey",
			);
			const pr = result?.data ?? result;

			this.spinner.succeed("Payment link generated successfully!");
			console.log("");

			kvLine("ID", pr.publicId ?? "—");
			kvLine(
				"Amount",
				pr.amount ? formatCurrency(pr.amount) : amount ? formatCurrency(amount) : "Flexible",
			);
			kvLine("Content", pr.content ?? pr.title ?? note ?? "—");
			kvLine("Payment URL", chalk.cyan.underline(pr.payUrl ?? "—"));
			// if (pr.qrUrl) {
			// 	kvLine("QR Image URL", chalk.cyan.underline(pr.qrUrl));
			// }
			console.log("");
			if (sandbox) {
				success("Test payment request is ready.");
				info(`Pay it: ${chalk.cyan(`apipay pay:simulate ${pr.publicId}`)}`);
			} else {
				success(
					`Link is ready! You can send this immediately to your customers.`,
				);
			}

			if (this.jsonOutput) {
				this.outputJson(pr);
			}
		} catch (error: any) {
			this.spinner.fail("Failed to generate payment link: " + error?.message);
			this.handleError(error, sandbox && flags["env-path"]);
		}
	}

	private async chooseBank(interactive: boolean): Promise<string> {
		this.spinner.start("Fetching your bank accounts...");
		let banks: any[] = [];
		try {
			banks = await fetchClientBanks();
			this.spinner.stop();
		} catch (error: any) {
			this.spinner.fail("Failed to fetch bank accounts.");
			this.handleError(error);
		}

		if (banks.length === 0) {
			this.error(
				"No bank accounts found. Please run `apipay banks:add` first to connect a bank account.",
				{exit: 1},
			);
		}
		if (interactive) return promptBankFromList(banks);

		const active = banks.filter((b) => b.status === "ACTIVE");
		if (active.length !== 1) {
			const list = banks.map(
				(b) => `  ${b.publicId}  ${formatBankLabel(b)}  ${b.status}`,
			);
			this.error(
				`Pass --bank-public-id with one of your banks:\n${list.join("\n")}`,
				{exit: 1},
			);
		}
		return active[0].publicId;
	}
}
