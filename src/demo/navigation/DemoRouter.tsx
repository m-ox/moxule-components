import type { ReactNode } from "react";
import { BrowserRouter, HashRouter } from "react-router-dom";

export function DemoRouter({ children, staticHosting = import.meta.env.PROD }: { children: ReactNode; staticHosting?: boolean }) {
  const Router = staticHosting ? HashRouter : BrowserRouter;
  return <Router>{children}</Router>;
}
