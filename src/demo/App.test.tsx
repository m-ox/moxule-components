import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Link as RouterLink, MemoryRouter, useLocation } from "react-router-dom";
import { App } from "./App";
import { preferencesStorageKey } from "./preferences";
import { blogMarkdownStorageKey } from "./pages/WritingComponents/sections/MarkdownEditorExample";
import { appSubpages } from "./navigation/pages";
import { fontFamilyLabels, fontStyleLabels, fontStyleNames, fontStyleTokens } from "../system/fonts";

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
function navigateFromUserMenu(name: string) {
  fireEvent.click(within(screen.getByRole("banner")).getByRole("button", { name: "User menu" }));
  fireEvent.click(within(screen.getByRole("menu", { name: "User menu" })).getByRole("menuitem", { name }));
}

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

it("keeps Dashboard lean and links to all seven component groups", () => {
  renderApp();
  const groups = within(screen.getByRole("navigation", { name: "Component groups" }));
  expect(groups.getAllByRole("article")).toHaveLength(7);
  expect(groups.getAllByRole("link")).toHaveLength(7);
  for (const link of groups.getAllByRole("link")) {
    expect(link).toHaveAttribute("data-mx-underline", footerLink("Creative").getAttribute("data-mx-underline"));
  }
  expect(screen.getByRole("link", { name: "Preferences" })).toHaveAttribute("data-mx-underline", "always");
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
  ["calendar", "Calendar & Dates", "Date and time"],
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
  if (path === "creative") {
    const badges = within(screen.getByRole("article", { name: "Badge examples" }));
    expect(badges.getByText("Published")).toHaveAttribute("data-mx-color", "green");
    expect(badges.getByText("Design")).toHaveAttribute("data-mx-color", "purple");
    expect(badges.getByText("Custom color").style.getPropertyValue("--mx-badge-bg")).not.toBe("");
  }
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

it("opens Calendar from its own tile and changes the timestamp display zone", () => {
  renderApp();
  fireEvent.click(screen.getByRole("link", { name: "View Calendar & Dates" }));
  expect(screen.getByRole("heading", { level: 1, name: "Calendar & Dates" })).toBeInTheDocument();
  expect(screen.getByRole("grid")).toBeInTheDocument();
  const card = screen.getByRole("article", { name: "Date and time" });
  const time = card.querySelector("time")!;
  const select = within(card).getByRole("combobox", { name: "Display time zone" });
  fireEvent.change(select, { target: { value: "UTC" } });
  const utc = time.textContent;
  fireEvent.change(select, { target: { value: "Asia/Tokyo" } });
  expect(time.textContent).not.toBe(utc);
  expect(time).toHaveAttribute("datetime", "2026-12-03T17:07:00.000Z");
  navigateFromUserMenu("Interaction Components");
  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
});

it("lets Image handle the navbar logo fallback", () => {
  renderApp();
  fireEvent.error(screen.getByRole("img", { name: "Moxules logo" }));
  const logo = screen.getByRole("img", { name: "Moxules logo" });
  expect(logo.tagName).toBe("SPAN"); expect(logo).toHaveTextContent("M");
});

it("demonstrates shared avatars and an accessible overflow group in Creative", () => {
  renderApp(["/creative-components"]);
  const avatarCard = within(screen.getByRole("article", { name: "Avatar" }));
  const avatar = avatarCard.getByRole("img", { name: "Morgan Lane" });
  expect(avatar.querySelector("img")).toBeInTheDocument();
  fireEvent.click(avatarCard.getByRole("button", { name: "Show initials" }));
  expect(avatar.querySelector("img")).toBeNull();
  expect(avatar).toHaveTextContent("ML");
  fireEvent.click(avatarCard.getByRole("button", { name: "Show photo" }));
  expect(avatar.querySelector("img")).toBeInTheDocument();
  const group = screen.getByRole("group", { name: "Project contributors" });
  const count = within(group).getByRole("button", { name: "Show 3 more people" });
  fireEvent.click(count);
  const popup = screen.getByRole("dialog", { name: "More people" });
  expect(popup).toHaveTextContent("Sam Rivera");
  expect(popup).toHaveTextContent("Casey Chen");
  expect(popup).toHaveTextContent("Taylor Singh");
  fireEvent.keyDown(popup, { key: "Escape" });
  expect(count).toHaveFocus();
  fireEvent.click(screen.getByRole("switch", { name: "Overlap avatars" }));
  expect(group).not.toHaveAttribute("data-mx-overlap");
});

it("defaults to Clear/Gudea and previews each vibe in its own heading, text and control family", () => {
  const { container } = renderApp(["/creative-components"]);
  const root = container.querySelector(".mx-demo")!;
  expect(root).toHaveAttribute("data-mx-font-style", "clear");
  expect(getComputedStyle(root).getPropertyValue("--mx-font-body")).toBe('"Gudea", sans-serif');
  const preview = within(screen.getByRole("region", { name: "Font Style Preview" }));
  for (const font of fontStyleNames) {
    const card = preview.getByRole("article", { name: fontStyleLabels[font] });
    expect(card).toHaveTextContent(fontFamilyLabels[font]);
    expect(getComputedStyle(card).getPropertyValue("--mx-font-display")).toBe(fontStyleTokens[font].fontDisplay);
    expect(getComputedStyle(card).getPropertyValue("--mx-font-body")).toBe(fontStyleTokens[font].fontBody);
    fireEvent.click(within(card).getByRole("button"));
    expect(root).toHaveAttribute("data-mx-font-style", font);
    expect(getComputedStyle(root).getPropertyValue("--mx-font-body")).toBe(fontStyleTokens[font].fontBody);
    expect(within(card).getByRole("button", { name: "Selected" })).toBeInTheDocument();
  }
  navigateFromUserMenu("Preferences");
  expect(screen.getByRole("combobox", { name: "Font style" })).toHaveValue("bizarre");
});

it.each(["light", "dark"])("keeps the form toggle independent of the saved %s mode", (mode) => {
  sessionStorage.setItem(preferencesStorageKey, JSON.stringify({ mode }));
  const { container } = renderApp(["/form-components"]);
  const examples = within(screen.getByRole("article", { name: "Toggle" }));
  fireEvent.click(examples.getByText("Enable sound"));
  const sound = examples.getByRole("switch", { name: "Enable sound" });
  expect(sound).toHaveAttribute("aria-checked", "true");
  expect(examples.getByRole("switch", { name: "Unavailable option" })).toBeDisabled();
  expect(container.querySelector(".mx-demo")).toHaveAttribute("data-mx-mode", mode);
  expect(sound).toHaveAttribute("aria-checked", "true");
});

it("preserves global size, density, font and theme preferences across grouped pages", () => {
  const { container } = renderApp(["/creative-components"]);
  applyPreset("Component theme", "pink");
  fireEvent.click(screen.getByRole("button", { name: "Use Playful" }));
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
  navigateFromUserMenu("Preferences");
  fireEvent.click(screen.getByRole("switch", { name: "Dark mode" }));
  fireEvent.click(screen.getByRole("link", { name: "Missing page" }));
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("banner")).getByRole("link", { name: /Moxules logo/ }));
  expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
  expect(demo).toHaveAttribute("data-mx-theme", "pink");
  expect(demo).toHaveAttribute("data-mx-font-style", "playful");
  expect(demo).toHaveAttribute("data-mx-mode", "dark");
  fireEvent.click(footerLink("Forms"));
  expect(screen.getByRole("combobox", { name: "Size" })).toHaveValue("large");
  expect(screen.getByRole("radio", { name: "Compact" })).toBeChecked();
  fireEvent.click(screen.getByRole("radio", { name: "Comfortable" }));
  expect(getComputedStyle(demo).getPropertyValue("--mx-demo-grid-gap")).toBe(gap);
});

