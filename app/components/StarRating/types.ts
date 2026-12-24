import type { ReactNode, Ref } from "react";

export interface StarPickerProps {
  title: string;
  rating: number | null;
  size?: "row" | "stage";
  focusOnOpen?: boolean;
  onPick: (rating: number | null, byKeyboard: boolean) => void;
}

export interface StarBadgeProps {
  title: string;
  rating: number | null;
  hidden: boolean;
  ref: Ref<HTMLButtonElement>;
  onOpen: () => void;
}

export interface RateNameProps {
  trackId: string | null;
  title: string;
  rating: number | null | undefined;
  children: ReactNode;
}

export interface RateableNameProps extends RateNameProps {
  trackId: string;
}
