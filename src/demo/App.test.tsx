import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Link as RouterLink, MemoryRouter, useLocation } from "react-router-dom";
import { App } from "./App";
import { preferencesStorageKey } from "./preferences";
import { blogMarkdownStorageKey } from "./pages/WritingComponents/sections/MarkdownEditorExample";

beforeEach(() => {
  sessionStorage.removeItem(preferencesStorageKey);
  localStorage.removeItem(blogMarkdownStorageKey);
});
function LocationProbe() {
  const { pathname, search, hash } = useLocation();
  return <div hidden data-testid="location">{pathname}{search}{hash}</div>;
}
function renderApp(initialEntries = ["/"]) {
  return render(<MemoryRouter initialEntries={initialEntries}><App /><RouterLink to="/missing-page">Missing page</RouterLink><LocationProbe /></MemoryRouter>);
}
function footerLink(name: string) { return within(screen.getByRole("contentinfo")).getByRole("link", { name }); }

function applyPreset(name: string, value: string) {
  const form = within(screen.getByRole("form", { name }));
  fireEvent.change(form.getByRole("combobox"), { target: { value } });
  fireEvent.click(form.getByRole("button", { name: "Apply" }));
}
function applyColor(name: string, value: string) {
  const form = within(screen.getByRole("form", { name }));
  fireEvent.change(form.getByLabelText(name === "Component theme" ? "Component color picker" : name === "Accent theme" ? "Accent color picker" : "Backdrop color picker"), { target: { value } });
  fireEvent.click(form.getByRole("button", { name: "Apply" }));
}

it("keeps Dashboard lean and links to all six component groups", () => {
  renderApp();
  const groups = within(screen.getByRole("navigation", { name: "Component groups" }));
  expect(groups.getAllByRole("article")).toHaveLength(6);
  expect(groups.getAllByRole("link")).toHaveLength(6);
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Try button" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Theme Color Preview" })).not.toBeInTheDocument();
  fireEvent.click(groups.getByRole("link", { name: "View Creative Components" }));
  expect(screen.getByTestId("location")).toHaveTextContent("/creative-components");
  expect(screen.getByRole("heading", { level: 1, name: "Creative Components" })).toBeInTheDocument();
});

