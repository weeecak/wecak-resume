"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { roleNames, type StudioRole } from "./access";
import {
  AccountError, addSession, appendActivity, matchesPassword, newPassword, readAccess,
  removeSession, revokeSessions, sessionAccount, updateAccess,
} from "./account-store";
import { clearStudioSession, sessionToken, setStudioSession } from "./session";
import { studioAvailable } from "./store";

export type AccountFeedback = { error?: string; success?: string };

function input(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

function accountUsername(form: FormData, login = false) {
  const username = input(form, "username").trim().toLowerCase();
  if (login ? !username || username.length > 254 : !/^[a-z0-9][a-z0-9._-]{2,39}$/.test(username)) {
    throw new AccountError(login ? "Enter your username." : "Use 3 to 40 characters with letters, numbers, periods, underscores, or hyphens.");
  }
  return username;
}

function displayName(form: FormData) {
  const name = input(form, "name").trim();
  if (name.length < 1 || name.length > 80) throw new AccountError("Enter a name up to 80 characters.");
  return name;
}

function matchingConfirmation(form: FormData, password: string) {
  if (password !== input(form, "confirmPassword")) throw new AccountError("The passwords do not match.");
}

function failure(error: unknown): AccountFeedback {
  if (error instanceof AccountError) return { error: error.message };
  console.error("Studio account operation failed", error);
  return { error: "The request could not be completed. Try again." };
}

const attempts = new Set<{ at: number }>();
function reserveAttempt() {
  const now = Date.now();
  for (const attempt of attempts) if (attempt.at < now - 5 * 60 * 1000) attempts.delete(attempt);
  if (attempts.size >= 8) throw new AccountError("Too many attempts. Try again in a few minutes.");
  const attempt = { at: now };
  attempts.add(attempt);
  return attempt;
}

export async function enterStudio(setup: boolean, _state: AccountFeedback, form: FormData): Promise<AccountFeedback> {
  if (!(await studioAvailable())) return { error: "Studio is available on localhost in development." };
  let token: string;
  let mustChange = false;
  try {
    const username = accountUsername(form, !setup);
    const password = input(form, "password");
    if (setup) {
      const name = displayName(form);
      matchingConfirmation(form, password);
      if ((await readAccess()).accounts.length) throw new AccountError("Studio is already set up. Sign in with your account.");
      const credential = await newPassword(password);
      token = await updateAccess(data => {
        if (data.accounts.length) throw new AccountError("Studio is already set up. Sign in with your account.");
        const owner = { id: randomUUID(), name, username, role: "owner" as const, active: true, needsPasswordChange: false, ...credential };
        data.accounts.push(owner);
        appendActivity(data, owner, "Set up Studio", owner.username);
        return addSession(data, owner.id);
      });
    } else {
      const request = reserveAttempt();
      const account = (await readAccess()).accounts.find(item => item.username === username);
      if (!(await matchesPassword(account, password)) || !account?.active) {
        throw new AccountError("Username or password is incorrect.");
      }
      token = await updateAccess(data => {
        const latest = data.accounts.find(item => item.id === account.id);
        if (!latest?.active || latest.passwordHash !== account.passwordHash) throw new AccountError("Username or password is incorrect.");
        mustChange = latest.needsPasswordChange;
        appendActivity(data, latest, "Signed in", latest.username);
        return addSession(data, latest.id);
      });
      attempts.delete(request);
    }
    await setStudioSession(token);
  } catch (error) {
    return failure(error);
  }
  redirect(mustChange ? "/studio/profile" : "/studio");
}

export async function signOutStudio() {
  if (await studioAvailable()) {
    const token = await sessionToken();
    if (token) await updateAccess(data => removeSession(data, token));
    await clearStudioSession();
  }
  redirect("/studio/login");
}

export async function changeStudioPassword(_state: AccountFeedback, form: FormData): Promise<AccountFeedback> {
  if (!(await studioAvailable())) return { error: "Studio is available on localhost in development." };
  let continueToStudio = false;
  try {
    const token = await sessionToken();
    const user = sessionAccount(await readAccess(), token);
    if (!user) throw new AccountError("Sign in again to change your password.");
    continueToStudio = user.needsPasswordChange;
    const current = input(form, "currentPassword");
    const password = input(form, "password");
    matchingConfirmation(form, password);
    if (password === current) throw new AccountError("Choose a different password.");
    const attempt = reserveAttempt();
    if (!(await matchesPassword(user, current))) throw new AccountError("Current password is incorrect.");
    attempts.delete(attempt);
    const credential = await newPassword(password);
    const replacement = await updateAccess(data => {
      const latest = sessionAccount(data, token);
      if (!latest || latest.passwordHash !== user.passwordHash) throw new AccountError("Sign in again to change your password.");
      Object.assign(latest, credential, { needsPasswordChange: false });
      revokeSessions(data, latest.id);
      appendActivity(data, latest, "Changed password", latest.username);
      return addSession(data, latest.id);
    });
    await setStudioSession(replacement);
    revalidatePath("/studio", "layout");
  } catch (error) {
    return failure(error);
  }
  if (continueToStudio) redirect("/studio");
  return { success: "Password updated. Other sessions for this account were signed out." };
}

export async function saveStudioAccount(accountId: string | null, _state: AccountFeedback, form: FormData): Promise<AccountFeedback> {
  if (!(await studioAvailable())) return { error: "Studio is available on localhost in development." };
  try {
    const token = await sessionToken();
    const actor = sessionAccount(await readAccess(), token);
    if (actor?.role !== "owner" || actor.needsPasswordChange) throw new AccountError("Only a Super Admin can manage accounts.");
    if (accountId === actor.id) throw new AccountError("Manage your own password from My account.");
    const name = displayName(form);
    const username = accountUsername(form);
    const role = input(form, "role") as StudioRole;
    if (!Object.hasOwn(roleNames, role)) throw new AccountError("Select an account role.");
    const active = input(form, "active") === "on";
    const password = input(form, "password");
    const credential = !accountId || password ? await newPassword(password) : undefined;

    await updateAccess(data => {
      const latestActor = sessionAccount(data, token);
      if (latestActor?.role !== "owner" || latestActor.needsPasswordChange) throw new AccountError("Only a Super Admin can manage accounts.");
      if (data.accounts.some(account => account.username === username && account.id !== accountId)) {
        throw new AccountError("That username is already in use.");
      }
      if (!accountId && credential) {
        data.accounts.push({ id: randomUUID(), name, username, role, active, needsPasswordChange: true, ...credential });
        appendActivity(data, latestActor, "Created account", username);
        return;
      }
      const target = data.accounts.find(account => account.id === accountId);
      if (!target) throw new AccountError("Account no longer exists.");
      const changedAccess = role !== target.role || active !== target.active || username !== target.username;
      Object.assign(target, { name, username, role, active });
      if (credential) Object.assign(target, credential, { needsPasswordChange: true });
      if (changedAccess || credential) revokeSessions(data, target.id);
      appendActivity(data, latestActor, credential ? "Reset password and saved account" : "Updated account", username);
    });
    revalidatePath("/studio", "layout");
  } catch (error) {
    return failure(error);
  }
  redirect("/studio/accounts?saved=1");
}
