import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { roleNames, statusNames, type StudioUser } from "@/lib/studio/access";
import { publicUser, readAccess } from "@/lib/studio/account-store";
import { studioEntryHref, studioImageHref, type StudioEntry } from "@/lib/studio/schema";
import { listEntries } from "@/lib/studio/store";
import { ManageAccountForm, PasswordForm } from "./account-forms";
import styles from "./studio.module.css";

export function AccountProfile({ user }: { user: StudioUser }) {
  return <>
    <div className={styles.pageHeader}><div><h1>My account</h1><p>{user.name} · {roleNames[user.role]}</p></div></div>
    <section className={`${styles.panel} ${styles.accountPanel}`}>
      <h2>Change password</h2>
      <p className={styles.muted}>{user.username}</p>
      <PasswordForm />
    </section>
  </>;
}

export async function AccountDirectory({ id, user, saved }: { id?: string; user: StudioUser; saved?: boolean }) {
  const accounts = (await readAccess()).accounts.map(publicUser);
  if (id) {
    const account = accounts.find(item => item.id === id);
    if (id === user.id) return <AccountProfile user={user} />;
    if (id !== "new" && !account) return null;
    return <>
      <div className={styles.pageHeader}><div><Link className={styles.back} href="/studio/accounts">Accounts</Link><h1>{account ? account.name : "New account"}</h1></div></div>
      <section className={`${styles.panel} ${styles.accountPanel}`} aria-label="Account details"><ManageAccountForm key={account?.id} account={account} /></section>
    </>;
  }

  return <>
    <div className={styles.pageHeader}>
      <div><h1>Accounts</h1><p>Manage who can edit content, publish, and administer Studio.</p></div>
      <Button asChild><Link href="/studio/accounts/new"><Plus aria-hidden="true" /> New account</Link></Button>
    </div>
    <dl className={styles.roles}>
      <div className={styles.collectionCard}><dt>Super Admin</dt><dd>Manages accounts and sees the activity log. Has full publishing access.</dd></div>
      <div className={styles.collectionCard}><dt>Publisher</dt><dd>Reviews, publishes, and archives content.</dd></div>
      <div className={styles.collectionCard}><dt>Editor</dt><dd>Creates and edits drafts, uploads images, and submits entries for review.</dd></div>
    </dl>
    <section className={styles.panel} aria-labelledby="studio-users">
      <h2 id="studio-users">Studio users</h2>
      {saved && <p role="status" className={styles.muted}>Account saved.</p>}
      <ul className={styles.adminList}>
        {accounts.map(account => <li key={account.id}>
          <div><Link className={styles.entryLink} href={user.id === account.id ? "/studio/profile" : `/studio/accounts/${account.id}`}>{account.name}{user.id === account.id && " (you)"} <ArrowUpRight aria-hidden="true" /></Link><p className={styles.muted}>{account.username}</p></div>
          <span className={styles.muted}>{roleNames[account.role]}</span>
          <span className={styles.status} data-published={account.active}>{account.active ? "Active" : "Disabled"}</span>
        </li>)}
      </ul>
    </section>
  </>;
}

export async function ActivityLog() {
  const { activity } = await readAccess();
  return <>
    <div className={styles.pageHeader}><div><h1>Activity</h1><p>Recent account and content changes.</p></div></div>
    <section className={styles.panel} aria-label="Recent activity">
      <ul className={styles.adminList}>
        {activity.map(event => <li key={event.id}><div><strong>{event.action}</strong><p className={styles.muted}>{event.actor} · {event.target}</p></div><time className={styles.muted} dateTime={event.at}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(event.at))} UTC</time></li>)}
      </ul>
    </section>
  </>;
}

export async function MediaLibrary() {
  const entries = await listEntries();
  const images = entries.flatMap(entry => [entry.cover, ...entry.sections.map(section => section.image)]
    .flatMap(image => image ? [{ entry, image }] : []));
  return <>
    <div className={styles.pageHeader}><div><h1>Media</h1><p>{images.length} {images.length === 1 ? "image" : "images"} attached to Studio entries.</p></div></div>
    {images.length ? <ul className={styles.mediaGrid}>
      {images.map(({ entry, image }) => <li className={styles.collectionCard} key={image.file}>
        <a href={studioImageHref(entry, image)} target="_blank" rel="noreferrer"><img className={styles.imagePreview} src={studioImageHref(entry, image)} alt={image.alt} loading="lazy" /></a>
        <MediaCaption entry={entry} alt={image.alt} />
      </li>)}
    </ul> : <p className={styles.empty}>Images appear here once you attach them to an entry.</p>}
  </>;
}

function MediaCaption({ entry, alt }: { entry: StudioEntry; alt: string }) {
  return <div><h2>{alt}</h2><Link className={styles.entryLink} href={studioEntryHref(entry)}>{entry.title} <ArrowUpRight aria-hidden="true" /></Link><p className={styles.muted}>{statusNames[entry.status]}</p></div>;
}
