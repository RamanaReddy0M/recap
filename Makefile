# recap frontend — common targets
# Usage: make [target]

.PHONY: install dev build lint preview clean env help docker-build docker-run docker-up docker-down docker-logs

# Default target
help:
	@echo "recap frontend — available targets:"
	@echo "  make install       - install dependencies"
	@echo "  make env           - copy env.example to .env.development"
	@echo "  make dev           - run dev server"
	@echo "  make build         - production build"
	@echo "  make lint          - run ESLint"
	@echo "  make preview       - preview production build"
	@echo "  make clean         - remove node_modules and build output"
	@echo ""
	@echo "Docker targets:"
	@echo "  make docker-build  - build Docker image"
	@echo "  make docker-run    - run Docker container"
	@echo "  make docker-up     - start with docker-compose"
	@echo "  make docker-down   - stop docker-compose"
	@echo "  make docker-logs   - view docker-compose logs"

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

# Docker targets
docker-build:
	docker build -t recap:latest .

docker-run:
	docker run -p 3000:80 recap:latest

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f
