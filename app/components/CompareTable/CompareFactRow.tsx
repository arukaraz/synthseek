"use client";

import { compareLabelCell, compareValueCell } from "./styles";
import type { CompareFactRowProps } from "./types";

export function CompareFactRow({ label, value }: CompareFactRowProps) {
  return (
    <tr>
      <th scope="row" className={compareLabelCell({ className: "text-left font-normal" })}>
        {label}
      </th>
      <td colSpan={3} className={compareValueCell()}>
        {value}
      </td>
    </tr>
  );
}
