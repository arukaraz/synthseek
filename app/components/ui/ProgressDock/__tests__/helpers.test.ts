import type { TFunction } from "i18next";
import { CheckCircle, XCircle } from "lucide-react";
import { describe, expect, it } from "vitest";

import enErrors from "@modules/i18n/messages/en/errors.json";

import {
  buildFilesSubtitle,
  buildLinkImportSubtitle,
  buildRequestSubtitle,
  buildSubtitle,
  controlsFor,
  deriveDockCardModel,
  dockJobName,
  failureReasonKey,
  linkImportProgress,
  linkImportTarget,
  presentationFor,
  providerLabelKey,
  ringStyle,
  statusIconGlyph,
  titleKey,
} from "../helpers";

describe("providerLabelKey", () => {
  it("names every library source an import can come from, and falls back for anything else", () => {
    expect(providerLabelKey("spotify")).toBe("progressDock.provider.spotify");
    expect(providerLabelKey("youtube")).toBe("progressDock.provider.youtube");
    expect(providerLabelKey("toString")).toBe("progressDock.provider.generic");
    expect(providerLabelKey("plex")).toBe("progressDock.provider.plex");
    expect(providerLabelKey("navidrome")).toBe("progressDock.provider.navidrome");
    expect(providerLabelKey("jellyfin")).toBe("progressDock.provider.jellyfin");
    expect(providerLabelKey("deezer")).toBe("progressDock.provider.generic");
    expect(providerLabelKey(undefined)).toBe("progressDock.provider.generic");
  });
});

describe("failureReasonKey", () => {
  it("explains a playlist skipped because its owner is over quota", () => {
    expect(failureReasonKey("quotaExceeded")).toBe("progressDock.failureReason.quotaExceeded");
  });

  it("explains a playlist refused because its source withholds the songs", () => {
    expect(failureReasonKey("contentsWithheld")).toBe("progressDock.failureReason.contentsWithheld");
  });

  it("falls back to the plain failed label when no reason came with the failure", () => {
    expect(failureReasonKey(undefined)).toBe("progressDock.itemState.failed");
  });
});
import type { DockCounts, DockItem, DockJob } from "../types";

