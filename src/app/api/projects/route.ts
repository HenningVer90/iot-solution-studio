import { normalizeSavedProject } from "@/lib/projectSchema";
import { listSavedProjects, saveSavedProject } from "@/lib/projectStore";
import { getUserFromRequest } from "@/lib/authStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getUserFromRequest(request);

  if (!user) {
    return Response.json({ error: "Sign in to view saved projects." }, { status: 401 });
  }

  const projects = await listSavedProjects(user.id);

  return Response.json({ projects });
}

export async function POST(request: Request) {
  const user = await getUserFromRequest(request);

  if (!user) {
    return Response.json({ error: "Sign in to save projects." }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const project = normalizeSavedProject(body);

  if (!project) {
    return Response.json({ error: "Saved project payload is invalid." }, { status: 400 });
  }

  const savedProject = await saveSavedProject(project, user.id);

  return Response.json({ project: savedProject });
}
