import {setTimeout as sleep} from "node:timers/promises";
import {Flags} from "@oclif/core";
import chalk from "chalk";
import {ApiClient, ApiError} from "../lib/api-client.js";
import {BaseCommand} from "../lib/base-command.js";
import {getV1BaseUrl} from "../lib/client-banks.js";
import {envPathFlag, readSandboxEnv} from "../lib/env-file.js";
import {info, success, warn} from "../lib/formatters.js";
import {type Delivery, forwardDelivery, takeNew} from "../lib/forward.js";

// ApiPay allows 60 reads a minute.
const POLL_MS = 2_000;
const RETRY_MS = 10_000;

export default class Listen extends BaseCommand {
	static override description =
		"Forward sandbox webhooks to a server on this machine, signed like the real ones. No tunnel needed. Runs until you stop it.";

	static override flags = {
		...BaseCommand.baseFlags,
		"forward-to": Flags.string({
			description: "URL on this machine that receives the webhooks",
			required: true,
		}),
		"env-path": envPathFlag,
	};

	static override examples = [
		"<%= config.bin %> listen --forward-to http://localhost:3000/webhooks/apipay",
	];

	async run(): Promise<void> {
		const {flags} = await this.parse(Listen);
		const target = /^https?:\/\//i.test(flags["forward-to"])
			? flags["forward-to"]
			: `http://${flags["forward-to"]}`;
		if (!URL.canParse(target)) {
			this.error("--forward-to must be a URL, for example http://localhost:3000/webhooks/apipay", {exit: 1});
		}

		const env = readSandboxEnv(flags["env-path"]);
		const secret = env.APIPAY_WEBHOOK_SECRET;
		const api = new ApiClient(getV1BaseUrl(), {
			accessKey: env.APIPAY_ACCESS_KEY,
			secretKey: env.APIPAY_SECRET_KEY,
		});

		let webhook: any;
		try {
			const list = await api.get("/client/webhooks?limit=100", "apikey");
			webhook = list.data.find((w: any) => w.isActive && secret.endsWith(w.secretLast4));
		} catch (error) {
			this.handleError(error, flags["env-path"]);
		}
		if (!webhook) {
			this.error(
				`No sandbox webhook matches APIPAY_WEBHOOK_SECRET in ${flags["env-path"]}. Remove that line and run \`apipay sandbox\` again.`,
				{exit: 1},
			);
		}
		const startedAt = api.serverTime - process.uptime() * 1000;

		success(`Forwarding sandbox webhooks to ${chalk.cyan(target)}. Press Ctrl+C to stop.`);
		info("Pay a test payment request with `apipay pay:simulate <test_pr_...>` to send one.");

		const seen = new Set<string>();
		let failing = false;
		for (;;) {
			try {
				const page = await api.request(
					"GET",
					`/client/webhooks/deliveries?webhookId=${webhook.id}&limit=50`,
					{authMode: "apikey", retries: 0},
				);
				failing = false;
				for (const delivery of takeNew(page.data, seen, startedAt)) {
					await this.forward(delivery, target, secret);
				}
			} catch (error) {
				if (error instanceof ApiError && [401, 403].includes(error.statusCode)) {
					this.handleError(error, flags["env-path"]);
				}
				if (!failing) warn(`Cannot read deliveries from ApiPay, still trying: ${(error as Error).message}`);
				failing = true;
			}
			await sleep(failing ? RETRY_MS : POLL_MS);
		}
	}

	private async forward(delivery: Delivery, target: string, secret: string): Promise<void> {
		const {id, payload} = delivery;
		const result: {status?: number; error?: string} = {};
		try {
			result.status = await forwardDelivery(delivery, target, secret);
		} catch (error) {
			const cause = (error as {cause?: {code?: string}}).cause;
			result.error = cause?.code ?? (error as Error).message;
		}

		const ok = result.status !== undefined && result.status >= 200 && result.status < 300;
		const outcome = String(result.status ?? `failed: ${result.error}`);
		const time = new Date().toLocaleTimeString("en-GB");
		console.log(
			`${chalk.gray(time)}  ${(payload.event ?? "").padEnd(25)}  ${id}  ${ok ? chalk.green(outcome) : chalk.red(outcome)}`,
		);
		if (this.jsonOutput) {
			process.stdout.write(`${JSON.stringify({id, event: payload.event, ...result})}\n`);
		}
	}
}
