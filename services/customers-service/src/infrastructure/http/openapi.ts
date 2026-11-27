export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Mapromet — Customers Service API",
    version: "0.1.0",
    description:
      "Microservicio de Clientes del Portal de Clientes Mapromet (ADR-001 a ADR-004). Implementa QRY-CLI-01 (GetCustomerProfile) garantizando aislamiento por identidad autenticada (RF-02, JS-02, RNF-07).",
  },
  servers: [
    {
      url: "http://localhost:3002",
      description: "Desarrollo local",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "JWT emitido por Auth Service con claims { sub: <usuario_id UUID>, role: 'cliente' }",
      },
    },
    schemas: {
      CustomerAddress: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          direccion: { type: "string", example: "Calle 15 # 32-45 Zona Industrial" },
          ciudad: { type: "string", example: "Yumbo" },
          departamento: { type: "string", nullable: true, example: "Valle del Cauca" },
          pais: { type: "string", example: "Colombia" },
          esPrincipal: { type: "boolean", example: true },
        },
        required: ["id", "direccion", "ciudad", "departamento", "pais", "esPrincipal"],
      },
      CustomerProfile: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          usuarioId: { type: "string", format: "uuid" },
          razonSocial: { type: "string", example: "Envases Industriales del Valle S.A.S." },
          nit: { type: "string", example: "900123456-7" },
          nombreContacto: { type: "string", example: "Laura Gómez" },
          telefono: { type: "string", nullable: true, example: "+57 310 555 0101" },
          correoContacto: { type: "string", nullable: true, example: "compras@envasesvalle.com" },
          creadoEn: { type: "string", format: "date-time" },
          actualizadoEn: { type: "string", format: "date-time" },
          direcciones: {
            type: "array",
            items: { $ref: "#/components/schemas/CustomerAddress" },
          },
        },
        required: [
          "id",
          "usuarioId",
          "razonSocial",
          "nit",
          "nombreContacto",
          "telefono",
          "correoContacto",
          "creadoEn",
          "actualizadoEn",
          "direcciones",
        ],
      },
      ErrorResponse: {
        type: "object",
        properties: {
          error: {
            type: "object",
            properties: {
              code: { type: "string", example: "UNAUTHORIZED" },
              message: { type: "string", example: "Token de acceso ausente o mal formado" },
            },
            required: ["code", "message"],
          },
        },
        required: ["error"],
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Estado del microservicio",
        responses: {
          "200": {
            description: "Servicio operativo",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    service: { type: "string", example: "customers-service" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/customers/me": {
      get: {
        tags: ["Customers"],
        summary: "Consultar el perfil propio del cliente autenticado (QRY-CLI-01)",
        description:
          "Devuelve únicamente el perfil del cliente vinculado al usuario autenticado en el JWT. Nunca expone hashes ni tokens (RF-02, JS-02, RNF-07).",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Perfil del cliente autenticado",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { $ref: "#/components/schemas/CustomerProfile" },
                  },
                },
              },
            },
          },
          "401": {
            description: "Token ausente, inválido o expirado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Rol sin permiso para consultar perfil de cliente",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "No existe un perfil de cliente asociado a la identidad autenticada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
} as const;
