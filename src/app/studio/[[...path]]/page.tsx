import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Activity, ArrowUpRight, BriefcaseBusiness, FileText, Images, LayoutGrid, Plus, Search, Shapes, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContentTable, type LibraryRow } from "@/components/studio/content-table";
import { ArchiveControl, StudioEditor } from "@/components/studio/editor";
import { EntryForm, PasswordForm } from "@/components/studio/account-forms";
import { AccountDirectory, AccountProfile, ActivityLog, MediaLibrary } from "@/components/studio/administration";
import { ContentArticle } from "@/components/studio/public-content";
import { collections, isCollection, studioEntryHref, type Collection, type StudioEntry } from "@/lib/studio/schema";
import { listEntries, readEntry, studioAvailable } from "@/lib/studio/store";
import { canEdit, canPublish, roleNames, statusNames } from "@/lib/studio/access";
import { currentStudioUser } from "@/lib/studio/session";
import { readAccess } from "@/lib/studio/account-store";
import { signOutStudio } from "@/lib/studio/account-actions";
import "@/styles/boardui.css";
import styles from "@/components/studio/studio.module.css";

export const metadata: Metadata = { title: "Content Studio", robots: { index: false, follow: false } };
const icons = { notes: FileText, work: BriefcaseBusiness, fun: Shapes };
const collectionKeys = Object.keys(collections) as Collection[];
const existing: LibraryRow[] = [
  { title: "SIPALA", collection: "work", href: "/work/sipala", status: "existing" },
  { title: "myBCA Login redesign", collection: "fun", href: "/fun/mybca", status: "existing" },
];

