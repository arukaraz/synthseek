const ESCAPE_KEY = "Escape";

let escapeInFlight = false;
let layerClosedInFlight = false;
let escapeListener: ((event: KeyboardEvent) => void) | null = null;
const backEscapes = new WeakSet<Event>();

function clearAfterTask(view: Window, clear: () => void): void {
  view.setTimeout(clear, 0);
}

export function noteKeydown(view: Window, event: Pick<KeyboardEvent, "key" | "isTrusted">): void {
  if (event.key !== ESCAPE_KEY || !event.isTrusted) return;
  escapeInFlight = true;
  clearAfterTask(view, () => {
    escapeInFlight = false;
  });
}

function listenForEscape(view: Window): void {
  if (escapeListener !== null) return;
  escapeListener = (event) => noteKeydown(view, event);
  view.addEventListener("keydown", escapeListener, { capture: true });
}

export function watchCloseRequest(onClose: () => void, view: Window = window): () => void {
  const Watcher = view.CloseWatcher;
  if (Watcher === undefined) return () => undefined;
  listenForEscape(view);
  const watcher = new Watcher();
  watcher.oncancel = (event) => {
    if (escapeInFlight) event.preventDefault();
  };
  watcher.onclose = () => {
    if (!escapeInFlight) onClose();
  };
  return () => watcher.destroy();
}

export function closeTopLayer(close?: () => void, view: Window = window): void {
  layerClosedInFlight = true;
  clearAfterTask(view, () => {
    layerClosedInFlight = false;
  });
  if (close !== undefined) {
    close();
    return;
  }
  const target = view.document.activeElement ?? view.document;
  const escape = new KeyboardEvent("keydown", { key: ESCAPE_KEY, code: ESCAPE_KEY, bubbles: true, cancelable: true });
  backEscapes.add(escape);
  target.dispatchEvent(escape);
}

export function refuseEscapeKeyOnly(event: KeyboardEvent): void {
  if (!backEscapes.has(event)) event.preventDefault();
}

export function layerClosedThisTask(): boolean {
  return layerClosedInFlight;
}
