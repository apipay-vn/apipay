import type {ApiClient} from "./api-client.js";
import {ApiError} from "./api-client.js";
import {info, warn} from "./formatters.js";
import {promptStepUpCode} from "./prompts.js";

const MAX_TRIES = 3;

/**
 * One-time proof that the account owner agrees: a code from their authenticator app, or one sent to their email.
 * Resolves to "" when ApiPay asks for none, as in sandbox mode.
 */
export async function getStepUpToken(
	api: Pick<ApiClient, "get" | "post">,
	options: {code?: string; givesSecret?: boolean; interactive?: boolean; prompt?: (message: string, canResend: boolean) => Promise<string>} = {},
): Promise<string> {
	const {code, givesSecret = false, interactive = Boolean(process.stdin.isTTY), prompt = promptStepUpCode} = options;
	const me = await api.post("/auth/me", undefined, "jwt");
	if (me?.sandboxModeEnabled) return "";
	const status = await api.get("/auth/step-up/status", "jwt");
	const email = Boolean(status?.emailCode);
	if (!status?.required && !email) return "";
	if (givesSecret && email) {
		throw new Error(
			"A live API key needs two-factor authentication. The account owner turns it on at https://my.apipay.vn/settings/account?tab=credentials, which signs out every device. Then run `apipay login` and this command again. Test keys need none of this: run `apipay sandbox`.",
		);
	}
	if (!status.totp && !email) {
		throw new Error(
			"This account confirms with a passkey, which a terminal cannot use. Do this in the dashboard: https://my.apipay.vn/integrations/api-keys",
		);
	}

	const verify = async (token: string): Promise<string> => {
		const result = await api.post(email ? "/auth/step-up/email/verify" : "/auth/step-up/totp", {token}, "jwt");
		return result.stepUpToken;
	};
	if (code) return verify(code);

	const send = async (again = false) => {
		const {emailHint, resendInSeconds} = await api.post("/auth/step-up/email", undefined, "jwt");
		// The server keeps the last code for a minute instead of sending a second one.
		if (again && resendInSeconds < 60) warn(`Wait ${resendInSeconds} seconds before asking for another code.`);
		else info(`We emailed a 6-digit code to ${emailHint}. It works for 5 minutes.`);
	};
	if (!interactive) {
		throw new Error(
			"Ask the account owner for the 6-digit code from their authenticator app, then run the same command again with --code <code>.",
		);
	}
	if (email) await send();

	for (let tries = 0; tries < MAX_TRIES; ) {
		const answer = await prompt(
			email ? "Code from your email (press Enter to resend):" : "Code from your authenticator app:",
			email,
		);
		if (!answer) {
			await send(true);
			continue;
		}
		try {
			return await verify(answer);
		} catch (error) {
			if (!(error instanceof ApiError) || error.statusCode !== 400) throw error;
			tries++;
			warn(tries < MAX_TRIES ? "Invalid code, try again." : "Invalid code.");
		}
	}
	throw new Error("Too many invalid codes. Nothing was changed.");
}
