import { cookies } from "next/headers";
import { publicUser, readAccess, sessionAccount, sessionSeconds } from "./account-store";
import { studioAvailable } from "./store";

const cookieName = "wecak_studio_session";

export async function sessionToken() {
  return (await cookies()).get(cookieName)?.value ?? "";
}

export async function currentStudioUser() {
  if (!(await studioAvailable())) return null;
  const token = await sessionToken();
  if (!token) return null;
  const account = sessionAccount(await readAccess(), token);
  return account ? publicUser(account) : null;
}

export async function setStudioSession(token: string) {
  (await cookies()).set(cookieName, token, {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: sessionSeconds,
  });
}

export async function clearStudioSession() {
  (await cookies()).delete(cookieName);
}
