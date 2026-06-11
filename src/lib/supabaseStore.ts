import { normalizeSavedProject } from "@/lib/projectSchema";
import type { AuthUser } from "@/types/auth";
import type { SavedProject } from "@/types/project";

export type SupabaseStoredUser = AuthUser & {
  passwordHash: string;
  passwordSalt: string;
};

type SupabaseUserRow = {
  id: string;
  email: string;
  name: string;
  created_at: string;
  plan: AuthUser["plan"];
  password_hash: string;
  password_salt: string;
};

type SupabaseProjectRow = {
  id: string;
  owner_id: string;
  title: string;
  saved_at: string;
  form: unknown;
  context_inputs: unknown;
  solution: unknown;
};

type SupabaseRequestOptions = {
  body?: unknown;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  prefer?: string;
};

function isLegacyJwtKey(key: string) {
  return key.startsWith("eyJ");
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    return null;
  }

  return {
    serviceRoleKey,
    url
  };
}

export function isSupabaseStoreConfigured() {
  return Boolean(getSupabaseConfig());
}

function buildQuery(params: Record<string, string>) {
  const searchParams = new URLSearchParams(params);
  const value = searchParams.toString();

  return value ? `?${value}` : "";
}

function getSupabaseHeaders(config: { serviceRoleKey: string }, prefer?: string) {
  const headers: Record<string, string> = {
    apikey: config.serviceRoleKey,
    "Content-Type": "application/json",
    ...(prefer ? { Prefer: prefer } : {})
  };

  if (isLegacyJwtKey(config.serviceRoleKey)) {
    headers.Authorization = `Bearer ${config.serviceRoleKey}`;
  }

  return headers;
}

