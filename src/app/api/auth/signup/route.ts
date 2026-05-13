import {
  createSessionSetCookie,
  createUser,
  validateSignupCredentials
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
    name: getStringField(record, "name"),
    email: getStringField(record, "email"),
    password: getStringField(record, "password")
  };
  const validationError = validateSignupCredentials(credentials);

  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }

  try {
    const user = await createUser(credentials);

    return Response.json(
      { user },
      {
        headers: {
          "Set-Cookie": createSessionSetCookie(user.id)
        }
      }
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not create the account."
      },
      { status: 409 }
    );
  }
}
