import {
  createHmac,
  randomBytes,
  randomUUID,
  scrypt as nodeScrypt,
  timingSafeEqual
} from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import {
  findSupabaseUserByEmail,
  findSupabaseUserById,
  insertSupabaseUser,
  isSupabaseStoreConfigured,
  listSupabaseUsers,
  patchSupabaseUser,
  type SupabaseStoredUser
} from "@/lib/supabaseStore";
import { isFounderEmail } from "@/lib/accountAccess";
import { promisify } from "util";
import type { AuthUser } from "@/types/auth";

type StoredUser = SupabaseStoredUser;

type LocalStoredUser = AuthUser & {
  passwordHash: string;
  passwordSalt: string;
};

type UserStoreFile = {
  users: LocalStoredUser[];
};

type SessionPayload = {
  userId: string;
  expiresAt: number;
};

export type AuthCredentials = {
  email: string;
  password: string;
};

export type SignupCredentials = AuthCredentials & {
  name: string;
};

export type AdminInviteInput = {
  email: string;
  name: string;
  plan: AuthUser["plan"];
};

const scrypt = promisify(nodeScrypt);
const dataDirectory = path.join(process.cwd(), ".data");
const userStorePath = path.join(dataDirectory, "users.json");
const sessionCookieName = "iot_studio_session";
const sessionMaxAgeSeconds = 60 * 60 * 24 * 7;

let writeQueue = Promise.resolve();

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function getSessionSecret() {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;

  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is required in production.");
  }

  return "iot-solution-studio-local-development-secret";
}

function getCookieAttributes(maxAge: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function publicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    plan: user.plan
  };
}

function isValidPlan(value: string): value is AuthUser["plan"] {
  return value === "free" || value === "builder" || value === "consultant";
}

function adminUser(user: StoredUser) {
  return {
    ...publicUser(user),
    isFounder: isFounderEmail(user.email)
  };
}

function isStoredUser(value: unknown): value is LocalStoredUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const user = value as Partial<StoredUser>;

  return (
    typeof user.id === "string" &&
    typeof user.email === "string" &&
    typeof user.name === "string" &&
    typeof user.createdAt === "string" &&
    (user.plan === "free" || user.plan === "builder" || user.plan === "consultant") &&
    typeof user.passwordHash === "string" &&
    typeof user.passwordSalt === "string"
  );
}

function parseCookieHeader(cookieHeader: string | null) {
  const cookies = new Map<string, string>();

  if (!cookieHeader) {
    return cookies;
  }

  for (const part of cookieHeader.split(";")) {
    const [rawName, ...rawValueParts] = part.trim().split("=");
    const rawValue = rawValueParts.join("=");

    if (!rawName || !rawValue) {
      continue;
    }

    cookies.set(rawName, decodeURIComponent(rawValue));
  }

  return cookies;
}

async function readUserStore(): Promise<UserStoreFile> {
  try {
    const rawValue = await readFile(userStorePath, "utf-8");
    const parsed = JSON.parse(rawValue) as unknown;

    if (!parsed || typeof parsed !== "object" || !("users" in parsed)) {
      return { users: [] };
    }

    const users = (parsed as { users: unknown }).users;

    if (!Array.isArray(users)) {
      return { users: [] };
    }

    return {
      users: users.filter(isStoredUser)
    };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return { users: [] };
    }

    throw error;
  }
}

