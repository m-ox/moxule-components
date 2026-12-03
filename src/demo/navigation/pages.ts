import type { SitemapItem } from "../../components/Sitemap/Sitemap";

export const componentGroups = [
  { href: "/creative-components", label: "Creative Components", description: "Explore themes, color pickers, font styles, avatars, avatar groups, and badges." },
  { href: "/form-components", label: "Form Components", description: "Explore text, passwords, currency, searchable selections, and complete forms." },
  { href: "/interaction-components", label: "Interaction Components", description: "Open drawers, modals, and popovers, or organize content with tabs and accordions." },
  { href: "/calendar-components", label: "Calendar & Dates", description: "Browse the calendar and agenda, and display timestamps in local or selected time zones." },
  { href: "/feedback-components", label: "Feedback Components", description: "Send notifications, show banners, and preview loading states." },
  { href: "/layout-components", label: "Layout Components", description: "Explore spacing and the app's linked sitemap." },
  { href: "/writing-components", label: "Writing Components", description: "Write, format, preview, save, and download Markdown, and choose attachments." }
] as const;
export const appSubpages = [...componentGroups, { href: "/preferences", label: "Preferences" }] as const;
export const appPages = [{ href: "/", label: "Dashboard" }, ...appSubpages] as const;
export const appSitemap: readonly SitemapItem[] = [{ ...appPages[0], children: appSubpages }];
