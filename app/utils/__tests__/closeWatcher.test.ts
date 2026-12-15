import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { closeTopLayer, layerClosedThisTask, noteKeydown, watchCloseRequest } from "../closeWatcher";
import { activeWatchers, backGesture, installCloseWatcher, removeCloseWatcher } from "./fakeCloseWatcher";

describe("watchCloseRequest", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    installCloseWatcher();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    removeCloseWatcher();
  });

  it("does nothing where the browser has no close watcher", () => {
    removeCloseWatcher();
    const onClose = vi.fn();
    const release = watchCloseRequest(onClose);
    backGesture();
    release();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("runs the callback when the back gesture closes the watcher", () => {
    const onClose = vi.fn();
    watchCloseRequest(onClose);
    backGesture();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stops listening once released", () => {
    const onClose = vi.fn();
    const release = watchCloseRequest(onClose);
    release();
    expect(activeWatchers()).toHaveLength(0);
    backGesture();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("keeps the watcher and skips the callback for a real Escape key, which the layer already handles", () => {
    const onClose = vi.fn();
    watchCloseRequest(onClose);
    noteKeydown(window, { key: "Escape", isTrusted: true });
    backGesture();
    expect(onClose).not.toHaveBeenCalled();
    expect(activeWatchers()).toHaveLength(1);
    vi.runOnlyPendingTimers();
    backGesture();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not take a synthetic Escape for a real one", () => {
    const onClose = vi.fn();
    watchCloseRequest(onClose);
    noteKeydown(window, { key: "Escape", isTrusted: false });
    noteKeydown(window, { key: "Enter", isTrusted: true });
    backGesture();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("closeTopLayer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("presses Escape on the document and marks a layer as closed for the rest of the task", () => {
    const keys: string[] = [];
    const listener = (event: KeyboardEvent) => keys.push(event.key);
    document.addEventListener("keydown", listener);
    closeTopLayer();
    document.removeEventListener("keydown", listener);
    expect(keys).toEqual(["Escape"]);
    expect(layerClosedThisTask()).toBe(true);
    vi.runOnlyPendingTimers();
    expect(layerClosedThisTask()).toBe(false);
  });
});
