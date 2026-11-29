import type { LibrarySourceDescription, LibrarySourcePlaylistPreview } from "@hooks/api/queries/library-source/types";
import type { FriendlyError } from "@modules/errors";

export type PlaylistPreview = LibrarySourcePlaylistPreview;

export type PreviewTrack = PlaylistPreview["tracks"][number];

export type LinkImportStage = { kind: "idle" } | { kind: "reading" } | { kind: "loaded"; preview: PlaylistPreview };

export interface PlaylistLinkImportModalProps {
  source: LibrarySourceDescription;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface LinkImportPanelProps {
  source: LibrarySourceDescription;
  onClose: () => void;
}

export interface LinkFormProps {
  providerName: string;
  link: string;
  reading: boolean;
  failure: FriendlyError | null;
  onLinkChange: (link: string) => void;
  onSubmit: () => void;
}

export interface PlaylistSummaryCardProps {
  preview: PlaylistPreview;
  providerName: string;
}

export interface PreviewTrackListProps {
  name: string;
  tracks: PreviewTrack[];
}

export interface PreviewTrackRowProps {
  position: number;
  track: PreviewTrack;
}

export interface SyncSwitchRowProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export interface PreviewLoadedProps {
  preview: PlaylistPreview;
  providerName: string;
  syncEnabled: boolean;
  onSyncChange: (enabled: boolean) => void;
}

export interface LinkImportFooterProps {
  confirmLabel: string;
  confirmDisabled: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}
