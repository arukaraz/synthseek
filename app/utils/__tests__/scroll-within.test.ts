import { afterEach, describe, expect, it, vi } from "vitest";

import { alignTopWithin, centerWithin, revealAcross, revealNearest } from "../scroll-within";

function boxed(tag: string, left: number, width: number): HTMLElement {
  const element = document.createElement(tag);
  element.getBoundingClientRect = () => new DOMRect(left, 0, width, 40);
  return element;
}

describe("revealAcross", () => {
  it("scrolls forward by what the target hangs past the end", () => {
    const scroller = boxed("nav", 0, 390);
    scroller.scrollLeft = 10;

    revealAcross(boxed("a", 340, 120), scroller);

    expect(scroller.scrollLeft).toBe(80);
  });

  it("scrolls back by what the target hangs before the start", () => {
    const scroller = boxed("nav", 20, 390);
    scroller.scrollLeft = 200;

    revealAcross(boxed("a", -40, 120), scroller);

    expect(scroller.scrollLeft).toBe(140);
  });

  it("leaves the scroller alone when the target is already whole inside it", () => {
    const scroller = boxed("nav", 0, 390);
    scroller.scrollLeft = 55;

    revealAcross(boxed("a", 100, 120), scroller);

    expect(scroller.scrollLeft).toBe(55);
  });
});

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

describe("revealNearest", () => {
  const matchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = matchMedia;
  });

  it("brings the target into view by the shortest scroll, gliding", () => {
    const target = document.createElement("div");
    target.scrollIntoView = vi.fn();

    revealNearest(target);

    expect(target.scrollIntoView).toHaveBeenCalledWith({ block: "nearest", inline: "nearest", behavior: "smooth" });
  });

  it("jumps instead of gliding when the viewer asks for reduced motion", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const target = document.createElement("div");
    target.scrollIntoView = vi.fn();

    revealNearest(target);

    expect(target.scrollIntoView).toHaveBeenCalledWith({ block: "nearest", inline: "nearest", behavior: "auto" });
  });
});

describe("alignTopWithin", () => {
  it("scrolls so the target starts at the top of its scroller", () => {
    const scroller = sized("div", { top: 250, clientHeight: 400 });
    const target = sized("section", { top: 850 });
    scroller.appendChild(target);

    alignTopWithin(target, scroller);

    expect(scroller.scrollTo).toHaveBeenCalledWith({ top: 600, behavior: "smooth" });
  });
});
