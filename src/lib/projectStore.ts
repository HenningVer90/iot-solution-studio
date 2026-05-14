import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { normalizeSavedProject } from "@/lib/projectSchema";
import {
  deleteSupabaseProject,
  getSupabaseProject,
  insertSupabaseProject,
  isSupabaseStoreConfigured,
  listSupabaseProjects,
  updateSupabaseProject
} from "@/lib/supabaseStore";
import type { SavedProject } from "@/types/project";

type ProjectStoreFile = {
  projects: SavedProject[];
};

const dataDirectory = path.join(process.cwd(), ".data");
const projectStorePath = path.join(dataDirectory, "saved-projects.json");

let writeQueue = Promise.resolve();

function isSavedProject(project: SavedProject | null): project is SavedProject {
  return Boolean(project);
}

function sortProjects(projects: SavedProject[]) {
  return [...projects].sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );
}

function isOwnedProject(project: SavedProject, ownerId: string) {
  return project.ownerId === ownerId;
}

async function readProjectStore(): Promise<ProjectStoreFile> {
  try {
    const rawValue = await readFile(projectStorePath, "utf-8");
    const parsed = JSON.parse(rawValue) as unknown;

    if (!parsed || typeof parsed !== "object" || !("projects" in parsed)) {
      return { projects: [] };
    }

    const projects = (parsed as { projects: unknown }).projects;

    if (!Array.isArray(projects)) {
      return { projects: [] };
    }

    return {
      projects: sortProjects(projects.map(normalizeSavedProject).filter(isSavedProject))
    };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return { projects: [] };
    }

    throw error;
  }
}

async function writeProjectStore(projects: SavedProject[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(
    projectStorePath,
    `${JSON.stringify({ projects: sortProjects(projects).slice(0, 50) }, null, 2)}\n`,
    "utf-8"
  );
}

async function mutateProjectStore(
  update: (projects: SavedProject[]) => SavedProject[]
) {
  const mutation = writeQueue.then(async () => {
    const store = await readProjectStore();
    const nextProjects = update(store.projects);
    await writeProjectStore(nextProjects);

    return sortProjects(nextProjects).slice(0, 50);
  });

  writeQueue = mutation.then(
    () => undefined,
    () => undefined
  );

  return mutation;
}

export async function listSavedProjects(ownerId: string) {
  if (isSupabaseStoreConfigured()) {
    return listSupabaseProjects(ownerId);
  }

  const store = await readProjectStore();

  return sortProjects(store.projects.filter((project) => isOwnedProject(project, ownerId)));
}

export async function saveSavedProject(project: SavedProject, ownerId: string) {
  const normalizedProject = normalizeSavedProject(project);

  if (!normalizedProject) {
    throw new Error("Saved project payload is invalid.");
  }

  const ownedProject: SavedProject = {
    ...normalizedProject,
    ownerId
  };

  if (isSupabaseStoreConfigured()) {
    return insertSupabaseProject(ownedProject, ownerId);
  }

  const projects = await mutateProjectStore((currentProjects) => {
    const withoutDuplicate = currentProjects.filter(
      (currentProject) =>
        !(
          currentProject.ownerId === ownerId &&
          (currentProject.id === ownedProject.id ||
            currentProject.title === ownedProject.title)
        )
    );

    return [ownedProject, ...withoutDuplicate];
  });

  return projects.find(
    (currentProject) =>
      currentProject.id === ownedProject.id && isOwnedProject(currentProject, ownerId)
  );
}

export async function getSavedProject(projectId: string, ownerId: string) {
  const cleanProjectId = projectId.trim();

  if (isSupabaseStoreConfigured()) {
    return getSupabaseProject(cleanProjectId, ownerId);
  }

  const projects = await listSavedProjects(ownerId);

  return projects.find((project) => project.id === cleanProjectId) || null;
}

export async function updateSavedProject(
  projectId: string,
  project: SavedProject,
  ownerId: string
) {
  const cleanProjectId = projectId.trim();
  const normalizedProject = normalizeSavedProject({
    ...project,
    id: cleanProjectId,
    ownerId
  });

  if (!normalizedProject) {
    throw new Error("Saved project payload is invalid.");
  }

  if (isSupabaseStoreConfigured()) {
    return updateSupabaseProject(cleanProjectId, normalizedProject, ownerId);
  }

  const projects = await mutateProjectStore((currentProjects) => {
    const existingProject = currentProjects.find(
      (currentProject) =>
        currentProject.id === cleanProjectId && isOwnedProject(currentProject, ownerId)
    );

    if (!existingProject) {
      return currentProjects;
    }

    return currentProjects.map((currentProject) =>
      currentProject.id === cleanProjectId && isOwnedProject(currentProject, ownerId)
        ? normalizedProject
        : currentProject
    );
  });

  return (
    projects.find(
      (currentProject) =>
        currentProject.id === cleanProjectId && isOwnedProject(currentProject, ownerId)
    ) || null
  );
}

export async function deleteSavedProject(projectId: string, ownerId: string) {
  const cleanProjectId = projectId.trim();

  if (isSupabaseStoreConfigured()) {
    return deleteSupabaseProject(cleanProjectId, ownerId);
  }

  const projects = await mutateProjectStore((currentProjects) =>
    currentProjects.filter(
      (project) => project.id !== cleanProjectId || !isOwnedProject(project, ownerId)
    )
  );

  return sortProjects(projects.filter((project) => isOwnedProject(project, ownerId)));
}
