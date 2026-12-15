import { THEME_CHANGE_EVENT } from "./constants";

export function followThemeChanges(target: Document, apply: () => void): () => void {
  const view = target.defaultView;
  if (view === null) return () => undefined;
  let frame = 0;
  const schedule = () => {
    view.cancelAnimationFrame(frame);
    frame = view.requestAnimationFrame(apply);
  };
  const observer = new view.MutationObserver(schedule);
  observer.observe(target.head, { childList: true });
  target.addEventListener(THEME_CHANGE_EVENT, schedule);
  schedule();
  return () => {
    view.cancelAnimationFrame(frame);
    observer.disconnect();
    target.removeEventListener(THEME_CHANGE_EVENT, schedule);
  };
}
