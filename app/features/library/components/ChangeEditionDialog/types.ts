import type { AlbumEditionFile, AlbumEditionOption } from "@hooks/api/queries/library/types";

export interface ChangeEditionDialogProps {
  albumId: string;
  onClose: () => void;
}

export interface EditionOptionRowProps {
  option: AlbumEditionOption;
  picked: boolean;
  disabled: boolean;
  onPick: () => void;
}

export interface EditionFileRowProps {
  file: AlbumEditionFile;
}

export interface EditionLoadFailureProps {
  error: unknown;
  onRetry: () => void;
}
