import { ApiError, apiRequest } from "./api";

export interface HealthResponse {
  status: string;
  application: string;
}

function isHealthResponse(payload: unknown): payload is HealthResponse {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }
  const candidate = payload as Record<string, unknown>;
  return (
    typeof candidate.status === "string" &&
    typeof candidate.application === "string"
  );
}

export async function checkHealth(): Promise<HealthResponse> {
  const data = await apiRequest<unknown>("/health", { method: "GET" });

  if (!isHealthResponse(data)) {
    throw new ApiError("Unexpected /health response shape", null, data);
  }

  return data;
}