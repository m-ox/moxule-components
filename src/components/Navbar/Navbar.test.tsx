import { render, screen } from "@testing-library/react";
import { Navbar } from "./Navbar";

describe("Navbar", () => {
  it("renders as navigation with left and right slots", () => {
    render(
      <Navbar
        left={<span>Brand</span>}
        right={<button type="button">Account</button>}
        aria-label="Main navigation"
      />
    );

    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
    expect(screen.getByText("Brand")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Account" })).toBeInTheDocument();
  });

  it("defaults to sticky positioning", () => {
    render(<Navbar left="Brand" data-testid="navbar" />);
    expect(screen.getByTestId("navbar")).toHaveAttribute("data-mx-navbar-position", "sticky");
  });

  it("supports static positioning", () => {
    render(<Navbar left="Brand" position="static" data-testid="navbar" />);
    expect(screen.getByTestId("navbar")).toHaveAttribute("data-mx-navbar-position", "static");
  });
});