async function writeUserStore(users: StoredUser[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(userStorePath, `${JSON.stringify({ users }, null, 2)}\n`, "utf-8");
}

async function mutateUserStore(update: (users: StoredUser[]) => StoredUser[]) {
  const mutation = writeQueue.then(async () => {
    const store = await readUserStore();
    const nextUsers = update(store.users);
    await writeUserStore(nextUsers);

    return nextUsers;
  });

  writeQueue = mutation.then(
    () => undefined,
    () => undefined
  );

  return mutation;
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;

  return {
    passwordHash: derivedKey.toString("hex"),
    passwordSalt: salt
  };
}

function createTemporaryPassword() {
  return `IoT-${randomBytes(9).toString("base64url")}-setup`;
}

async function verifyPassword(password: string, user: StoredUser) {
  const derivedKey = (await scrypt(password, user.passwordSalt, 64)) as Buffer;
  const storedKey = Buffer.from(user.passwordHash, "hex");

  return storedKey.length === derivedKey.length && timingSafeEqual(storedKey, derivedKey);
}

function signSessionPayload(payload: string) {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

function createSessionToken(userId: string) {
  const payload: SessionPayload = {
    userId,
    expiresAt: Date.now() + sessionMaxAgeSeconds * 1000
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signSessionPayload(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = signSessionPayload(encodedPayload);
  const suppliedSignature = Buffer.from(signature);
  const expectedSignatureBuffer = Buffer.from(expectedSignature);

  if (
    suppliedSignature.length !== expectedSignatureBuffer.length ||
    !timingSafeEqual(suppliedSignature, expectedSignatureBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf-8")
    ) as Partial<SessionPayload>;

    if (typeof payload.userId !== "string" || typeof payload.expiresAt !== "number") {
      return null;
    }

    if (payload.expiresAt <= Date.now()) {
      return null;
    }

    return {
      userId: payload.userId,
      expiresAt: payload.expiresAt
    };
  } catch {
    return null;
  }
}

export function validateSignupCredentials(credentials: SignupCredentials) {
  const email = normalizeEmail(credentials.email);
  const name = credentials.name.trim();
  const password = credentials.password;

  if (!name || name.length < 2) {
    return "Please enter a name with at least 2 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Please enter a valid email address.";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }

  return null;
}

export function validateLoginCredentials(credentials: AuthCredentials) {
  const email = normalizeEmail(credentials.email);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Please enter a valid email address.";
  }

  if (!credentials.password) {
    return "Please enter your password.";
  }

  return null;
}

export async function createUser(credentials: SignupCredentials) {
  const email = normalizeEmail(credentials.email);
  const existingUser = await findStoredUserByEmail(email);

  if (existingUser) {
    throw new Error("An account already exists for this email.");
  }

  const passwordFields = await hashPassword(credentials.password);
  const user: StoredUser = {
    id: randomUUID(),
    email,
    name: credentials.name.trim().slice(0, 80),
    createdAt: new Date().toISOString(),
    plan: "free",
    ...passwordFields
  };

  if (isSupabaseStoreConfigured()) {
    await insertSupabaseUser(user);
  } else {
    await mutateUserStore((users) => [user, ...users]);
  }

  return publicUser(user);
}

export function isAdminUser(user: AuthUser | null) {
  return Boolean(user && isFounderEmail(user.email));
}

export async function listUsersForAdmin() {
  if (isSupabaseStoreConfigured()) {
    const users = await listSupabaseUsers();

    return users.map(adminUser);
  }

  const store = await readUserStore();

  return store.users.map(adminUser);
}

export async function updateUserPlan(userId: string, plan: string) {
  if (!isValidPlan(plan)) {
    throw new Error("Select a valid plan.");
  }

  if (isSupabaseStoreConfigured()) {
    const updatedUser = await patchSupabaseUser(userId, { plan });

    if (!updatedUser) {
      throw new Error("User not found.");
    }

    return adminUser(updatedUser);
  }

  let updatedUser: StoredUser | null = null;

  await mutateUserStore((users) =>
    users.map((user) => {
      if (user.id !== userId) {
        return user;
      }

      updatedUser = {
        ...user,
        plan
      };

      return updatedUser;
    })
  );

  if (!updatedUser) {
    throw new Error("User not found.");
  }

  return adminUser(updatedUser);
}

export async function resetStoredUserPassword(userId: string) {
  const temporaryPassword = createTemporaryPassword();
  const passwordFields = await hashPassword(temporaryPassword);

  if (isSupabaseStoreConfigured()) {
    const updatedUser = await patchSupabaseUser(userId, passwordFields);

    if (!updatedUser) {
      throw new Error("User not found.");
    }

    return {
      temporaryPassword,
      user: adminUser(updatedUser)
    };
  }

  let updatedUser: StoredUser | null = null;

  await mutateUserStore((users) =>
    users.map((user) => {
      if (user.id !== userId) {
        return user;
      }

      updatedUser = {
        ...user,
        ...passwordFields
      };

      return updatedUser;
    })
  );

  if (!updatedUser) {
    throw new Error("User not found.");
  }

  return {
    temporaryPassword,
    user: adminUser(updatedUser)
  };
}

export async function inviteUserForAdmin(input: AdminInviteInput) {
  const email = normalizeEmail(input.email);
  const name = input.name.trim();

  if (!name || name.length < 2) {
    throw new Error("Enter a name with at least 2 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  if (!isValidPlan(input.plan)) {
    throw new Error("Select a valid plan.");
  }

  const existingUser = await findStoredUserByEmail(email);

  if (existingUser) {
    throw new Error("A user already exists for this email. Use reset password or assign a plan instead.");
  }

  const temporaryPassword = createTemporaryPassword();
  const passwordFields = await hashPassword(temporaryPassword);
  const user: StoredUser = {
    id: randomUUID(),
    email,
    name: name.slice(0, 80),
    createdAt: new Date().toISOString(),
    plan: input.plan,
    ...passwordFields
  };

  if (isSupabaseStoreConfigured()) {
    await insertSupabaseUser(user);
  } else {
    await mutateUserStore((users) => [user, ...users]);
  }

  return {
    temporaryPassword,
    user: adminUser(user)
  };
}

export async function findStoredUserByEmail(email: string) {
  const cleanEmail = normalizeEmail(email);

  if (isSupabaseStoreConfigured()) {
    return findSupabaseUserByEmail(cleanEmail);
  }

  const store = await readUserStore();

  return store.users.find((user) => user.email === cleanEmail) || null;
}

export async function findUserById(userId: string) {
  if (isSupabaseStoreConfigured()) {
    const user = await findSupabaseUserById(userId);

    return user ? publicUser(user) : null;
  }

  const store = await readUserStore();
  const user = store.users.find((storedUser) => storedUser.id === userId);

  return user ? publicUser(user) : null;
}

export async function authenticateUser(credentials: AuthCredentials) {
  const user = await findStoredUserByEmail(credentials.email);

  if (!user) {
    return null;
  }

  const isValidPassword = await verifyPassword(credentials.password, user);

  return isValidPassword ? publicUser(user) : null;
}

export function createSessionSetCookie(userId: string) {
  const token = encodeURIComponent(createSessionToken(userId));

  return `${sessionCookieName}=${token}; ${getCookieAttributes(sessionMaxAgeSeconds)}`;
}

export function createClearSessionCookie() {
  return `${sessionCookieName}=; ${getCookieAttributes(0)}`;
}

export async function getUserFromRequest(request: Request) {
  const cookies = parseCookieHeader(request.headers.get("cookie"));
  const sessionToken = cookies.get(sessionCookieName);

  if (!sessionToken) {
    return null;
  }

  const payload = verifySessionToken(sessionToken);

  if (!payload) {
    return null;
  }

  return findUserById(payload.userId);
}
