import type { INodeProperties } from 'n8n-workflow';

export const resourceField: INodeProperties = {
	displayName: 'Resource',
	name: 'resource',
	type: 'options',
	noDataExpression: true,
	options: [
		{
			name: 'File',
			value: 'file',
		},
		{
			name: 'Template',
			value: 'template',
		},
		{
			name: 'Job',
			value: 'job',
		},
	],
	default: 'file',
};
