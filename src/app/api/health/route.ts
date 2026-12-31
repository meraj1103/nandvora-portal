import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/auth-guards";

export async function GET() {
  const configured = isSupabaseConfigured();
  return NextResponse.json(
    {
      service: "nandvora-portal",
      version: "1.2.0",
      mode: configured ? "supabase" : "local-prototype",
      supabaseConfigured: configured,
      emailProviderConfigured: Boolean(process.env.RESEND_API_KEY),
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
