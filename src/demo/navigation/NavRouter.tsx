import { matchRoutes, Navigate, useLocation, useRoutes, type RouteObject } from "react-router-dom";
import { appSubpages } from "./pages";
import { AppLayout } from "../components/AppLayout";
import { DashboardPage } from "../pages/Dashboard/DashboardPage";
import { CreativeComponentsPage } from "../pages/CreativeComponents/CreativeComponentsPage";
import { FormComponentsPage } from "../pages/FormComponents/FormComponentsPage";
import { InteractionComponentsPage } from "../pages/InteractionComponents/InteractionComponentsPage";
import { FeedbackComponentsPage } from "../pages/FeedbackComponents/FeedbackComponentsPage";
import { LayoutComponentsPage } from "../pages/LayoutComponents/LayoutComponentsPage";
import { WritingComponentsPage } from "../pages/WritingComponents/WritingComponentsPage";
import { PreferencesPage } from "../pages/Preferences/PreferencesPage";
import { CalendarComponentsPage } from "../pages/CalendarComponents/CalendarComponentsPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import type { BreadcrumbItem } from "../../index";

function LegacyRedirect({ to, defaultHash = "" }: { to: string; defaultHash?: string }) {
  const { search, hash, state } = useLocation();
  return <Navigate to={{ pathname: to, search, hash: hash || defaultHash }} state={state} replace />;
}

function HomeRoute() {
  const { hash } = useLocation();
  const destination = ({ "#theme-colors": "/creative-components", "#font-styles": "/creative-components", "#general-components": "/form-components", "#writing-features": "/writing-components" } as Record<string, string>)[hash];
  return destination ? <LegacyRedirect to={destination} /> : <DashboardPage />;
}

const pageComponents = {
  "/creative-components": <CreativeComponentsPage />,
  "/form-components": <FormComponentsPage />,
  "/interaction-components": <InteractionComponentsPage />,
  "/feedback-components": <FeedbackComponentsPage />,
  "/layout-components": <LayoutComponentsPage />,
  "/writing-components": <WritingComponentsPage />,
  "/preferences": <PreferencesPage />,
  "/calendar-components": <CalendarComponentsPage />
};
const pages = [
  {
    path: "/", handle: { breadcrumb: "Dashboard" },
    children: [
      { index: true, element: <HomeRoute /> },
      ...appSubpages.map((page) => ({ path: page.href.slice(1), element: pageComponents[page.href], handle: { breadcrumb: page.label } }))
    ]
  },
  { path: "dashboard", element: <LegacyRedirect to="/" /> },
  { path: "blog-components", element: <LegacyRedirect to="/writing-components" /> },
  { path: "fonts", element: <LegacyRedirect to="/creative-components" defaultHash="#font-styles" /> },
  { path: "themes", element: <LegacyRedirect to="/creative-components" defaultHash="#theme-colors" /> },
  { path: "components", element: <LegacyRedirect to="/form-components" /> },
  { path: "*", element: <NotFoundPage />, handle: { breadcrumb: "Page not found" } }
] satisfies RouteObject[];

export function NavRouter() {
  const location = useLocation();
  const breadcrumbs: BreadcrumbItem[] = (matchRoutes(pages, location) ?? []).flatMap(({ route, pathname }) =>
    route.handle?.breadcrumb ? [{ label: route.handle.breadcrumb, href: pathname }] : []
  );
  return useRoutes([{ element: <AppLayout breadcrumbs={breadcrumbs} />, children: pages }]);
}
