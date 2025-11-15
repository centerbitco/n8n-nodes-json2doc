import type { INodeProperties } from 'n8n-workflow';

const showOnlyForFile = {
	resource: ['file'],
};

export const fileDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForFile,
		},
		options: [
			{
				name: 'Upload Image',
				value: 'upload',
				description: 'Upload an image file',
				action: 'Upload an image',
			},
			{
				name: 'Download',
				value: 'download',
				description: 'Download a file by ID',
				action: 'Download a file by ID',
			},
			{
				name: 'Generate Public Link',
				value: 'generatePublicLink',
				description: 'Generate a public download link for a file',
				action: 'Generate public download link',
			},
		],
		default: 'upload',
	},
	// Upload fields
	{
		displayName: 'Binary Property',
		name: 'binaryProperty',
		type: 'string',
		default: 'data',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForFile,
				operation: ['upload'],
			},
		},
		description: 'Name of the binary property containing the image file to upload',
	},
	{
		displayName: 'TTL Hours',
		name: 'ttlHours',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
			maxValue: 48,
		},
		displayOptions: {
			show: {
				...showOnlyForFile,
				operation: ['upload'],
			},
		},
		description: 'Time to live in hours (1-48). File will be automatically deleted after this period.',
	},
	// Download and Generate Public Link fields
	{
		displayName: 'File ID',
		name: 'fileId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForFile,
				operation: ['download', 'generatePublicLink'],
			},
		},
		description: 'The ID of the file',
	},
	{
		displayName: 'Binary Property Name',
		name: 'binaryPropertyOutput',
		type: 'string',
		default: 'data',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForFile,
				operation: ['download'],
			},
		},
		description: 'Name of the binary property to store the downloaded file',
	},
];
