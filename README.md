# moxule-components

A TypeScript React component library with themed controls, Markdown editing,
calendars, and drawing tools.

## Installation

```sh
npm install moxule-components
```

React and React DOM (18 or newer) are peer dependencies. Import the stylesheet
once in your application entry point:

```tsx
import { Button, ThemeProvider } from 'moxule-components';
import 'moxule-components/styles.css';

export function Example() {
  return <ThemeProvider theme="purple" mode="light"><Button>Hello</Button></ThemeProvider>;
}
```

Published packages contain built JavaScript, TypeScript declarations, styles,
and license notices; consumers do not need a sibling checkout or build tools.
`npm pack` and `npm publish` build these files through the `prepack` hook.
The npm package can be public while the source repository stays private.

## Scripts

- `npm run dev`: Build in watch mode
- `npm run demo`: Run Vite sample page locally
- `npm run demo:build`: Build Vite sample page
- `npm run demo:preview`: Preview built Vite sample page
- `npm run build`: Build ESM and CJS bundles with type declarations
- `npm run typecheck`: Run TypeScript checks
- `npm test`: Run tests once

## Demo routing and pages

The static demo is deployed with `.github/workflows/deploy-demo.yml` on pushes
to `main` or manual workflow dispatch. Repository Settings → Pages must use
**GitHub Actions** as its source. The workflow obtains the Pages base path,
checks types/tests, builds, and deploys only `demo-dist`.

The project URL is https://m-ox.github.io/moxule-components/.
Production routes use hashes, for example `/#/form-components`, so direct links
and refreshes work on static hosting. Local development retains browser routes.
`npm run demo:build -- --base /moxule-components/` reproduces the project build;
`npm run demo:preview` serves it locally. Library builds remain in `dist`, so
building the demo no longer replaces the package's distributable files.

The navbar has one avatar menu for component pages and Preferences. Dashboard
remains the landing page and is accessible through the navbar logo.
Light/dark mode is available in Preferences. Press Ctrl+K (Windows/Linux) or
Command+K (Mac) to toggle the menu. The shortcut leaves text fields and modal
dialogs alone; Escape closes the menu and returns focus to the avatar.

`/` is a lean directory of component groups:

| Page | Examples |
| --- | --- |
| `/creative-components` | Font styles, theme selection, ColorPicker, Avatar, AvatarGroup, Badge, LinkPreview |
| `/form-components` | Text/password/currency inputs, TextArea, Combobox, multi-select, Slider, choices, and a complete form |
| `/interaction-components` | Drawer, Modal, Popover, Accordion, DropdownMenu, Tabs |
| `/calendar-components` | Calendar month grid, daily agenda, and DateTime with time-zone controls |
| `/feedback-components` | Nudge, Banner, LoadingIndicator |
| `/layout-components` | Spacer and the linked app sitemap |
| `/writing-components` | Markdown editor, preview, save, download, and FileUpload attachments |

Preferences stays a compact settings form. `/fonts` and `/themes` redirect to
Creative's respective sections, `/components` redirects to Form Components,
and legacy home section anchors route to the relevant group. Query strings and
anchors are preserved. The menu and sitemap share the canonical route list.

The demo selects React Router's `BrowserRouter` for local development and
`HashRouter` for production in `src/demo/main.tsx`.
`App` composes `DemoProvider` and `NavRouter`. Dashboard is the home page at `/`.
Older `/dashboard` URLs redirect home, preserving query strings and section
anchors; unknown URLs show a page with a link back to Dashboard.

`src/demo/navigation/NavRouter.tsx` owns route definitions and their
`handle.breadcrumb` labels. `navigation/pages.ts` holds the canonical page list
shared by the router, dashboard, menu, and sitemap.
It supplies the matching breadcrumb trail to `AppLayout`, which displays it
above the page content in the sticky header area, just below the navbar.
Breadcrumbs span the header width and align with the navbar logo's left inset.
The footer remains in normal page flow.
Add new page routes and their breadcrumb labels in `NavRouter`.
The trail follows matched route ancestry: Dashboard shows a single current-page
marker, and nested pages add their actual parent steps.

Each dashboard card opens its group, including Writing Components. Group pages
have a Dashboard → group breadcrumb trail and are linked from the menu.

The menu also opens `/preferences`: one compact card for font style, theme color,
text size, and light/dark mode. Appearance choices are validated and stored in
`sessionStorage`, surviving navigation and reloads for the current tab's session.
The app continues working when browser storage is unavailable.

`pages/Dashboard/DashboardPage.tsx` renders the category links. Each group owns its
page; creative preview sections live under `pages/CreativeComponents/sections`,
and reusable demos live under `components/examples`. Shared theme, mode, font,
size, and density preferences live in `DemoProvider` and survive navigation;
local example state stays with its example. Footer links open group pages.
Demo images and favicons live in `src/demo/assets`, and demo styles live in
`src/demo/styles/styles.css`.

## Quick start

```bash
npm install
npm run build
```

## GitHub dependency consumers

This repository commits its library build output in `dist/` so private projects
that install from GitHub can resolve package exports without an extra publish
step.

When source changes affect the library bundle or declarations:

```bash
npm run build
```

Commit the updated `dist/` files in the same change.

## First component

`Button` is exported from the package root:

```tsx
import { Button } from "moxule-components";
import "moxule-components/styles.css";

export function Example() {
  return <Button variant="primary">Click me</Button>;
}
```

## Theming

Import `moxule-components/styles.css` once in your app entry point. Default component styles, theme palettes, and font variants are provided by CSS classes and data attributes. Custom palettes and `customTokens` emit only their differences as a scoped CSS rule inside the provider; they no longer fill the wrapper’s `style` attribute. Rules update with props, remain isolated between providers, and are included in server-rendered markup. Explicit `sx`/`style` overrides still take precedence. Theme CSS is generated from the TypeScript token definitions by `npm run styles:generate`, and is regenerated by the library and demo build commands.

The Vite demo also regenerates theme CSS when palette, CSS-variable mapping, or font definitions change, so the preview updates without restarting the server.

Use `ThemeProvider` to control color mode (`light` or `dark`) and theme flavor (`primary`, `secondary`, `tertiary`, `blue`, `red`, `green`, `purple`, or `pink`).

Font styling presets are also available:

