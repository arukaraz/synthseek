import { centerWithin } from "@utils/scroll-within";

const ANCHOR_ATTR = "data-anchor-target";
const GLOW_ATTR = "data-glow";
const GLOW_DURATION_MS = 5000;
const WAIT_FOR_MOUNT_MS = 3000;
const SCROLLER_ATTR = "data-glow-scroller";
export const ANCHOR_PANEL_ATTR = "data-anchor-panel";
export const ANCHOR_REVEAL_EVENT = "anchor-reveal";

let activeCleanup: (() => void) | null = null;

function findAnchorTarget(hash: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[${ANCHOR_ATTR}="${CSS.escape(hash)}"]`);
}

function revealTarget(target: HTMLElement): void {
  const scroller = target.closest<HTMLElement>(`[${SCROLLER_ATTR}]`);
  if (scroller) {
    centerWithin(target, scroller);
    target.focus({ preventScroll: true });
    return;
  }
  target.scrollIntoView({ behavior: "smooth", block: "center" });
}

function showWhenPanelOpens(target: HTMLElement, panel: HTMLElement): () => void {
  const observer = new MutationObserver(() => {
    if (panel.hidden) return;
    observer.disconnect();
    revealTarget(target);
  });
  observer.observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  panel.dispatchEvent(new CustomEvent(ANCHOR_REVEAL_EVENT));
  return () => observer.disconnect();
}

function glowTarget(target: HTMLElement): () => void {
  const hiddenPanel = target.closest<HTMLElement>(`[${ANCHOR_PANEL_ATTR}][hidden]`);
  const stopWaiting = hiddenPanel ? showWhenPanelOpens(target, hiddenPanel) : null;
  if (!hiddenPanel) revealTarget(target);
  target.setAttribute(GLOW_ATTR, "true");
  const timer = window.setTimeout(() => target.removeAttribute(GLOW_ATTR), GLOW_DURATION_MS);

  return () => {
    stopWaiting?.();
    window.clearTimeout(timer);
    target.removeAttribute(GLOW_ATTR);
  };
}

export function hashTargetFromLocation(): string {
  const { hash } = window.location;
  return hash.startsWith("#") ? hash.slice(1) : hash;
}

export function clearHashTargetGlow(): void {
  activeCleanup?.();
  activeCleanup = null;
}

export function triggerHashTargetGlow(hash: string): void {
  clearHashTargetGlow();
  if (!hash) return;

  const mounted = findAnchorTarget(hash);
  if (mounted) {
    activeCleanup = glowTarget(mounted);
    return;
  }

  let giveUp = 0;
  const observer = new MutationObserver(() => {
    const target = findAnchorTarget(hash);
    if (!target) return;
    observer.disconnect();
    window.clearTimeout(giveUp);
    activeCleanup = glowTarget(target);
  });

  observer.observe(document.body, { childList: true, subtree: true });
  giveUp = window.setTimeout(() => observer.disconnect(), WAIT_FOR_MOUNT_MS);
  activeCleanup = () => {
    window.clearTimeout(giveUp);
    observer.disconnect();
  };
}
