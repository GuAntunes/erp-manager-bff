import type { FastifyInstance } from "fastify";
import { proxyToCore } from "../clients/coreClient";

const CORE_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;

export async function registerCoreProxyRoutes(app: FastifyInstance): Promise<void> {
  app.route({
    method: [...CORE_METHODS],
    url: "/api/v1/*",
    handler: async (request, reply) => proxyToCore(request, reply),
  });
}