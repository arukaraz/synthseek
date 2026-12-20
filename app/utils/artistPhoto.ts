export function shownArtistPhoto(
  photo: { image: string | null | undefined; isLoading: boolean },
  fallback: string | null | undefined
): string | null {
  if (photo.isLoading) return null;
  return photo.image ?? fallback ?? null;
}
