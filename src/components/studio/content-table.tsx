"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { collections, type Collection } from "@/lib/studio/schema";
import { statusNames, type EntryStatus } from "@/lib/studio/access";
import styles from "./studio.module.css";

export type LibraryRow = {
  href: string;
  title: string;
  collection: Collection;
  updatedAt?: string;
  status: EntryStatus | "existing";
};

export function ContentTable({ rows }: { rows: LibraryRow[] }) {
  return (
    <Table aria-label="Portfolio content" containerClassName={styles.table}>
      <TableHeader>
        <TableColumn isRowHeader>Title</TableColumn>
        <TableColumn className={styles.tableCollection}>Collection</TableColumn>
        <TableColumn>Status</TableColumn>
        <TableColumn className={styles.tableDate}>Updated</TableColumn>
      </TableHeader>
      <TableBody items={rows}>
        {row => <TableRow id={row.href}>
          <TableCell><Link className={styles.entryLink} href={row.href}>{row.title}<ArrowUpRight aria-hidden="true" /></Link><span className={styles.mobileCollection}>{collections[row.collection].label}</span></TableCell>
          <TableCell className={styles.tableCollection}>{collections[row.collection].label}</TableCell>
          <TableCell><span className={styles.status} data-published={row.status === "published" || row.status === "existing"}>{row.status === "existing" ? "Site entry" : statusNames[row.status]}</span></TableCell>
          <TableCell className={styles.tableDate}>{row.updatedAt ? <time dateTime={row.updatedAt}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(row.updatedAt))}</time> : "—"}</TableCell>
        </TableRow>}
      </TableBody>
    </Table>
  );
}
