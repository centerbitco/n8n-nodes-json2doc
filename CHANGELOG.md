# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2025-11-17

### Added
- Wait for Completion option for Create Document and Fill Template jobs, polling job status in the background and automatically downloading the resulting document when the job completes

### Changed
- Improved Fill Template UI variable editor to show type-specific fields (Text, Image, Table, List) only when the corresponding type is selected
- Updated file and template uploads to use the n8n-compatible multipart/form-data handling with `helpers.request` and `formData` to avoid 400 errors
- Refined error handling and polling to use `NodeOperationError` and `sleep`-based retries, and cleaned up lint issues so `npm run lint` passes without errors

## [0.1.0] - 2024-11-15

### Added
- Initial release of n8n-nodes-json2doc
- Single consolidated Json2Doc node with resource-based operations
- **File Operations**:
  - Upload image files with TTL support
  - Download files by ID
  - Generate public download links
- **Template Operations**:
  - Upload DOCX templates
  - List templates with pagination and search
  - Get template details
  - Download template files
- **Job Operations**:
  - Create documents from JSON configuration
  - Fill templates with variables (JSON and UI modes)
  - List jobs with filtering and pagination
  - Get job details
  - Validate job configurations with optional fail-on-error
- API Key authentication with hardcoded base URL
- Comprehensive error handling and validation
- Support for multipart/form-data uploads
- UI mode for template variables with support for:
  - Text variables
  - Image variables (with src, alt, width, height)
  - Table variables (JSON data)
  - List variables (JSON items)
- Separate output filename and type fields for template filling
- Development workflow with Makefile for easy local testing

### Technical Details
- Built with TypeScript
- Follows n8n community node best practices
- Modular code structure with resources and shared utilities
- FormData support for proper file uploads
