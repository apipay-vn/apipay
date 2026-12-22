import {spawnSync} from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {parseEnv} from "node:util";
import {Errors, Flags} from "@oclif/core";

export const TEST_KEY_PREFIX = "ak_test_";

const SANDBOX_NAMES = [
	"APIPAY_ACCESS_KEY",
	"APIPAY_SECRET_KEY",
	"APIPAY_WEBHOOK_SECRET",
	"APIPAY_BANK_PUBLIC_ID",
] as const;

export type SandboxEnv = Record<(typeof SANDBOX_NAMES)[number], string>;

// Not --env-file: Node takes that flag for itself, even after the script name.
export const envPathFlag = Flags.string({
	description: "Env file that holds the test key",
	default: ".env",
});

function readText(file: string): string {
	try {
		return fs.readFileSync(file, "utf8");
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
		throw error;
	}
}

export function readEnvFile(file: string): Partial<SandboxEnv> {
	return parseEnv(readText(file));
}

/** Test credentials written by `apipay sandbox`. */
export function readSandboxEnv(file: string): SandboxEnv {
	const env = readEnvFile(file);
	const missing = SANDBOX_NAMES.filter((name) => !env[name]);
	if (missing.length > 0) {
		throw new Errors.CLIError(
			`${missing.join(", ")} not found in ${file}. Run \`apipay sandbox\` first.`,
			{exit: 1},
		);
	}
	if (!env.APIPAY_ACCESS_KEY!.startsWith(TEST_KEY_PREFIX)) {
		throw new Errors.CLIError(
			`APIPAY_ACCESS_KEY in ${file} is a live key. This command only works with a test key (${TEST_KEY_PREFIX}...).`,
			{exit: 1},
		);
	}
	return env as SandboxEnv;
}

/** Fills missing or blank names. If any name already holds another value, writes nothing and returns the conflicts. */
export function mergeEnvFile(
	file: string,
	values: Record<string, string>,
): {written: string[]; conflicts: string[]} {
	let text = readText(file);
	const current = parseEnv(text);
	const conflicts = Object.keys(values).filter(
		(name) => current[name] && current[name] !== values[name],
	);
	const missing = Object.keys(values).filter((name) => !current[name]);
	if (conflicts.length > 0 || missing.length === 0) {
		return {written: [], conflicts};
	}

	for (const name of missing) {
		const blank = new RegExp(
			`^([^\\S\\n]*(?:export[^\\S\\n]+)?${name}[^\\S\\n]*=)[^\\S\\n]*(?:""|'')?[^\\S\\n]*(?:#.*)?$`,
			"gm",
		);
		const filled = text.replace(blank, (_, head) => head + values[name]);
		if (filled !== text) {
			text = filled;
		} else {
			if (text && !text.endsWith("\n")) text += "\n";
			text += `${name}=${values[name]}\n`;
		}
	}
	fs.writeFileSync(file, text, {mode: 0o600});
	return {written: missing, conflicts};
}

/** True when the file is inside a git repository that does not ignore it. */
export function isExposedToGit(file: string): boolean {
	const {dir, base} = path.parse(path.resolve(file));
	const {status} = spawnSync("git", ["check-ignore", "-q", "--", base], {
		cwd: dir,
		stdio: "ignore",
	});
	return status === 1;
}
