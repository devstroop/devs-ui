import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "./Table.js";

describe("Table", () => {
  it("applies striped, compact density, gridLines, stickyHeader, and renders TableFooter", () => {
    const { container } = render(
      <Table striped density="compact" gridLines="both" stickyHeader>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Count</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Alpha</TableCell>
            <TableCell>10</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell>10</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    );

    const table = container.querySelector("table")!;
    expect(table.className).toContain("ui-table--striped");
    expect(table.className).toContain("ui-table--compact");
    expect(table.className).toContain("ui-table--lines-both");
    expect(table.className).toContain("ui-table--sticky-header");
    expect(screen.getByText("Total")).toBeInTheDocument();
  });
});
