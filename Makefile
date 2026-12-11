.PHONY: help start stop build clean test lint typecheck migrate seed logs exec

help:
	@echo "Mapromet — Comandos estandar del workspace:"
	@echo "  make start     - Levanta PostgreSQL, customers-service y catalog-service"
	@echo "  make stop      - Detiene todos los contenedores"
	@echo "  make build     - Construye imagenes Docker de customers-service y catalog-service"
	@echo "  make clean     - Detiene y elimina volumenes locales"
	@echo "  make test      - Ejecuta pruebas de ambos microservicios"
	@echo "  make lint      - Ejecuta ESLint y Prettier en ambos microservicios"
	@echo "  make typecheck - Verifica TypeScript en ambos microservicios"
	@echo "  make migrate   - Aplica migraciones Prisma en ambos contenedores"
	@echo "  make seed      - Ejecuta seeds en ambos contenedores (NODE_ENV=development)"
	@echo "  make logs      - Sigue los logs de los servicios"

start:
	docker compose up --build -d

stop:
	docker compose down

build:
	docker compose build

clean:
	docker compose down -v --remove-orphans

test:
	$(MAKE) -C services/customers-service test
	$(MAKE) -C services/catalog-service test

lint:
	$(MAKE) -C services/customers-service lint
	$(MAKE) -C services/catalog-service lint

typecheck:
	$(MAKE) -C services/customers-service typecheck
	$(MAKE) -C services/catalog-service typecheck

migrate:
	docker compose exec customers-service npx prisma migrate deploy
	docker compose exec catalog-service npx prisma migrate deploy

seed:
	docker compose exec -e NODE_ENV=development customers-service npm run prisma:seed
	docker compose exec -e NODE_ENV=development catalog-service npm run prisma:seed

logs:
	docker compose logs -f

exec:
	@echo "Usa 'make -C services/customers-service exec' o 'make -C services/catalog-service exec'"
