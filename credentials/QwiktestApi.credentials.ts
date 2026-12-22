import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class QwiktestApi implements ICredentialType {
	name = 'qwiktestApi';

	displayName = 'Qwiktest API';

	documentationUrl = 'https://qwiktest.in/developers';

	icon = { light: 'file:qwiktest.svg', dark: 'file:qwiktest.dark.svg' } as const;

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Qwiktest → Developers → API keys → New key. Live keys (qt_live_…) need Pro or above; sandbox keys (qt_test_…) work on every plan and see only the sample tests.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://open.qwiktest.in',
			description: 'Leave as is',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};

	test: ICredentialTestRequest = {
		request: { baseURL: '={{$credentials.baseUrl}}', url: '/v1/me', method: 'GET' },
	};
}
