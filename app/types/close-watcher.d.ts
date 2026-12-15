interface CloseWatcherOptions {
  signal?: AbortSignal;
}

interface CloseWatcher extends EventTarget {
  requestClose(): void;
  close(): void;
  destroy(): void;
  oncancel: ((this: CloseWatcher, event: Event) => unknown) | null;
  onclose: ((this: CloseWatcher, event: Event) => unknown) | null;
}

interface CloseWatcherConstructor {
  new (options?: CloseWatcherOptions): CloseWatcher;
  readonly prototype: CloseWatcher;
}

interface Navigation extends EventTarget {
  readonly canGoBack: boolean;
}

interface Window {
  readonly CloseWatcher?: CloseWatcherConstructor;
  readonly navigation?: Navigation;
}
