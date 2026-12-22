/** One authenticated call to the Qwiktest API (open.qwiktest.in, or the credential's base URL). */
import type { IDataObject, IExecuteFunctions, IHookFunctions, IHttpRequestMethods, ILoadOptionsFunctions } from 'n8n-workflow';
import { SPEC } from './spec';

export const CREDENTIAL = 'qwiktestApi';
type Context = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;

export async function qwiktestRequest(
	ctx: Context,
	method: string,
	path: string,
	options: { query?: Record<string, unknown>; body?: Record<string, unknown> | null } = {},
): Promise<unknown> {
	const credentials = await ctx.getCredentials(CREDENTIAL);
	const baseURL = String(credentials.baseUrl || SPEC.base_url).replace(/\/+$/, '');
	return ctx.helpers.httpRequestWithAuthentication.call(ctx, CREDENTIAL, {
		method: method as IHttpRequestMethods,
		baseURL,
		url: path,
		qs: options.query && Object.keys(options.query).length ? (options.query as IDataObject) : undefined,
		body: options.body ?? undefined,
		json: true,
		headers: { 'User-Agent': `n8n-nodes-qwiktest/${SPEC.version}` },
	});
}

/** The HTTP status of a failed request (n8n wraps errors differently across versions). */
export function errorStatus(error: unknown): number | undefined {
	const e = error as { httpCode?: string | number; response?: { status?: number }; statusCode?: number; cause?: { status?: number } };
	const status = e?.httpCode ?? e?.response?.status ?? e?.statusCode ?? e?.cause?.status;
	return status === undefined ? undefined : Number(status);
}

/** The API's own error sentence ({ error: { message } }), when the reply carried one. */
export function apiErrorMessage(error: unknown): string | undefined {
	const e = error as { response?: { body?: unknown; data?: unknown }; description?: string; cause?: { response?: { data?: unknown } } };
	for (const body of [e?.response?.body, e?.response?.data, e?.cause?.response?.data]) {
		const parsed = typeof body === 'string' ? safeJson(body) : body;
		const message = (parsed as { error?: { message?: string } } | undefined)?.error?.message;
		if (message) return message;
	}
	return undefined;
}

function safeJson(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}
