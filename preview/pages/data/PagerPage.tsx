import { useState } from "react";
import { Breadcrumb, Pager, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function PagerPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const total = 84;

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "Pager", icon: "last_page" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Pager
        </Text>
      </Stack>
      <DemoSection>
        <Stack gap={12}>
          <Text variant="body2" muted>
            Page {page} · Showing {pageSize} items per page ({total} total records)
          </Text>
          <Pager
            total={total}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            pageSizeOptions={[10, 25, 50]}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
