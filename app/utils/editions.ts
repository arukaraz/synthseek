export interface NamedEdition {
  id: string;
  artist: string;
  name: string;
}

function fold(text: string): string {
  return text.trim().toLowerCase();
}

function editionKey(edition: NamedEdition): string {
  return `${fold(edition.artist)}\u0000${fold(edition.name)}`;
}

export function sameNameEditionIds(editions: readonly NamedEdition[]): Set<string> {
  const byName = new Map<string, Set<string>>();
  for (const edition of editions) {
    const key = editionKey(edition);
    byName.set(key, (byName.get(key) ?? new Set<string>()).add(edition.id));
  }
  return new Set([...byName.values()].filter((ids) => ids.size > 1).flatMap((ids) => [...ids]));
}

export function otherArtistNameIds(editions: readonly NamedEdition[]): Set<string> {
  const artistsByName = new Map<string, Set<string>>();
  for (const edition of editions) {
    const name = fold(edition.name);
    artistsByName.set(name, (artistsByName.get(name) ?? new Set<string>()).add(fold(edition.artist)));
  }
  return new Set(
    editions.filter((edition) => (artistsByName.get(fold(edition.name))?.size ?? 0) > 1).map((edition) => edition.id)
  );
}
