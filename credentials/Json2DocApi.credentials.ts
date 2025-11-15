import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class Json2DocApi implements ICredentialType {
	name = 'json2DocApi';

	displayName = 'Json2Doc API';

	icon: Icon = { light: 'file:../icons/json2doc.svg', dark: 'file:../icons/json2doc.dark.svg' };

	documentationUrl = 'https://docs.json2doc.com';

	properties: INodeProperties[] = [
		{
			displayName: 'Generate your API key with full access on your dashboard at: https://app.json2doc.com',
			name: 'notice',
			type: 'notice',
			default: '',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'mk_xxxxxxxxxxxxxxxxxxxxxxxx',
			description: 'Your Json2Doc API key with full access',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.json2doc.com',
			url: '/api/v1/files',
			method: 'GET',
		},
	};
}
