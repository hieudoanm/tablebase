# tablebase — CSV & SQLite toolkit
# Common tasks: make help

CARGO ?= cargo
TABLEBASE ?= $(CARGO) run --release -p tablebase-cli --

.PHONY: help build release cli test lint fmt fmt-check clippy ci \
        landing extensions clean install

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*?## "}; {printf "  %-12s %s\n", $$1, $$2}'

build: ## Debug build (workspace)
	$(CARGO) build

release: ## Release build of the tablebase CLI
	$(CARGO) build --release -p tablebase-cli

cli: release ## Build + smoke-test the CLI
	./target/release/tablebase --help
	./target/release/tablebase csv --help
	./target/release/tablebase sqlite --help

landing: ## Build the landing site (Next.js static export) → packages/landing/out
	pnpm -C packages/landing install --frozen-lockfile
	pnpm -C packages/landing build

test: ## Run workspace tests + landing vitest
	$(CARGO) test --workspace
	pnpm -C packages/landing test

lint: clippy ## Alias for clippy

clippy: ## Clippy with warnings denied
	$(CARGO) clippy --workspace --all-targets -- -D warnings

fmt: ## Format all Rust code
	$(CARGO) fmt

fmt-check: ## Verify formatting (CI check)
	$(CARGO) fmt --check

extensions: ## Build all three editor extensions
	pnpm -C packages/extensions/editors/vscode build
	$(MAKE) -C packages/extensions/editors/zed build
	$(MAKE) -C packages/extensions/editors/jetbrains buildPlugin

ci: ## Reproduce the CI flow locally (./scripts/ci.sh)
	./scripts/ci.sh

install: release ## Install tablebase to ~/.local/bin
	cp target/release/tablebase $${HOME}/.local/bin/tablebase

clean: ## Remove build outputs
	$(CARGO) clean
	rm -rf packages/landing/out packages/landing/.next
