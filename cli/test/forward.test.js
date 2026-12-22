import assert from "node:assert/strict";
import {createHmac, timingSafeEqual} from "node:crypto";
import http from "node:http";
import {test} from "node:test";
import {forwardDelivery, signBody, takeNew} from "../dist/lib/forward.js";

const SECRET = "9f2c";
const START = Date.parse("2026-12-22T08:00:00.000Z");

const delivery = (id, second, event = "transaction.in") => ({
	id,
	createdAt: new Date(START + second * 1000).toISOString(),
	payload: {event, sandbox: true, data: {amount: "10000", content: "ĐƠN HÀNG 1"}},
});

async function receiver(status, run) {
	const received = [];
	const server = http.createServer((req, res) => {
		const chunks = [];
		req.on("data", (c) => chunks.push(c)).on("end", () => {
			received.push({headers: req.headers, raw: Buffer.concat(chunks)});
			res.writeHead(status, {Location: "/elsewhere"}).end();
		});
	});
	await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
	try {
		await run(`http://127.0.0.1:${server.address().port}/webhook`, received);
	} finally {
		server.close();
	}
}

test("signs with HMAC-SHA256 hex (RFC 4231, test case 2)", () => {
	assert.equal(
		signBody("what do ya want for nothing?", "Jefe"),
		"5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843",
	);
});

test("overlapping polls send each delivery once, oldest first, signed over the raw body", async () => {
	const polls = [
		[delivery("b", 2, "payment_request.completed"), delivery("a", 1), delivery("old", -5)],
		[delivery("c", 4), delivery("b", 2), delivery("a", 1), delivery("old", -5)],
		[delivery("c", 4), delivery("b", 2), delivery("a", 1), delivery("old", -5)],
	];
	await receiver(200, async (url, received) => {
		const seen = new Set();
		for (const page of polls) {
			for (const d of takeNew(page, seen, START)) {
				assert.equal(await forwardDelivery(d, url, SECRET), 200);
			}
		}
		assert.deepEqual(received.map((r) => r.headers["apipay-delivery-id"]), ["a", "b", "c"]);
		for (const {headers, raw} of received) {
			const expected = createHmac("sha256", SECRET).update(raw).digest();
			assert.ok(timingSafeEqual(Buffer.from(headers["apipay-signature"], "hex"), expected));
			assert.equal(headers["content-type"], "application/json");
			assert.equal(JSON.parse(raw).data.content, "ĐƠN HÀNG 1");
		}
	});
});

test("a failed forward is not repeated, and a redirect is not followed", async () => {
	const seen = new Set();
	const page = [delivery("a", 1)];
	const [first] = takeNew(page, seen, START);
	await assert.rejects(forwardDelivery(first, "http://127.0.0.1:1/webhook", SECRET));
	assert.deepEqual(takeNew(page, seen, START), []);

	await receiver(307, async (url, received) => {
		assert.equal(await forwardDelivery(delivery("r", 1), url, SECRET), 307);
		assert.equal(received.length, 1);
	});
});
