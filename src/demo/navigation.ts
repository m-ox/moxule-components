import type { SitemapItem } from "../components/Sitemap/Sitemap";

export const componentGroups = [
  { href: "/creative-components", label: "Creative Components", description: "Explore themes, custom colors, color pickers, and font styles." },
  { href: "/form-components", label: "Form Components", description: "Try buttons, dropdown selects, radio groups, checkboxes, and toggles." },
  { href: "/interaction-components", label: "Interaction Components", description: "Open drawers, modals, and popovers, or organize content with tabs and accordions." },
  { href: "/feedback-components", label: "Feedback Components", description: "Send notifications, show banners, and preview loading states." },
  { href: "/layout-components", label: "Layout Components", description: "Explore spacing and the app's linked sitemap." },
  { href: "/writing-components", label: "Writing Components", description: "Write titles, summaries, and Markdown, and select file attachments." }
] as const;
export const appSubpages = [...componentGroups, { href: "/preferences", label: "Preferences" }] as const;
export const appPages = [{ href: "/", label: "Dashboard" }, ...appSubpages] as const;
export const appSitemap: readonly SitemapItem[] = [{ ...appPages[0], children: appSubpages }];
