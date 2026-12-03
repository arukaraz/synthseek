import { readMotionReduced } from "@modules/accessibility";

function documentTop(element: HTMLElement): number {
  let top = 0;
  let node: Element | null = element;
  while (node instanceof HTMLElement) {
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return top;
}

export function centerWithin(target: HTMLElement, scroller: HTMLElement): void {
  const slack = Math.max(0, (scroller.clientHeight - target.offsetHeight) / 2);
  scroller.scrollTo({
    top: Math.max(0, documentTop(target) - documentTop(scroller) - slack),
    behavior: readMotionReduced() ? "auto" : "smooth",
  });
}