it.each([
  ["creative", "Creative Components", "Theme Color Preview"],
  ["form", "Form Components", "Dropdown Select"],
  ["interaction", "Interaction Components", "Accordion"],
  ["feedback", "Feedback Components", "Notifications"],
  ["layout", "Layout Components", "Spacer"],
  ["writing", "Writing Components", "Writing Components"]
])("groups %s examples on their own page with matching breadcrumbs", (path, title, heading) => {
  renderApp([`/${path}-components`]);
  expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
  const trail = within(screen.getByRole("navigation", { name: "Breadcrumb" }));
  expect(trail.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/");
  expect(trail.getByText(title)).toHaveAttribute("aria-current", "page");
  if (path !== "creative") expect(screen.queryByRole("heading", { name: "Theme Color Preview" })).not.toBeInTheDocument();
  if (path !== "form") expect(screen.queryByRole("button", { name: "Try button" })).not.toBeInTheDocument();
});

it("uses one preset, swatch and Apply row per palette without duplicate theme cards", () => {
  renderApp(["/creative-components"]);
  const preview = within(screen.getByRole("region", { name: "Theme Color Preview" }));
  expect(preview.queryByRole("article")).not.toBeInTheDocument();
  expect(preview.queryByRole("textbox")).not.toBeInTheDocument();
  expect(preview.getAllByRole("combobox")).toHaveLength(3);
  expect(preview.getAllByRole("button", { name: "Apply" })).toHaveLength(3);
  expect(within(preview.getByRole("combobox", { name: "Component theme" })).getAllByRole("option")).toHaveLength(9);
  expect(screen.getByRole("heading", { name: "Font Style Preview" })).toBeInTheDocument();
});

it("lets Image handle the toolbar logo fallback", () => {
  renderApp();
  fireEvent.error(screen.getByRole("img", { name: "Moxules logo" }));
  const logo = screen.getByRole("img", { name: "Moxules logo" });
  expect(logo.tagName).toBe("SPAN"); expect(logo).toHaveTextContent("M");
});

it("keeps the form toggle independent of the navbar mode toggle", () => {
  const { container } = renderApp(["/form-components"]);
  const examples = within(screen.getByRole("article", { name: "Toggle" }));
  fireEvent.click(examples.getByText("Enable sound"));
  const sound = examples.getByRole("switch", { name: "Enable sound" });
  expect(sound).toHaveAttribute("aria-checked", "true");
  expect(examples.getByRole("switch", { name: "Unavailable option" })).toBeDisabled();
  fireEvent.click(within(screen.getByRole("banner")).getByRole("switch", { name: "Toggle dark mode" }));
  expect(container.querySelector(".mx-demo")).toHaveAttribute("data-mx-mode", "dark");
  expect(sound).toHaveAttribute("aria-checked", "true");
});

it("preserves global size, density, font and theme preferences across grouped pages", () => {
  const { container } = renderApp(["/creative-components"]);
  applyPreset("Component theme", "pink");
  fireEvent.click(screen.getByRole("button", { name: "Use clear" }));
  fireEvent.click(footerLink("Forms"));
  const demo = container.querySelector(".mx-demo") as HTMLElement;
  const fontScale = () => Number(getComputedStyle(demo).getPropertyValue("--mx-font-scale"));
  const gap = getComputedStyle(demo).getPropertyValue("--mx-demo-grid-gap");
  fireEvent.change(screen.getByRole("combobox", { name: "Size" }), { target: { value: "small" } });
  const small = fontScale(); expect(small).toBeLessThan(1);
  fireEvent.change(screen.getByRole("combobox", { name: "Size" }), { target: { value: "large" } });
  expect(fontScale() - 1).toBe(1 - small);
  fireEvent.click(screen.getByRole("radio", { name: "Compact" }));
  expect(getComputedStyle(demo).getPropertyValue("--mx-demo-grid-gap")).not.toBe(gap);
  fireEvent.click(screen.getByRole("button", { name: "Try button" }));
  expect(within(screen.getByRole("button", { name: "Try button" }).closest("article")!).getByRole("status")).toHaveTextContent("Button pressed 1 time.");
  fireEvent.click(screen.getByRole("checkbox", { name: "Enable notifications" }));
  expect(screen.getByRole("checkbox", { name: "Enable notifications" })).toBeChecked();
  fireEvent.click(screen.getByRole("switch", { name: "Toggle dark mode" }));
  fireEvent.click(screen.getByRole("link", { name: "Missing page" }));
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("banner")).getByRole("link"));
  expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
  expect(demo).toHaveAttribute("data-mx-theme", "pink");
  expect(demo).toHaveAttribute("data-mx-font-style", "clear");
  expect(demo).toHaveAttribute("data-mx-mode", "dark");
  fireEvent.click(footerLink("Forms"));
  expect(screen.getByRole("combobox", { name: "Size" })).toHaveValue("large");
  expect(screen.getByRole("radio", { name: "Compact" })).toBeChecked();
  fireEvent.click(screen.getByRole("radio", { name: "Comfortable" }));
  expect(getComputedStyle(demo).getPropertyValue("--mx-demo-grid-gap")).toBe(gap);
});

it("keeps home breadcrumbs above the page and the logo as the only navbar link", () => {
  renderApp();
  const trail = screen.getByRole("navigation", { name: "Breadcrumb" });
  expect(screen.getByRole("banner").parentElement).toContainElement(trail);
  expect(within(trail).getByText("Dashboard")).toHaveAttribute("aria-current", "page");
  expect(within(trail).getAllByRole("listitem")).toHaveLength(1);
  const header = within(screen.getByRole("banner"));
  expect(header.getAllByRole("link")).toHaveLength(1);
  expect(header.getByRole("link")).toHaveAttribute("href", "/");
});

it("navigates through the right-side menu with all component groups", () => {
  vi.useFakeTimers();
  try {
    renderApp();
    const navbar = within(screen.getByRole("banner"));
    const trigger = navbar.getByRole("button", { name: "Open menu" });
    expect(trigger.closest(".mx-demo-navbar-actions")).toBe(navbar.getByRole("switch", { name: "Toggle dark mode" }).parentElement);
    act(() => trigger.focus()); fireEvent.click(trigger);
    const drawer = screen.getByRole("dialog", { name: "Menu" });
    expect(drawer).toHaveAttribute("data-mx-side", "right");
    expect(trigger).toHaveAttribute("aria-controls", drawer.id);
    expect(within(drawer).getByRole("link", { name: "Creative Components" })).toHaveAttribute("href", "/creative-components");
    expect(within(drawer).queryByRole("link", { name: "Fonts" })).not.toBeInTheDocument();
    fireEvent.click(within(drawer).getByRole("link", { name: "Interaction Components" }));
    act(() => vi.advanceTimersByTime(240));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/interaction-components");
    expect(trigger).toHaveFocus();
  } finally { vi.useRealTimers(); }
});

