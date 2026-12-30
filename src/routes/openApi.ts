import path from "node:path";
import fastifyStatic from "@fastify/static";
import fastifySwagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";

const staticRoot = path.join(__dirname, "..", "static");
export async function registerOpenApiRoutes(app: FastifyInstance): Promise<void> {
  await app.register(fastifyStatic, {
    root: staticRoot,
    serve: false,
  });

  await app.register(fastifySwagger, {
    mode: "static",
    specification: {
      path: path.join(staticRoot, "openapi.yaml"),
      baseDir: staticRoot,
    },
  });

  app.get("/openapi.yaml", async (_request, reply) => {
    return reply.sendFile("openapi.yaml");
  });

  app.get("/swagger-ui.html", async (_request, reply) => {
    return reply.redirect("/swagger-ui/");
  });

  await app.register(swaggerUi, {
    routePrefix: "/swagger-ui",
    uiConfig: {
      url: "/openapi.yaml",
      docExpansion: "list",
      deepLinking: true,
    },
    staticCSP: true,
  });
}