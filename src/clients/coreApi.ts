import { env } from "../config/env";

export class CoreApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly path: string,
  ) {
    super(message);
    this.name = "CoreApiError";
  }
}

type JsonRequestInit = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
};

async function coreJson<T>(path: string, init?: JsonRequestInit): Promise<T> {
  const url = `${env.coreBaseUrl}${path}`;
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    method: init?.method ?? "GET",
    headers,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const errBody = (await response.json()) as { message?: string };
      if (errBody.message) {
        message = errBody.message;
      }
    } catch {
      /* ignore */
    }
    throw new CoreApiError(message, response.status, path);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function coreGet<T>(path: string): Promise<T> {
  return coreJson<T>(path);
}

export function corePost<T>(path: string, body?: unknown): Promise<T> {
  return coreJson<T>(path, { method: "POST", body });
}

export function corePut<T>(path: string, body: unknown): Promise<T> {
  return coreJson<T>(path, { method: "PUT", body });
}

export function coreDelete<T>(path: string): Promise<T> {
  return coreJson<T>(path, { method: "DELETE" });
}

export type SaleResponse = {
  id: string;
  customerId: string;
  status: string;
  lines: unknown[];
  subtotal: { amount: number; currency: string };
  discount: { amount: number; currency: string };
  total: { amount: number; currency: string };
  confirmedAt?: string | null;
};

export type CustomerResponse = {
  id: string;
  name: string;
  phone: string;
  email: string;
  active: boolean;
  createdAt: string;
};