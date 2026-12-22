import {createHmac} from "node:crypto";

export interface Delivery {
	id: string;
	createdAt: string;
	payload: {event?: string};
}

export function signBody(body: string, secret: string): string {
	return createHmac("sha256", secret).update(body).digest("hex");
}

/** Deliveries made since `since` that were not taken before, oldest first. */
export function takeNew(
	newestFirst: Delivery[],
	seen: Set<string>,
	since: number,
): Delivery[] {
	const fresh = newestFirst
		.filter((d) => !seen.has(d.id) && Date.parse(d.createdAt) >= since)
		.reverse();
	for (const d of fresh) seen.add(d.id);
	return fresh;
}

/** Posts a delivery with the headers, timeout and redirect rule of a live webhook. */
export async function forwardDelivery(
	delivery: Delivery,
	url: string,
	secret: string,
): Promise<number> {
	const body = JSON.stringify(delivery.payload);
	const res = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"ApiPay-Signature": signBody(body, secret),
			"ApiPay-Delivery-Id": delivery.id,
			"Idempotency-Key": delivery.id,
		},
		body,
		redirect: "manual",
		signal: AbortSignal.timeout(10_000),
	});
	await res.body?.cancel();
	return res.status;
}
