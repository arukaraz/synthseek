import type { AlbumEditionOption } from "@hooks/api/queries/library/types";

export function currentEdition(options: readonly AlbumEditionOption[]): AlbumEditionOption | null {
  return options.find((option) => option.current) ?? null;
}

export function pickedEdition(
  options: readonly AlbumEditionOption[],
  pickedId: string | null
): AlbumEditionOption | null {
  if (pickedId !== null) {
    const chosen = options.find((option) => option.externalId === pickedId);
    if (chosen !== undefined) return chosen;
  }
  return currentEdition(options);
}

export function filesOffEdition(option: AlbumEditionOption): number {
  return option.files.filter((file) => file.placedAs === null).length;
}

export function canUseEdition(option: AlbumEditionOption | null, pending: boolean): boolean {
  return option !== null && !option.current && !pending;
}
