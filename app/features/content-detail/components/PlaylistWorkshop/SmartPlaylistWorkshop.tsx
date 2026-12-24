"use client";

import { MemberPlaylistWorkshop } from "./MemberPlaylistWorkshop";
import { RecipePlaylistWorkshop } from "./RecipePlaylistWorkshop";
import { SetPlaylistWorkshop } from "./SetPlaylistWorkshop";
import type { SmartWorkshopProps } from "./types";

export function SmartPlaylistWorkshop({ smart, ...props }: SmartWorkshopProps) {
  switch (smart.kind) {
    case "set":
      return <SetPlaylistWorkshop {...props} smart={smart} />;
    case "member":
      return <MemberPlaylistWorkshop {...props} smart={smart} />;
    case "recipe":
      return <RecipePlaylistWorkshop {...props} smart={smart} />;
  }
}
