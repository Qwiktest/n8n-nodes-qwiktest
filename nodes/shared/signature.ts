/**
 * Qwiktest-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256(secret, "<t>.<raw body>")>; during a secret roll a second
 * v1= is added, so any match passes. Timestamps more than 5 minutes away are refused (replays).
 */
import { createHmac, timingSafeEqual } from 'crypto';

export const SIGNATURE_TOLERANCE_SECONDS = 300;

export function verifySignature(rawBody: string, header: string | undefined, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
	if (!header || !secret) return false;
	const fields = header.split(',').map((part) => part.trim().split('='));
	const t = Number(fields.find(([key]) => key === 't')?.[1]);
	if (!Number.isFinite(t) || Math.abs(nowSeconds - t) > SIGNATURE_TOLERANCE_SECONDS) return false;
	const expected = Buffer.from(createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex'));
	return fields.some(([key, value]) => {
		if (key !== 'v1' || !value) return false;
		const given = Buffer.from(value);
		return given.length === expected.length && timingSafeEqual(given, expected);
	});
}