- `fontStyle="clear"` -> Gudea (default)
- `fontStyle="playful"` -> Quicksand, a rounded sans serif
- `fontStyle="stark"` -> IBM Plex Mono, a monospace
- `fontStyle="bizarre"` -> Fraunces, a soft serif

Each choice applies one family to headings, body text, and controls with normal
letter spacing. Clear/Gudea is the default in both the library and demo. Saved
font choices retain the Clear, Playful, Stark, and Bizarre names.
Load the chosen font in your application; the demo loads all four through Google Fonts.

Typography uses the CSS variable `--mx-font-scale` (default `1`). The demo's Size dropdown sets Small to `0.875`, Medium to `1`, and Large to `1.125`, scaling headings, body text, controls, labels, and footer text together. This leaves spacing under the separate density setting and preserves browser font preferences.

Many components also accept semantic `color` values (for example `primary`, `secondary`, `tertiary`, `blue`, `red`, `green`, `purple`, `pink`) so you can apply a specific theme palette per component.

```tsx
import { Button, ThemeProvider } from "moxule-components";

export function Example() {
  return (
    <ThemeProvider mode="dark" theme="secondary">
      <Button variant="primary">Primary action</Button>
      <Button variant="secondary">Secondary action</Button>
      <Button variant="ghost">Ghost action</Button>
    </ThemeProvider>
  );
}
```

You can also override individual tokens for a custom brand theme:

```tsx
<ThemeProvider
  mode="light"
  theme="primary"
  customTokens={{
    buttonPrimaryBg: "#0057ff",
    buttonPrimaryText: "#ffffff",
    fontDisplay: '"Inter", sans-serif',
    fontBody: '"Source Sans 3", sans-serif'
  }}
>
  <Button>Custom brand button</Button>
</ThemeProvider>
```

  ## Navbar

  Use `Navbar` when you need a reusable app header with a left logo and right-side wrapped actions.

  ```tsx
  import { Navbar } from "moxule-components";

  function Logo() {
    return <strong>Moxule</strong>;
  }

  function LogOutButton() {
    return <button type="button">Log out</button>;
  }

  function UserMenu() {
    return <button type="button">User menu</button>;
  }

  export function Example() {
    return (
      <Navbar left={<Logo />} right={<><LogOutButton /><UserMenu /></>} />
    );
  }
  ```

Dark-mode fields use separate `controlBg`, `controlBgHover`, and `controlText`
theme tokens (`--mx-control-bg`, `--mx-control-bg-hover`, `--mx-control-text`).
Generated dark palettes keep resting controls at least 3:1 against their card
surface and control text at least 4.5:1 against resting/hover fills. Light-mode
fields use the component palette's soft fill; dropdowns, text inputs and combobox
shells share this treatment. Selected chips use primary button fill/text. Accent
colors identify selection markers, focus-related emphasis and headings.
Explicit custom token overrides are
app-owned and can change those ratios.

## Footer

Use `Footer` for bottom page navigation/actions with either centered content or evenly split sections.

- `position="natural"` keeps footer in normal document flow (good for long pages).
- `position="static"` fixes footer to the viewport bottom.

```tsx
import { Footer, Link } from "moxule-components";

export function FooterExamples() {
  return (
    <>
      <Footer layout="centered" position="static">
        <Link href="#about" color="inherit">About</Link>
        <Link href="#terms" color="inherit">Terms</Link>
        <Link href="#privacy" color="inherit">Privacy</Link>
      </Footer>

      <Footer layout="split" position="natural">
        <span>Column one</span>
        <span>Column two</span>
        <span>Column three</span>
      </Footer>
    </>
  );
}
```

## Toggle

Use `Toggle` as a reusable switch control with a classic sliding bubble.

```tsx
import { useState } from "react";
import { Toggle } from "moxule-components";

function SoundSwitch() {
  const [checked, setChecked] = useState(false);

  return (
    <Toggle
      checked={checked}
      onCheckedChange={setChecked}
      label="Enable sound"
    />
  );
}
```

Visible toggle labels are clickable and supply the accessible name. The demo's Toggle card includes an independent sound switch and a disabled example.

## ThemeToggle

Use `ThemeToggle` in a `Navbar` for a reusable light/dark switch with sun and moon icons. Light mode uses a warm amber track, and dark mode uses a deep navy track with a pale moon thumb. These colors stay recognizable across theme palettes. It reads the current mode from `ThemeProvider` and sends the next mode to `onModeChange`.

```tsx
import { useState } from "react";
import { ThemeProvider, ThemeToggle, Navbar, type ThemeMode } from "moxule-components";

function App() {
  const [mode, setMode] = useState<ThemeMode>("light");
  return (
    <ThemeProvider mode={mode}>
      <Navbar left={<strong>App</strong>} right={<ThemeToggle onModeChange={setMode} />} />
    </ThemeProvider>
  );
}
```

Pass `mode` explicitly when using it outside a provider. `label`, `labelPosition`, `ariaLabel`, `disabled`, native button props, and class/style overrides are supported. The checked state represents dark mode. The parent owns mode state, and the default focus outline inherits the surrounding text color for visibility on navbar backgrounds.

## Section

Use `Section` to group a heading, description, and related content. It renders the semantic section, `Header`, and `Text`, and automatically connects their accessible labels and descriptions.

```tsx
import { Button, Section } from "moxule-components";

<Section
  title="Account settings"
  description="Manage your account preferences."
  headingLevel="h2"
>
  <Button>Save preferences</Button>
</Section>
```

`title` and `description` are optional React content. `headingLevel` defaults to `h2`; select the level that fits the surrounding page hierarchy. `headingProps` and `descriptionProps` customize their typography, IDs, and classes. Native section attributes, a section `ref`, and `sx`/`style` overrides are supported. Default styles inherit the current theme and font scale; `--mx-section-gap` controls the default `0.75rem` gap.

## Card

Use `Card` for reusable surface items tied to the theme. Light themes use clean white cards against the tinted page background; dark themes retain their dark surfaces. Cards have no borders, decorative outlines, or shadows by default. `appearance="none"` and the legacy `appearance="outline"` provide a transparent container. Set `borderColors` to opt into a thin border: one color is solid, and multiple colors blend diagonally between opposite corners. This adds no layout space and keeps the shared rounded corners.

