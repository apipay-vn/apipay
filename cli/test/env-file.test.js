import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {test} from "node:test";
import {parseEnv} from "node:util";
import {isExposedToGit, mergeEnvFile, readSandboxEnv} from "../dist/lib/env-file.js";

const VALUES = {
	APIPAY_ACCESS_KEY: "ak_test_abc",
	APIPAY_SECRET_KEY: "a+b/c$&==",
	APIPAY_WEBHOOK_SECRET: "deadbeef",
	APIPAY_BANK_PUBLIC_ID: "test_bank_1",
};
const NAMES = Object.keys(VALUES);

function envFile(content) {
	const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "apipay-env-")), ".env");
	if (content !== undefined) fs.writeFileSync(file, content);
	return file;
}
const read = (file) => fs.readFileSync(file, "utf8");

test("creates a private file with all values", () => {
	const file = envFile();
	assert.deepEqual(mergeEnvFile(file, VALUES), {written: NAMES, conflicts: []});
	assert.deepEqual({...readSandboxEnv(file)}, VALUES);
	assert.equal(fs.statSync(file).mode & 0o777, 0o600);
});

test("keeps what is there, also without a final newline, and is idempotent", () => {
	const file = envFile("# shop\nPORT=3000\nAPIPAY_BANK_PUBLIC_ID=test_bank_1");
	const {written} = mergeEnvFile(file, VALUES);
	assert.deepEqual(written, NAMES.filter((name) => name !== "APIPAY_BANK_PUBLIC_ID"));
	assert.ok(read(file).startsWith("# shop\nPORT=3000\nAPIPAY_BANK_PUBLIC_ID=test_bank_1\nAPIPAY_ACCESS_KEY="));

	const before = read(file);
	assert.deepEqual(mergeEnvFile(file, VALUES), {written: [], conflicts: []});
	assert.equal(read(file), before);
});

test("fills blank names in place", () => {
	const file = envFile(
		'APIPAY_ACCESS_KEY=\nexport APIPAY_SECRET_KEY=""\r\nAPIPAY_WEBHOOK_SECRET= # from the dashboard\nPORT=3000\n',
	);
	mergeEnvFile(file, VALUES);
	assert.deepEqual({...parseEnv(read(file))}, {...VALUES, PORT: "3000"});
	assert.equal(read(file).match(/APIPAY_ACCESS_KEY/g).length, 1);
	assert.match(read(file), /^export APIPAY_SECRET_KEY=a\+b/m);
});

test("never overwrites: one different value means nothing is written", () => {
	const content = "APIPAY_ACCESS_KEY=live_key\nAPIPAY_BANK_PUBLIC_ID=\n";
	const file = envFile(content);
	assert.deepEqual(mergeEnvFile(file, VALUES), {written: [], conflicts: ["APIPAY_ACCESS_KEY"]});
	assert.equal(read(file), content);
});

test("readSandboxEnv refuses a live key and an incomplete file", () => {
	assert.throws(() => readSandboxEnv(envFile()), /Run `apipay sandbox` first/);
	const live = Object.entries({...VALUES, APIPAY_ACCESS_KEY: "live_key"});
	assert.throws(
		() => readSandboxEnv(envFile(live.map(([k, v]) => `${k}=${v}`).join("\n"))),
		/is a live key/,
	);
});

test("isExposedToGit is true only for a file that git would commit", () => {
	const file = envFile("A=1\n");
	const dir = path.dirname(file);
	assert.equal(isExposedToGit(file), false, "outside a repository");
	execFileSync("git", ["init", "-q"], {cwd: dir});
	assert.equal(isExposedToGit(file), true, "not ignored");
	fs.writeFileSync(path.join(dir, ".gitignore"), ".env\n");
	assert.equal(isExposedToGit(file), false, "ignored");
});
