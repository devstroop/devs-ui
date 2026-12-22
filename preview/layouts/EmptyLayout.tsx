import type { ReactNode } from "react";
import { Body, Header, Layout, Stack } from "../../src";

export interface EmptyLayoutProps {
  header?: ReactNode;
  children: ReactNode;
}

export function EmptyLayout({ header, children }: EmptyLayoutProps) {
  return (
    <Layout>
      {header ? <Header>{header}</Header> : null}
      <Body>
        <Stack align="center" justify="center" className="dx-preview-empty-layout">
          <div className="dx-preview-empty-layout__inner">{children}</div>
        </Stack>
      </Body>
    </Layout>
  );
}
