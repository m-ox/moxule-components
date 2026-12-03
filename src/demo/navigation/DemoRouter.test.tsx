import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { DemoRouter } from "./DemoRouter";
import { App } from "../App";

it("opens, navigates and reloads static routes beneath the GitHub project path", async () => {
  const original = window.location.href;
  try {
    window.history.replaceState(null, "", "/moxule-components/#/form-components");
    const first = render(<DemoRouter staticHosting><App /></DemoRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "Form Components" })).toBeInTheDocument();
    const creative = within(screen.getByRole("contentinfo")).getByRole("link", { name: "Creative" });
    expect(creative).toHaveAttribute("href", "#/creative-components");
    await act(async () => fireEvent.click(creative));
    expect(window.location.pathname).toBe("/moxule-components/");
    expect(window.location.hash).toBe("#/creative-components");
    expect(screen.getByRole("heading", { level: 1, name: "Creative Components" })).toBeInTheDocument();
    first.unmount();
    render(<DemoRouter staticHosting><App /></DemoRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "Creative Components" })).toBeInTheDocument();
  } finally { window.history.replaceState(null, "", original); }
});
