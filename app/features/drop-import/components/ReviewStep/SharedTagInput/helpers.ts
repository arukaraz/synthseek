import type { DropImportOwnTags } from "../../../types";
import { sameOwnTags, withNumberField } from "../helpers";
import type { NamedFile, SharedTagField } from "../types";

export function changedTags(files: readonly NamedFile[]): NamedFile[] {
  return files.filter(({ file, tags }) => file.own_tags === null || !sameOwnTags(tags, file.own_tags));
}

export function sharedTagOf(files: readonly DropImportOwnTags[], field: SharedTagField): string | null {
  const [first] = files;
  if (first === undefined) return null;
  const value = first[field];
  return files.every((tags) => tags[field] === value) ? (value === null ? "" : String(value)) : null;
}

export function withSharedTag(tags: DropImportOwnTags, field: SharedTagField, raw: string): DropImportOwnTags {
  return field === "year" ? withNumberField(tags, "year", raw) : { ...tags, [field]: raw };
}