```tsx
import { Card, Header, Text } from "moxule-components";

export function ExampleCard() {
  return (
    <Card>
      <Header variant="h4">Card title</Header>
      <Text variant="sm" sx={{ marginTop: "0.5rem" }}>
        Card body content.
      </Text>
    </Card>
  );
}
```

```tsx
<Card borderColors={["#7553ad", "#479c85"]}>
  <Text>A card whose border reflects its metadata colors.</Text>
</Card>
```

## Link

`Link` renders a themed anchor with a shared animated underline and a rounded,
visible focus outline. Use `color="inherit"` on footer or Navbar backgrounds.
Text keeps its resting color on hover and keyboard focus; an accent underline
provides emphasis. The default `underline="hover"` reveals a thin underline
gently on hover or focus in dashboard cards, footers, and other containers.
Use `underline="always"` for links inside sentences and Markdown.
The underline shade adjusts to the chrome
background. Motion respects reduced-motion preferences, and keyboard focus keeps
its rounded ring. Custom surfaces can set `--mx-link-hover-color` for the underline.

```tsx
import { Link } from "moxule-components";
import { Link as RouterLink, NavLink } from "react-router-dom";

<Link href="https://example.com">Documentation</Link>

<Link asChild>
  <RouterLink to="/settings">Settings</RouterLink>
</Link>

<Link asChild>
  <NavLink to="/reports" className={({ isActive }) => isActive ? "active" : undefined}>
    Reports
  </NavLink>
</Link>
```

