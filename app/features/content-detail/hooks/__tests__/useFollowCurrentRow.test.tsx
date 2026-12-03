import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const centerWithin = vi.hoisted(() => vi.fn());

vi.mock("@utils/scroll-within", () => ({ centerWithin }));

import { CURRENT_ROW_ATTR, DRAGGING_ROW_ATTR } from "../../components/PlaylistWorkshop/constants";
import { useFollowCurrentRow } from "../useFollowCurrentRow";

function List({ ids, current, dragging = null }: { ids: string[]; current: string | null; dragging?: string | null }) {
  const scroller = useFollowCurrentRow(current);
  return (
    <div ref={scroller} data-testid="scroller">
      <ul>
        {ids.map((id) => (
          <li
            key={id}
            data-testid={id}
            {...(id === current ? { [CURRENT_ROW_ATTR]: "" } : {})}
            {...(id === dragging ? { [DRAGGING_ROW_ATTR]: "" } : {})}
          />
        ))}
      </ul>
    </div>
  );
}

describe("useFollowCurrentRow", () => {
  beforeEach(() => {
    centerWithin.mockClear();
  });

  it("centers the playing row inside the list when the list opens", () => {
    const view = render(<List ids={["a", "b", "c"]} current="b" />);

    expect(centerWithin).toHaveBeenCalledTimes(1);
    expect(centerWithin).toHaveBeenCalledWith(view.getByTestId("b"), view.getByTestId("scroller"));
  });

  it("moves to the next song when it starts", () => {
    const view = render(<List ids={["a", "b", "c"]} current="b" />);
    centerWithin.mockClear();

    view.rerender(<List ids={["a", "b", "c"]} current="c" />);

    expect(centerWithin).toHaveBeenCalledTimes(1);
    expect(centerWithin).toHaveBeenCalledWith(view.getByTestId("c"), view.getByTestId("scroller"));
  });

  it("stays put while the same song keeps playing, even when the list is reordered", () => {
    const view = render(<List ids={["a", "b", "c"]} current="b" />);
    centerWithin.mockClear();

    view.rerender(<List ids={["c", "b", "a"]} current="b" />);

    expect(centerWithin).not.toHaveBeenCalled();
  });

  it("does not move when nothing from the list is playing", () => {
    render(<List ids={["a", "b"]} current={null} />);

    expect(centerWithin).not.toHaveBeenCalled();
  });

  it("leaves the list where it is while a row is being dragged", () => {
    const view = render(<List ids={["a", "b", "c"]} current={null} dragging="a" />);

    view.rerender(<List ids={["a", "b", "c"]} current="c" dragging="a" />);

    expect(centerWithin).not.toHaveBeenCalled();
  });
});
