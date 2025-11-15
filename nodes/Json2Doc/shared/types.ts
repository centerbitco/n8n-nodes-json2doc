export type Json2DocResource = 'file' | 'template' | 'job';

export type FileOperation = 'upload' | 'download' | 'generatePublicLink';
export type TemplateOperation = 'upload' | 'list' | 'get' | 'download';
export type JobOperation = 'createDocument' | 'fillTemplate' | 'list' | 'get' | 'validate';

export interface Json2DocCredentials {
	apiKey: string;
	baseUrl: string;
}
