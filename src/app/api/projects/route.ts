import { normalizeSavedProject } from "@/lib/projectSchema";
import { listSavedProjects, saveSavedProject } from "@/lib/projectStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const projects = await listSavedProjects();

  return Response.json({ projects });
}

export async function POST(request: Request) {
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

  const savedProject = await saveSavedProject(project);

  return Response.json({ project: savedProject });
}
