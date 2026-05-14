import { getUserFromRequest } from "@/lib/authStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await getUserFromRequest(request);

    return Response.json({ user });
  } catch (error) {
    console.error("Current-user lookup failed while contacting the user store.", error);

    return Response.json({ user: null });
  }
}