it("shows every canonical group in the Layout sitemap", () => {
  renderApp(["/layout-components"]);
  const paths = within(screen.getByRole("region", { name: "App paths" }));
  expect(paths.getAllByRole("link")).toHaveLength(8);
  fireEvent.click(paths.getByRole("link", { name: "Creative Components" }));
  expect(screen.getByRole("heading", { level: 1, name: "Creative Components" })).toBeInTheDocument();
});

it("sends colored nudges from Feedback and keeps them alive through navigation", () => {
  renderApp(["/feedback-components"]);
  const card = within(screen.getByRole("article", { name: "Notifications" }));
  fireEvent.click(card.getByRole("button", { name: "Show nudge" }));
  const viewport = screen.getByRole("region", { name: "Notifications" });
  expect(viewport).toHaveAttribute("data-mx-position", "bottom-right");
  expect(within(viewport).getByRole("status")).toHaveAttribute("data-mx-variant", "success");
  fireEvent.change(card.getByRole("combobox", { name: "Nudge type" }), { target: { value: "purple" } });
  fireEvent.click(card.getByRole("button", { name: "Show nudge" }));
  expect(within(viewport).getByText("A little purple nudge.").closest(".mx-nudge")?.getAttribute("style")).toContain("#5f4a89");
  fireEvent.click(footerLink("Creative"));
  expect(within(viewport).getByText("A little purple nudge.")).toBeInTheDocument();
});

it("opens a modal after the drawer example on Interaction", () => {
  vi.useFakeTimers();
  try {
    renderApp(["/interaction-components"]);
    const card = screen.getByRole("article", { name: "Modal" });
    expect(screen.getByRole("article", { name: "Drawer" }).nextElementSibling).toBe(card);
    const trigger = within(card).getByRole("button", { name: "Open modal" });
    act(() => trigger.focus()); fireEvent.click(trigger);
    fireEvent.click(within(screen.getByRole("dialog", { name: "A little moment" })).getByRole("button", { name: "Continue" }));
    act(() => vi.advanceTimersByTime(240));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(); expect(trigger).toHaveFocus();
  } finally { vi.useRealTimers(); }
});

it.each([
  ["/fonts", "/creative-components#font-styles"],
  ["/themes", "/creative-components#theme-colors"],
  ["/components", "/form-components"],
  ["/#theme-colors", "/creative-components#theme-colors"],
  ["/#general-components", "/form-components#general-components"],
  ["/dashboard?view=all#theme-colors", "/creative-components?view=all#theme-colors"],
  ["/blog-components", "/writing-components"]
])("redirects legacy URL %s to its grouped destination", (url, expected) => {
  renderApp([url]); expect(screen.getByTestId("location").textContent).toBe(expected);
});

it("routes the footer to real pages without bottom shell padding", () => {
  const { container } = renderApp();
  expect(container.querySelector(".mx-page-shell")).toHaveStyle("padding-bottom: 0px");
  expect(within(screen.getByRole("contentinfo")).getAllByRole("link")).toHaveLength(3);
  fireEvent.click(footerLink("Creative"));
  expect(screen.getByTestId("location").textContent).toBe("/creative-components");
  fireEvent.click(footerLink("Forms"));
  expect(screen.getByTestId("location").textContent).toBe("/form-components");
});

it("opens Writing from Dashboard and returns via its parent breadcrumb", () => {
  renderApp(); fireEvent.click(screen.getByRole("link", { name: "View Writing Components" }));
  expect(screen.getByRole("heading", { level: 1, name: "Writing Components" })).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("navigation", { name: "Breadcrumb" })).getByRole("link", { name: "Dashboard" }));
  expect(screen.getByRole("navigation", { name: "Component groups" })).toBeInTheDocument();
});