it("keeps home breadcrumbs above the page and opens Preferences from the navbar user menu", () => {
  renderApp();
  const trail = screen.getByRole("navigation", { name: "Breadcrumb" });
  expect(screen.getByRole("banner").parentElement).toContainElement(trail);
  expect(within(trail).getByText("Dashboard")).toHaveAttribute("aria-current", "page");
  expect(within(trail).getAllByRole("listitem")).toHaveLength(1);
  const header = within(screen.getByRole("banner"));
  expect(header.getAllByRole("link")).toHaveLength(1);
  expect(header.getByRole("link", { name: /Moxules logo/ })).toHaveAttribute("href", "/");
  const trigger = header.getByRole("button", { name: "User menu" });
  expect(header.getAllByRole("button")).toEqual([trigger]);
  expect(header.queryByRole("switch")).not.toBeInTheDocument();
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const menu = within(screen.getByRole("menu", { name: "User menu" }));
  expect(menu.queryByRole("menuitem", { name: "Dashboard" })).not.toBeInTheDocument();
  expect(menu.getByRole("menuitem", { name: "Creative Components" })).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, { key: "End" });
  const preferences = menu.getByRole("menuitem", { name: "Preferences" });
  expect(preferences.previousElementSibling).toHaveClass("mx-spacer");
  expect(preferences.previousElementSibling).toHaveAttribute("data-mx-line", "true");
  expect(preferences).toHaveFocus();
  fireEvent.click(preferences);
  expect(screen.getByTestId("location")).toHaveTextContent("/preferences");
  expect(screen.getByRole("heading", { level: 1, name: "Preferences" })).toBeInTheDocument();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

it.each(appSubpages)("opens $label from the single navbar menu", ({ href, label }) => {
  renderApp();
  const trigger = within(screen.getByRole("banner")).getByRole("button", { name: "User menu" });
  fireEvent.click(trigger);
  const menu = screen.getByRole("menu", { name: "User menu" });
  expect(trigger).toHaveAttribute("aria-controls", menu.id);
  expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(appSubpages.map((page) => page.label));
  fireEvent.click(within(menu).getByRole("menuitem", { name: label }));
  expect(screen.getByTestId("location").textContent).toBe(href);
  expect(screen.getByRole("heading", { level: 1, name: label })).toBeInTheDocument();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

it("shows every canonical group in the Layout sitemap", () => {
  renderApp(["/layout-components"]);
  const paths = within(screen.getByRole("region", { name: "App paths" }));
  expect(paths.getAllByRole("link")).toHaveLength(9);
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

it("groups inputs in Forms, color picking in Creative, and attachments in Writing", () => {
  renderApp(["/form-components"]);
  expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue("A little story");
  expect(screen.getByRole("textbox", { name: "Summary" })).toBeInTheDocument();
  expect(screen.queryByLabelText("Attachments")).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Color picker" })).not.toBeInTheDocument();
  navigateFromUserMenu("Writing Components");
  expect(screen.queryByRole("textbox", { name: "Title" })).not.toBeInTheDocument();
  expect(screen.queryByRole("textbox", { name: "Summary" })).not.toBeInTheDocument();
  expect(screen.getByLabelText("Attachments")).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Post content" })).toBeInTheDocument();
  navigateFromUserMenu("Creative Components");
  expect(screen.getByRole("heading", { name: "Color picker" })).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Example color" })).toBeInTheDocument();
  expect(screen.queryByLabelText("Attachments")).not.toBeInTheDocument();
});

it("saves and reloads Markdown in Writing", async () => {
  const first = renderApp(["/writing-components"]);
  const markdown = "# My saved post\n\n**A small story.**";
  fireEvent.change(screen.getByRole("textbox", { name: "Post content" }), { target: { value: markdown } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByText("Saved.")).toBeInTheDocument();
  expect(localStorage.getItem(blogMarkdownStorageKey)).toBe(markdown);
  first.unmount(); renderApp(["/writing-components"]);
  expect(screen.getByRole("textbox", { name: "Post content" })).toHaveValue(markdown);
  fireEvent.click(screen.getByRole("button", { name: "Switch to preview" }));
  expect(within(screen.getByRole("region", { name: "Markdown preview" })).getByRole("heading", { name: "My saved post" })).toBeInTheDocument();
});

it("keeps Preferences simple and remembers choices for the session", () => {
  const first = renderApp(); navigateFromUserMenu("Preferences");
  const settings = within(screen.getByRole("article", { name: "Appearance preferences" }));
  fireEvent.change(settings.getByRole("combobox", { name: "Font style" }), { target: { value: "stark" } });
  applyPreset("Component theme", "pink");
  fireEvent.change(settings.getByRole("combobox", { name: "Text size" }), { target: { value: "large" } });
  fireEvent.click(settings.getByRole("switch", { name: "Dark mode" }));
  expect(JSON.parse(sessionStorage.getItem(preferencesStorageKey)!)).toMatchObject({ theme: "pink", fontStyle: "stark", size: "large", mode: "dark" });
  first.unmount(); renderApp(["/preferences"]);
  expect(screen.getByRole("combobox", { name: "Font style" })).toHaveValue("stark");
  expect(screen.getByRole("combobox", { name: "Component theme" })).toHaveValue("pink");
  expect(screen.getByRole("combobox", { name: "Text size" })).toHaveValue("large");
  fireEvent.click(footerLink("Creative"));
  expect(screen.getByRole("combobox", { name: "Component theme" })).toHaveValue("pink");
});

it("opens the menu with Ctrl/Command K without interfering with writing", () => {
  const first = renderApp(); fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
  expect(screen.getByRole("menu", { name: "User menu" })).toBeInTheDocument();
  fireEvent.keyDown(document.activeElement!, { key: "k", ctrlKey: true });
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "User menu" })).toHaveFocus();
  first.unmount(); renderApp(["/writing-components"]);
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Post content" }), { key: "k", metaKey: true });
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  fireEvent.keyDown(document.body, { key: "k", metaKey: true });
  expect(screen.getByRole("menu", { name: "User menu" })).toBeInTheDocument();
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

it("demonstrates icon, initials and avatar user menus on Interaction", () => {
  renderApp(["/interaction-components"]);
  const example = within(screen.getByRole("article", { name: "User menu" }));
  for (const name of ["Example user menu", "Initials user menu", "Avatar user menu"]) {
    fireEvent.click(example.getByRole("button", { name }));
    const menu = within(screen.getByRole("menu", { name }));
    expect(menu.getByRole("menuitem", { name: "Sign out" })).toBeDisabled();
    fireEvent.click(menu.getByRole("menuitem", { name: "Preferences" }));
    expect(example.getByRole("status")).toHaveTextContent("Preferences selected (example).");
  }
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
  navigateFromUserMenu("Preferences");
  fireEvent.click(screen.getByRole("switch", { name: "Dark mode" })); first.unmount();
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
  const navbar = getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg");
  const backdrop = getComputedStyle(root).getPropertyValue("--mx-page-shell-bg");
  applyPreset("Component theme", "purple");
  expect(getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg")).toBe(navbar);
  expect(getComputedStyle(root).getPropertyValue("--mx-page-shell-bg")).toBe(backdrop);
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
  const foreground = getComputedStyle(root).getPropertyValue("--mx-button-primary-bg");
  const navbar = getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg");
  applyPreset("Accent theme", "pink");
  expect(getComputedStyle(root).getPropertyValue("--mx-button-primary-bg")).toBe(foreground);
  expect(getComputedStyle(root).getPropertyValue("--mx-color-chrome-bg")).toBe(navbar);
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