function Library({ entries, collection, status, query }: {
  entries: StudioEntry[]; collection?: Collection; status?: string; query: string;
}) {
  const rows: LibraryRow[] = [
    ...entries.map(entry => ({ ...entry, href: studioEntryHref(entry) })),
    ...existing,
  ];
  const matching = rows.filter(row => (!collection || row.collection === collection)
    && (!status || status === (row.status === "existing" ? "published" : row.status))
    && row.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <div className={styles.pageHeader}>
        <div><h1>{collection ? collections[collection].label : "Content library"}</h1><p>{collection ? collections[collection].description : "Manage the writing and projects on your portfolio."}</p></div>
        {collection && <Button asChild><Link href={`/studio/${collection}/new`}><Plus aria-hidden="true" /> New {collections[collection].singular.toLowerCase()}</Link></Button>}
      </div>
      {!collection && <ul className={styles.collections} aria-label="Collections">
        {collectionKeys.map(kind => {
          const Icon = icons[kind];
          const items = rows.filter(row => row.collection === kind);
          const drafts = items.filter(row => row.status === "draft").length;
          const published = items.filter(row => row.status === "published" || row.status === "existing").length;
          const review = items.filter(row => row.status === "review").length;
          return <li key={kind} className={styles.collectionCard}>
            <div className={styles.collectionHeading}><Icon aria-hidden="true" /><h2><Link href={`/studio?type=${kind}`}>{collections[kind].label}</Link></h2></div>
            <p>{published} published <span aria-hidden="true">·</span> {drafts} {drafts === 1 ? "draft" : "drafts"}{review > 0 && <> <span aria-hidden="true">·</span> {review} in review</>}</p>
            <Button asChild variant="outline"><Link href={`/studio/${kind}/new`}><Plus aria-hidden="true" /> New {collections[kind].singular.toLowerCase()}</Link></Button>
          </li>;
        })}
      </ul>}
      <section className={styles.panel} aria-labelledby="studio-entries">
        <div className={styles.panelHeading}><h2 id="studio-entries">Entries</h2><span className={styles.muted}>{matching.length} {matching.length === 1 ? "entry" : "entries"}</span></div>
        <form className={styles.filters} action="/studio">
          {collection && <input type="hidden" name="type" value={collection} />}
          <label className={styles.search}><Search size={16} aria-hidden="true" /><input type="search" name="q" aria-label="Search titles" placeholder="Search titles" defaultValue={query} /></label>
          <select aria-label="Filter by status" name="status" defaultValue={status || ""}><option value="">All statuses</option>{Object.entries(statusNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          <Button type="submit" variant="outline">Apply</Button>
        </form>
        {matching.length ? <ContentTable rows={matching} /> : <p className={styles.empty}>{query || status ? "No entries match these filters." : "No entries yet."}</p>}
      </section>
    </>
  );
}

type RouteProps = { params: Promise<{ path?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function StudioPage({ params, searchParams }: RouteProps) {
  if (!(await studioAvailable())) notFound();
  const { path = [] } = await params;
  const search = await searchParams;
  const [routeCollection, slug, mode] = path;
  const user = await currentStudioUser();
  if (!user) {
    if (routeCollection !== "login" || path.length !== 1) redirect("/studio/login");
    const setup = (await readAccess()).accounts.length === 0;
    return <main className={`${styles.shell} ${styles.signInScreen}`}>
      <section className={`${styles.panel} ${styles.signInCard}`} aria-labelledby="studio-sign-in">
        <div className={styles.brand}><img src="/figma/wecak-logo.svg" alt="wecak" width={92} height={30} /><span>Studio</span></div>
        <h1 id="studio-sign-in">{setup ? "Set up Studio" : "Sign in to Studio"}</h1>
        <p className={styles.muted}>{setup ? "Create the first Super Admin on this computer. Use a password with at least 15 characters." : "Use your Studio account to manage local portfolio content."}</p>
        <EntryForm setup={setup} />
        <Link href="/" className={styles.entryLink}>Back to portfolio <ArrowUpRight aria-hidden="true" /></Link>
      </section>
    </main>;
  }
  if (user.needsPasswordChange) {
    if (routeCollection !== "profile" || path.length !== 1) redirect("/studio/profile");
    return <main className={`${styles.shell} ${styles.signInScreen}`}>
      <section className={`${styles.panel} ${styles.signInCard}`} aria-labelledby="studio-first-sign-in">
        <div className={styles.brand}><img src="/figma/wecak-logo.svg" alt="wecak" width={92} height={30} /><span>Studio</span></div>
        <h1 id="studio-first-sign-in">Set a new password</h1>
        <p className={styles.muted}>Replace your temporary password with at least 15 characters to open the Studio dashboard.</p>
        <PasswordForm firstSignIn />
        <form action={signOutStudio}><Button variant="outline" type="submit">Sign out</Button></form>
      </section>
    </main>;
  }
  if (routeCollection === "login") redirect("/studio");
  const owner = user.role === "owner";
  let selected: Collection | undefined;
  let page;

  if (path.length === 0) {
    selected = typeof search.type === "string" && isCollection(search.type) ? search.type : undefined;
    const status = typeof search.status === "string" && Object.hasOwn(statusNames, search.status) ? search.status : undefined;
    page = <Library entries={await listEntries(selected)} collection={selected} status={status} query={typeof search.q === "string" ? search.q.slice(0, 120).trim() : ""} />;
  } else if (routeCollection === "accounts" && path.length <= 2) {
    if (!owner) notFound();
    page = await AccountDirectory({ id: slug, user, saved: search.saved === "1" });
    if (!page) notFound();
  } else if (routeCollection === "activity" && path.length === 1) {
    if (!owner) notFound();
    page = <ActivityLog />;
  } else if (routeCollection === "media" && path.length === 1) {
    page = <MediaLibrary />;
  } else if (routeCollection === "profile" && path.length === 1) {
    page = <AccountProfile user={user} />;
  } else {
    if (!routeCollection || !isCollection(routeCollection) || !slug || path.length > 3 || (mode && mode !== "preview")) notFound();
    selected = routeCollection;
    if (slug === "new" && !mode) {
      page = <StudioEditor key={selected} collection={selected} role={user.role} />;
    } else {
      const entry = await readEntry(selected, slug);
      if (!entry) notFound();
      const editable = canEdit(user.role, entry.status);
      page = mode === "preview" || !editable
        ? <><div className={styles.previewBar}><Link className={styles.entryLink} href={mode === "preview" && editable ? studioEntryHref(entry) : `/studio?type=${selected}`}>{mode === "preview" && editable ? "Back to editor" : `Back to ${collections[selected].label}`}</Link><span>{statusNames[entry.status]} · Preview</span></div>
          {entry.status === "archived" && canPublish(user.role) && <ArchiveControl entry={entry} />}
          <ContentArticle entry={entry} preview /></>
        : <StudioEditor key={entry.revision} collection={selected} entry={entry} role={user.role} saved={search.saved === "draft" || search.saved === "published" || search.saved === "review" ? search.saved : undefined} />;
    }
  }

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#studio-content">Skip to content</a>
      <aside className={styles.sidebar}>
        <Link href="/studio" className={styles.brand}><img src="/figma/wecak-logo.svg" alt="wecak" width={92} height={30} /><span>Studio</span></Link>
        <nav className={styles.nav} aria-label="Studio navigation">
          <Link href="/studio" aria-current={!selected && path.length === 0 ? "page" : undefined}><LayoutGrid aria-hidden="true" /> Overview</Link>
          {collectionKeys.map(kind => {
            const Icon = icons[kind];
            return <Link key={kind} href={`/studio?type=${kind}`} aria-current={selected === kind ? "page" : undefined}><Icon aria-hidden="true" /> {collections[kind].label}</Link>;
          })}
          <Link href="/studio/media" aria-current={routeCollection === "media" ? "page" : undefined}><Images aria-hidden="true" /> Media</Link>
          {owner && <>
            <Link href="/studio/accounts" aria-current={routeCollection === "accounts" ? "page" : undefined}><ShieldCheck aria-hidden="true" /> Accounts</Link>
            <Link href="/studio/activity" aria-current={routeCollection === "activity" ? "page" : undefined}><Activity aria-hidden="true" /> Activity</Link>
          </>}
        </nav>
        <div className={styles.identity}>
          <Link className={styles.entryLink} href="/studio/profile"><UserRound width={16} aria-hidden="true" /> {user.name}</Link>
          <p className={styles.muted}>{roleNames[user.role]}</p>
          <form action={signOutStudio}><Button variant="outline" type="submit">Sign out</Button></form>
          <Link href="/" className={styles.siteLink}>View local portfolio <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </aside>
      <main id="studio-content" tabIndex={-1} className={styles.workspace}>{page}</main>
    </div>
  );
}
