import {checkbox, confirm, input, password, select} from "@inquirer/prompts";
import {formatBankLabel} from "./banks.js";
import {
	ACCOUNT_TYPES,
	type AccountType,
	SUPPORTED_BANKS,
	type SupportedBank,
} from "./constants.js";
import {
	validateAccountName,
	validateAccountNumber,
	validateAmount,
	validateApiKeyName,
	validateCccd,
	validateEmail,
	validateOtp,
	validatePaymentContent,
	validatePhoneNumber,
	validateRequired,
	validateWebhookUrl,
} from "./validators.js";

/**
 * Reusable prompt functions for consistent UX across commands.
 */

export async function promptEmail(message = "Email address:"): Promise<string> {
	return input({
		message,
		validate: validateEmail,
	});
}

export async function promptPassword(message = "Password:"): Promise<string> {
	return password({
		message,
		validate: validateRequired("Password"),
	});
}

export async function promptApiKeyName(): Promise<string> {
	return input({
		message: "API key name (for your reference):",
		default: "cli-key",
		validate: validateApiKeyName,
	});
}

export async function promptSecretKey(accessKey: string): Promise<string> {
	return password({
		message: `Please enter the secret key for ${accessKey}:`,
		validate: validateRequired("Secret key"),
	});
}

export async function promptBankSelection(): Promise<string> {
	return select({
		message: "Select your bank:",
		choices: SUPPORTED_BANKS.map((b) => ({
			value: b.value,
			name: b.name,
		})),
	});
}

export async function promptAccountType(
	bank: SupportedBank,
): Promise<AccountType> {
	return select({
		message: "Account type:",
		choices: ACCOUNT_TYPES.filter((type) =>
			(bank.accountTypes as readonly string[]).includes(type.value),
		).map((type) => ({
			value: type.value,
			name: type.name,
		})),
	});
}

export async function promptAccountNumber(
	bankShortName?: string,
): Promise<string> {
	return input({
		message: "Bank account number:",
		validate: (val) => validateAccountNumber(val, bankShortName),
	});
}

export async function promptAccountName(): Promise<string> {
	return input({
		message: "Account holder name:",
		validate: validateAccountName,
	});
}

export async function promptMobile(): Promise<string> {
	return input({
		message: "Mobile number (linked to bank):",
		validate: validatePhoneNumber,
	});
}

export async function promptOtp(): Promise<string> {
	return input({
		message: "Enter OTP code:",
		validate: validateOtp,
	});
}

export async function promptStepUpCode(message: string, canResend: boolean): Promise<string> {
	const answer = await input({
		message,
		validate: (value) => {
			const code = value.replace(/[\s-]/g, "");
			return (canResend && !code) || /^\d{6}$/.test(code) || "Enter the 6-digit code";
		},
	});
	return answer.replace(/[\s-]/g, "");
}

export async function promptCccd(): Promise<string> {
	return input({
		message: "CCCD / tax code (linked to bank):",
		validate: validateCccd,
	});
}

export async function promptAcbUserId(): Promise<string> {
	return input({
		message: "ACB OneBiz username:",
		validate: validateRequired("ACB OneBiz username"),
	});
}

export async function promptWebhookUrl(): Promise<string> {
	return input({
		message: "Webhook URL (HTTPS):",
		validate: validateWebhookUrl,
	});
}

export async function promptOptionalWebhookUrl(): Promise<string> {
	return input({
		message: "Webhook URL (HTTPS):",
		validate: (value) => (value.trim() ? validateWebhookUrl(value) : true),
	});
}

export async function promptExistingKeyAction(): Promise<"keep" | "revoke"> {
	return select({
		message: "What would you like to do with your existing key?",
		choices: [
			{
				value: "keep" as const,
				name: "Keep existing key and continue",
			},
			{
				value: "revoke" as const,
				name: "Revoke and generate a new key",
			},
		],
	});
}

export async function promptConfirm(
	message: string,
	defaultValue = false,
): Promise<boolean> {
	return confirm({
		message,
		default: defaultValue,
	});
}

export async function promptBankFromList(
	banks: Array<{
		publicId: string;
		bankName: string;
		accountNumber: string;
		status: string;
	}>,
): Promise<string> {
	if (banks.length === 0) {
		throw new Error("No banks available. Run `apipay banks:add` first.");
	}

	return select({
		message: "Select a bank account:",
		choices: banks.map((b) => ({
			value: b.publicId,
			name: `${formatBankLabel(b)} — ${b.accountNumber} (${b.status})`,
		})),
	});
}

/**
 * Resolved bank scope for a webhook.
 * - `null` => all current and future banks (the API default)
 * - `{bankPublicId}` => legacy single-bank binding
 * - `{bankPublicIds}` => explicit allowlist ([] matches nothing)
 */
export type WebhookScopeSelection =
	| {bankPublicId: string}
	| {bankPublicIds: string[]}
	| null;

export async function promptWebhookScope(
	banks: Array<{
		publicId: string;
		bankName: string;
		accountNumber: string;
		status: string;
	}>,
): Promise<WebhookScopeSelection> {
	const choice = await select<string>({
		message: "Which banks should this webhook receive notifications from?",
		choices: [
			{
				value: "all",
				name: "All banks — current and future (recommended)",
			},
			...banks.map((b) => ({
				value: `one:${b.publicId}`,
				name: `${formatBankLabel(b)} — ${b.accountNumber} (${b.status})`,
			})),
			...(banks.length > 1
				? [{value: "selected", name: "Select specific banks..."}]
				: []),
		],
	});

	if (choice === "all") return null;
	if (choice.startsWith("one:")) {
		return {bankPublicId: choice.slice("one:".length)};
	}

	const selected = await checkbox({
		message: "Select bank accounts:",
		choices: banks.map((b) => ({
			value: b.publicId,
			name: `${formatBankLabel(b)} — ${b.accountNumber} (${b.status})`,
		})),
	});
	return {bankPublicIds: selected};
}

export async function promptAmount(): Promise<string> {
	return input({
		message: "Amount (optional, leave empty for flexible amount):",
		validate: validateAmount,
	});
}

export async function promptNote(): Promise<string> {
	return input({
		message: "Note / Content (optional):",
		validate: validatePaymentContent,
	});
}
