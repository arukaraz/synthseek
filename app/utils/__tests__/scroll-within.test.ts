import { afterEach, describe, expect, it, vi } from "vitest";

import { centerWithin } from "../scroll-within";

function sized(tag: string, box: { top: number; height?: number; clientHeight?: number }): HTMLElement {
  const element = document.createElement(tag);
  Object.defineProperty(element, "offsetTop", { value: box.top });
  if (box.height !== undefined) Object.defineProperty(element, "offsetHeight", { value: box.height });
  if (box.clientHeight !== undefined) Object.defineProperty(element, "clientHeight", { value: box.clientHeight });
  element.scrollTo = vi.fn();
  return element;
}

describe("centerWithin", () => {
  const matchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = matchMedia;
    document.body.replaceChildren();
  });

  it("scrolls so the target sits in the middle of its scroller", () => {
    const scroller = sized("div", { top: 0, clientHeight: 400 });
    const target = sized("li", { top: 600, height: 100 });
    scroller.appendChild(target);

    centerWithin(target, scroller);

    expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 450, behavior: "smooth" });
  });

  it("measures the target from the scroller, not from the page, when the scroller sits lower down", () => {
    const scroller = sized("div", { top: 250, clientHeight: 400 });
    const target = sized("li", { top: 850, height: 100 });
    scroller.appendChild(target);

    centerWithin(target, scroller);

    expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 450, behavior: "smooth" });
  });

  it("stops at the top for a target near the start of the list", () => {
    const scroller = sized("div", { top: 0, clientHeight: 400 });
    const target = sized("li", { top: 40, height: 100 });
    scroller.appendChild(target);

    centerWithin(target, scroller);

    expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("jumps instead of gliding when the viewer asks for reduced motion", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const scroller = sized("div", { top: 0, clientHeight: 400 });
    const target = sized("li", { top: 600, height: 100 });
    scroller.appendChild(target);

    centerWithin(target, scroller);

    expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 450, behavior: "auto" });
  });
});
