import "server-only";

import type { ApiResponse, ApiSuccess } from "../../models/api-response";

type ApiRequestOptions = Omit<RequestInit, "cache" | "redirect">;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const baseUrl = process.env.API_BASE_URL;
  const bypassToken = process.env.API_BYPASS_TOKEN;

  if (!baseUrl || !bypassToken) {
    throw new Error(
      "Missing API_BASE_URL or API_BYPASS_TOKEN environment variable.",
    );
  }

  const base = baseUrl.replace(/\/+$/, "");
  const path = endpoint.replace(/^\/+/, "");

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");
  headers.set("x-vercel-protection-bypass", bypassToken);

  const response = await fetch(`${base}/${path}`, {
    ...options,
    headers,
    cache: "no-store",
    redirect: "error",
  });

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new ApiError(
        "The API returned an invalid JSON response.",
        "INVALID_RESPONSE",
        response.status,
      );
    }

    throw error;
  }

  if (!isApiResponse(payload)) {
    throw new ApiError(
      "The API returned an unexpected response format.",
      "INVALID_RESPONSE",
      response.status,
    );
  }

  if (!payload.success) {
    throw new ApiError(
      payload.error.message,
      payload.error.code,
      response.status,
    );
  }

  if (!response.ok) {
    throw new ApiError(
      `API request failed with status ${response.status}.`,
      "HTTP_ERROR",
      response.status,
    );
  }

  return payload.data as T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isApiResponse(value: unknown): value is ApiResponse<unknown> {
  if (!isRecord(value)) {
    return false;
  }

  if (value.success === true) {
    return "data" in value;
  }

  if (value.success === false && isRecord(value.error)) {
    return (
      typeof value.error.code === "string" &&
      typeof value.error.message === "string"
    );
  }

  return false;
}
