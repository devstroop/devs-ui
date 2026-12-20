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
        <Stack align="center" justify="center" style={{ minHeight: "100%" }}>
          <div style={{ width: "100%", maxWidth: 960 }}>{children}</div>
        </Stack>
      </Body>
    </Layout>
  );
}
