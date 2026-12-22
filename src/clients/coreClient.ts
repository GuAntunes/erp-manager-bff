import type { FastifyRequest, FastifyReply } from "fastify";
import { env } from "../config/env";

const FORWARD_REQUEST_HEADERS = ["accept", "content-type", "x-request-id"] as const;

export async function proxyToCore(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const targetUrl = `${env.coreBaseUrl}${request.raw.url ?? request.url}`;
  const headers = new Headers();

  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = request.headers[name];
    if (typeof value === "string") {
      headers.set(name, value);
    }
  }

  if (!headers.has("accept")) {
    headers.set("accept", "application/json");
  }

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD" && method !== "DELETE";
  let body: string | undefined;

  if (hasBody && request.body !== undefined && request.body !== null) {
    if (!headers.has("content-type")) {
      headers.set("content-type", "application/json");
    }
    body =
      typeof request.body === "string" ? request.body : JSON.stringify(request.body);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.coreRequestTimeoutMs);

  try {
    const coreResponse = await fetch(targetUrl, {
      method,
      headers,
      body,
      signal: controller.signal,
    });

    reply.status(coreResponse.status);

    const contentType = coreResponse.headers.get("content-type");
    if (contentType) {
      reply.header("content-type", contentType);
    }

    if (coreResponse.status === 204) {
      reply.send();
      return;
    }

    const payload = await coreResponse.text();
    if (payload.length === 0) {
      reply.send();
      return;
    }

    if (contentType?.includes("application/json")) {
      reply.send(JSON.parse(payload));
      return;
    }

    reply.send(payload);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      reply.status(504).send({
        message: "Core API request timed out",
      });
      return;
    }
    request.log.error({ err: error, targetUrl }, "Failed to reach core API");
    reply.status(502).send({
      message: "Core API is unavailable",
    });
  } finally {
    clearTimeout(timeout);
  }
}