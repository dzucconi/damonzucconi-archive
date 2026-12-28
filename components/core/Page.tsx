import { Grid } from "@auspices/iris";
import type { ReactNode } from "react";

export function Page({ children }: { children: ReactNode }) {
  return <main className="page">{children}</main>;
}

export function ArchiveGrid({ children }: { children: ReactNode }) {
  return (
    <Grid
      className="archive-grid"
      style={{
        gridTemplateColumns:
          "repeat(auto-fill,minmax(min(100%,var(--tile)),1fr))",
      }}
    >
      {children}
    </Grid>
  );
}
