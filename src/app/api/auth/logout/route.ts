import { createClearSessionCookie } from "@/lib/authStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  return Response.json(
    { user: null },
    {
      headers: {
        "Set-Cookie": createClearSessionCookie()
      }
    }
  );
}
