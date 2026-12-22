import {Args} from "@oclif/core";
import {BaseCommand} from "../../lib/base-command.js";
import {kvLine} from "../../lib/formatters.js";

export default class PaySimulate extends BaseCommand {
	static override description =
		"Pay a sandbox payment request without real money. ApiPay then sends its webhooks. Needs no login.";

	static override args = {
		id: Args.string({
			description: "Sandbox payment request ID (test_pr_...)",
			required: true,
		}),
	};

	static override examples = [
		"<%= config.bin %> pay:simulate test_pr_a1b2c3d4e5f6a7b8",
	];

	async run(): Promise<void> {
		const {args} = await this.parse(PaySimulate);
		if (!args.id.startsWith("test_pr_")) {
			this.error(
				"Only sandbox payment requests (test_pr_...) can be paid this way. Create one with `apipay pay:create --sandbox`.",
				{exit: 1},
			);
		}

		this.spinner.start("Simulating the payment...");
		try {
			const paid = await this.api.post(`/payment-requests/${encodeURIComponent(args.id)}/pay`);
			this.spinner.succeed("Payment simulated");
			kvLine("ID", paid.publicId);
			kvLine("Status", paid.status);
			kvLine("Transaction", paid.transaction?.publicId ?? "—");
			this.outputJson(paid);
		} catch (error) {
			this.spinner.fail("Could not simulate the payment");
			this.handleError(error);
		}
	}
}
