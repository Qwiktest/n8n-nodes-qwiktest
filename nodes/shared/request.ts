/**
 * Field values → API request, and reply → output. Mirrors the Qwiktest no-code request rules exactly
 * (the fixture `cases` in spec.ts are run against this in test/actions.test.mjs). n8n extra: an empty JSON object
 * ({} or "{}") counts as empty, because a json parameter can never be blank.
 */
export type FieldType = 'string' | 'text' | 'email' | 'integer' | 'boolean' | 'datetime' | 'dict' | 'string_list';
export type Field = { key: string; label: string; type: string; required?: boolean; to: string };
export type Output =
	| { kind: 'whole' }
	| { kind: 'list'; from: string }
	| { kind: 'item'; from: string; keep?: readonly string[]; failIf?: { path: string; equals: string; messageFrom: string } };
export type Action = {
	method: string;
	path: string;
	fields: readonly Field[];
	fixed?: Readonly<Record<string, string | number | boolean>>;
	oneOf?: readonly string[];
	exclusive?: readonly string[];
};
export type ApiRequest = { method: string; path: string; query: Record<string, unknown>; body: Record<string, unknown> | null };

export function isEmptyValue(value: unknown): boolean {
	if (value === undefined || value === null) return true;
	if (typeof value === 'string') return value.trim() === '' || value.trim() === '{}';
	if (typeof value === 'object' && !Array.isArray(value)) return Object.keys(value as object).length === 0;
	return false;
}

export function coerceFieldValue(field: Pick<Field, 'type' | 'key'>, value: unknown): unknown {
	switch (field.type) {
		case 'integer': {
			const number = typeof value === 'number' ? value : Number(String(value).trim());
			if (!Number.isInteger(number)) throw new Error(`${field.key} must be a whole number.`);
			return number;
		}
		case 'boolean':
			if (typeof value === 'boolean') return value;
			if (/^(true|yes|1)$/i.test(String(value).trim())) return true;
			if (/^(false|no|0)$/i.test(String(value).trim())) return false;
			throw new Error(`${field.key} must be true or false.`);
		case 'dict': {
			const object = typeof value === 'string' ? JSON.parse(value) : value;
			if (!object || typeof object !== 'object' || Array.isArray(object)) throw new Error(`${field.key} must be key → value pairs.`);
			return Object.fromEntries(Object.entries(object as Record<string, unknown>).map(([key, item]) => [key, String(item)]));
		}
		case 'string_list':
			return (Array.isArray(value) ? value : String(value).split(',')).map((item) => String(item).trim()).filter(Boolean);
		default:
			return typeof value === 'string' ? value.trim() : String(value);
	}
}

export function setAtPath(target: Record<string, unknown>, path: string, value: unknown): void {
	const parts = path.split('.');
	let node: Record<string | number, unknown> = target;
	parts.forEach((part, index) => {
		const key: string | number = /^\d+$/.test(part) ? Number(part) : part;
		if (index === parts.length - 1) {
			node[key] = value;
			return;
		}
		if (node[key] === undefined) node[key] = /^\d+$/.test(parts[index + 1]) ? [] : {};
		node = node[key] as Record<string | number, unknown>;
	});
}

export function getAtPath(source: unknown, path: string): unknown {
	if (!path) return source;
	return path
		.split('.')
		.reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), source);
}

const labelsOf = (action: Action, keys: readonly string[]) =>
	keys.map((key) => action.fields.find((field) => field.key === key)?.label ?? key).join(' or ');

export function buildRequest(action: Action, input: Record<string, unknown>): ApiRequest {
	const query: Record<string, unknown> = {};
	const body: Record<string, unknown> = {};
	const params: Record<string, string> = {};
	const place = (to: string, value: unknown) => {
		const [where, path] = to.split(':');
		if (where === 'path') params[path] = String(value);
		else setAtPath(where === 'query' ? query : body, path, value);
	};
	for (const field of action.fields) {
		const raw = input[field.key];
		if (isEmptyValue(raw)) {
			if (field.required) throw new Error(`${field.label} is required.`);
			continue;
		}
		place(field.to, coerceFieldValue(field, raw));
	}
	if (action.oneOf && !action.oneOf.some((key) => !isEmptyValue(input[key]))) {
		throw new Error(`Fill in ${labelsOf(action, action.oneOf)}.`);
	}
	if (action.exclusive && action.exclusive.filter((key) => !isEmptyValue(input[key])).length > 1) {
		throw new Error(`Fill in only one of ${labelsOf(action, action.exclusive)}.`);
	}
	for (const [to, value] of Object.entries(action.fixed ?? {})) place(to, value);
	const path = action.path.replace(/\{([a-z_]+)\}/g, (_match, name: string) => {
		if (!params[name]) throw new Error(`${name} is required.`);
		return encodeURIComponent(params[name]);
	});
	return { method: action.method, path, query, body: action.method === 'GET' || action.method === 'DELETE' ? null : body };
}

export function shapeOutput(output: Output, reply: unknown): unknown {
	if (output.kind === 'whole') return reply;
	if (output.kind === 'list') {
		const list = getAtPath(reply, output.from);
		return Array.isArray(list) ? list : [];
	}
	if (output.failIf && getAtPath(reply, output.failIf.path) === output.failIf.equals) {
		throw new Error(String(getAtPath(reply, output.failIf.messageFrom) ?? 'The request failed.'));
	}
	const item = (getAtPath(reply, output.from) ?? {}) as Record<string, unknown>;
	const kept = Object.fromEntries((output.keep ?? []).map((key) => [key, getAtPath(reply, key)]));
	return { ...item, ...kept };
}
