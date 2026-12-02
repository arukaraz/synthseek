"use client";

import { Mic2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LockedControl } from "./LockedControl";
import { labelled } from "./helpers";
import { iconButton } from "./styles";
import type { LyricsToggleProps } from "./types";

export function LyricsToggle({ view, actions, pressed }: LyricsToggleProps) {
  const { t } = useTranslation("player");

  return view.live === null ? (
    <button
      type="button"
      className={iconButton({ tone: pressed ? "active" : "muted", size: "stage" })}
      onClick={actions.toggleLyrics}
      {...labelled(t("controls.lyrics"))}
      aria-pressed={pressed}
    >
      <Mic2 className="size-4" />
    </button>
  ) : (
    <LockedControl icon={Mic2} label={t("controls.lyrics")} reason="noLyrics" size="stage" iconClassName="size-4" />
  );
}