function counts(partial: Partial<DockCounts>): DockCounts {
  return { done: 0, skipped: 0, waiting: 0, ready: 0, failed: 0, total: 0, ...partial };
}

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key}:${JSON.stringify(params)}` : key) as unknown as TFunction<"appShell">;

describe("ProgressDock helpers", () => {
  describe("ringStyle", () => {
    it("fills the complete ring at ratio 1", () => {
      expect(ringStyle(1)).toEqual({ "--dock-ring-fill": "360deg" });
    });

    it("fills nothing at ratio 0", () => {
      expect(ringStyle(0)).toEqual({ "--dock-ring-fill": "0deg" });
    });

    it("fills half the ring at ratio 0.5", () => {
      expect(ringStyle(0.5)).toEqual({ "--dock-ring-fill": "180deg" });
    });
  });

  describe("buildSubtitle", () => {
    it("leads with the failed count when any item failed", () => {
      const subtitle = buildSubtitle(counts({ done: 1, failed: 2, total: 4 }), true, t);
      expect(subtitle.accent).toBe("2");
      expect(subtitle.accentTone).toBe("error");
      expect(subtitle.rest).toBe("progressDock.subtitle.failed");
    });

    it("shows the imported vs already-in-library breakdown on a terminal skipped job", () => {
      const subtitle = buildSubtitle(counts({ done: 2, skipped: 1, total: 3 }), true, t);
      expect(subtitle.accent).toBe("2");
      expect(subtitle.accentTone).toBe("sync");
      expect(subtitle.rest).toBe('progressDock.subtitle.skippedBreakdown:{"skipped":1}');
    });

    it("keeps the of-total form while running even with skipped items", () => {
      const subtitle = buildSubtitle(counts({ done: 2, skipped: 1, total: 4 }), false, t);
      expect(subtitle.rest).toBe('progressDock.subtitle.ofTotal:{"total":4}');
    });

    it("keeps the of-total form on a terminal job with no skips", () => {
      const subtitle = buildSubtitle(counts({ done: 3, total: 3 }), true, t);
      expect(subtitle.rest).toBe('progressDock.subtitle.ofTotal:{"total":3}');
    });
  });

  describe("presentationFor", () => {
    it("derives a ring for the three existing kinds", () => {
      expect(presentationFor("playlist-sync", "running", 0.5, 50)).toEqual({
        indicator: "ring",
        ratio: 0.5,
        percent: 50,
      });
      expect(presentationFor("library-import", "complete", 1, 100)).toEqual({
        indicator: "ring",
        ratio: 1,
        percent: 100,
      });
      expect(presentationFor("file-import", "failed", 0.2, 20)).toEqual({ indicator: "ring", ratio: 0.2, percent: 20 });
    });

    it("derives a spinner for a running request and a status icon once terminal", () => {
      expect(presentationFor("request", "running", 0, 0)).toEqual({ indicator: "spinner" });
      expect(presentationFor("request", "complete", 0, 0)).toEqual({ indicator: "status-icon", status: "complete" });
      expect(presentationFor("request", "failed", 0, 0)).toEqual({ indicator: "status-icon", status: "failed" });
      expect(presentationFor("request", "partial", 0, 0)).toEqual({ indicator: "status-icon", status: "partial" });
    });

    it("gives approved imports the counting ring, since the dock knows how many are left", () => {
      expect(presentationFor("review-approve", "running", 0.25, 25)).toEqual({
        indicator: "ring",
        ratio: 0.25,
        percent: 25,
      });
    });
  });

  describe("controlsFor", () => {
    it("keeps toggle and close for the three existing kinds", () => {
      expect(controlsFor("playlist-sync", "running")).toEqual({ toggle: true, close: true, open: false });
      expect(controlsFor("library-import", "complete")).toEqual({ toggle: true, close: true, open: false });
    });

    it("hides every control while a request runs and shows only close once terminal", () => {
      expect(controlsFor("request", "running")).toEqual({ toggle: false, close: false, open: false });
      expect(controlsFor("request", "complete")).toEqual({ toggle: false, close: true, open: false });
      expect(controlsFor("request", "failed")).toEqual({ toggle: false, close: true, open: false });
    });

    it("withholds close while approved imports run, because dismissing would strand their rows", () => {
      expect(controlsFor("review-approve", "running")).toEqual({ toggle: true, close: false, open: false });
      expect(controlsFor("review-approve", "complete")).toEqual({ toggle: true, close: true, open: false });
      expect(controlsFor("review-approve", "partial")).toEqual({ toggle: true, close: true, open: false });
    });

    it("lets uploaded files be reopened at any time but dismissed only once their batch settles", () => {
      expect(controlsFor("drop-import", "running")).toEqual({ toggle: false, close: false, open: true });
      expect(controlsFor("drop-import", "partial")).toEqual({ toggle: false, close: true, open: true });
      expect(controlsFor("drop-import", "complete")).toEqual({ toggle: false, close: true, open: true });
    });
  });

  describe("buildFilesSubtitle", () => {
    it("counts every settled file as checked while the batch runs", () => {
      expect(buildFilesSubtitle(counts({ done: 3, skipped: 1, waiting: 2, failed: 1, total: 10 }), false, t)).toEqual({
        accent: "",
        accentTone: "sync",
        rest: 'progressDock.subtitle.filesChecked:{"done":7,"total":10}',
      });
    });

    it("names only the outcomes a settled batch has, and turns red when one failed", () => {
      expect(buildFilesSubtitle(counts({ done: 8, total: 8 }), true, t).rest).toBe(
        'progressDock.subtitle.filesDone:{"count":8}'
      );
      const mixed = buildFilesSubtitle(counts({ done: 4, skipped: 1, waiting: 2, failed: 1, total: 8 }), true, t);
      expect(mixed.rest).toBe(
        'progressDock.subtitle.filesDone:{"count":4} · progressDock.subtitle.filesHeld:{"count":1} · progressDock.subtitle.filesNeedYou:{"count":2} · progressDock.subtitle.filesFailed:{"count":1}'
      );
      expect(mixed.accentTone).toBe("error");
    });

    it("leads with the files ready to add and drops a zero done count beside them", () => {
      expect(buildFilesSubtitle(counts({ ready: 3, waiting: 1, total: 4 }), true, t).rest).toBe(
        'progressDock.subtitle.filesReady:{"count":3} · progressDock.subtitle.filesNeedYou:{"count":1}'
      );
      expect(buildFilesSubtitle(counts({ ready: 2, done: 5, total: 7 }), true, t).rest).toBe(
        'progressDock.subtitle.filesReady:{"count":2} · progressDock.subtitle.filesDone:{"count":5}'
      );
    });

    it("counts a ready file as checked while the rest is still read", () => {
      expect(buildFilesSubtitle(counts({ ready: 2, done: 1, total: 6 }), false, t).rest).toBe(
        'progressDock.subtitle.filesChecked:{"done":3,"total":6}'
      );
    });

    it("never counts a file the library already held as done", () => {
      expect(buildFilesSubtitle(counts({ skipped: 5, done: 1, total: 6 }), true, t).rest).toBe(
        'progressDock.subtitle.filesDone:{"count":1} · progressDock.subtitle.filesHeld:{"count":5}'
      );
    });

    it("titles a settled batch with files still waiting as checked, not imported", () => {
      expect(titleKey("drop-import", "partial")).toBe("progressDock.title.dropImportPartial");
      expect(titleKey("drop-import", "complete")).toBe("progressDock.title.dropImportDone");
      expect(titleKey("library-import", "partial")).toBe("progressDock.title.libraryImportDone");
    });
  });

  describe("statusIconGlyph", () => {
    it("maps failed to the X glyph and every other terminal status to the check glyph", () => {
      expect(statusIconGlyph("failed")).toBe(XCircle);
      expect(statusIconGlyph("complete")).toBe(CheckCircle);
      expect(statusIconGlyph("partial")).toBe(CheckCircle);
    });
  });

  describe("buildRequestSubtitle", () => {
    it("uses the short processing copy at or below the long-run threshold while running", () => {
      const subtitle = buildRequestSubtitle("running", 40, t);
      expect(subtitle.accent).toBe("");
      expect(subtitle.rest).toBe('progressDock.subtitle.processingTracks:{"count":40}');
    });

    it("uses the long-run processing copy above the threshold while running", () => {
      const subtitle = buildRequestSubtitle("running", 41, t);
      expect(subtitle.rest).toBe('progressDock.subtitle.processingTracksLong:{"count":41}');
    });

    it("pluralizes the running copy correctly for a single track", () => {
      const subtitle = buildRequestSubtitle("running", 1, t);
      expect(subtitle.rest).toBe('progressDock.subtitle.processingTracks:{"count":1}');
    });

    it("shows the queued-tracks count on a complete request, never the done-of-total form", () => {
      const subtitle = buildRequestSubtitle("complete", 71, t);
      expect(subtitle.accent).toBe("");
      expect(subtitle.accentTone).toBe("sync");
      expect(subtitle.rest).toBe('progressDock.subtitle.requestComplete:{"count":71}');
    });

    it("pluralizes the complete copy for a single track", () => {
      const subtitle = buildRequestSubtitle("complete", 1, t);
      expect(subtitle.rest).toBe('progressDock.subtitle.requestComplete:{"count":1}');
    });

    it("shows the unavailable copy on a partial request", () => {
      const subtitle = buildRequestSubtitle("partial", 71, t);
      expect(subtitle.accentTone).toBe("sync");
      expect(subtitle.rest).toBe("progressDock.subtitle.requestPartial");
    });

    it("shows the failed copy with an error tone on a failed request", () => {
      const subtitle = buildRequestSubtitle("failed", 71, t);
      expect(subtitle.accentTone).toBe("error");
      expect(subtitle.rest).toBe("progressDock.subtitle.requestFailed");
    });

    it("names the coded cause of a failed request instead of the generic failed copy", () => {
      const subtitle = buildRequestSubtitle("failed", 71, t, { appCode: "QUOTA_LIBRARY_FULL", appParams: null });
      expect(subtitle.accentTone).toBe("error");
      expect(subtitle.rest).toBe(enErrors.QUOTA_LIBRARY_FULL.title);
    });

    it("ignores a coded cause on a request that did not fail", () => {
      const subtitle = buildRequestSubtitle("complete", 3, t, { appCode: "QUOTA_LIBRARY_FULL", appParams: null });
      expect(subtitle.rest).toBe('progressDock.subtitle.requestComplete:{"count":3}');
    });
  });

  describe("a playlist imported by its link", () => {
    function linkJob(overrides: Partial<DockJob> = {}, item: Partial<DockItem> = {}): DockJob {
      return {
        id: "link-1",
        kind: "link-import",
        provider: "youtube",
        status: "running",
        updatedAt: 0,
        items: [{ key: "PL1", name: "Classic Punk", state: "importing", ...item }],
        ...overrides,
      };
    }

    const result = { externalId: "youtube:playlist:PL 1", queued: 27, ready: 0, notFound: 14 };

    it("shows a spinner while it runs and a status icon once it ends, never a ring", () => {
      expect(presentationFor("link-import", "running", 0.5, 50)).toEqual({ indicator: "spinner" });
      expect(presentationFor("link-import", "complete", 1, 100)).toEqual({
        indicator: "status-icon",
        status: "complete",
      });
    });

    it("can be closed while it runs and has no list to fold", () => {
      expect(controlsFor("link-import", "running")).toEqual({ toggle: false, close: true, open: false });
    });

    it("is named after its playlist whatever the playlist's state", () => {
      expect(dockJobName(linkJob({}, { state: "done" }))).toBe("Classic Punk");
      expect(dockJobName(linkJob({ items: [] }))).toBe("");
    });

    it("names any other job after the item it is working on", () => {
      const job = linkJob({ kind: "library-import" }, { state: "done" });
      expect(dockJobName(job)).toBe("");
    });

    it("counts the songs looked for while it runs", () => {
      const subtitle = buildLinkImportSubtitle(linkJob({}, { tracks: { processed: 12, total: 41 } }), t);
      expect(subtitle).toEqual({
        accent: "",
        accentTone: "sync",
        rest: 'progressDock.subtitle.findingSongs:{"processed":12,"total":41}',
      });
    });

    it("says it is importing before any count is known", () => {
      expect(buildLinkImportSubtitle(linkJob(), t).rest).toBe("progressDock.itemState.importing");
    });

    it("lists what is downloading, what was already there and what was not found, skipping a zero", () => {
      expect(buildLinkImportSubtitle(linkJob({}, { state: "done", result }), t).rest).toBe(
        'progressDock.subtitle.songsDownloading:{"count":27} · progressDock.subtitle.songsNotFound:{"count":14}'
      );
      expect(
        buildLinkImportSubtitle(linkJob({}, { state: "done", result: { ...result, queued: 0, ready: 3 } }), t).rest
      ).toBe('progressDock.subtitle.songsInLibrary:{"count":3} · progressDock.subtitle.songsNotFound:{"count":14}');
    });

    it("gives the reason a playlist failed, in the error tone", () => {
      expect(buildLinkImportSubtitle(linkJob({}, { state: "failed", reason: "quotaExceeded" }), t)).toEqual({
        accent: "",
        accentTone: "error",
        rest: "progressDock.failureReason.quotaExceeded",
      });
    });

    it("says a playlist that was skipped is already in the library", () => {
      expect(buildLinkImportSubtitle(linkJob({}, { state: "skipped" }), t).rest).toBe("progressDock.itemSkippedReason");
    });

    it("says nothing for a job with no playlist", () => {
      expect(buildLinkImportSubtitle(linkJob({ items: [] }), t).rest).toBe("");
    });

    it("fills its bar by the share of songs looked for, only while it runs", () => {
      expect(linkImportProgress(linkJob({}, { tracks: { processed: 10, total: 40 } }))).toBe(25);
      expect(linkImportProgress(linkJob())).toBe(0);
      expect(linkImportProgress(linkJob({}, { tracks: { processed: 0, total: 0 } }))).toBe(0);
      expect(linkImportProgress(linkJob({ status: "complete" }, { tracks: { processed: 40, total: 40 } }))).toBeNull();
    });

    it("links to the playlist's request once it ended with a result, and to nothing before or without one", () => {
      expect(linkImportTarget(linkJob({ status: "complete" }, { state: "done", result }))).toBe(
        "/requests?selected=youtube%3Aplaylist%3APL%201"
      );
      expect(linkImportTarget(linkJob({ status: "running" }, { state: "done", result }))).toBeNull();
      expect(linkImportTarget(linkJob({ status: "failed" }, { state: "failed" }))).toBeNull();
    });

    it("draws the card of a running import with its wrapped line, its bar and no link", () => {
      const model = deriveDockCardModel(linkJob({}, { tracks: { processed: 10, total: 40 } }), t);
      expect(model.title).toBe(
        'progressDock.title.linkImportRunning:{"provider":"progressDock.provider.youtube","name":"Classic Punk"}'
      );
      expect(model.wrapSubtitle).toBe(true);
      expect(model.mobileMeta).toBe(model.subtitle.rest);
      expect(model.progress).toBe(25);
      expect(model.target).toBeNull();
    });

    it("draws the card of an ended import with its link, its result line and no bar", () => {
      const model = deriveDockCardModel(linkJob({ status: "complete" }, { state: "done", result }), t);
      expect(model.title).toBe(
        'progressDock.title.linkImportDone:{"provider":"progressDock.provider.youtube","name":"Classic Punk"}'
      );
      expect(model.progress).toBeNull();
      expect(model.target).toBe("/requests?selected=youtube%3Aplaylist%3APL%201");
      expect(model.mobileMeta).toBe(model.subtitle.rest);
    });

    it.each(["library-import", "playlist-sync", "file-import", "review-approve", "request"] as const)(
      "draws no bar and no link on the card of a %s job, running or ended",
      (kind) => {
        const running = deriveDockCardModel(linkJob({ kind }, { tracks: { processed: 10, total: 40 } }), t);
        expect(running.progress).toBeNull();
        expect(running.target).toBeNull();

        const ended = deriveDockCardModel(linkJob({ kind, status: "complete" }, { state: "done", result }), t);
        expect(ended.progress).toBeNull();
        expect(ended.target).toBeNull();
      }
    );

    it("keeps the item counter of a library import on one line, with the phone line naming the item at work", () => {
      const model = deriveDockCardModel(linkJob({ kind: "library-import" }), t);
      expect(model.wrapSubtitle).toBe(false);
      expect(model.mobileMeta).toContain("progressDock.mobileMeta");
      expect(model.mobileMeta).toContain("Classic Punk");
    });

    it("wraps the line of a request only while it runs", () => {
      expect(deriveDockCardModel(linkJob({ kind: "request" }), t).wrapSubtitle).toBe(true);
      expect(deriveDockCardModel(linkJob({ kind: "request", status: "complete" }), t).wrapSubtitle).toBe(false);
    });
  });

  describe("titleKey", () => {
    it("uses the queueing title while a request runs", () => {
      expect(titleKey("request", "running")).toBe("progressDock.title.queueing");
    });

    it("uses the queued title for a complete or partial request", () => {
      expect(titleKey("request", "complete")).toBe("progressDock.title.queued");
      expect(titleKey("request", "partial")).toBe("progressDock.title.queued");
    });

    it("uses the queue-failed title for a failed request", () => {
      expect(titleKey("request", "failed")).toBe("progressDock.title.queueFailed");
    });

    it("names a playlist imported by link while it runs, once it ends, and when it could not be imported", () => {
      expect(titleKey("link-import", "running")).toBe("progressDock.title.linkImportRunning");
      expect(titleKey("link-import", "complete")).toBe("progressDock.title.linkImportDone");
      expect(titleKey("link-import", "partial")).toBe("progressDock.title.linkImportDone");
      expect(titleKey("link-import", "failed")).toBe("progressDock.title.linkImportFailed");
    });

    it("keeps the done title for a library import that failed", () => {
      expect(titleKey("library-import", "failed")).toBe("progressDock.title.libraryImportDone");
    });

    it("leaves the existing kinds' titles unchanged", () => {
      expect(titleKey("playlist-sync", "running")).toBe("progressDock.title.playlistSyncRunning");
      expect(titleKey("playlist-sync", "complete")).toBe("progressDock.title.playlistSyncDone");
      expect(titleKey("library-import", "running")).toBe("progressDock.title.libraryImportRunning");
      expect(titleKey("library-import", "complete")).toBe("progressDock.title.libraryImportDone");
      expect(titleKey("file-import", "running")).toBe("progressDock.title.fileImportRunning");
      expect(titleKey("file-import", "complete")).toBe("progressDock.title.fileImportDone");
    });
  });
});
