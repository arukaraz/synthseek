import { readMotionReduced } from "@modules/accessibility";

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

function offsetWithin(target: HTMLElement, scroller: HTMLElement): number {
  let top = 0;
  let node: Element | null = target;
  while (node instanceof HTMLElement && node !== scroller) {
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return top;
}

function centerInScroller(target: HTMLElement, scroller: HTMLElement): void {
  const slack = Math.max(0, (scroller.clientHeight - target.offsetHeight) / 2);
  scroller.scrollTo({
    top: Math.max(0, offsetWithin(target, scroller) - slack),
    behavior: readMotionReduced() ? "auto" : "smooth",
  });
  target.focus({ preventScroll: true });
}

function revealTarget(target: HTMLElement): void {
  const scroller = target.closest<HTMLElement>(`[${SCROLLER_ATTR}]`);
  if (scroller) {
    centerInScroller(target, scroller);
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
