export const roleNames = {
  owner: "Super Admin",
  publisher: "Publisher",
  editor: "Editor",
} as const;

export type StudioRole = keyof typeof roleNames;
export type StudioUser = {
  id: string;
  name: string;
  username: string;
  role: StudioRole;
  active: boolean;
  needsPasswordChange: boolean;
};

export const statusNames = {
  draft: "Draft",
  review: "In review",
  published: "Published",
  archived: "Archived",
} as const;

export type EntryStatus = keyof typeof statusNames;

export function canPublish(role: StudioRole) {
  return role === "owner" || role === "publisher";
}

export function canEdit(role: StudioRole, status?: EntryStatus) {
  return status !== "archived" && (status !== "published" || canPublish(role));
}
