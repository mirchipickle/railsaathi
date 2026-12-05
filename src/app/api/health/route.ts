import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "RailSaathi",
      version: "0.1.0",
      prototype: true,
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