it("keeps the writing fields and saves/reloads Markdown", async () => {
  const first = renderApp(["/writing-components"]);
  expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("A little story");
  expect(screen.getByRole("textbox", { name: "Summary" })).toBeInTheDocument();
  expect(screen.getByLabelText("Attachments")).toBeInTheDocument();
  const markdown = "# My saved post\n\n**A small story.**";
  fireEvent.change(screen.getByRole("textbox", { name: "Post content" }), { target: { value: markdown } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Saved.")).toBeInTheDocument();
  expect(localStorage.getItem(blogMarkdownStorageKey)).toBe(markdown);
  first.unmount(); renderApp(["/writing-components"]);
  expect(screen.getByRole("textbox", { name: "Post content" })).toHaveValue(markdown);
  fireEvent.click(screen.getByRole("button", { name: "Preview" }));
  expect(within(screen.getByRole("region", { name: "Markdown preview" })).getByRole("heading", { name: "My saved post" })).toBeInTheDocument();
});

it("keeps Preferences simple and remembers choices for the session", () => {
  const first = renderApp(); fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  fireEvent.click(within(screen.getByRole("dialog", { name: "Menu" })).getByRole("link", { name: "Preferences" }));
  const settings = within(screen.getByRole("article", { name: "Appearance preferences" }));
  fireEvent.change(settings.getByRole("combobox", { name: "Font style" }), { target: { value: "clear" } });
  applyPreset("Component theme", "pink");
  fireEvent.change(settings.getByRole("combobox", { name: "Text size" }), { target: { value: "large" } });
  fireEvent.click(settings.getByRole("switch", { name: "Dark mode" }));
  expect(JSON.parse(sessionStorage.getItem(preferencesStorageKey)!)).toMatchObject({ theme: "pink", fontStyle: "clear", size: "large", mode: "dark" });
  first.unmount(); renderApp(["/preferences"]);
  expect(screen.getByRole("combobox", { name: "Font style" })).toHaveValue("clear");
  expect(screen.getByRole("combobox", { name: "Component theme" })).toHaveValue("pink");
  expect(screen.getByRole("combobox", { name: "Text size" })).toHaveValue("large");
  fireEvent.click(footerLink("Creative"));
  expect(screen.getByRole("combobox", { name: "Component theme" })).toHaveValue("pink");
});

it("opens the menu with Ctrl/Command K without interfering with writing", () => {
  const first = renderApp(); fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
  expect(screen.getByRole("dialog", { name: "Menu" })).toBeInTheDocument();
  first.unmount(); renderApp(["/writing-components"]);
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Title" }), { key: "k", metaKey: true });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.keyDown(document.body, { key: "k", metaKey: true });
  expect(screen.getByRole("dialog", { name: "Menu" })).toBeInTheDocument();
});

it("demonstrates popovers, accordions, action menus and tabs on Interaction", () => {
  renderApp(["/interaction-components"]);
  fireEvent.click(within(screen.getByRole("article", { name: "Popover" })).getByRole("button", { name: "Show details" }));
  expect(screen.getByRole("dialog", { name: "A little extra context" })).toBeInTheDocument();
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  const accordion = within(screen.getByRole("article", { name: "Accordion" }));
  fireEvent.click(accordion.getByRole("button", { name: "Does it follow my theme?" }));
  expect(accordion.getByRole("region", { name: "Does it follow my theme?" })).toBeInTheDocument();
  const menu = within(screen.getByRole("article", { name: "Dropdown menu" }));
  fireEvent.click(menu.getByRole("button", { name: "Actions" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Save a copy" }));
  expect(menu.getByRole("status")).toHaveTextContent("A copy was saved (example).");
  const tabs = within(screen.getByRole("article", { name: "Tabs" }));
  fireEvent.click(tabs.getByRole("tab", { name: "Details" }));
  expect(tabs.getByRole("tabpanel", { name: "Details" })).toHaveTextContent("Use the arrow keys");
});

it("demonstrates loading states on Feedback", () => {
  renderApp(["/feedback-components"]);
  const loading = within(screen.getByRole("article", { name: "Loading indicator" }));
  expect(loading.getByRole("status")).toHaveTextContent("Getting things ready…");
  fireEvent.click(loading.getByRole("button", { name: "Finish loading" }));
  expect(loading.queryByRole("status")).not.toBeInTheDocument();
  fireEvent.click(loading.getByRole("button", { name: "Show loading" }));
  expect(loading.getByRole("status")).toBeInTheDocument();
});

it("stages preset and swatch selections until Apply, then reloads or resets them", () => {
  const first = renderApp(["/creative-components"]);
  const root = first.container.querySelector(".mx-demo") as HTMLElement;
  const form = within(screen.getByRole("form", { name: "Component theme" }));
  fireEvent.change(form.getByRole("combobox"), { target: { value: "purple" } });
  expect(root).toHaveAttribute("data-mx-theme", "primary");
  fireEvent.click(form.getByRole("button", { name: "Apply" }));
  expect(root).toHaveAttribute("data-mx-theme", "purple");
  fireEvent.change(form.getByLabelText("Component color picker"), { target: { value: "#5f4a89" } });
  expect(JSON.parse(sessionStorage.getItem(preferencesStorageKey)!)).not.toHaveProperty("customColor");
  fireEvent.click(form.getByRole("button", { name: "Apply" }));
  expect(root).toHaveStyle("--mx-button-primary-bg: #5f4a89");
  fireEvent.click(screen.getByRole("switch", { name: "Toggle dark mode" })); first.unmount();
  const second = renderApp(["/creative-components"]);
  expect(screen.getByLabelText("Component color picker")).toHaveValue("#5f4a89");
  expect(second.container.querySelector(".mx-demo")).toHaveAttribute("data-mx-mode", "dark");
  applyPreset("Component theme", "green");
  expect(second.container.querySelector(".mx-demo")).toHaveAttribute("data-mx-theme", "green");
  expect(JSON.parse(sessionStorage.getItem(preferencesStorageKey)!)).not.toHaveProperty("customColor");
});

it("pairs independent component and backdrop palettes and remembers both", () => {
  const first = renderApp(["/creative-components"]);
  applyPreset("Backdrop & navbar", "green");
  const root = first.container.querySelector(".mx-demo") as HTMLElement;
  const navbar = root.style.getPropertyValue("--mx-color-chrome-bg");
  const backdrop = root.style.getPropertyValue("--mx-page-shell-bg");
  applyPreset("Component theme", "purple");
  expect(root.style.getPropertyValue("--mx-color-chrome-bg")).toBe(navbar);
  expect(root.style.getPropertyValue("--mx-page-shell-bg")).toBe(backdrop);
  applyColor("Backdrop & navbar", "#dd9aaa");
  expect(root).toHaveStyle("--mx-color-chrome-bg: #dd9aaa");
  expect(root).toHaveAttribute("data-mx-theme", "purple");
  expect(JSON.parse(sessionStorage.getItem(preferencesStorageKey)!)).toMatchObject({ theme: "purple", backdropTheme: "green", backdropColor: "#dd9aaa" });
  first.unmount();
  const second = renderApp(["/preferences"]);
  expect(second.container.querySelector(".mx-demo")).toHaveStyle("--mx-color-chrome-bg: #dd9aaa");
  expect(screen.getByRole("combobox", { name: "Component theme" })).toHaveValue("purple");
  expect(screen.getByLabelText("Backdrop color picker")).toHaveValue("#dd9aaa");
  fireEvent.click(screen.getByRole("switch", { name: "Dark mode" }));
  expect(second.container.querySelector(".mx-demo")).toHaveAttribute("data-mx-mode", "dark");
  expect(second.container.querySelector(".mx-demo")).toHaveAttribute("data-mx-theme", "purple");
});

it("migrates existing single-color sessions without changing their initial appearance", () => {
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ theme: "purple", customColor: "#5f4a89" }));
  const { container } = renderApp(["/creative-components"]);
  expect(screen.getByLabelText("Component color picker")).toHaveValue("#5f4a89");
  expect(screen.getByLabelText("Backdrop color picker")).toHaveValue("#5f4a89");
  expect(container.querySelector(".mx-demo")).toHaveStyle("--mx-color-chrome-bg: #5f4a89");
});

it("defaults Accent to Tertiary and persists independent accent choices", () => {
  const first = renderApp(["/creative-components"]);
  const root = first.container.querySelector(".mx-demo") as HTMLElement;
  const form = within(screen.getByRole("form", { name: "Accent theme" }));
  expect(form.getByRole("combobox")).toHaveValue("tertiary");
  expect(root).toHaveAttribute("data-mx-accent-theme", "tertiary");
  applyPreset("Component theme", "purple");
  applyPreset("Backdrop & navbar", "green");
  const foreground = root.style.getPropertyValue("--mx-button-primary-bg");
  const navbar = root.style.getPropertyValue("--mx-color-chrome-bg");
  applyPreset("Accent theme", "pink");
  expect(root.style.getPropertyValue("--mx-button-primary-bg")).toBe(foreground);
  expect(root.style.getPropertyValue("--mx-color-chrome-bg")).toBe(navbar);
  expect(root).toHaveAttribute("data-mx-accent-theme", "pink");
  applyColor("Accent theme", "#cc88aa");
  expect(JSON.parse(sessionStorage.getItem(preferencesStorageKey)!)).toMatchObject({ accentTheme: "pink", accentColor: "#cc88aa" });
  first.unmount();
  const second = renderApp(["/preferences"]);
  expect(screen.getByLabelText("Accent color picker")).toHaveValue("#cc88aa");
  expect(second.container.querySelector(".mx-demo")).toHaveAttribute("data-mx-accent-custom", "true");
  fireEvent.click(screen.getByRole("switch", { name: "Dark mode" }));
  expect(second.container.querySelector(".mx-demo")).toHaveAttribute("data-mx-mode", "dark");
  expect(screen.getByLabelText("Accent color picker")).toHaveValue("#cc88aa");
});
