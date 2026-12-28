import assert from "node:assert/strict";
import {test} from "node:test";
import {ApiError} from "../dist/lib/api-client.js";
import {getStepUpToken} from "../dist/lib/step-up.js";

function fakeApi({sandbox = false, status, code = "123456"}) {
	const calls = [];
	return {
		calls,
		get: async (path) => {
			calls.push(path);
			return status;
		},
		post: async (path, body) => {
			calls.push(path);
			if (path === "/auth/me") return {sandboxModeEnabled: sandbox};
			if (path === "/auth/step-up/email") return {emailHint: "o***@shop.test", resendInSeconds: 60};
			if (body.token !== code) throw new ApiError(400, {message: "invalid"});
			return {stepUpToken: `proof:${path}`};
		},
	};
}
const none = {required: false, totp: false, passkey: false, emailCode: false};
const email = {...none, emailCode: true};
const totp = {...none, required: true, totp: true};

test("asks for nothing in sandbox mode or when ApiPay needs no proof", async () => {
	const sandbox = fakeApi({sandbox: true, status: totp});
	assert.equal(await getStepUpToken(sandbox, {interactive: false}), "");
	assert.deepEqual(sandbox.calls, ["/auth/me"]);
	assert.equal(await getStepUpToken(fakeApi({status: none}), {interactive: false}), "");
});

test("a live key needs two-factor authentication, not an emailed code", async () => {
	const api = fakeApi({status: email});
	await assert.rejects(getStepUpToken(api, {interactive: true, givesSecret: true, code: "123456"}), /two-factor/);
	assert.deepEqual(api.calls, ["/auth/me", "/auth/step-up/status"]);
	assert.equal(
		await getStepUpToken(fakeApi({status: totp}), {givesSecret: true, code: "123456"}),
		"proof:/auth/step-up/totp",
	);
});

test("uses the authenticator when the account has one", async () => {
	const api = fakeApi({status: totp});
	assert.equal(await getStepUpToken(api, {code: "123456"}), "proof:/auth/step-up/totp");
	await assert.rejects(getStepUpToken(fakeApi({status: totp}), {interactive: false}), /authenticator app/);
});

test("sends a passkey-only account to the dashboard", async () => {
	const status = {...none, required: true, passkey: true};
	await assert.rejects(getStepUpToken(fakeApi({status}), {interactive: true}), /passkey/);
});

test("prompts again after a wrong code, resends on Enter, and stops after three", async () => {
	const answers = ["000000", "", "123456"];
	const api = fakeApi({status: email});
	const token = await getStepUpToken(api, {interactive: true, prompt: async () => answers.shift()});
	assert.equal(token, "proof:/auth/step-up/email/verify");
	assert.equal(api.calls.filter((path) => path === "/auth/step-up/email").length, 2);

	await assert.rejects(
		getStepUpToken(fakeApi({status: email}), {interactive: true, prompt: async () => "000000"}),
		/Nothing was changed/,
	);
});
