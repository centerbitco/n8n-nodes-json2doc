import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IDataObject,
	Icon,
} from 'n8n-workflow';
import { NodeOperationError, sleep } from 'n8n-workflow';
import { resourceField } from './shared/descriptions';
import { fileDescription } from './resources/file';
import { templateDescription } from './resources/template';
import { jobDescription } from './resources/job';

export class Json2Doc implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Json2Doc',
		name: 'json2Doc',
		icon: { light: 'file:../../icons/json2doc.svg', dark: 'file:../../icons/json2doc.dark.svg' } as Icon,
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with Json2Doc API for document generation',
		defaults: {
			name: 'Json2Doc',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'json2DocApi',
				required: true,
			},
		],
		usableAsTool: true,
		properties: [
			resourceField,
			...fileDescription,
			...templateDescription,
			...jobDescription,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;
		//TODO CHANGE
		const baseUrl = 'https://api.json2doc.com';

		for (let i = 0; i < items.length; i++) {
			try {
				// FILE OPERATIONS
				if (resource === 'file') {
					if (operation === 'upload') {
						const binaryProperty = this.getNodeParameter('binaryProperty', i) as string;
						const ttlHours = this.getNodeParameter('ttlHours', i) as number;

						const binaryData = this.helpers.assertBinaryData(i, binaryProperty);
						const dataBuffer = await this.helpers.getBinaryDataBuffer(i, binaryProperty);

						const credentials = await this.getCredentials('json2DocApi');

						// eslint-disable-next-line @n8n/community-nodes/no-deprecated-workflow-functions
						const response = await this.helpers.request({
							method: 'POST',
							url: `${baseUrl}/api/v1/files/upload`,
							headers: {
								'x-api-key': credentials.apiKey as string,
							},
							formData: {
								file: {
									value: dataBuffer,
									options: {
										filename: binaryData.fileName || 'image.jpg',
										contentType: binaryData.mimeType,
									},
								},
								ttlHours: ttlHours.toString(),
							},
						});

						const responseData = typeof response === 'string' ? JSON.parse(response) : response;
						returnData.push({
							json: responseData.data || responseData,
							pairedItem: { item: i },
						});
					} else if (operation === 'download') {
						const fileId = this.getNodeParameter('fileId', i) as string;
						const binaryPropertyOutput = this.getNodeParameter('binaryPropertyOutput', i) as string;

						const credentials = await this.getCredentials('json2DocApi');
						const response = await this.helpers.httpRequest({
							method: 'GET',
							url: `${baseUrl}/api/v1/files/${fileId}/download`,
							headers: {
								'x-api-key': credentials.apiKey as string,
							},
							returnFullResponse: false,
							encoding: 'arraybuffer',
						});

						const binaryDataResult = await this.helpers.prepareBinaryData(
							response,
							`file-${fileId}`,
						);

						returnData.push({
							json: { fileId },
							binary: {
								[binaryPropertyOutput]: binaryDataResult,
							},
							pairedItem: { item: i },
						});
					} else if (operation === 'generatePublicLink') {
						const fileId = this.getNodeParameter('fileId', i) as string;

						const response = await this.helpers.httpRequestWithAuthentication.call(
							this,
							'json2DocApi',
							{
								method: 'POST',
								url: `${baseUrl}/api/v1/files/${fileId}/public-link`,
								json: true,
							},
						);

						const responseData = (response as IDataObject).data || response;
						returnData.push({
							json: responseData as IDataObject,
							pairedItem: { item: i },
						});
					}
				}

				// TEMPLATE OPERATIONS
				else if (resource === 'template') {
					if (operation === 'upload') {
						const binaryProperty = this.getNodeParameter('binaryProperty', i) as string;
						const templateName = this.getNodeParameter('templateName', i) as string;
						const description = this.getNodeParameter('description', i) as string;

						const binaryData = this.helpers.assertBinaryData(i, binaryProperty);
						const dataBuffer = await this.helpers.getBinaryDataBuffer(i, binaryProperty);

						const formDataObj: IDataObject = {
							file: {
								value: dataBuffer,
								options: {
									filename: binaryData.fileName || 'template.docx',
									contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
								},
							},
							name: templateName,
						};
						
						if (description) {
							formDataObj.description = description;
						}

						const credentials = await this.getCredentials('json2DocApi');

						// eslint-disable-next-line @n8n/community-nodes/no-deprecated-workflow-functions
						const response = await this.helpers.request({
							method: 'POST',
							url: `${baseUrl}/api/v1/templates`,
							headers: {
								'x-api-key': credentials.apiKey as string,
							},
							formData: formDataObj,
						});

						const responseData = typeof response === 'string' ? JSON.parse(response) : response;
						returnData.push({
							json: responseData.data || responseData,
							pairedItem: { item: i },
						});
					} else if (operation === 'list') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const qs: IDataObject = {
							page: 1,
							limit: returnAll ? 100 : (this.getNodeParameter('limit', i) as number),
							...(additionalFields.search && { search: additionalFields.search }),
							...(additionalFields.sortBy && { sortBy: additionalFields.sortBy }),
							...(additionalFields.sortOrder && { sortOrder: additionalFields.sortOrder }),
						};

						let responseData;
						if (returnAll) {
							let allTemplates: IDataObject[] = [];
							let hasNextPage = true;
							let currentPage = 1;

							while (hasNextPage) {
								const response = await this.helpers.httpRequestWithAuthentication.call(
									this,
									'json2DocApi',
									{
										method: 'GET',
										url: `${baseUrl}/api/v1/templates`,
										qs: { ...qs, page: currentPage },
										json: true,
									},
								);

								const data = (response as IDataObject).data as IDataObject;
								const templates = data.templates as IDataObject[];
								const pagination = data.pagination as IDataObject;

								allTemplates = allTemplates.concat(templates);
								hasNextPage = pagination.hasNextPage as boolean;
								currentPage++;
							}

							responseData = allTemplates;
						} else {
							const response = await this.helpers.httpRequestWithAuthentication.call(
								this,
								'json2DocApi',
								{
									method: 'GET',
									url: `${baseUrl}/api/v1/templates`,
									qs,
									json: true,
								},
							);

							const data = (response as IDataObject).data as IDataObject;
							responseData = data.templates;
						}

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(responseData as IDataObject[]),
							{ itemData: { item: i } },
						);
						returnData.push(...executionData);
					} else if (operation === 'get') {
						const templateId = this.getNodeParameter('templateId', i) as string;

						const response = await this.helpers.httpRequestWithAuthentication.call(
							this,
							'json2DocApi',
							{
								method: 'GET',
								url: `${baseUrl}/api/v1/templates/${templateId}`,
								json: true,
							},
						);

						const responseData = (response as IDataObject).data || response;
						returnData.push({
							json: responseData as IDataObject,
							pairedItem: { item: i },
						});
					} else if (operation === 'download') {
						const templateId = this.getNodeParameter('templateId', i) as string;
						const binaryPropertyOutput = this.getNodeParameter('binaryPropertyOutput', i) as string;

						const response = await this.helpers.httpRequestWithAuthentication.call(
							this,
							'json2DocApi',
							{
								method: 'GET',
								url: `${baseUrl}/api/v1/templates/${templateId}/download`,
								encoding: 'arraybuffer',
								json: false,
							},
						);

						const binaryData = await this.helpers.prepareBinaryData(
							response,
							`template-${templateId}.docx`,
							'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
						);

						returnData.push({
							json: { templateId },
							binary: {
								[binaryPropertyOutput]: binaryData,
							},
							pairedItem: { item: i },
						});
					}
				}

				// JOB OPERATIONS
				else if (resource === 'job') {
					if (operation === 'createDocument') {
						const documentConfigStr = this.getNodeParameter('documentConfig', i) as string;
						const documentConfig = typeof documentConfigStr === 'string'
							? JSON.parse(documentConfigStr)
							: documentConfigStr;

						const body = {
							type: 'document',
							config: documentConfig,
						};

						const response = await this.helpers.httpRequestWithAuthentication.call(
							this,
							'json2DocApi',
							{
								method: 'POST',
								url: `${baseUrl}/api/v1/jobs`,
								body,
								json: true,
							},
						);

						const responseData = (response as IDataObject).data || response;
						const waitForCompletion = this.getNodeParameter('waitForCompletion', i, false) as boolean;

						if (waitForCompletion) {
							const jobId = (responseData as IDataObject).jobId as string;
							const binaryPropertyOutput = this.getNodeParameter('binaryPropertyOutput', i) as string;

							// Wait 2 seconds before first check
							await sleep(2000);

							// Poll job status (max 10 times, every 2 seconds)
							let jobStatus = 'PENDING';
							let attempts = 0;
							const maxAttempts = 10;

							while (attempts < maxAttempts) {
								const statusResponse = await this.helpers.httpRequestWithAuthentication.call(
									this,
									'json2DocApi',
									{
										method: 'GET',
										url: `${baseUrl}/api/v1/jobs/${jobId}`,
										json: true,
									},
								);

								const jobData = (statusResponse as IDataObject).data as IDataObject;
								jobStatus = jobData.status as string;

								if (jobStatus === 'COMPLETED') {
									// Download the file
									const outputFileId = jobData.outputFileId as string;
									const downloadResponse = await this.helpers.httpRequestWithAuthentication.call(
										this,
										'json2DocApi',
										{
											method: 'GET',
											url: `${baseUrl}/api/v1/files/${outputFileId}/download`,
											encoding: 'arraybuffer',
											json: false,
										},
									);

									const binaryData = await this.helpers.prepareBinaryData(
										downloadResponse,
										`document-${jobId}`,
									);

									returnData.push({
										json: jobData,
										binary: {
											[binaryPropertyOutput]: binaryData,
										},
										pairedItem: { item: i },
									});
									break;
								} else if (jobStatus === 'FAILED' || jobStatus === 'CANCELLED') {
									throw new NodeOperationError(
									this.getNode(),
									`Job ${jobStatus.toLowerCase()}: ${jobData.errorMessage || 'No error message'}`,
									{ itemIndex: i },
								);
								}

								attempts++;
								if (attempts < maxAttempts) {
									await sleep(2000);
								}
							}

							if (attempts >= maxAttempts && jobStatus !== 'COMPLETED') {
								throw new NodeOperationError(
								this.getNode(),
								`Job timeout: Job did not complete within ${maxAttempts * 2} seconds. Current status: ${jobStatus}`,
								{ itemIndex: i },
							);
							}
						} else {
							returnData.push({
								json: responseData as IDataObject,
								pairedItem: { item: i },
							});
						}
					} else if (operation === 'fillTemplate') {
						const templateId = this.getNodeParameter('templateId', i) as string;
						const variablesMode = this.getNodeParameter('variablesMode', i) as string;
						const outputFilename = this.getNodeParameter('outputFilename', i) as string;
						const outputType = this.getNodeParameter('outputType', i) as string;

						let variables: IDataObject = {};

						if (variablesMode === 'json') {
							const templateVariablesStr = this.getNodeParameter('templateVariables', i) as string;
							variables = typeof templateVariablesStr === 'string'
								? JSON.parse(templateVariablesStr)
								: templateVariablesStr;
						} else {
							// UI mode - build variables from fixedCollection
							const variablesUi = this.getNodeParameter('variablesUi', i) as IDataObject;
							const variablesList = (variablesUi.variable as IDataObject[]) || [];

							for (const variable of variablesList) {
								const key = variable.key as string;
								const type = variable.type as string;

								if (type === 'text') {
									variables[key] = variable.textValue;
								} else if (type === 'image') {
									variables[key] = {
										type: 'image',
										src: variable.imageSrc,
										alt: variable.imageAlt || '',
										width: variable.imageWidth || 150,
										height: variable.imageHeight || 60,
									};
								} else if (type === 'table') {
									const tableDataStr = variable.tableData as string;
									variables[key] = {
										type: 'table',
										data: typeof tableDataStr === 'string' ? JSON.parse(tableDataStr) : tableDataStr,
									};
								} else if (type === 'list') {
									const listItemsStr = variable.listItems as string;
									variables[key] = {
										type: 'list',
										items: typeof listItemsStr === 'string' ? JSON.parse(listItemsStr) : listItemsStr,
									};
								}
							}
						}

						const body = {
							type: 'template',
							config: {
								templateId,
								variables,
								output: {
									filename: outputFilename,
									type: outputType,
								},
							},
						};

						const response = await this.helpers.httpRequestWithAuthentication.call(
							this,
							'json2DocApi',
							{
								method: 'POST',
								url: `${baseUrl}/api/v1/jobs`,
								body,
								json: true,
							},
						);

						const responseData = (response as IDataObject).data || response;
						const waitForCompletion = this.getNodeParameter('waitForCompletion', i, false) as boolean;

						if (waitForCompletion) {
							const jobId = (responseData as IDataObject).jobId as string;
							const binaryPropertyOutput = this.getNodeParameter('binaryPropertyOutput', i) as string;

							// Wait 2 seconds before first check
							await sleep(2000);

							// Poll job status (max 10 times, every 2 seconds)
							let jobStatus = 'PENDING';
							let attempts = 0;
							const maxAttempts = 10;

							while (attempts < maxAttempts) {
								const statusResponse = await this.helpers.httpRequestWithAuthentication.call(
									this,
									'json2DocApi',
									{
										method: 'GET',
										url: `${baseUrl}/api/v1/jobs/${jobId}`,
										json: true,
									},
								);

								const jobData = (statusResponse as IDataObject).data as IDataObject;
								jobStatus = jobData.status as string;

								if (jobStatus === 'COMPLETED') {
									// Download the file
									const outputFileId = jobData.outputFileId as string;
									const downloadResponse = await this.helpers.httpRequestWithAuthentication.call(
										this,
										'json2DocApi',
										{
											method: 'GET',
											url: `${baseUrl}/api/v1/files/${outputFileId}/download`,
											encoding: 'arraybuffer',
											json: false,
										},
									);

									const binaryData = await this.helpers.prepareBinaryData(
										downloadResponse,
										`${outputFilename}.${outputType}`,
									);

									returnData.push({
										json: jobData,
										binary: {
											[binaryPropertyOutput]: binaryData,
										},
										pairedItem: { item: i },
									});
									break;
								} else if (jobStatus === 'FAILED' || jobStatus === 'CANCELLED') {
									throw new NodeOperationError(
									this.getNode(),
									`Job ${jobStatus.toLowerCase()}: ${jobData.errorMessage || 'No error message'}`,
									{ itemIndex: i },
								);
								}

								attempts++;
								if (attempts < maxAttempts) {
									await sleep(2000);
								}
							}

							if (attempts >= maxAttempts && jobStatus !== 'COMPLETED') {
								throw new NodeOperationError(
								this.getNode(),
								`Job timeout: Job did not complete within ${maxAttempts * 2} seconds. Current status: ${jobStatus}`,
								{ itemIndex: i },
							);
							}
						} else {
							returnData.push({
								json: responseData as IDataObject,
								pairedItem: { item: i },
							});
						}
					} else if (operation === 'list') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

						const qs: IDataObject = {
							page: 1,
							limit: returnAll ? 100 : (this.getNodeParameter('limit', i) as number),
							...(additionalFields.status && { status: additionalFields.status }),
							...(additionalFields.sortBy && { sortBy: additionalFields.sortBy }),
							...(additionalFields.sortOrder && { sortOrder: additionalFields.sortOrder }),
						};

						let responseData;
						if (returnAll) {
							let allJobs: IDataObject[] = [];
							let hasNextPage = true;
							let currentPage = 1;

							while (hasNextPage) {
								const response = await this.helpers.httpRequestWithAuthentication.call(
									this,
									'json2DocApi',
									{
										method: 'GET',
										url: `${baseUrl}/api/v1/jobs`,
										qs: { ...qs, page: currentPage },
										json: true,
									},
								);

								const data = (response as IDataObject).data as IDataObject;
								const jobs = data.jobs as IDataObject[];
								const pagination = data.pagination as IDataObject;

								allJobs = allJobs.concat(jobs);
								hasNextPage = pagination.hasNextPage as boolean;
								currentPage++;
							}

							responseData = allJobs;
						} else {
							const response = await this.helpers.httpRequestWithAuthentication.call(
								this,
								'json2DocApi',
								{
									method: 'GET',
									url: `${baseUrl}/api/v1/jobs`,
									qs,
									json: true,
								},
							);

							const data = (response as IDataObject).data as IDataObject;
							responseData = data.jobs;
						}

						const executionData = this.helpers.constructExecutionMetaData(
							this.helpers.returnJsonArray(responseData as IDataObject[]),
							{ itemData: { item: i } },
						);
						returnData.push(...executionData);
					} else if (operation === 'get') {
						const jobId = this.getNodeParameter('jobId', i) as string;

						const response = await this.helpers.httpRequestWithAuthentication.call(
							this,
							'json2DocApi',
							{
								method: 'GET',
								url: `${baseUrl}/api/v1/jobs/${jobId}`,
								json: true,
							},
						);

						const responseData = (response as IDataObject).data || response;
						returnData.push({
							json: responseData as IDataObject,
							pairedItem: { item: i },
						});
					} else if (operation === 'validate') {
						const jobType = this.getNodeParameter('jobType', i) as string;
						const configStr = this.getNodeParameter('config', i) as string;
						const failOnError = this.getNodeParameter('failOnError', i) as boolean;
						const config = typeof configStr === 'string' ? JSON.parse(configStr) : configStr;

						const body = {
							type: jobType,
							config,
						};

						const response = await this.helpers.httpRequestWithAuthentication.call(
							this,
							'json2DocApi',
							{
								method: 'POST',
								url: `${baseUrl}/api/v1/jobs/validate`,
								body,
								json: true,
							},
						);

						const responseData = (response as IDataObject).data || response;
						
						// Check if validation failed and failOnError is enabled
						if (failOnError && responseData && (responseData as IDataObject).isValid === false) {
							throw new NodeOperationError(
								this.getNode(),
								`Validation failed: ${JSON.stringify((responseData as IDataObject).errors || 'Invalid configuration')}`,
								{ itemIndex: i }
							);
						}

						returnData.push({
							json: responseData as IDataObject,
							pairedItem: { item: i },
						});
					}
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error.message,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeOperationError(this.getNode(), error as Error, {
					itemIndex: i,
				});
			}
		}

		return [returnData];
	}
}
