import {
  getUserFromRequest,
  inviteUserForAdmin,
  isAdminUser,
  listUsersForAdmin,
  resetStoredUserPassword,
  updateUserPlan
} from "@/lib/authStore";
import type { AuthUser } from "@/types/auth";

function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

async function requireAdmin(request: Request) {
  const user = await getUserFromRequest(request);

  if (!isAdminUser(user)) {
    return null;
  }

  return user;
}

export async function GET(request: Request) {
  const admin = await requireAdmin(request);

  if (!admin) {
    return jsonResponse({ error: "Admin access required." }, 403);
  }

  const users = await listUsersForAdmin();

  return jsonResponse({ users });
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);

  if (!admin) {
    return jsonResponse({ error: "Admin access required." }, 403);
  }

  try {
    const payload = (await request.json()) as {
      action?: string;
      email?: string;
      name?: string;
      plan?: string;
      userId?: string;
    };

    if (payload.action === "invite") {
      const result = await inviteUserForAdmin({
        email: payload.email || "",
        name: payload.name || "",
        plan: (payload.plan || "free") as AuthUser["plan"]
      });

      return jsonResponse({
        ...result,
        inviteText: `You have been invited to IoT Solution Studio.\n\nEmail: ${result.user.email}\nTemporary password: ${result.temporaryPassword}\nPlan access: ${result.user.plan}\n\nLog in, then change the password after first use.`
      });
    }

    if (payload.action === "assign-plan") {
      if (!payload.userId) {
        return jsonResponse({ error: "User id is required." }, 400);
      }

      const user = await updateUserPlan(payload.userId, payload.plan || "free");

      return jsonResponse({
        message:
          user.plan === "free"
            ? `${user.email} is now on Free.`
            : `${user.email} now has ${user.plan} trial access.`,
        user
      });
    }

    if (payload.action === "reset-password") {
      if (!payload.userId) {
        return jsonResponse({ error: "User id is required." }, 400);
      }

      const result = await resetStoredUserPassword(payload.userId);

      return jsonResponse({
        ...result,
        inviteText: `Your IoT Solution Studio password was reset.\n\nEmail: ${result.user.email}\nTemporary password: ${result.temporaryPassword}\n\nLog in and replace this temporary password.`
      });
    }

    return jsonResponse({ error: "Unsupported admin action." }, 400);
  } catch (error) {
    return jsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : "Admin user action failed."
      },
      400
    );
  }
}
