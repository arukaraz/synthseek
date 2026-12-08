"use client";

import { AddedDetail } from "./AddedDetail";
import { AddingDetail } from "./AddingDetail";
import { ConflictDetail } from "./ConflictDetail";
import { CopyDetail } from "./CopyDetail";
import { FailedDetail } from "./FailedDetail";
import { HaveDetail } from "./HaveDetail";
import { LeftOutDetail } from "./LeftOutDetail";
import { LengthDetail } from "./LengthDetail";
import { LocalDetail } from "./LocalDetail";
import { NoMatchDetail } from "./NoMatchDetail";
import { ReadingDetail } from "./ReadingDetail";
import { ReadyDetail } from "./ReadyDetail";
import { TwinDetail } from "./TwinDetail/TwinDetail";
import type { FileDetailProps } from "./types";

export function FileDetail({ entry, desk }: FileDetailProps) {
  const { file } = entry;

  switch (entry.standing) {
    case "waiting":
      return <ReadingDetail file={file} />;
    case "adding":
      return <AddingDetail />;
    case "added":
      return <AddedDetail file={file} />;
    case "have":
      return <HaveDetail file={file} />;
    case "failed":
      return <FailedDetail file={file} />;
    case "out":
      return <LeftOutDetail file={file} desk={desk} reason={entry.leftOut ?? "you"} />;
    case "ready":
      return file.own_tags === null ? <ReadyDetail file={file} desk={desk} /> : <LocalDetail file={file} desk={desk} />;
    case "needs":
      switch (entry.need) {
        case "title":
        case "retitle":
          return <LocalDetail file={file} desk={desk} />;
        case "conflict":
          return <ConflictDetail file={file} desk={desk} />;
        case "length":
          return <LengthDetail file={file} desk={desk} />;
        case "twin":
          return <TwinDetail file={entry.fellows[0] ?? file} desk={desk} fellows={entry.fellows} />;
        case "copy":
          return <CopyDetail file={file} desk={desk} />;
        case "misfit":
        case "nomatch":
        case null:
          return <NoMatchDetail file={file} desk={desk} />;
      }
  }
}
