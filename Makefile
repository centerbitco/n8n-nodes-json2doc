.PHONY: help build install link unlink dev clean restart

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

build: ## Build the node
	@echo "Building n8n-nodes-json2doc..."
	npm run build

install: build ## Build and install node to global n8n
	@echo "Installing node to ~/.n8n/custom/..."
	@mkdir -p ~/.n8n/custom
	@cd ~/.n8n/custom && npm install --save file:$(PWD)
	@echo "✓ Node installed to ~/.n8n/custom/node_modules/n8n-nodes-json2doc"
	@echo "⚠️  Restart n8n to load changes: make restart"

link: build ## Build and create symlink (alternative to install)
	@echo "Creating symlink with npm link..."
	npm link
	@echo "✓ Node linked globally"
	@echo "⚠️  Restart n8n to load changes"

unlink: ## Remove npm link
	@echo "Removing npm link..."
	npm unlink -g n8n-nodes-json2doc
	@echo "✓ Node unlinked"

dev: ## Build and install in watch mode
	@echo "Starting development mode..."
	@echo "Building and installing node..."
	@make install
	@echo ""
	@echo "Watching for changes (Ctrl+C to stop)..."
	@npm run build:watch &
	@BUILD_PID=$$!; \
	fswatch -o nodes/ credentials/ | while read event; do \
		echo "Changes detected, rebuilding..."; \
		make install; \
	done; \
	kill $$BUILD_PID 2>/dev/null || true

restart: ## Show restart command for n8n
	@echo "To restart your n8n instance, run:"
	@echo "  pkill -f 'n8n' && n8n start &"
	@echo ""
	@echo "Or if running in terminal:"
	@echo "  Stop with Ctrl+C, then run: n8n start"

clean: ## Clean build artifacts and installed node
	@echo "Cleaning build artifacts..."
	@rm -rf dist
	@cd ~/.n8n/custom && npm uninstall n8n-nodes-json2doc 2>/dev/null || true
	@echo "✓ Cleaned"

update: install restart ## Build, install and show restart command
	@echo ""
	@echo "✓ Node updated! Please restart n8n."
