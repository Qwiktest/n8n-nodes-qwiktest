/**
 * Starts a workflow when something happens in Qwiktest (REST hook): activating the workflow subscribes its webhook
 * URL for ONE event type (POST /v1/webhook-endpoints), deactivating removes it (DELETE, safe to repeat). Each event
 * arrives as the webhook body { id, type, created, mode, livemode, data }, checked against Qwiktest-Signature.
 */
import type {
	IDataObject,
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, type JsonObject } from 'n8n-workflow';
import { apiErrorMessage, errorStatus, qwiktestRequest } from '../shared/api';
import { verifySignature } from '../shared/signature';
import { SPEC } from '../shared/spec';

const CONTACT_EVENTS = SPEC.triggers.filter((trigger) => trigger.contact).map((trigger) => trigger.event);

type HookState = { endpointId?: string; secret?: string; event?: string };

export class QwiktestTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Qwiktest Trigger',
		name: 'qwiktestTrigger',
		icon: { light: 'file:qwiktest.svg', dark: 'file:qwiktest.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description: 'Starts the workflow when a Qwiktest event happens (results, enrolments, registrations, orders)',
		defaults: { name: 'Qwiktest Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'qwiktestApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [
			{
				displayName: 'Your n8n address must be https on a domain listed in Qwiktest → Developers → Allowed domains',
				name: 'domainNotice',
				type: 'notice',
				default: '',
			},
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				required: true,
				default: 'attempt.submitted',
				options: SPEC.triggers.map((trigger) => ({ name: trigger.label, value: trigger.event, description: trigger.description })),
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Include Names, Emails and Phones',
						name: 'includeContact',
						type: 'boolean',
						default: false,
						description: `Whether to add the student's contact. ${SPEC.contact_help} Only for ${CONTACT_EVENTS.join(', ')}.`,
					},
					{
						displayName: 'Skip Signature Check',
						name: 'skipSignature',
						type: 'boolean',
						default: false,
						description: 'Whether to accept calls without a valid Qwiktest-Signature (not recommended)',
					},
				],
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const state = this.getWorkflowStaticData('node') as HookState;
				if (!state.endpointId) return false;
				try {
					await qwiktestRequest(this, 'GET', `/v1/webhook-endpoints/${encodeURIComponent(state.endpointId)}`);
					return state.event === this.getNodeParameter('event');
				} catch (error) {
					if (errorStatus(error) === 404) {
						delete state.endpointId;
						delete state.secret;
						return false;
					}
					throw new NodeApiError(this.getNode(), error as JsonObject);
				}
			},
			async create(this: IHookFunctions): Promise<boolean> {
				const event = this.getNodeParameter('event') as string;
				const body: IDataObject = { url: this.getNodeWebhookUrl('default'), events: [event] };
				const options = this.getNodeParameter('options', {}) as { includeContact?: boolean };
				if ((CONTACT_EVENTS as readonly string[]).includes(event) && options.includeContact === true) body.include_contact = true;
				let reply: { endpoint_id?: string; secret?: string };
				try {
					reply = (await qwiktestRequest(this, 'POST', '/v1/webhook-endpoints', { body })) as typeof reply;
				} catch (error) {
					const message = apiErrorMessage(error);
					throw new NodeApiError(this.getNode(), error as JsonObject, message ? { message } : {});
				}
				const state = this.getWorkflowStaticData('node') as HookState;
				state.endpointId = reply.endpoint_id;
				state.secret = reply.secret;
				state.event = event;
				return true;
			},
			async delete(this: IHookFunctions): Promise<boolean> {
				const state = this.getWorkflowStaticData('node') as HookState;
				if (state.endpointId) {
					try {
						await qwiktestRequest(this, 'DELETE', `/v1/webhook-endpoints/${encodeURIComponent(state.endpointId)}`);
					} catch (error) {
						const status = errorStatus(error);
						// 404: the endpoint is already gone (removed in Qwiktest, or an earlier delete), which is what we want.
						if (status !== 404) {
							// Keep the stored id so the next deactivation tries again, and say why it stopped.
							this.logger.warn(
								`Qwiktest Trigger could not remove webhook endpoint ${state.endpointId} (HTTP ${status ?? 'no response'})`,
							);
							const message = apiErrorMessage(error);
							throw new NodeApiError(this.getNode(), error as JsonObject, message ? { message } : {});
						}
					}
				}
				delete state.endpointId;
				delete state.secret;
				delete state.event;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const request = this.getRequestObject() as unknown as { rawBody?: Buffer | string; body?: unknown };
		const envelope = this.getBodyData() as IDataObject;
		const state = this.getWorkflowStaticData('node') as HookState;
		const options = this.getNodeParameter('options', {}) as { skipSignature?: boolean };
		if (options.skipSignature !== true) {
			// The signature covers the exact bytes we sent. n8n keeps them as rawBody; only when it is missing (older
			// versions) do we fall back to re-serialising the parsed body, which matches our compact JSON.
			const raw = request.rawBody !== undefined ? request.rawBody.toString() : JSON.stringify(request.body ?? envelope);
			const header = this.getHeaderData()['qwiktest-signature'] as string | undefined;
			if (!verifySignature(raw, header, state.secret ?? '')) {
				this.getResponseObject().status(401).send('Invalid Qwiktest-Signature').end();
				return { noWebhookResponse: true };
			}
		}
		if (envelope?.type !== this.getNodeParameter('event')) return { webhookResponse: 'ignored' };
		return { workflowData: [[{ json: envelope }]] };
	}
}
