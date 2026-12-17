export interface NamedEdition {
  id: string;
  artist: string;
  name: string;
}

function editionKey(edition: NamedEdition): string {
  return `${edition.artist.trim().toLowerCase()}\u0000${edition.name.trim().toLowerCase()}`;
}

export function sameNameEditionIds(editions: readonly NamedEdition[]): Set<string> {
  const byName = new Map<string, Set<string>>();
  for (const edition of editions) {
    const key = editionKey(edition);
    byName.set(key, (byName.get(key) ?? new Set<string>()).add(edition.id));
  }
  return new Set([...byName.values()].filter((ids) => ids.size > 1).flatMap((ids) => [...ids]));
}