async function supabaseRequest<T>(
  tableAndQuery: string,
  options: SupabaseRequestOptions = {}
): Promise<T> {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error("Supabase is not configured.");
  }

  const response = await fetch(`${config.url}/rest/v1/${tableAndQuery}`, {
    method: options.method || "GET",
    headers: getSupabaseHeaders(config, options.prefer),
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store"
  });

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      `Supabase request failed with status ${response.status}: ${message || response.statusText}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const responseText = await response.text();

  if (!responseText) {
    return undefined as T;
  }

  return JSON.parse(responseText) as T;
}

function toUserRow(user: SupabaseStoredUser): SupabaseUserRow {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    created_at: user.createdAt,
    plan: user.plan,
    password_hash: user.passwordHash,
    password_salt: user.passwordSalt
  };
}

function fromUserRow(row: SupabaseUserRow): SupabaseStoredUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
    plan: row.plan,
    passwordHash: row.password_hash,
    passwordSalt: row.password_salt
  };
}

function projectSelectQuery(extra: Record<string, string> = {}) {
  return buildQuery({
    select: "id,owner_id,title,saved_at,form,context_inputs,solution",
    ...extra
  });
}

function toProjectRow(project: SavedProject, ownerId: string): SupabaseProjectRow {
  return {
    id: project.id,
    owner_id: ownerId,
    title: project.title,
    saved_at: project.savedAt,
    form: project.form,
    context_inputs: project.contextInputs,
    solution: project.solution
  };
}

function fromProjectRow(row: SupabaseProjectRow) {
  return normalizeSavedProject({
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    savedAt: row.saved_at,
    form: row.form,
    contextInputs: row.context_inputs,
    solution: row.solution
  });
}

function filterProject(project: SavedProject | null): project is SavedProject {
  return Boolean(project);
}

export async function findSupabaseUserByEmail(email: string) {
  const rows = await supabaseRequest<SupabaseUserRow[]>(
    `app_users${buildQuery({
      email: `eq.${email}`,
      limit: "1",
      select: "id,email,name,created_at,plan,password_hash,password_salt"
    })}`
  );

  return rows[0] ? fromUserRow(rows[0]) : null;
}

export async function findSupabaseUserById(userId: string) {
  const rows = await supabaseRequest<SupabaseUserRow[]>(
    `app_users${buildQuery({
      id: `eq.${userId}`,
      limit: "1",
      select: "id,email,name,created_at,plan,password_hash,password_salt"
    })}`
  );

  return rows[0] ? fromUserRow(rows[0]) : null;
}

export async function insertSupabaseUser(user: SupabaseStoredUser) {
  const rows = await supabaseRequest<SupabaseUserRow[]>("app_users", {
    method: "POST",
    body: toUserRow(user),
    prefer: "return=representation"
  });

  return rows[0] ? fromUserRow(rows[0]) : user;
}

export async function listSupabaseUsers() {
  const rows = await supabaseRequest<SupabaseUserRow[]>(
    `app_users${buildQuery({
      limit: "200",
      order: "created_at.desc",
      select: "id,email,name,created_at,plan,password_hash,password_salt"
    })}`
  );

  return rows.map(fromUserRow);
}

export async function patchSupabaseUser(
  userId: string,
  update: Partial<Pick<SupabaseStoredUser, "plan" | "passwordHash" | "passwordSalt">>
) {
  const body: Partial<SupabaseUserRow> = {};

  if (update.plan) {
    body.plan = update.plan;
  }

  if (update.passwordHash) {
    body.password_hash = update.passwordHash;
  }

  if (update.passwordSalt) {
    body.password_salt = update.passwordSalt;
  }

  const rows = await supabaseRequest<SupabaseUserRow[]>(
    `app_users${buildQuery({
      id: `eq.${userId}`,
      select: "id,email,name,created_at,plan,password_hash,password_salt"
    })}`,
    {
      method: "PATCH",
      body,
      prefer: "return=representation"
    }
  );

  return rows[0] ? fromUserRow(rows[0]) : null;
}

export async function listSupabaseProjects(ownerId: string) {
  const rows = await supabaseRequest<SupabaseProjectRow[]>(
    `saved_projects${projectSelectQuery({
      limit: "50",
      order: "saved_at.desc",
      owner_id: `eq.${ownerId}`
    })}`
  );

  return rows.map(fromProjectRow).filter(filterProject);
}

export async function getSupabaseProject(projectId: string, ownerId: string) {
  const rows = await supabaseRequest<SupabaseProjectRow[]>(
    `saved_projects${projectSelectQuery({
      id: `eq.${projectId}`,
      limit: "1",
      owner_id: `eq.${ownerId}`
    })}`
  );

  return rows[0] ? fromProjectRow(rows[0]) : null;
}

export async function insertSupabaseProject(project: SavedProject, ownerId: string) {
  await deleteSupabaseProjectByFilter({
    id: `eq.${project.id}`,
    owner_id: `eq.${ownerId}`
  });
  await deleteSupabaseProjectByFilter({
    owner_id: `eq.${ownerId}`,
    title: `eq.${project.title}`
  });

  const rows = await supabaseRequest<SupabaseProjectRow[]>("saved_projects", {
    method: "POST",
    body: toProjectRow(project, ownerId),
    prefer: "return=representation"
  });

  return rows[0] ? fromProjectRow(rows[0]) : project;
}

export async function updateSupabaseProject(
  projectId: string,
  project: SavedProject,
  ownerId: string
) {
  const rows = await supabaseRequest<SupabaseProjectRow[]>(
    `saved_projects${projectSelectQuery({
      id: `eq.${projectId}`,
      owner_id: `eq.${ownerId}`
    })}`,
    {
      method: "PATCH",
      body: toProjectRow(project, ownerId),
      prefer: "return=representation"
    }
  );

  return rows[0] ? fromProjectRow(rows[0]) : null;
}

export async function deleteSupabaseProject(projectId: string, ownerId: string) {
  await deleteSupabaseProjectByFilter({
    id: `eq.${projectId}`,
    owner_id: `eq.${ownerId}`
  });

  return listSupabaseProjects(ownerId);
}

async function deleteSupabaseProjectByFilter(params: Record<string, string>) {
  await supabaseRequest<void>(`saved_projects${buildQuery(params)}`, {
    method: "DELETE"
  });
}
