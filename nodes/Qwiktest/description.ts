/**
 * The Qwiktest node's resources, operations and fields, built from the generated spec (nodes/shared/spec.ts) so the
 * labels, help and body paths are the same as in the Zapier, Make and Pabbly apps.
 * Required fields (and "fill one of" fields) sit at the top; the rest are in Additional Fields.
 */
import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { SPEC } from '../shared/spec';
import type { Action, Output } from '../shared/request';

type SpecField = {
	key: string;
	label: string;
	type: string;
	help: string;
	to: string;
	required?: boolean;
	dynamic?: string;
	choices?: ReadonlyArray<{ value: string; label: string }>;
	default?: unknown;
};
export type SpecAction = Action & { key: string; label: string; description: string; output: Output; pending: boolean };

/** Action key → where it sits in the node. */
export const OPERATIONS: Record<string, { resource: string; resourceName: string; operation: string; operationName: string; action: string }> = {
	enroll_student: { resource: 'enrollment', resourceName: 'Enrolment', operation: 'create', operationName: 'Create', action: 'Enrol a student' },
	create_login_link: { resource: 'loginLink', resourceName: 'Login Link', operation: 'create', operationName: 'Create', action: 'Create a login link' },
	create_test_from_template: { resource: 'test', resourceName: 'Test', operation: 'createFromTemplate', operationName: 'Create From Template', action: 'Create a test from a template' },
	add_to_batch: { resource: 'batch', resourceName: 'Batch', operation: 'addStudent', operationName: 'Add Student', action: 'Add a student to a batch' },
	find_student: { resource: 'student', resourceName: 'Student', operation: 'find', operationName: 'Find', action: 'Find a student' },
	find_latest_result: { resource: 'result', resourceName: 'Result', operation: 'findLatest', operationName: 'Find Latest', action: 'Find the latest result' },
};

export const ACTIONS = SPEC.actions as unknown as readonly SpecAction[];

export function actionFor(resource: string, operation: string): SpecAction | undefined {
	const key = Object.keys(OPERATIONS).find((name) => OPERATIONS[name].resource === resource && OPERATIONS[name].operation === operation);
	return ACTIONS.find((action) => action.key === key);
}

const LOAD_METHOD: Record<string, string> = { tests: 'getTests', series: 'getSeries', groups: 'getGroups' };

/** Fields shown at the top level (the rest go in Additional Fields). */
export function isTopLevel(action: SpecAction, field: { key: string; required?: boolean }): boolean {
	return field.required === true || (action.oneOf ?? []).includes(field.key);
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'per', 'the', 'to', 'with']);

/** n8n's UX rules: display names in Title Case ("Student Email", "Your Student ID"). */
export function titleCase(label: string): string {
	const words = label.match(/[A-Za-z][A-Za-z']*/g) ?? [];
	let index = 0;
	return label.replace(/[A-Za-z][A-Za-z']*/g, (word) => {
		const lower = word.toLowerCase();
		const edge = index === 0 || index === words.length - 1;
		index += 1;
		if (lower === 'id') return 'ID';
		return !edge && SMALL_WORDS.has(lower) ? lower : word.charAt(0).toUpperCase() + word.slice(1);
	});
}

/** n8n's UX rules: a boolean's description starts with "Whether". */
export function booleanDescription(help: string): string {
	if (/^whether\b/i.test(help)) return help;
	return `Whether to ${help.charAt(0).toLowerCase()}${help.slice(1)}`;
}

function fieldProperty(field: SpecField): INodeProperties {
	const base = { displayName: titleCase(field.label), name: field.key, description: field.help, required: field.required === true };
	if (field.dynamic) {
		return {
			...base,
			type: 'options',
			typeOptions: { loadOptionsMethod: LOAD_METHOD[field.dynamic] },
			default: '',
			description: `${field.help} Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.`,
		};
	}
	if (field.choices) {
		const options: INodePropertyOptions[] = field.choices.map((choice) => ({ name: choice.label, value: choice.value }));
		return { ...base, type: 'options', options, default: field.choices[0].value };
	}
	switch (field.type) {
		case 'integer':
			return { ...base, type: 'number', typeOptions: { numberPrecision: 0 }, default: typeof field.default === 'number' ? field.default : 0 };
		case 'boolean':
			return { ...base, type: 'boolean', default: field.default === true, description: booleanDescription(field.help) };
		case 'datetime':
			return { ...base, type: 'dateTime', default: '' };
		case 'dict':
			return { ...base, type: 'json', default: '{}' };
		case 'email':
			return { ...base, type: 'string', placeholder: 'e.g. name@email.com', default: '' };
		default:
			return { ...base, type: 'string', default: '' };
	}
}

function resourceProperty(): INodeProperties {
	const seen = new Map<string, string>();
	for (const entry of Object.values(OPERATIONS)) seen.set(entry.resource, entry.resourceName);
	return {
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [...seen].map(([value, name]) => ({ name, value })).sort((a, b) => a.name.localeCompare(b.name)),
		default: 'enrollment',
	};
}

function operationProperties(): INodeProperties[] {
	const byResource = new Map<string, INodePropertyOptions[]>();
	for (const action of ACTIONS) {
		const entry = OPERATIONS[action.key];
		if (!entry) continue;
		const list = byResource.get(entry.resource) ?? [];
		list.push({ name: entry.operationName, value: entry.operation, action: entry.action, description: action.description });
		byResource.set(entry.resource, list);
	}
	// The default is each resource's first operation (computed, so the older lint rule cannot see it).
	return [...byResource].map(([resource, options]) => {
		const firstOperation = options[0].value;
		return {
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: { resource: [resource] } },
			options,
			default: firstOperation,
		};
	});
}

function actionProperties(action: SpecAction): INodeProperties[] {
	const entry = OPERATIONS[action.key];
	const show = { resource: [entry.resource], operation: [entry.operation] };
	const fields = action.fields as unknown as SpecField[];
	const top = fields.filter((field) => isTopLevel(action, field)).map((field) => ({ ...fieldProperty(field), displayOptions: { show } }));
	const extra = fields.filter((field) => !isTopLevel(action, field)).map((field) => fieldProperty(field));
	const notes: INodeProperties[] = action.pending
		? [{ displayName: 'Needs the Qwiktest API release with test authoring (POST /v1/tests)', name: `notice_${action.key}`, type: 'notice', default: '', displayOptions: { show } }]
		: [];
	const additional: INodeProperties[] = extra.length
		? [{ displayName: 'Additional Fields', name: 'additionalFields', type: 'collection', placeholder: 'Add Field', default: {}, displayOptions: { show }, options: extra.sort((a, b) => a.displayName.localeCompare(b.displayName)) }]
		: [];
	return [...notes, ...top, ...additional];
}

export const NODE_PROPERTIES: INodeProperties[] = [resourceProperty(), ...operationProperties(), ...ACTIONS.filter((action) => OPERATIONS[action.key]).flatMap(actionProperties)];
