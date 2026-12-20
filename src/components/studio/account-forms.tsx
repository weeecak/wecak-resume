"use client";

import { useActionState } from "react";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/ui/button";
import { roleNames, type StudioUser } from "@/lib/studio/access";
import { changeStudioPassword, enterStudio, saveStudioAccount, type AccountFeedback } from "@/lib/studio/account-actions";
import styles from "./studio.module.css";

function Feedback({ state }: { state: AccountFeedback }) {
  if (state.error) return <p className={styles.error} role="alert">{state.error}</p>;
  if (state.success) return <p className={styles.muted} role="status">{state.success}</p>;
  return null;
}

function PasswordInput({ name = "password", label = "Password", current = false, required = true }: {
  name?: string; label?: string; current?: boolean; required?: boolean;
}) {
  return <Input label={label} name={name} type="password" autoComplete={current ? "current-password" : "new-password"} maxLength={128} minLength={current ? undefined : 15} isRequired={required} validationBehavior="native" />;
}

export function EntryForm({ setup }: { setup: boolean }) {
  const [state, action, pending] = useActionState(enterStudio.bind(null, setup), {});
  return <form className={styles.accountForm} action={action}>
    {setup && <Input label="Name" name="name" autoComplete="name" maxLength={80} isRequired validationBehavior="native" />}
    <Input label="Username" name="username" autoComplete="username" spellCheck="false" maxLength={setup ? 40 : 254} isRequired validationBehavior="native" />
    <PasswordInput current={!setup} />
    {setup && <PasswordInput name="confirmPassword" label="Confirm password" />}
    <Feedback state={state} />
    <Button type="submit" disabled={pending}>{pending ? "Please wait…" : setup ? "Create Super Admin" : "Sign in"}</Button>
  </form>;
}

export function PasswordForm({ firstSignIn = false }: { firstSignIn?: boolean }) {
  const [state, action, pending] = useActionState(changeStudioPassword, {});
  return <form className={styles.accountForm} action={action}>
    <PasswordInput name="currentPassword" label={firstSignIn ? "Temporary password" : "Current password"} current />
    <PasswordInput label="New password" />
    <PasswordInput name="confirmPassword" label="Confirm new password" />
    <Feedback state={state} />
    <Button type="submit" disabled={pending}>{pending ? "Saving…" : firstSignIn ? "Save password and open Studio" : "Change password"}</Button>
  </form>;
}

export function ManageAccountForm({ account }: { account?: StudioUser }) {
  const [state, action, pending] = useActionState(saveStudioAccount.bind(null, account?.id ?? null), {});
  return <form className={styles.accountForm} action={action}>
    <Input label="Name" name="name" defaultValue={account?.name} maxLength={80} isRequired validationBehavior="native" />
    <Input label="Username" name="username" defaultValue={account?.username} spellCheck="false" maxLength={40} isRequired validationBehavior="native" />
    <label className={styles.accountSelect}>Role
      <select name="role" defaultValue={account?.role ?? "editor"}>{Object.entries(roleNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
    </label>
    <label className={styles.check}><input name="active" type="checkbox" defaultChecked={account?.active ?? true} /> Active account</label>
    <PasswordInput label={account ? "Reset password" : "Temporary password"} required={!account} />
    <p className={styles.muted}>{account ? "Leave blank to keep the current password. A reset signs this account out." : "The account holder will choose their own password on first sign-in."}</p>
    <Feedback state={state} />
    <Button type="submit" disabled={pending}>{pending ? "Saving…" : account ? "Save account" : "Create account"}</Button>
  </form>;
}
