export class FakeCloseWatcher {
  static instances: FakeCloseWatcher[] = [];
  oncancel: ((event: Event) => unknown) | null = null;
  onclose: ((event: Event) => unknown) | null = null;
  active = true;

  constructor() {
    FakeCloseWatcher.instances.push(this);
  }

  requestClose(): void {
    if (!this.active) return;
    const cancel = new Event("cancel", { cancelable: true });
    this.oncancel?.(cancel);
    if (cancel.defaultPrevented) return;
    this.close();
  }

  close(): void {
    if (!this.active) return;
    this.active = false;
    this.onclose?.(new Event("close"));
  }

  destroy(): void {
    this.active = false;
  }
}

export function installCloseWatcher(): void {
  FakeCloseWatcher.instances = [];
  Object.defineProperty(window, "CloseWatcher", { value: FakeCloseWatcher, configurable: true, writable: true });
}

export function removeCloseWatcher(): void {
  Reflect.deleteProperty(window, "CloseWatcher");
  FakeCloseWatcher.instances = [];
}

export function activeWatchers(): FakeCloseWatcher[] {
  return FakeCloseWatcher.instances.filter((watcher) => watcher.active);
}

export function backGesture(): void {
  const active = activeWatchers();
  active[active.length - 1]?.requestClose();
}
