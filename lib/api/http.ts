import { NextResponse } from "next/server";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue }
  | JsonValue[];

export function ok(data: JsonValue, status: number = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function badRequest(message: string, details?: string): NextResponse {
  return NextResponse.json({ error: message, details }, { status: 400 });
}

export function unauthorized(
  message: string = "Unauthorized",
  details?: string
): NextResponse {
  return NextResponse.json({ error: message, details }, { status: 401 });
}

export function forbidden(
  message: string = "Forbidden",
  details?: string
): NextResponse {
  return NextResponse.json({ error: message, details }, { status: 403 });
}

export function notFound(
  message: string = "Not Found",
  details?: string
): NextResponse {
  return NextResponse.json({ error: message, details }, { status: 404 });
}

export function serverError(
  message: string = "Internal Server Error",
  details?: string
): NextResponse {
  return NextResponse.json({ error: message, details }, { status: 500 });
}
