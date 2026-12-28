import {Flags} from "@oclif/core";
import chalk from "chalk";
import {AuthenticatedCommand} from "../../lib/base-command.js";
import {getApiKey, setApiKey} from "../../lib/config.js";
import {info, kvLine, maskSecret, success, warn} from "../../lib/formatters.js";
import {
	promptApiKeyName,
	promptExistingKeyAction,
	promptSecretKey,
} from "../../lib/prompts.js";
import {getStepUpToken} from "../../lib/step-up.js";
import {validateApiKeyName} from "../../lib/validators.js";

export default class KeysCreate extends AuthenticatedCommand {
	static override description =
		"Generate a new API key for client integrations";

	static override flags = {
		...AuthenticatedCommand.baseFlags,
		name: Flags.string({description: "Key name. Skips every question"}),
		replace: Flags.boolean({
			description:
				"Revoke the existing key first. Apps that use it stop working",
			default: false,
		}),
		code: Flags.string({
			description:
				"6-digit code from your authenticator app, for a run without a terminal",
		}),
	};

	static override examples = [
		"<%= config.bin %> keys:create",
		"<%= config.bin %> keys:create --name my-shop",
		"<%= config.bin %> keys:create --name my-shop --replace",
		"<%= config.bin %> keys:create --name my-shop --code 123456",
	];

	async run(): Promise<void> {
		const {flags} = await this.parse(KeysCreate);
		const interactive =
			process.stdin.isTTY && flags.name === undefined && !flags.replace;
		if (flags.name !== undefined) {
			const nameCheck = validateApiKeyName(flags.name);
			if (nameCheck !== true) this.error(nameCheck, {exit: 1});
		}

		// Check if user already has keys
		this.spinner.start("Checking existing keys...");
		let existing: any;
		try {
			const data = await this.api.get("/client-auth/keys", "jwt");
			const keys = data?.data ?? data;
			existing = Array.isArray(keys) ? keys[0] : undefined;
			this.spinner.stop();
		} catch (error) {
			this.spinner.fail("Failed to check existing keys");
			this.handleError(error);
		}

		if (existing && !flags.replace) {
			if (!interactive) {
				this.error(
					`You already have an API key (${maskSecret(existing.accessKey)}), and only 1 key is allowed per account. Pass --replace to revoke it and create a new one. Apps that use the old key stop working.`,
					{exit: 1},
				);
			}
			warn("You already have an API key. Only 1 key is allowed per account.");
			console.log(
				`  Current key: ${chalk.cyan(maskSecret(existing.accessKey))}`,
			);
			console.log("");
			const action = await promptExistingKeyAction();
			if (action === "keep") {
				const localKey = getApiKey();
				let savedSecret = existing.secretKey ?? "";
				if (!savedSecret && localKey?.accessKey === existing.accessKey) {
					savedSecret = localKey?.secretKey ?? "";
				}

				if (!savedSecret) {
					warn("The secret key is missing from your local configuration.");
					savedSecret = await promptSecretKey(existing.accessKey);
				}

				setApiKey({
					id: existing.id,
					accessKey: existing.accessKey,
					secretKey: savedSecret.trim(),
					name: existing.name ?? "",
				});
				info("Continuing with existing API key.");
				return;
			}
		}

		const name =
			flags.name?.trim() ??
			(interactive ? await promptApiKeyName() : "cli-key");

		let stepUpToken: string;
		try {
			stepUpToken = await getStepUpToken(this.api, {code: flags.code, givesSecret: true});
		} catch (error) {
			this.handleError(error);
		}

		this.spinner.start("Generating API key...");
		try {
			// The server swaps the key in one call, so a refused request leaves the old key working.
			const data = await this.api.request("POST", "/client-auth/keys", {
				body: existing ? {name, replace: true} : {name},
				authMode: "jwt",
				stepUpToken,
			});
			const key = data?.data ?? data;

			this.spinner.succeed("API key created!");
			console.log("");
			console.log(chalk.bold("  Your API Key"));
			console.log(chalk.gray("  ────────────"));
			kvLine("Name", key.name ?? name);
			kvLine("Access Key", chalk.cyan(key.accessKey));
			kvLine("Secret Key", chalk.yellow(key.secretKey));
			console.log("");

			// Store in config for CLI use
			setApiKey({
				id: key.id,
				accessKey: key.accessKey,
				secretKey: key.secretKey,
				name: key.name ?? name,
			});

			success("API key saved to CLI config.");

			if (this.jsonOutput) {
				this.outputJson(key);
			}
		} catch (error) {
			this.spinner.fail("Failed to create API key");
			this.handleError(error);
		}
	}
}
