import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const url = vi.hoisted(() => ({ value: undefined as string | undefined, set: vi.fn(), key: "" }));

vi.mock("@hooks/ui/useUrlParam", () => ({
  useUrlParam: (key: string) => {
    url.key = key;
    return [url.value, url.set];
  },
}));

vi.mock("@features/drop-import", () => ({
  DropImportModal: ({
    open,
    initialBatchId,
    onOpenChange,
  }: {
    open: boolean;
    initialBatchId: string | null;
    onOpenChange: (open: boolean) => void;
  }) =>
    open ? (
      <button type="button" onClick={() => onOpenChange(false)}>
        batch {initialBatchId}
      </button>
    ) : null,
}));

import { ImportBatchFromLink } from "../components/ImportBatchFromLink";

describe("ImportBatchFromLink", () => {
  beforeEach(() => {
    url.value = undefined;
    url.set.mockClear();
  });

  it("stays shut without the link parameter", () => {
    render(<ImportBatchFromLink />);

    expect(url.key).toBe("importBatch");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("opens the import on the linked batch and drops the parameter on close", async () => {
    url.value = "batch-7";
    render(<ImportBatchFromLink />);

    await userEvent.click(screen.getByRole("button", { name: "batch batch-7" }));
    expect(url.set).toHaveBeenCalledWith(null);
  });
});
