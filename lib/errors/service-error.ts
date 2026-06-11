export class ServiceError extends Error {
  constructor(message: string, public readonly status = 500, public readonly details?: unknown) {
    super(message);
    this.name = "ServiceError";
  }
}

export function toErrorResponse(error: unknown) {
  if (error instanceof ServiceError) {
    return { error: error.message, details: error.details, status: error.status };
  }
  return { error: "Unexpected service failure", details: error instanceof Error ? error.message : error, status: 500 };
}
