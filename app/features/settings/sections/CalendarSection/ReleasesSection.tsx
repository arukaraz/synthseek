"use client";

import { useState } from "react";

import { useFollowedTotal } from "@hooks/api/queries/artist-follow/useFollowedTotal";

import { MostPlayedDialog } from "../../components/MostPlayedDialog";
import { CalendarEmpty } from "./components/CalendarEmpty";
import { CalendarMonth } from "./components/CalendarMonth";

export function ReleasesSection() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const followedTotal = useFollowedTotal();

  return (
    <>
      <CalendarMonth
        empty={followedTotal === 0 ? <CalendarEmpty onFollowMostPlayed={() => setDialogOpen(true)} /> : null}
      />
      <MostPlayedDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
