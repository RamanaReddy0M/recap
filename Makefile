# recap frontend — common targets
# Usage: make [target]

.PHONY: install dev build lint preview clean env help

# Default target
help:
	@echo "recap frontend — available targets:"
	@echo "  make install   - install dependencies"
	@echo "  make env       - copy env.example to .env.development"
	@echo "  make dev       - run dev server"
	@echo "  make build     - production build"
	@echo "  make lint      - run ESLint"
	@echo "  make preview   - preview production build"
	@echo "  make clean     - remove node_modules and build output"

install:
	npm install

env:
	@if [ ! -f .env.development ]; then cp env.example .env.development && echo "Created .env.development"; else echo ".env.development already exists"; fi

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

preview:
	npm run preview

clean:
	rm -rf node_modules dist .tmp
