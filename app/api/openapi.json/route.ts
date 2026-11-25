export const dynamic = "force-dynamic";

export async function GET() {
  const base = (process.env.API_BASE_URL ?? "").replace(/\/$/, "");

  const spec = {
    openapi: "3.0.0",
    info: {
      title: "lavabos-fib Photo API",
      version: "1.0.0",
      description:
        "API de fotos per a lavabos-fib. Proporciona accés a la galeria, fotos de l'equip i el logotip.",
    },
    servers: [{ url: base, description: "Servidor principal" }],
    paths: {
      "/api/v1/photos/gallery": {
        get: {
          summary: "Llista totes les fotos de la galeria",
          operationId: "getGallery",
          responses: {
            "200": {
              description: "Fotos agrupades per any i edifici",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/YearImages" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/v1/photos/gallery/{year}": {
        get: {
          summary: "Fotos de la galeria per any",
          operationId: "getGalleryByYear",
          parameters: [
            {
              name: "year",
              in: "path",
              required: true,
              schema: { type: "string", example: "2025" },
            },
          ],
          responses: {
            "200": {
              description: "Fotos per any",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/YearImages" },
                    },
                  },
                },
              },
            },
            "404": { description: "Any no trobat" },
          },
        },
      },
      "/api/v1/photos/gallery/{year}/{building}": {
        get: {
          summary: "Fotos per any i edifici",
          operationId: "getGalleryByBuilding",
          parameters: [
            {
              name: "year",
              in: "path",
              required: true,
              schema: { type: "string", example: "2025" },
            },
            {
              name: "building",
              in: "path",
              required: true,
              schema: { type: "string", example: "B5" },
            },
          ],
          responses: {
            "200": {
              description: "Fotos de l'edifici",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/BuildingImages" },
                    },
                  },
                },
              },
            },
            "404": { description: "Any o edifici no trobat" },
          },
        },
      },
      "/api/v1/photos/about": {
        get: {
          summary: "Fotos dels membres de l'equip",
          operationId: "getAboutPhotos",
          responses: {
            "200": {
              description: "Llista de fotos de membres",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/MemberPhoto" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/v1/photos/about/{member}": {
        get: {
          summary: "Foto d'un membre concret",
          operationId: "getAboutMember",
          parameters: [
            {
              name: "member",
              in: "path",
              required: true,
              schema: { type: "string", example: "yeray-zalaya" },
            },
          ],
          responses: {
            "200": {
              description: "Foto del membre",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/MemberPhoto" },
                    },
                  },
                },
              },
            },
            "404": { description: "Membre no trobat" },
          },
        },
      },
      "/api/v1/photos/logo": {
        get: {
          summary: "Metadades del logotip",
          operationId: "getLogo",
          responses: {
            "200": {
              description: "URL i nom del fitxer del logotip",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/LogoMeta" },
                    },
                  },
                },
              },
            },
            "404": { description: "Logotip no trobat" },
          },
        },
      },
      "/api/v1/photos/file/{path}": {
        get: {
          summary: "Serveix un fitxer d'imatge",
          operationId: "getFile",
          parameters: [
            {
              name: "path",
              in: "path",
              required: true,
              schema: { type: "string", example: "anys/2025/B5/photo1.png" },
              description: "Ruta relativa al directori d'imatges",
            },
            {
              name: "w",
              in: "query",
              required: false,
              schema: { type: "integer", enum: [320, 640, 1280, 1920] },
              description: "Amplada en píxels. Retorna una versió WebP redimensionada (recomanat: els originals poden pesar més de 15 MB).",
            },
            {
              name: "v",
              in: "query",
              required: false,
              schema: { type: "string" },
              description: "Versió del fitxer (la donen les URLs de la galeria). Amb v la resposta es pot desar a la memòria cau un any.",
            },
          ],
          responses: {
            "200": {
              description: "Fitxer d'imatge",
              content: {
                "image/jpeg": {},
                "image/png": {},
                "image/gif": {},
                "image/webp": {},
                "image/svg+xml": {},
              },
            },
            "304": { description: "No ha canviat (ETag)" },
            "400": { description: "Amplada no permesa" },
            "403": { description: "Accés denegat (traversal de ruta o extensió no permesa)" },
            "404": { description: "Fitxer no trobat" },
          },
        },
      },
    },
    components: {
      schemas: {
        Photo: {
          type: "object",
          properties: {
            name: { type: "string", example: "B5-2026-1.jpg" },
            width: { type: "integer", example: 3024 },
            height: { type: "integer", example: 4032 },
            original: { type: "string", format: "uri" },
            sizes: {
              type: "object",
              description: "URL de la versió WebP per amplada",
              properties: {
                "320": { type: "string", format: "uri" },
                "640": { type: "string", format: "uri" },
                "1280": { type: "string", format: "uri" },
                "1920": { type: "string", format: "uri" },
              },
            },
          },
        },
        BuildingImages: {
          type: "object",
          properties: {
            building: { type: "string", example: "B5" },
            images: {
              type: "array",
              items: {
                type: "string",
                format: "uri",
                example: `${base}/api/v1/photos/file/anys/2025/B5/photo1.png`,
              },
              description: "URLs dels originals (es manté per compatibilitat)",
            },
            photos: { type: "array", items: { $ref: "#/components/schemas/Photo" } },
          },
        },
        YearImages: {
          type: "object",
          properties: {
            year: { type: "string", example: "2025" },
            buildings: {
              type: "array",
              items: { $ref: "#/components/schemas/BuildingImages" },
            },
          },
        },
        MemberPhoto: {
          type: "object",
          properties: {
            member: { type: "string", example: "yeray-zalaya" },
            filename: { type: "string", example: "yeray-zalaya.jpeg" },
            url: {
              type: "string",
              format: "uri",
              example: `${base}/api/v1/photos/file/public/yeray-zalaya.jpeg`,
            },
            photo: { $ref: "#/components/schemas/Photo" },
          },
        },
        LogoMeta: {
          type: "object",
          properties: {
            filename: { type: "string", example: "logo_lavabos-fib.png" },
            url: {
              type: "string",
              format: "uri",
              example: `${base}/api/v1/photos/file/public/lavabos-fib-logo.png`,
            },
            photo: { $ref: "#/components/schemas/Photo" },
          },
        },
      },
    },
  };

  return Response.json(spec, {
    headers: { "Access-Control-Allow-Origin": "*" },
  });
}
