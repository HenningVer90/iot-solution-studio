import {
  authenticateUser,
  createSessionSetCookie,
  validateLoginCredentials
} from "@/lib/authStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getStringField(body: Record<string, unknown>, field: string) {
  return typeof body[field] === "string" ? body[field] : "";
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const credentials = {
    email: getStringField(record, "email"),
    password: getStringField(record, "password")
  };
  const validationError = validateLoginCredentials(credentials);

  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }

  let user;

  try {
    user = await authenticateUser(credentials);
  } catch (error) {
    console.error("Login failed while contacting the user store.", error);

    return Response.json(
      {
        error:
          "Login is temporarily unavailable. Please check the production Supabase configuration."
      },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  return Response.json(
    { user },
    {
      headers: {
        "Set-Cookie": createSessionSetCookie(user.id)
      }
    }
  );
}
