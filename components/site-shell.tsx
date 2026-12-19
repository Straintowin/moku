import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const restoreLight = `
  try {
    const shell = document.getElementById("top");
    if (!shell.dataset.light && localStorage.getItem("moku-light") === "evening") {
      shell.dataset.light = "evening";
    }
  } catch {}
`;

export function SiteShell({ children, light }: {
  children: ReactNode;
  light?: "day" | "evening";
}) {
  return (
    <div id="top" className="home" data-light={light} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: restoreLight }} />
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
