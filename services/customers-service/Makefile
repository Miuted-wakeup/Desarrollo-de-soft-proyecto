.PHONY: help start start-dev stop build clean test lint typecheck migrate seed logs exec docker-test docker-lint

SERVICE_NAME := customers-service
CONTAINER_NAME := mapromet-customers-service-local
DEV_CONTAINER_NAME := mapromet-customers-service-dev
IMAGE_NAME := mapromet/customers-service:dev

help:
	@echo "Comandos disponibles para $(SERVICE_NAME):"
	@echo "  make start       - Levanta PostgreSQL y $(SERVICE_NAME) en contenedores"
	@echo "  make start-dev   - Levanta PostgreSQL y $(SERVICE_NAME) con hot-reload en Docker"
	@echo "  make stop        - Detiene los contenedores del servicio"
	@echo "  make build       - Construye la imagen Docker multi-stage"
	@echo "  make clean       - Elimina contenedores, volumenes e imagen local"
	@echo "  make test        - Ejecuta pruebas unitarias e integracion"
	@echo "  make lint        - Ejecuta ESLint y Prettier check"
	@echo "  make typecheck   - Verifica tipos TypeScript"
	@echo "  make migrate     - Aplica migraciones Prisma dentro del contenedor"
	@echo "  make seed        - Carga datos de prueba (solo entornos no productivos)"
	@echo "  make logs        - Muestra logs del contenedor"
	@echo "  make exec        - Abre shell sh dentro del contenedor"
	@echo "  make docker-test - Ejecuta pruebas dentro de node:22-alpine (sin Node en host)"
	@echo "  make docker-lint - Ejecuta lint y format:check dentro de node:22-alpine"

start:
	docker compose up --build -d

start-dev:
	docker compose --profile dev up -d customers-db customers-service-dev

stop:
	docker compose --profile dev down

build:
	docker build -t $(IMAGE_NAME) .

clean:
	docker compose --profile dev down -v --remove-orphans
	-docker rmi $(IMAGE_NAME)

test:
	npm test

lint:
	npm run lint && npm run format:check

typecheck:
	npm run typecheck

migrate:
	docker compose exec $(SERVICE_NAME) npx prisma migrate deploy

seed:
	npm run prisma:seed

logs:
	docker compose logs -f $(SERVICE_NAME)

exec:
	docker exec -it $(CONTAINER_NAME) sh

docker-test:
	docker run --rm -v "$(CURDIR):/app" -w /app node:22-alpine sh -c "npm ci && npm run prisma:generate && npm test"

docker-lint:
	docker run --rm -v "$(CURDIR):/app" -w /app node:22-alpine sh -c "npm ci && npm run lint && npm run format:check && npm run typecheck"
