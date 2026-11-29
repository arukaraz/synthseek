"use client";

import { useEffect, useRef } from "react";

import { ANCHOR_PANEL_ATTR, ANCHOR_REVEAL_EVENT } from "@utils/hash-target-glow";

import { membersTabPanel } from "../styles";
import type { MembersTabPanelProps } from "../types";

export function MembersTabPanel({ tab, active, label, onReveal, children }: MembersTabPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (panel === null) return;
    const reveal = () => onReveal(tab);
    panel.addEventListener(ANCHOR_REVEAL_EVENT, reveal);
    return () => panel.removeEventListener(ANCHOR_REVEAL_EVENT, reveal);
  }, [onReveal, tab]);

  return (
    <div
      ref={panelRef}
      role="tabpanel"
      aria-label={label}
      hidden={tab !== active}
      className={membersTabPanel()}
      {...{ [ANCHOR_PANEL_ATTR]: "" }}
    >
      {children}
    </div>
  );
}
