.PHONY: install dev test build db-up db-down migrate seed
install:
	npm install
db-up:
	docker compose up -d orders-db
db-down:
	docker compose down
migrate:
	npx prisma migrate dev
seed:
	npm run seed
dev:
	npm run dev
test:
	npm test
build:
	npm run build
