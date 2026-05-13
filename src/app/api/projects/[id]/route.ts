import { normalizeSavedProject } from "@/lib/projectSchema";
import {
  deleteSavedProject,
  getSavedProject,
  updateSavedProject
} from "@/lib/projectStore";
import { getUserFromRequest } from "@/lib/authStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ProjectRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: ProjectRouteContext) {
  const user = await getUserFromRequest(_request);

  if (!user) {
    return Response.json({ error: "Sign in to view saved projects." }, { status: 401 });
  }

  const { id } = await context.params;
  const project = await getSavedProject(decodeURIComponent(id), user.id);

  if (!project) {
    return Response.json({ error: "Saved project not found." }, { status: 404 });
  }

  return Response.json({ project });
}

export async function PUT(request: Request, context: ProjectRouteContext) {
  const user = await getUserFromRequest(request);

  if (!user) {
    return Response.json({ error: "Sign in to update saved projects." }, { status: 401 });
  }

  const { id } = await context.params;
  const projectId = decodeURIComponent(id);
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const normalizedProject = normalizeSavedProject({
    ...(body && typeof body === "object" ? body : {}),
    id: projectId
  });

  if (!normalizedProject) {
    return Response.json({ error: "Saved project payload is invalid." }, { status: 400 });
  }

  const project = await updateSavedProject(projectId, normalizedProject, user.id);

  if (!project) {
    return Response.json({ error: "Saved project not found." }, { status: 404 });
  }

  return Response.json({ project });
}

export async function DELETE(_request: Request, context: ProjectRouteContext) {
  const user = await getUserFromRequest(_request);

  if (!user) {
    return Response.json({ error: "Sign in to delete saved projects." }, { status: 401 });
  }

  const { id } = await context.params;
  const projects = await deleteSavedProject(decodeURIComponent(id), user.id);

  return Response.json({ projects });
}
