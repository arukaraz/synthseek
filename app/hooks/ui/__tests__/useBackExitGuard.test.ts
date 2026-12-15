import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mockMatchMedia } from "@test/mocks/browser.mock";
import { closeTopLayer } from "@utils/closeWatcher";
import {
  activeWatchers,
  backGesture,
  installCloseWatcher,
  removeCloseWatcher,
} from "@utils/__tests__/fakeCloseWatcher";

import { EXIT_HINT_MS, EXIT_HINT_TOAST_ID } from "../constants";
import { useBackExitGuard } from "../useBackExitGuard";

const toast = vi.hoisted(() => vi.fn());

vi.mock("sonner", () => ({ toast }));

class FakeNavigation extends EventTarget {
  canGoBack = false;

  go(canGoBack: boolean): void {
    this.canGoBack = canGoBack;
    this.dispatchEvent(new Event("currententrychange"));
  }
}

let navigation: FakeNavigation;

function installedOnPhone(installed: boolean, coarse = true): void {
  mockMatchMedia((query) => (query === "(display-mode: standalone)" ? installed : coarse));
}

describe("useBackExitGuard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    installCloseWatcher();
    navigation = new FakeNavigation();
    Object.defineProperty(window, "navigation", { value: navigation, configurable: true, writable: true });
    toast.mockClear();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    removeCloseWatcher();
    Reflect.deleteProperty(window, "navigation");
  });

  it("shows the exit hint on back at the first page of the installed app, then lets the next back leave", () => {
    installedOnPhone(true);
    renderHook(() => useBackExitGuard());
    expect(activeWatchers()).toHaveLength(1);
    backGesture();
    expect(toast).toHaveBeenCalledWith("Press back again to exit", {
      id: EXIT_HINT_TOAST_ID,
      duration: EXIT_HINT_MS,
    });
    expect(activeWatchers()).toHaveLength(0);
    vi.advanceTimersByTime(EXIT_HINT_MS);
    expect(activeWatchers()).toHaveLength(1);
  });

  it("does nothing in a browser tab", () => {
    installedOnPhone(false);
    renderHook(() => useBackExitGuard());
    expect(activeWatchers()).toHaveLength(0);
  });

  it("does nothing on a desktop install, where back is not a gesture", () => {
    installedOnPhone(true, false);
    renderHook(() => useBackExitGuard());
    expect(activeWatchers()).toHaveLength(0);
  });

  it("lets back go to the previous page while there is one, and guards again at the first page", () => {
    installedOnPhone(true);
    renderHook(() => useBackExitGuard());
    navigation.go(true);
    expect(activeWatchers()).toHaveLength(0);
    navigation.go(false);
    expect(activeWatchers()).toHaveLength(1);
  });

  it("stays armed without a hint when the same back closed an open layer", () => {
    installedOnPhone(true);
    renderHook(() => useBackExitGuard());
    closeTopLayer();
    backGesture();
    expect(toast).not.toHaveBeenCalled();
    expect(activeWatchers()).toHaveLength(1);
  });

  it("releases its watcher when unmounted", () => {
    installedOnPhone(true);
    const { unmount } = renderHook(() => useBackExitGuard());
    unmount();
    expect(activeWatchers()).toHaveLength(0);
    navigation.go(false);
    expect(activeWatchers()).toHaveLength(0);
  });
});