`asChild` applies styling to one child link without adding another anchor. Put routing props such as `to`, `state`, and `replace` on the child and render it within your router. React Router is not a runtime dependency of this library. The wrapper preserves child refs, event handlers, and [NavLink render callbacks](https://reactrouter.com/api/components/NavLink) for class names, styles, and content.

Native anchor props, `class`/`className`, `sx`/`style`, and an anchor `ref` are supported. With `asChild`, the child must forward those props to its anchor. Classes are combined; child props and styles take precedence. Child handlers run first, and preventing default skips the corresponding wrapper handler. A wrapper handler can also prevent navigation.

## Image

Use `Image` for consistent image rendering with library prop conventions.

If loading fails or no source is provided, `Image` renders a circular span with the uppercased first character of its trimmed `alt` text. The fallback retains the full accessible name, classes, explicit dimensions, and style overrides; decorative images remain hidden from assistive technology. `onError` still receives the original image error event. Changing `src`, `srcSet`, or `sizes` retries loading automatically, so consuming components do not need their own failure state.

```tsx
import { Image } from "moxule-components";

export function Logo() {
  return (
    <Image
      src="/favicon.png"
      alt="Brand logo"
      width={32}
      height={32}
      sx={{ borderRadius: "999px", objectFit: "cover" }}
    />
  );
}
```

## Calendar

`Calendar` provides a themed, full-width month grid. Clicking a date with events
opens that day's agenda in a small Modal, with full titles, times, descriptions
and optional event actions. The agenda starts closed and reserves no sidebar.
Native Enter/Space activates a date; arrow keys only move focus. Close, Escape or
backdrop click dismiss the dialog and restore focus. Set `showAgenda={false}` to
retain date selection without the dialog. Modal handles reduced motion and exits.
Calendar & Dates includes a working example.

```tsx
<Calendar defaultValue="2026-12-02" events={[
  { id: "review", date: "2026-12-02", title: "Design review", time: "10:00 AM", color: "purple" }
]} onChange={setSelectedDate} onEventClick={openEvent} />
```

Use `value`/`onChange` for controlled dates and `month`/`onMonthChange` for
controlled month navigation. Dates use local `YYYY-MM-DD` keys; months use
`YYYY-MM`. `locale`, `weekStartsOn={1}` and `showAgenda={false}` customize display.
The app supplies event data and handles provider authentication/synchronization,
time-zone conversion, recurrence and editing. No Google connection is built in.

`Calendar.daySummaries` accepts a map such as `{ "2026-12-03": "9 notes" }`.
These context labels remain visible in compact cells, are included in accessible
date names, and stay separate from event counts. Aggregation belongs to the app.
For a shorter compact-cell label, use `{ label: "9 notes", compactLabel: "9" }`
as the date's value. `compactLabel` also accepts a ReactNode for an icon and count.
The full label remains available to assistive technology. In compact containers,
summary badges occupy their own row, events use up to three colored dots, and
date cells keep a uniform height. Click the date for full event details.

## Checklist and LinkPreview

`Checklist` builds on Checkbox with a native fieldset, completion progress,
controlled `value` or local `defaultValue`, and `onChange(completedIds)`.
`name`, `form`, native submission/reset, disabled items and disabled groups are
supported. Items use unique `{ id, label, disabled? }` records. See Forms.

```tsx
<Checklist legend="Shopping" items={items} defaultValue={["eggs"]} />
<LinkPreview href="https://maudlinoxalis.xyz/" title="m-ox | Home"
  description="Portfolio of Maud Nordby" />
```

`LinkPreview` accepts `title`, `description`, `siteName`, `imageSrc` and `imageAlt`.
It is one native HTTP(S) link, with hostname fallback and graceful image failure.
The app supplies metadata, typically from a server-side preview service; this
component does not fetch arbitrary websites in the browser. Creative includes
the supplied portfolio URL with its public Open Graph title, description and image.

## Badge

`Badge` is a compact, informational label with a soft solid fill and the shared
8px radius. `color` accepts any theme palette or a three/six-digit hex color.
Colors follow light/dark mode, including custom hex colors. Omit `color` to use
the surrounding palette. Invalid colors fall back to that palette.

```tsx
<Badge color="green">Published</Badge>
<Badge color="purple">Design</Badge>
<Badge color="#c97b98">Custom color</Badge>
```

Native span props, a span ref, `class`/`className`, and `sx`/`style` are supported.
Use `--mx-badge-bg` and `--mx-badge-text` for explicit fill/text overrides. Badges
inherit shared typography and font scaling. They have no implicit button or live
region behavior; add native ARIA props when needed. Examples live in Creative.

## Avatar and AvatarGroup

`Avatar` shares the UserMenu's circular style, with photos, initials, and a person
icon fallback. `name` supplies the accessible name and automatic initials; photo
failures keep that name and fall back without changing the outer element.
Explicit `initials` or `icon` customize the fallback. `imageProps` accepts native
image events, loading, responsive sources, and crop styling. Changing the image
source retries loading. Set `decorative` when an adjacent name or containing
button/link already identifies the person.

```tsx
<Avatar name="Alex Brooks" src="/alex.png" size="lg" />
<Avatar name="Jordan Diaz" color="purple" />
<Avatar aria-label="Guest avatar" />

<AvatarGroup aria-label="Project contributors" max={3} items={people} />
<UserMenu label="Alex's menu" avatar={{ name: "Alex Brooks", src: "/alex.png" }} items={actions} />
```

Avatar sizes `xs`, `sm`, `md`, `lg`, and `xl` are 24, 32, 44, 56, and 72px before
font scaling. The default is `md`, matching UserMenu. Theme-aware fills stay flat
and borderless. `color` selects a palette; `sx`/`style` and `--mx-avatar-bg`,
`--mx-avatar-text`, `--mx-avatar-bg-hover` provide explicit overrides.

`AvatarGroup` takes items with unique `id`, `name`, and optional Avatar props.
It shows up to `max` people (default 4), followed by a separate **+N** button.
Open it to see the remaining names and photos in a keyboard-accessible popover;
Escape closes and restores focus. Set `overlap={false}` for spaced circles.
The first person stays in front of the overlap; put the primary person first.
`size` and `color` apply to the group; item colors can override its default.
Empty groups render nothing. Both components have examples in Creative Components.

Button minimum heights follow the size scale: `xs` 28px, `sm` 36px, `md` 44px, `lg` 48px, and `xl` 52px. Use the default `md` button alongside a Dropdown for matching 44px controls. Labels can still expand controls when text is scaled.

## Dropdown

Use `Dropdown` for selecting from a list of options. It has a borderless fill and a visible focus ring when focused.

Dropdowns share the control fill, hover fill and text tokens used by text inputs
and comboboxes, including when a dropdown has no FormField wrapper. Explicit
styles and field CSS variable overrides remain available.

```tsx
import { Dropdown } from "moxule-components";

const options = [
  { label: "Blue", value: "blue" },
  { label: "Primary", value: "primary" }
];

export function ThemePicker() {
  const [theme, setTheme] = useState("blue");

  return (
    <>
      <label htmlFor="theme-picker">Theme</label>
      <Dropdown
        id="theme-picker"
        options={options}
        value={theme}
        onChange={setTheme}
      />
    </>
  );
}
```

## RadioGroup and CheckboxGroup

Use `RadioGroup` for a list of mutually exclusive options. It renders the fieldset, legend, optional description, and labelled native radio inputs. Pass `options` as `{ label, value, disabled? }` objects with unique values. Use `value` and `onChange(value)` for controlled selection, or `defaultValue` for native uncontrolled selection and form reset. A shared `name` is generated if omitted; supply it explicitly for form submission. `disabled` disables the group, and `required` enables native validation. Fieldset attributes, a fieldset `ref`, and `sx`/`style` overrides are supported.

`Radio` remains available for custom layouts. `Radio` and `Checkbox` accept a required visible `label`, native input props, and an input `ref`.

Use `CheckboxGroup` for multiple selections with component-owned spacing. It owns the fieldset, legend, description, and option list, with a default `0.75rem` vertical gap. Set `--mx-checkbox-group-gap` in CSS to customize spacing. Its `value`/`defaultValue` are arrays, and `onChange` receives the selected values. Options accept `{ label, value, disabled?, required? }`; `required` applies to an individual checkbox.

```tsx
import { useState } from "react";
import { CheckboxGroup, RadioGroup } from "moxule-components";

export function Preferences() {
  const [density, setDensity] = useState("comfortable");
  const [notifications, setNotifications] = useState<string[]>([]);

  return (
    <>
      <RadioGroup
        name="density"
        legend="Display density"
        description="Choose the preview spacing."
        options={[
          { label: "Comfortable", value: "comfortable" },
          { label: "Compact", value: "compact" }
        ]}
        value={density}
        onChange={setDensity}
      />
      <CheckboxGroup
        legend="Notifications"
        name="notifications"
        options={[
          { label: "Email", value: "email" },
          { label: "SMS", value: "sms" }
        ]}
        value={notifications}
        onChange={setNotifications}
      />
    </>
  );
}
```

## Accessible controls

Buttons gain a subtle themed tint while pressed and fade back gently on release.
This uses native pressed states, supports pointer and keyboard interaction,
leaves disabled buttons unchanged, and respects reduced-motion preferences.

Form Components includes text/password/currency inputs, textareas, file queues,
searchable single/multi-selects, sliders, buttons, choices, toggles, and a complete
form. The Comfortable and Compact radio options change preview spacing and card
padding. Controls inherit theme colors and fonts, with visible focus outlines
and keyboard behavior. Native selects, radios, and checkboxes retain browser
semantics and respect the provider's color scheme.

Provide a meaningful button name and a visible label for each `Dropdown`, using
its `label` prop or an external `<label htmlFor="...">`. `RadioGroup` supplies a
shared `name`, a `<fieldset>`, and a `<legend>`. Keep interactive content outside
radio and checkbox labels.

Tests cover accessible names, descriptions, focus, disabled behavior, selection, form validation and submission, and default theme text contrast of at least 4.5:1. Custom token overrides and style overrides need their own contrast checks. These components support the [Section 508 WCAG AA requirements](https://www.section508.gov/test/websites/); full application conformance also requires manual keyboard, screen reader, and forced colors testing.

Buttons use their theme's primary, secondary, or ghost hover colors, including explicit per-button theme colors. Dropdowns gain a soft themed fill on hover, and radio and checkbox hit areas gain a matching tint. Disabled controls keep their resting appearance, focus rings remain visible, and the transitions respect reduced-motion preferences.

## TextInput

`TextInput` provides a visible label, optional description/error, native input
props, controlled or uncontrolled values, and an input ref.

```tsx
<TextInput label="Title" name="title" defaultValue="A little story" />
```

Form Components includes the text, textarea, file, password, numeric, and currency
examples. Writing Components contains the Markdown editor. Older `/blog-components`
links redirect to `/writing-components`.

```tsx
<TextInput label="Password" type="password" passwordToggle />
<TextInput label="Search" search clearable placeholder="Find something…" />
<TextInput label="Budget" name="budget" dataType="currency" currency="USD"
  locale="en-US" value={budget} onValueChange={setBudget} clearable />
<TextInput label="Quantity" name="quantity" dataType="integer"
  defaultValue={1} min={0} max={20} step={1} stepper suffix="items" />
```

`dataType="integer" | "decimal" | "currency"` preserves editable drafts while
focused and formats on blur using `Intl.NumberFormat`. `onValueChange` receives
a number or null; `onChange` retains its native display-text event. Named numeric
inputs submit a canonical numeric string and honor native validity, min/max/step,
disabled state, and form reset. Currency rounds to its displayed precision on blur.
`prefix`, `suffix`, `clearable`, and `passwordToggle` are optional accessories.

## Form fields and complete forms

Use `Form compact` and `FormGrid` for compact layouts without per-demo CSS:

```tsx
<Form compact onSubmit={handleSubmit}>
  <FormGrid columns={2}>
    <TextInput label="Name" name="name" required />
    <TextInput label="Email" name="email" type="email" required />
  </FormGrid>
  <Button type="submit">Save</Button>
</Form>
```

Compact mode tightens label/row spacing without reserved error rows, while keeping
normal control sizes and focus indicators. Invalid fields show a focusable circled
exclamation inside the control; hover or focus reveals its validation message,
and Escape dismisses it. Errors stay linked to inputs and announced to screen
readers. Set `errorDisplay="inline"` on Form to show messages below fields instead.
FormGrid uses a native fieldset, aligns controls at the top, and reduces columns
based on its own available width. Native form submission, reset, and fieldset
disabled behavior are preserved. The Complete form example uses this layout.

`FormField` shares associated labels, required markers, descriptions, errors, and
reserved feedback space across the input components. It can wrap custom controls:

```tsx
<FormField label="Reference" required error={error} reserveErrorSpace>
  {(control) => <input {...control} name="reference" />}
</FormField>
```

Dropdown now accepts `label`, `description`, `error`, and `reserveErrorSpace`.
RadioGroup and CheckboxGroup retain native fieldsets/legends and share the error
feedback. Named Toggle controls participate in FormData; unchecked/disabled
switches are excluded. Uncontrolled switches restore `defaultChecked` on reset.
`Button loading loadingLabel="Saving…"` disables repeated actions and marks the
pending state without hiding its accessible name.

The Complete form example demonstrates an error summary with focus links,
first-error focus, required and numeric validation, pending submission, a simulated
server error, canonical FormData values, and cancellation/reset. All data stays in
the example; applications provide their own validation and submission services.

## Searchable and multiple selection

```tsx
<Combobox label="Region" name="region" options={regions} required />
<Combobox label="Topics" name="topics" options={topics} multiple
  value={selectedTopics} onChange={setSelectedTopics} />
<Slider label="Volume" name="volume" min={0} max={100} step={5}
  defaultValue={40} formatValue={(value) => `${value}%`} />
```

Combobox filters labels, skips disabled choices, and keeps keyboard focus in the
input while Arrow keys, Home/End, and Enter navigate/select options. Escape and
outside focus/pointer dismiss the popup. Multi-select adds removable chips and
submits repeated named values through `FormData.getAll`. Required validation
checks committed choices rather than unselected search text. Slider uses a native
range input and announces its formatted value.

FileUpload supports `showFileList`, `maxFiles`, `maxFileSize`, `validateFile`,
`onFilesReject`, and supplied `progress`. Removal keeps the native FileList in sync
in browsers with DataTransfer support; uploading remains application-owned.

## Markdown editor

`MarkdownEditor` edits and saves plain Markdown. The Writing Components page has
a full-width example whose Save action persists the post in `localStorage`;
Download exports it as a `.md` file.

```tsx
const [markdown, setMarkdown] = useState("# My post\n\nA little story.");

<MarkdownEditor
  label="Post content"
  value={markdown}
  onChange={setMarkdown}
  onSave={(source) => savePost(source)}
  downloadFileName="my-post.md"
/>
```

`onSave` receives the exact Markdown string and can return a promise. The library
leaves persistence to the consuming app. Failed saves retain the draft and allow
retrying; editing while saving preserves the newer unsaved changes. Without
`onSave`, the editor still supports editing, preview, and download. Set
`downloadFileName={false}` to hide Download. `defaultValue` supports uncontrolled
use, and `textareaProps` forwards native form/validation attributes.

The compact toolbar keeps Bold/Italic visible and groups other actions into
Format, List, and Insert dropdowns. Undo/Redo includes typing and formatting.
Tooltips explain controls on hover and focus. Ctrl/Command+B, I, and K format;
Z undoes, Shift+Z or Y redoes, and S saves. Write/Preview preserves source.

`Markdown` separately renders a string as children. It uses `react-markdown` with
`remark-gfm` for CommonMark, tables, task lists, and strikethrough. Raw HTML is
skipped, the renderer's URL filtering remains enabled, and images use the
library's fallback behavior. The renderer is bundled into both ESM and CommonJS
outputs; dependency notices ship in `dist/THIRD_PARTY_NOTICES.txt`.

## Tooltip

`Tooltip` adds airy, themed help to one focusable element or component that
forwards `aria-describedby`.

```tsx
<Tooltip content="Save the current Markdown draft.">
  <Button onClick={save}>Save</Button>
</Tooltip>
```

Hover opens after 250ms; keyboard focus opens immediately. Escape dismisses
without moving focus. Existing descriptions and handlers are preserved, and
the pointer can move onto the tooltip. `side="top"`/`"bottom"`, `delay`, and
`disabled` customize behavior. The borderless fill fades gently in/out and
respects reduced motion. Allow overflow around the inline wrapper.

## Modal

`Modal` is a centered, controlled dialog with the same keyboard, focus, scroll
locking, and dismissal behavior as Drawer. It has a flat themed surface and a
delicate 240ms fade with a small vertical movement, respecting reduced motion.

```tsx
<Modal
  title="Confirm changes"
  description="Review before continuing."
  open={open}
  onOpenChange={setOpen}
  size="md"
  footer={<Button onClick={() => setOpen(false)}>Continue</Button>}
>
  <Text>Your changes are ready.</Text>
</Modal>
```

Sizes are `sm` (24rem), `md` (32rem), and `lg` (44rem), constrained to the viewport.
`footer` accepts action content. `closeOnEscape`, `closeOnBackdrop`, `closeLabel`,
`initialFocusRef`, `onDismiss`, native dialog props, and style overrides are supported.
Keep the component mounted while setting `open={false}` so its exit can finish.

The shared corner scale is consistent across themes and light/dark modes:

| Use | CSS variable | Default |
| --- | --- | --- |
| Checkbox markers, inline code, text focus | `--mx-detail-radius` | 4px |
| Embedded actions, menu options, tooltips | `--mx-inset-radius` | 8px |
| Buttons, text inputs, selects, file pickers, tab strips | `--mx-control-radius` | 12px |
| Cards, dialogs, popovers, notifications | `--mx-panel-radius` | 20px |

Corners are uniformly rounded. Circles, avatar buttons, slider thumbs, chips, and
pill switches keep their circular or pill shapes. Joined surfaces share the
outer silhouette; drawers keep the edge against the viewport square. Override
these variables with CSS on your theme wrapper. Compound inputs show one focus
ring on the active target: the field when editing, or its embedded action when
that button has keyboard focus.
The Modal example card follows Drawer in Interaction Components.

## Drawer and MenuButton

`Drawer` is a controlled modal panel with `side="left"` or `side="right"`
(default right). It uses the native dialog top layer to contain focus and make
the background inactive. It inherits theme colors and fonts, with a flat,
borderless surface and a soft 240ms slide/fade.

```tsx
import { useId, useState } from "react";
import { Drawer, MenuButton } from "moxule-components";

function Navigation() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <>
    <MenuButton open={open} aria-controls={id} onClick={() => setOpen(true)} />
    <Drawer id={id} title="Menu" side="left" open={open} onOpenChange={setOpen}>
      Navigation content
    </Drawer>
  </>;
}
```

`title` supplies the accessible name; optional `description` is automatically
associated. The close button, Escape, and backdrop request closing through
`onOpenChange(false)`. Set `closeOnEscape` or `closeOnBackdrop` to false to disable
those interactions. Use `initialFocusRef` for an alternate initial focus target
and `closeLabel` to name the close button. `onDismiss` runs after closing finishes.

Keep the Drawer mounted while changing `open`. It locks page scrolling until
the exit finishes, restores focus to the opener, cancels pending exits when
reopened, and cleans up on unmount. Reduced motion skips the animation.
Set `--mx-drawer-width` in CSS to customize the default 22rem width.

The Drawer card in Interaction Components lets you try either side.
The demo navbar uses a single UserMenu dropdown for page navigation.

## Nudges and notifications

Wrap the app with `NudgeProvider` inside `ThemeProvider`, then call `useNudges()`
from any descendant. Nudges stack in the bottom-right corner by default and
share Banner's status colors, custom accent support, and flat surface.

```tsx
import { NudgeProvider, ThemeProvider, useNudges, Button } from "moxule-components";

function SaveExample() {
  const { nudge } = useNudges();
  return <Button onClick={() => nudge({ message: "Saved!", variant: "success" })}>Save</Button>;
}

<ThemeProvider>
  <NudgeProvider position="bottom-right">
    <SaveExample />
  </NudgeProvider>
</ThemeProvider>
```

Variants are `success`, `warning`, `error`, and `neutral`; `color` accepts any CSS
accent color. `nudge("Message")` is a neutral shortcut. Each call returns an ID
for `dismiss(id)`; `dismissAll()` clears the stack with the same gentle animation.
`Nudge` is also exported for standalone use.

Non-error nudges close after six seconds by default. Errors stay until closed;
set `duration: 0` to keep any message visible, or supply a duration in milliseconds.
The provider's `duration` changes the default for non-errors. Timers pause on
hover and keyboard focus. Each nudge has a close X, announces its message without
taking focus, and respects reduced-motion preferences. `onDismiss` runs after the
240ms exit animation. Pending timers are cancelled on unmount.

The provider supports all four corner positions, inherits theme/font changes,
and scrolls for long queues. The demo's Notifications card follows Toggle and
lets you trigger each status, the current theme color, and custom-color examples.

## Breadcrumbs

`Sitemap` provides a clickable overview using the same outlined/filled nodes
and thin, rounded connections. Pass `items` as `{ label, href, children? }`
objects, `currentPath` to highlight the current page, and optional `renderLink`
for router links. Every node remains clickable. The demo shares its canonical
page list between router, user menu, and sitemap, and includes an App paths
example on `/layout-components`.

`Breadcrumbs` renders an accessible ordered navigation trail using themed
`Link` components. Pass `items` from root to current page. The last item is
plain text with `aria-current="page"`. Parent pages have outlined circles and the
current page has a filled circle. A thin line runs above the trail, drops down
to ancestor nodes, and slopes down to the current node. Lines adapt when text
or viewport sizes change, with separate rails for wrapped rows and no horizontal
scroller. Markers and lines use the theme accent and are decorative. Empty
trails render nothing; a single page has no connecting line. Customize the
navigation name with `aria-label`, or supply `separator` for custom inline
separators in place of the rail.

```tsx
<Breadcrumbs items={[
  { label: "Home", href: "/" },
  { label: "Dashboard" }
]} />
```

For React Router, supply `renderLink`. It is only called for ancestor items
with an `href`, and its returned link receives the library's styling via
`Link asChild`. React Router remains an optional integration for the library.

```tsx
import { Link as RouterLink } from "react-router-dom";
import { Breadcrumbs } from "moxule-components";

<Breadcrumbs
  items={[{ label: "Home", href: "/" }, { label: "Dashboard" }]}
  renderLink={(item) => <RouterLink to={item.href!}>{item.label}</RouterLink>}
/>
```

The demo builds these items from route metadata and places Breadcrumbs at the
top of the shared app layout, so individual pages don't repeat the trail.

## Banner

`Banner` displays a `message` with a thick left color strip and a themed card surface.
Choose `success`, `warning`, `error`, or `neutral` (default), or set a custom accent
with `color`. The banner and optional close button have no decorative borders or shadows.

```tsx
<Banner variant="success" message="Your changes have been saved." />
<Banner color="#5f4a89" message="A custom notice." dismissible onDismiss={() => console.log("Dismissed")} />
```

`dismissible` adds a keyboard-accessible close X on the right. Closing gently fades
and collapses the banner over 240ms, then calls `onDismiss`. Dismissal is immediate
when the user prefers reduced motion.
Use `closeLabel` to customize its accessible name. Remount the component to show it
again after dismissal. The default role is `alert` for errors and `status` otherwise;
override `role` for static informational content when announcements aren't needed.
Native div props, a ref, and `sx`/`style` overrides are supported.

## PageShell

Use `PageShell` for full-page structure with navbar/content/footer. It reserves no footer space by default; set `footerOffset` only when using a fixed footer. PageShell and Layout share a background derived by shifting the primary color's hue by -30 degrees, then applying fixed off-white lightness in light mode or subtle charcoal lightness in dark mode. Purple gets a pale blue backdrop. Hex `customTokens.buttonPrimaryBg` overrides also derive the background automatically unless `customTokens.pageShellBg` is supplied explicitly.

```tsx
import { Footer, Layout, Navbar, PageShell } from "moxule-components";

export function ExamplePage() {
  return (
    <PageShell>
      <Navbar left={<div>Brand</div>} />
      <Layout margin="lg" contentWidth="md" style={{ flex: 1 }}>
        Main content
      </Layout>
      <Footer layout="centered" position="natural">
        Footer links
      </Footer>
    </PageShell>
  );
}
```

## Popover, Accordion, and DropdownMenu

Reusable exports are demonstrated on `/interaction-components`. They use theme colors, soft corners, borderless
surfaces, keyboard focus indicators, and reduced-motion-aware transitions.

```tsx
<Popover label="More details" trigger={<Button>Details</Button>}>
  <Text>A little extra context.</Text>
</Popover>
<Accordion items={[
  { id: "details", title: "More information", content: <Text>The details.</Text> }
]} />
<DropdownMenu label="Document actions" trigger={<Button>Actions</Button>}
  items={[{ id: "save", label: "Save", onSelect: saveDocument }]} />
```

Popover and DropdownMenu support `open`/`onOpenChange` or `defaultOpen`, plus
`align="start" | "end"`. Triggers must forward native button props. Popovers
focus their first control without trapping Tab; menus include arrow navigation,
Home/End, typeahead, disabled actions, and focus restoration. Both close on
Escape or outside interaction. Accordion supports `multiple`, controlled `value`
and `onValueChange`, and a configurable `headingLevel`.

## Tabs, button icons, and loading

`Tabs` accepts a named list of views and supports controlled selection, disabled
items, arrow-key navigation, and automatic or manual activation. Inactive panels
stay mounted to preserve their state. Interaction Components includes the Tabs demo; Feedback Components shows LoadingIndicator.

```tsx
<Tabs label="Document views" items={[
  { id: "draft", label: "Draft", content: <Text>Your draft.</Text> },
  { id: "history", label: "History", content: <Text>Recent changes.</Text> }
]} />
<Button icon={<SaveIcon />} iconPosition="start">Save</Button>
<LoadingIndicator label="Saving your draft…" size="md" />
```

Button accepts any decorative icon element directly. LoadingIndicator shows
three dots growing and hopping in sequence, with a single accessible status
message and a static reduced-motion version. Floating surfaces share a soft
shadow to distinguish them from underlying content: Popover, DropdownMenu,
UserMenu, Tooltip, Modal, Drawer, and notifications in the Nudge viewport.
Menus share the same rounded panel shape. The `--mx-overlay-shadow` token adapts
to light/dark mode and can be customized through `ThemeProvider`'s
`customTokens.overlayShadow` or a CSS variable override.
Set `tail` on `UserMenu`, `DropdownMenu`, or `Popover` to try a small curved
speech-bubble tail. It points toward the trigger and flips with the panel.

## Spacer

`Spacer` uses the same spacing unit as the demo's card grids. One unit defaults
to `0.75rem`; set `--mx-space-unit` on a layout and use it as the grid `gap` to
scale cards and spacers together. Compact demo density updates both.

```tsx
<Spacer />                  // one unit vertically
<Spacer height={2} />        // two units vertically
<Spacer width={0.5} />       // half a unit horizontally
<Spacer height={1} width={2} />
<Spacer line height={1} />   // horizontal divider in one unit of space
<Spacer line width={1} height={2} /> // vertical divider between controls
```

Spacers are decorative, hidden from assistive technology, and resist flex
shrinking. The loading example uses spacers around a stable status area so the
completed message and button have breathing room without shifting on completion.
`line` draws a thin divider using the theme border color; `lineColor` or
`--mx-spacer-line-color` overrides its color. UserMenu and DropdownMenu items can
set `separatorBefore: true` to use a Spacer line between groups, as shown above
Preferences in the navbar user menu. Dividers do not enter the tab or arrow-key order.

## Card spacing

Cards automatically stack their direct children with a one-unit gap, using the
same `--mx-space-unit` as Spacer and the demo card grids. They grow with content,
allow children to fit narrower widths, and keep buttons at their natural width.

```tsx
<Card><Header>Actions</Header><DropdownMenu {...menuProps} /><Text>Feedback</Text></Card>
<Card gap={2}>More breathing room between children.</Card>
<Card freestyle className="my-custom-grid">Your layout, your spacing.</Card>
```

`gap` accepts fractional or whole unit multipliers. `freestyle` opts out of
Card's column, gap, and child sizing entirely. Wrap related controls when they
need a separate inner layout. Grouped demo cards use the default gap; the
Spacer example explicitly uses freestyle to demonstrate manual spacing.

## Custom theme colors

Creative Components and Preferences use one row per palette: a preset dropdown,
a color swatch, and Apply. Selecting a preset or using the system color picker
stages the choice; Apply commits it. The component, backdrop, and accent rows remain
independent, and applied choices persist for the tab's session. There are no
duplicate theme cards or standalone hex controls in these settings.

Library consumers can generate the same palette directly:

```tsx
<ThemeProvider primaryColor="#5f4a89" mode="light">
  <App />
</ThemeProvider>
```

`primaryColor` derives surfaces, text, chrome, hover states, and the page
background in either mode. `customTokens` can override individual derived tokens.
`normalizeHexColor(value)` validates/expands input; `deriveThemeFromColor(hex, mode)`
returns the generated tokens and rejects invalid colors. Preset themes continue
to use generated CSS; custom colors apply runtime CSS variables.

## Form errors

Form controls accept an `error` prop and render a shared
FieldError surface. They mark the control invalid and link the announced message
through `aria-describedby`, preserving other hints. Clear `error` once resolved.

```tsx
<TextInput label="Theme hex" value={value} onChange={handleChange}
  error={error} />
```

`FieldError` is also exported for custom fields: give it an id and associate the
field using `aria-describedby` and `aria-invalid`. Validation logic belongs to
the form. The standalone ColorPicker example in Creative Components demonstrates
hex validation without adding extra controls to theme settings.
Invalid `ThemeProvider.primaryColor` values fall back to the selected preset;
the lower-level `deriveThemeFromColor` helper still rejects malformed input.

Use `reserveErrorSpace` on TextInput, TextArea, or FileUpload when validation
should not shift nearby content. It reserves two lines of feedback; longer errors
can still grow naturally. Invalid fields receive a muted red border, preserving
their normal fill and keyboard focus ring. Error messages are plain text using
`--mx-validation-color` with light/dark defaults, separate from notification colors.
Reserve feedback space only in forms that need it; theme settings use compact
preset/swatch/Apply rows.

## ColorPicker

ColorPicker combines the existing TextInput with a native color swatch. Clicking
or keyboard-activating the swatch opens the system color chooser. The custom
theme rows use its swatch-only mode; Form Components has a standalone example.

```tsx
<ColorPicker label="Accent color" value={color} onChange={setColor}
  error={error} />
```

Use `defaultValue` for uncontrolled selection. `onChange` receives raw text drafts
or six-digit hex values from the picker; validate with `normalizeHexColor` before
applying them. Incomplete drafts preserve the last valid swatch. Supports shared
field hints/errors, disabled/read-only states, native form names, and a ref to
the hex input. The picker selects opaque RGB colors; OS dialog styling varies.

## Independent backdrop and component palettes

ThemeProvider can split the app backdrop from its foreground pieces:

```tsx
<ThemeProvider
  theme="purple"
  primaryColor="#5f4a89"
  backdropTheme="green"
  backdropColor="#0f7d72"
  mode="light"
>
  <App />
</ThemeProvider>
```

- `theme` / `primaryColor` choose the component palette: cards, controls, body
  text, and component inset surfaces.
- `backdropTheme` / `backdropColor` independently choose the page background,
  navbar, and footer. Custom hex values take precedence over the role's preset.
- Without backdrop props, the provider retains its original single-palette
  behavior. `customTokens` remains the final override for individual tokens.
- Both roles follow `mode`. The Accent palette defaults to Tertiary and is independently configurable.

Creative Components and Preferences expose all three roles and remember them for the
session. Each row stages its preset or custom color and commits it with Apply.
Existing sessions initialize both roles from their previous single selection.
`--mx-control-bg` / `controlBg` keep inset component fills independent from
`--mx-page-shell-bg` / `pageShellBg`.


## Accent palette

`accentTheme` defaults to `"tertiary"`; `accentColor` optionally supplies a custom
hex accent. Creative Components and Preferences expose the same preset/swatch/
Apply row as the other roles, with session persistence.

```tsx
<ThemeProvider theme="purple" backdropTheme="green" accentTheme="pink">
  <App />
</ThemeProvider>
```

Accents cover default headings and link interaction colors, checkbox/radio selections, Toggle
thumbs, accordion interiors, active loading dots, breadcrumb/sitemap
nodes. Explicit per-element
color overrides still win. The day/night toggle retains its semantic sun/moon
track colors, with accent-colored thumbs. Validation/status colors remain separate.

The palette derives readable text and marker shades plus a soft surface tint.
Toolbar/footer link shades adjust separately against the chrome background.

Calendar highlights Saturday and Sunday with a subtle muted fill by default. Use `highlightWeekends={false}` to disable it or override `--mx-calendar-weekend-bg` and `--mx-calendar-weekend-hover-bg`. Selection keeps its primary fill; outside-month days stay quiet.

## Drawing

`Drawing` provides a responsive canvas with an icon-only pencil/eraser, size slider, and color/background pickers in its bottom toolbar. It supports pointer and keyboard drawing. Use controlled `value`/`onChange` or `defaultValue` to keep the editable document. A `DrawingHandle` ref exposes `await ref.current.toBlob()` to export a PNG bitmap; the consumer owns saving/uploading. Default bitmap dimensions are 960×600; `width`, `height`, and `disabled` are supported. The Writing Components demo includes a working PNG export.

MarkdownEditor supports optional `textAlign="left" | "center"` and `onTextAlignChange` for whole-document presentation controls. Alignment is reported separately and never inserts HTML or rewrites Markdown.

On small screens Drawing wraps its tools, size slider and color controls into
separate rows. The Scroll canvas hand tool allows vertical touch scrolling over
the canvas without adding strokes; choose Pencil or Erase to resume drawing.

### Shared corner radii

Set the radius scale once on `ThemeProvider`; components inherit scoped CSS variables.

```tsx
<ThemeProvider radii={{detail:4, inset:12, control:12, panel:20}}>
  <Button>Action</Button>
  <Card>Content</Card>
</ThemeProvider>
```

Values are nonnegative pixel numbers. Omitted roles retain defaults; nested providers
can override selected roles. Circles and intentional pills keep their shape.
Calendar previews fill their image wrappers and crop to the day cell's radius.


`Image` accepts `fluid` to fill its container while keeping intrinsic dimensions.
With `placeholder`, its measured `ImageFrame` eases height changes before releasing
the fixed height, so responsive layouts remain natural. Supply `width`/`height`
when known; otherwise the initial `aspectRatio` is replaced by the decoded ratio.
Use `<ImageFrame><ImagePlaceholder aspectRatio={ratio}/></ImageFrame>` for loading
private sources outside `Image`, swapping in the decoded image inside the same
frame. Set `animate={false}` on `ImageFrame` for fixed-size calendar thumbnails.
Resizing and reveals respect reduced motion.

### DataGrid

`DataGrid<Row>` takes a descriptive `label`, `rows`, `columns` and a
`getRowId` callback that returns a stable key for each row. Each column has
a unique `field`, a `headerName`, and a `renderCell(row)` callback. Supply a
`sortValue(row)` for sortable text or number columns, or use a numeric
timestamp to sort formatted dates. Set `align: "end"` for numeric cells.

The grid handles sorting and paging in the browser. Set `pageSize` to override
the default of 10, `loading` while fetching, and `emptyMessage` for a custom
empty state. Wide tables scroll horizontally.
