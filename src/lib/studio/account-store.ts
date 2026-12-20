import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StudioUser } from "./access";

type Account = StudioUser & { salt: string; passwordHash: string };
type Session = { accountId: string; expiresAt: number };
type AuditEvent = { id: string; at: string; actor: string; action: string; target: string };
type AccessData = { accounts: Account[]; sessions: Record<string, Session>; activity: AuditEvent[] };

const root = path.join(process.cwd(), ".portfolio-cms");
const file = path.join(root, "access.json");
export const sessionSeconds = 8 * 60 * 60;
let pending = Promise.resolve();

export class AccountError extends Error {}

export async function readAccess(): Promise<AccessData> {
  try {
    const data = JSON.parse(await readFile(file, "utf8")) as Omit<AccessData, "accounts"> & {
      accounts: (Omit<Account, "username"> & { username?: string; email?: string })[];
    };
    const accounts = data.accounts.map(({ email, ...account }) => ({ ...account, username: account.username ?? email ?? "" }));
    return { ...data, accounts };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { accounts: [], sessions: {}, activity: [] };
    throw error;
  }
}

export function updateAccess<T>(update: (data: AccessData) => T | Promise<T>) {
  const write = pending.then(async () => {
    const data = await readAccess();
    const result = await update(data);
    await mkdir(root, { recursive: true, mode: 0o700 });
    const temporary = path.join(root, `${randomUUID()}.tmp`);
    try {
      await writeFile(temporary, JSON.stringify(data, null, 2) + "\n", { flag: "wx", mode: 0o600 });
      await rename(temporary, file);
    } finally {
      await rm(temporary, { force: true });
    }
    return result;
  });
  pending = write.then(() => {}, () => {});
  return write;
}

function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, hash) => {
      if (error) reject(error);
      else resolve(hash);
    });
  });
}

export async function newPassword(password: string) {
  if (password.length < 15 || password.length > 128) throw new AccountError("Use 15 to 128 characters for the password.");
  const salt = randomBytes(16).toString("hex");
  return { salt, passwordHash: (await derive(password, salt)).toString("hex") };
}

export async function matchesPassword(account: Account | undefined, password: string) {
  if (password.length > 128) return false;
  const bytes = await derive(password, account?.salt ?? "0".repeat(32));
  return !!account && timingSafeEqual(bytes, Buffer.from(account.passwordHash, "hex"));
}

export function publicUser(account: Account): StudioUser {
  const { id, name, username, role, active, needsPasswordChange } = account;
  return { id, name, username, role, active, needsPasswordChange };
}

function sessionKey(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function sessionAccount(data: AccessData, token: string) {
  if (!/^[0-9a-f]{64}$/.test(token)) return undefined;
  const session = data.sessions[sessionKey(token)];
  if (!session || session.expiresAt <= Date.now()) return undefined;
  return data.accounts.find(account => account.id === session.accountId && account.active);
}

export function addSession(data: AccessData, accountId: string) {
  const token = randomBytes(32).toString("hex");
  for (const [key, session] of Object.entries(data.sessions)) {
    if (session.expiresAt <= Date.now()) delete data.sessions[key];
  }
  data.sessions[sessionKey(token)] = { accountId, expiresAt: Date.now() + sessionSeconds * 1000 };
  return token;
}

export function removeSession(data: AccessData, token: string) {
  delete data.sessions[sessionKey(token)];
}

export function revokeSessions(data: AccessData, accountId: string) {
  for (const [key, session] of Object.entries(data.sessions)) {
    if (session.accountId === accountId) delete data.sessions[key];
  }
}

export function appendActivity(data: AccessData, actor: StudioUser, action: string, target: string) {
  data.activity.unshift({ id: randomUUID(), at: new Date().toISOString(), actor: actor.name, action, target });
  data.activity = data.activity.slice(0, 500);
}

export async function recordActivity(actor: StudioUser, action: string, target: string) {
  try {
    await updateAccess(data => appendActivity(data, actor, action, target));
  } catch (error) {
    console.error("Studio activity could not be recorded", error);
  }
}
