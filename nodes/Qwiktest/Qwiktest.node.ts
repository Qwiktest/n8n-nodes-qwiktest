import {
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type ILoadOptionsFunctions,
	type INodeExecutionData,
	type INodePropertyOptions,
	type INodeType,
	type INodeTypeDescription,
	type JsonObject,
} from 'n8n-workflow';
import { apiErrorMessage, errorStatus, qwiktestRequest } from '../shared/api';
import { buildRequest, getAtPath, shapeOutput } from '../shared/request';
import { SPEC } from '../shared/spec';
import { NODE_PROPERTIES, actionFor, isTopLevel } from './description';

/** n8n date pickers can give a time without a zone; the API needs one (UTC is assumed). */
function withZone(value: unknown): unknown {
	if (typeof value !== 'string' || value.trim() === '') return value;
	return /([zZ]|[+-]\d\d:?\d\d)$/.test(value.trim()) ? value.trim() : `${value.trim()}Z`;
}

async function listOptions(ctx: ILoadOptionsFunctions, key: 'tests' | 'series' | 'groups'): Promise<INodePropertyOptions[]> {
	const source = SPEC.dynamic[key];
	try {
		const reply = await qwiktestRequest(ctx, 'GET', source.path, { query: { ...source.query } });
		const list = getAtPath(reply, source.list);
		const rows = Array.isArray(list) ? (list as IDataObject[]) : [];
		return rows.map((row) => ({ name: String(row[source.label] ?? row[source.value]), value: String(row[source.value]) }));
	} catch (error) {
		// Test series need the API release with authoring; until then (404) the list is just empty.
		if (errorStatus(error) === 404) return [];
		throw new NodeApiError(ctx.getNode(), error as JsonObject);
	}
}

export class Qwiktest implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Qwiktest',
		name: 'qwiktest',
		icon: { light: 'file:qwiktest.svg', dark: 'file:qwiktest.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Enrol students, create login links and tests, and find results in Qwiktest',
		defaults: { name: 'Qwiktest' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'qwiktestApi', required: true }],
		properties: NODE_PROPERTIES,
	};

	methods = {
		loadOptions: {
			async getTests(this: ILoadOptionsFunctions) {
				return listOptions(this, 'tests');
			},
			async getSeries(this: ILoadOptionsFunctions) {
				return listOptions(this, 'series');
			},
			async getGroups(this: ILoadOptionsFunctions) {
				return listOptions(this, 'groups');
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const out: INodeExecutionData[] = [];
		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const action = actionFor(resource, operation);
				if (!action) throw new NodeOperationError(this.getNode(), `Unknown operation ${resource} → ${operation}`, { itemIndex: i });
				const input: Record<string, unknown> = {};
				for (const field of action.fields) {
					if (isTopLevel(action, field)) input[field.key] = this.getNodeParameter(field.key, i, '');
				}
				const hasExtra = action.fields.some((field) => !isTopLevel(action, field));
				Object.assign(input, hasExtra ? (this.getNodeParameter('additionalFields', i, {}) as IDataObject) : {});
				for (const field of action.fields) if (field.type === 'datetime') input[field.key] = withZone(input[field.key]);

				let request;
				try {
					request = buildRequest(action, input);
				} catch (error) {
					throw new NodeOperationError(this.getNode(), (error as Error).message, { itemIndex: i });
				}
				let reply: unknown;
				try {
					reply = await qwiktestRequest(this, request.method, request.path, { query: request.query, body: request.body });
				} catch (error) {
					const message = apiErrorMessage(error);
					throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i, ...(message ? { message } : {}) });
				}
				let shaped: unknown;
				try {
					shaped = shapeOutput(action.output, reply);
				} catch (error) {
					throw new NodeOperationError(this.getNode(), (error as Error).message, { itemIndex: i });
				}
				const rows = Array.isArray(shaped) ? shaped : [shaped];
				for (const row of rows) out.push({ json: row as IDataObject, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					out.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				// Both constructors hand back an error that is already of their kind.
				if (error instanceof NodeApiError) throw new NodeApiError(this.getNode(), error as unknown as JsonObject);
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}
		return [out];
	}
}
