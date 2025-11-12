import { NextResponse } from "next/server";
import {
  serverError,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
} from "./http";
import { logger } from "@/lib/logger";

export class HttpError extends Error {
  status: number;
  details?: string;

  constructor(status: number, message: string, details?: string) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function badRequestError(message: string, details?: string): HttpError {
  return new HttpError(400, message, details);
}

export function unauthorizedError(
  message: string = "Unauthorized",
  details?: string
): HttpError {
  return new HttpError(401, message, details);
}

export function forbiddenError(
  message: string = "Forbidden",
  details?: string
): HttpError {
  return new HttpError(403, message, details);
}

export function notFoundError(
  message: string = "Not Found",
  details?: string
): HttpError {
  return new HttpError(404, message, details);
}

export function handleError(err: unknown, context?: string): NextResponse {
  if (err instanceof HttpError) {
    switch (err.status) {
      case 400:
        return badRequest(err.message, err.details);
      case 401:
        return unauthorized(err.message, err.details);
      case 403:
        return forbidden(err.message, err.details);
      case 404:
        return notFound(err.message, err.details);
      default:
        logger.error("Unhandled HttpError", err, { context });
        return serverError(err.message, err.details);
    }
  }
  const message = err instanceof Error ? err.message : String(err);
  logger.error("Unhandled error", err, { context });
  return serverError("Failed to process request", message);
}
