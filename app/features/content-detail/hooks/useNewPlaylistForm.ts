"use client";

import { useState } from "react";

import type { NewPlaylistInitial } from "../components/PlaylistWorkshop/types";

export function useNewPlaylistForm(initial: NewPlaylistInitial) {
  const [type, setType] = useState(initial.type);
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [visibility, setVisibility] = useState(initial.visibility);
  const [tracks, setTracks] = useState(initial.tracks);
  const [set, setSet] = useState(initial.set);

  return {
    type,
    setType,
    name,
    setName,
    description,
    setDescription,
    visibility,
    setVisibility,
    tracks,
    setTracks,
    set,
    setSet,
  };
}
