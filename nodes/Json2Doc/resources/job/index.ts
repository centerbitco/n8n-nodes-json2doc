import type { INodeProperties } from 'n8n-workflow';

const showOnlyForJob = {
	resource: ['job'],
};

export const jobDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForJob,
		},
		options: [
			{
				name: 'Create Document',
				value: 'createDocument',
				description: 'Create a new document from JSON configuration',
				action: 'Create a document',
			},
			{
				name: 'Fill Template',
				value: 'fillTemplate',
				description: 'Fill a template with variables',
				action: 'Fill a template',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get job details',
				action: 'Get job details',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all jobs',
				action: 'List jobs',
			},
			{
				name: 'Validate',
				value: 'validate',
				description: 'Validate job configuration',
				action: 'Validate job configuration',
			},
		],
		default: 'createDocument',
	},
	// Create Document fields
	{
		displayName: 'Document Configuration',
		name: 'documentConfig',
		type: 'json',
		default: '{}',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['createDocument'],
			},
		},
		description: 'JSON configuration for the document (see Json2Doc API documentation)',
	},
	{
		displayName: 'Wait for Completion',
		name: 'waitForCompletion',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['createDocument'],
			},
		},
		description: 'Whether to wait for the job to complete and automatically download the result',
	},
	{
		displayName: 'Download Binary Property',
		name: 'binaryPropertyOutput',
		type: 'string',
		default: 'data',
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['createDocument'],
				waitForCompletion: [true],
			},
		},
		description: 'Name of the binary property to store the downloaded file',
	},
	// Fill Template fields
	{
		displayName: 'Template ID',
		name: 'templateId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
			},
		},
		description: 'The ID of the template to fill',
	},
	{
		displayName: 'Variables Input Mode',
		name: 'variablesMode',
		type: 'options',
		options: [
			{
				name: 'JSON',
				value: 'json',
				description: 'Provide variables as JSON object',
			},
			{
				name: 'UI',
				value: 'ui',
				description: 'Define variables using the UI',
			},
		],
		default: 'json',
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
			},
		},
		description: 'How to provide the template variables',
	},
	{
		displayName: 'Template Variables (JSON)',
		name: 'templateVariables',
		type: 'json',
		default: '{}',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
				variablesMode: ['json'],
			},
		},
		description: 'JSON object with variables to fill in the template (only the variables object, not the full config)',
	},
	{
		displayName: 'Variables',
		name: 'variablesUi',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: true,
		},
		default: {},
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
				variablesMode: ['ui'],
			},
		},
		options: [
			{
				name: 'variable',
				displayName: 'Variable',
				values: [
					{
						displayName: 'Image Alt Text',
						name: 'imageAlt',
						type: 'string',
						default: '',
						displayOptions: {
							show: {
								type: ['image'],
							},
						},
						description: 'Alternative text for the image',
					},
					{
						displayName: 'Image Height',
						name: 'imageHeight',
						type: 'number',
						default: 60,
						displayOptions: {
							show: {
								type: ['image'],
							},
						},
						description: 'Image height in pixels',
					},
					{
						displayName: 'Image Source',
						name: 'imageSrc',
						type: 'string',
						default: '',
						displayOptions: {
							show: {
								type: ['image'],
							},
						},
						description: 'Image source path (e.g., /input/user123/image.jpg)',
					},
					{
						displayName: 'Image Width',
						name: 'imageWidth',
						type: 'number',
						default: 150,
						displayOptions: {
							show: {
								type: ['image'],
							},
						},
						description: 'Image width in pixels',
					},
					{
						displayName: 'Key',
						name: 'key',
						type: 'string',
						default: '',
						required: true,
						description: 'Variable name (placeholder in template)',
					},
					{
						displayName: 'List Items (JSON)',
						name: 'listItems',
						type: 'json',
						default: '[]',
						displayOptions: {
							show: {
								type: ['list'],
							},
						},
						description: 'Array of strings for list items',
					},
					{
						displayName: 'Table Data (JSON)',
						name: 'tableData',
						type: 'json',
						default: '[]',
						displayOptions: {
							show: {
								type: ['table'],
							},
						},
						description: 'Array of objects representing table rows',
					},
					{
						displayName: 'Type',
						name: 'type',
						type: 'options',
						options: [
							{
								name: 'Text',
								value: 'text',
							},
							{
								name: 'Image',
								value: 'image',
							},
							{
								name: 'Table',
								value: 'table',
							},
							{
								name: 'List',
								value: 'list',
							},
						],
						default: 'text',
						description: 'Type of the variable',
					},
					{
						displayName: 'Value (Text)',
						name: 'textValue',
						type: 'string',
						default: '',
						displayOptions: {
							show: {
								type: ['text'],
							},
						},
						description: 'Text value',
					},
				],
			},
		],
		description: 'Template variables defined via UI',
	},
	{
		displayName: 'Output Filename',
		name: 'outputFilename',
		type: 'string',
		default: 'document',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
			},
		},
		description: 'Filename for the generated document (without extension)',
	},
	{
		displayName: 'Output Type',
		name: 'outputType',
		type: 'options',
		options: [
			{
				name: 'DOCX',
				value: 'docx',
			},
			{
				name: 'PDF',
				value: 'pdf',
			},
		],
		default: 'docx',
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
			},
		},
		description: 'Output file format',
	},
	{
		displayName: 'Wait for Completion',
		name: 'waitForCompletion',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
			},
		},
		description: 'Whether to wait for the job to complete and automatically download the result',
	},
	{
		displayName: 'Download Binary Property',
		name: 'binaryPropertyOutput',
		type: 'string',
		default: 'data',
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['fillTemplate'],
				waitForCompletion: [true],
			},
		},
		description: 'Name of the binary property to store the downloaded file',
	},
	// List fields
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['list'],
			},
		},
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		default: 50,
		typeOptions: {
			minValue: 1,
			maxValue: 100,
		},
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['list'],
				returnAll: [false],
			},
		},
		description: 'Max number of results to return',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{
						name: 'Cancelled',
						value: 'CANCELLED',
					},
					{
						name: 'Completed',
						value: 'COMPLETED',
					},
					{
						name: 'Failed',
						value: 'FAILED',
					},
					{
						name: 'Pending',
						value: 'PENDING',
					},
					{
						name: 'Processing',
						value: 'PROCESSING',
					},
				],
				default: 'PENDING',
				description: 'Filter by job status',
			},
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'options',
				options: [
					{
						name: 'Created At',
						value: 'createdAt',
					},
					{
						name: 'Updated At',
						value: 'updatedAt',
					},
					{
						name: 'Started At',
						value: 'startedAt',
					},
					{
						name: 'Completed At',
						value: 'completedAt',
					},
				],
				default: 'createdAt',
				description: 'Field to sort by',
			},
			{
				displayName: 'Sort Order',
				name: 'sortOrder',
				type: 'options',
				options: [
					{
						name: 'Ascending',
						value: 'asc',
					},
					{
						name: 'Descending',
						value: 'desc',
					},
				],
				default: 'desc',
			},
		],
	},
	// Get field
	{
		displayName: 'Job ID',
		name: 'jobId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['get'],
			},
		},
		description: 'The ID of the job',
	},
	// Validate fields
	{
		displayName: 'Job Type',
		name: 'jobType',
		type: 'options',
		options: [
			{
				name: 'Document',
				value: 'document',
			},
			{
				name: 'Template',
				value: 'template',
			},
		],
		default: 'document',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['validate'],
			},
		},
		description: 'Type of job to validate',
	},
	{
		displayName: 'Configuration',
		name: 'config',
		type: 'json',
		default: '{}',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['validate'],
			},
		},
		description: 'JSON configuration to validate',
	},
	{
		displayName: 'Fail on Error',
		name: 'failOnError',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				...showOnlyForJob,
				operation: ['validate'],
			},
		},
		description: 'Whether to throw an error if the validation fails (isValid: false). If disabled, the validation response will be returned normally.',
	},
];
