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

export function revealAcross(target: HTMLElement, scroller: HTMLElement): void {
  const targetBox = target.getBoundingClientRect();
  const scrollerBox = scroller.getBoundingClientRect();
  if (targetBox.right > scrollerBox.right) scroller.scrollLeft += targetBox.right - scrollerBox.right;
  else if (targetBox.left < scrollerBox.left) scroller.scrollLeft -= scrollerBox.left - targetBox.left;
}

export function revealNearest(target: HTMLElement): void {
  target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: readMotionReduced() ? "auto" : "smooth" });
}

export function alignTopWithin(target: HTMLElement, scroller: HTMLElement): void {
  scroller.scrollTo({
    top: Math.max(0, documentTop(target) - documentTop(scroller)),
    behavior: readMotionReduced() ? "auto" : "smooth",
  });
}

export function centerWithin(target: HTMLElement, scroller: HTMLElement): void {
  const slack = Math.max(0, (scroller.clientHeight - target.offsetHeight) / 2);
  scroller.scrollTo({
    top: Math.max(0, documentTop(target) - documentTop(scroller) - slack),
    behavior: readMotionReduced() ? "auto" : "smooth",
  });
}
