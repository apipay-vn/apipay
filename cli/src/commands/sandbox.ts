import chalk from "chalk";
import {ApiClient, ApiError} from "../lib/api-client.js";
import {AuthenticatedCommand} from "../lib/base-command.js";
import {getV1BaseUrl} from "../lib/client-banks.js";
import {
	envPathFlag,
	isExposedToGit,
	mergeEnvFile,
	readEnvFile,
	type SandboxEnv,
	TEST_KEY_PREFIX,
} from "../lib/env-file.js";
import {info, success, warn} from "../lib/formatters.js";

// Sandbox ignores these values. Live has no bank "TEST" and rejects it before calling a real bank.
const TEST_BANK = {
	bankBin: "TEST",
	bankName: "TEST",
	accountType: "personal-account",
	accountNumber: "TEST00000",
	accountName: "TEST",
	mobile: "TEST",
};

const EVENTS = ["transaction.in", "payment_request.completed"];

export default class Sandbox extends AuthenticatedCommand {
	static override description =
		"Create a test bank, test API key and test webhook, and write them to .env. Asks nothing and never prints a secret.";

	static override flags = {
		...AuthenticatedCommand.baseFlags,
		"env-path": envPathFlag,
	};

	static override examples = [
		"<%= config.bin %> sandbox",
		"<%= config.bin %> sandbox --env-path .env.local",
	];

	async run(): Promise<void> {
		const {flags} = await this.parse(Sandbox);
		const file = flags["env-path"];
		const current = readEnvFile(file);

		this.spinner.start("Preparing your sandbox...");
		let values: SandboxEnv;
		try {
			values = await this.inSandboxMode(async () => {
				const bank = await this.api.post("/client/banks", TEST_BANK, "jwt");
				const key = await this.testKey(current);
				return {
					APIPAY_ACCESS_KEY: key.accessKey,
					APIPAY_SECRET_KEY: key.secretKey,
					APIPAY_WEBHOOK_SECRET: await this.webhookSecret(new ApiClient(undefined, key), current, file),
					APIPAY_BANK_PUBLIC_ID: bank.publicId,
				};
			});
		} catch (error) {
			this.spinner.fail("Could not prepare the sandbox");
			this.handleError(error);
		}
		this.spinner.succeed("Test bank, API key and webhook are ready");

		const {written, conflicts} = mergeEnvFile(file, values);
		if (conflicts.length > 0) {
			this.error(
				`${file} already has other values for ${conflicts.join(", ")}, so nothing was written. Remove those lines and run \`apipay sandbox\` again, or use another file with --env-path.`,
				{exit: 1},
			);
		}
		if (written.length > 0) success(`Wrote ${written.join(", ")} to ${file}`);
		else info(`${file} already has these values`);

		const exposed = isExposedToGit(file);
		if (exposed) {
			warn(`Git does not ignore ${file}. Add it to .gitignore before you commit.`);
		}

		const where = file === ".env" ? "" : ` --env-path ${file}`;
		console.log("");
		console.log("  Next:");
		console.log(`  1. Start your app with ${file}, then keep this running:`);
		console.log(`     ${chalk.cyan(`apipay listen --forward-to http://localhost:3000/webhooks/apipay${where}`)}`);
		console.log("  2. Place an order in your app, then pay it from another terminal. Use the publicId that the app stored:");
		console.log(`     ${chalk.cyan("apipay pay:simulate <test_pr_...>")}`);
		this.outputJson({
			envFile: file,
			written,
			exposedToGit: exposed,
			bankPublicId: values.APIPAY_BANK_PUBLIC_ID,
			events: EVENTS,
		});
	}

	/** A login follows the account's sandbox switch, which the dashboard follows too, so put it back. */
	private async inSandboxMode<T>(work: () => Promise<T>): Promise<T> {
		const attempt = () =>
			work().catch(async (error) => {
				if (await this.isSandboxMode()) throw error;
				throw new Error(
					"Sandbox mode was switched off while this ran, maybe by another `apipay sandbox`. Run it again.",
				);
			});
		if (await this.isSandboxMode()) return attempt();

		const hold = () => {};
		process.on("SIGINT", hold).on("SIGTERM", hold);
		try {
			await this.setSandboxMode(true);
			return await attempt();
		} finally {
			// Six retries last longer than a rate limit of one minute.
			await this.setSandboxMode(false, 6).catch(() =>
				warn("Could not switch your dashboard back to live mode. Check Sandbox Mode there."),
			);
			process.off("SIGINT", hold).off("SIGTERM", hold);
		}
	}

	private async testKey(
		current: Partial<SandboxEnv>,
	): Promise<{accessKey: string; secretKey: string}> {
		try {
			const keys: any[] = await this.api.get("/client-auth/keys", "jwt");
			let key = keys.find((k) => k.isActive);
			if (!key) {
				key = await this.api.post("/client-auth/keys", {name: "apipay sandbox"}, "jwt");
			} else if (key.accessKey === current.APIPAY_ACCESS_KEY && current.APIPAY_SECRET_KEY) {
				key.secretKey = current.APIPAY_SECRET_KEY;
			} else {
				const {secretKey} = await this.api.get(`/client-auth/keys/reveal-secret/${key.id}`, "jwt");
				key.secretKey = secretKey;
			}
			if (!key.accessKey.startsWith(TEST_KEY_PREFIX)) {
				throw new Error("ApiPay returned a live key instead of a test key. Nothing was written.");
			}
			return key;
		} catch (error) {
			if (error instanceof ApiError && error.statusCode === 403) {
				throw new Error(
					"This account has two-factor authentication, so ApiPay does not hand a key to the terminal. In the dashboard (https://my.apipay.vn), turn on sandbox mode and create an API key. Put it in your env file as APIPAY_ACCESS_KEY and APIPAY_SECRET_KEY, then run `apipay sandbox` again.",
				);
			}
			throw error;
		}
	}

	/** Uses the test key where it can: it never reaches live data, and this proves that the key works. */
	private async webhookSecret(
		withKey: ApiClient,
		current: Partial<SandboxEnv>,
		file: string,
	): Promise<string> {
		const saved = current.APIPAY_WEBHOOK_SECRET;
		const list = await withKey
			.get("/client/webhooks?limit=100", "apikey")
			.catch((error) => this.handleError(error, file));
		const active: any[] = list.data.filter((w: any) => w.isActive);
		if (saved && active.some((w) => saved.endsWith(w.secretLast4))) return saved;

		// Always answers 200, so ApiPay records each delivery and `apipay listen` can pick it up.
		const webhookUrl = `${getV1BaseUrl()}/sandbox/webhook-test`;
		const reusable = active.find(
			(w) =>
				w.webhookUrl === webhookUrl &&
				w.scope === "all" &&
				EVENTS.every((event) => w.configs.events.includes(event)),
		);
		const {secret} = reusable
			? await this.api.get(`/client/webhooks/${reusable.id}/secret`, "jwt")
			: await withKey.post("/client/webhooks", {webhookUrl, events: EVENTS}, "apikey");
		return secret;
	}
}
