import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./config/env";
import { registerHealthRoutes } from "./routes/health";
import { registerOpenApiRoutes } from "./routes/openApi";
import { registerCoreProxyRoutes } from "./routes/coreProxy";
import { registerSalesWorkspaceRoutes } from "./routes/salesWorkspace";

async function buildServer() {
  const app = Fastify({
    logger: true,
  });

  await app.register(cors, {
    origin: env.corsOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept", "X-Request-Id"],
  });

  await registerHealthRoutes(app);
  await registerOpenApiRoutes(app);
  await registerSalesWorkspaceRoutes(app);
  await registerCoreProxyRoutes(app);

  return app;
}

async function main() {
  const app = await buildServer();

  try {
    await app.listen({ port: env.port, host: "0.0.0.0" });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

void main();