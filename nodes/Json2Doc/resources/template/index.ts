import type { INodeProperties } from 'n8n-workflow';

const showOnlyForTemplate = {
	resource: ['template'],
};

export const templateDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForTemplate,
		},
		options: [
			{
				name: 'Upload',
				value: 'upload',
				description: 'Upload a new DOCX template',
				action: 'Upload a template',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all templates',
				action: 'List templates',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get template details',
				action: 'Get template details',
			},
			{
				name: 'Download',
				value: 'download',
				description: 'Download template file',
				action: 'Download template file',
			},
		],
		default: 'list',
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
				...showOnlyForTemplate,
				operation: ['upload'],
			},
		},
		description: 'Name of the binary property containing the DOCX template file',
	},
	{
		displayName: 'Template Name',
		name: 'templateName',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForTemplate,
				operation: ['upload'],
			},
		},
		description: 'Name for the template',
	},
	{
		displayName: 'Description',
		name: 'description',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				...showOnlyForTemplate,
				operation: ['upload'],
			},
		},
		description: 'Optional description for the template',
	},
	// List fields
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				...showOnlyForTemplate,
				operation: ['list'],
			},
		},
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		default: 20,
		typeOptions: {
			minValue: 1,
			maxValue: 100,
		},
		displayOptions: {
			show: {
				...showOnlyForTemplate,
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
				...showOnlyForTemplate,
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				description: 'Search term to filter templates by name, description, or filename',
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
						name: 'Name',
						value: 'name',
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
				description: 'Sort order',
			},
		],
	},
	// Get and Download fields
	{
		displayName: 'Template ID',
		name: 'templateId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForTemplate,
				operation: ['get', 'download'],
			},
		},
		description: 'The ID of the template',
	},
	{
		displayName: 'Binary Property Name',
		name: 'binaryPropertyOutput',
		type: 'string',
		default: 'data',
		required: true,
		displayOptions: {
			show: {
				...showOnlyForTemplate,
				operation: ['download'],
			},
		},
		description: 'Name of the binary property to store the downloaded template file',
	},
];
