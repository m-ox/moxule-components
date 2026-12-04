import { render, screen } from "@testing-library/react";
import { Card } from "./Card";

describe("Card", () => {
  it("renders children", () => {
    render(
      <Card>
        <span>Card content</span>
      </Card>
    );

    expect(screen.getByText("Card content")).toBeInTheDocument();
  });

  it("accepts class prop", () => {
    render(
      <Card class="custom-card" data-testid="card">
        Content
      </Card>
    );

    expect(screen.getByTestId("card")).toHaveClass("mx-card");
    expect(screen.getByTestId("card")).toHaveClass("custom-card");
  });

  it("keeps the legacy outline appearance transparent and flat", () => {
    render(
      <Card appearance="outline" data-testid="card-outline">
        Outline
      </Card>
    );

    expect(screen.getByTestId("card-outline")).toHaveStyle("background-color: rgba(0, 0, 0, 0)");
    expect(screen.getByTestId("card-outline")).toHaveStyle("border: none");
    expect(screen.getByTestId("card-outline")).toHaveStyle("box-shadow: none");
  });

  it("supports none appearance", () => {
    render(
      <Card appearance="none" data-testid="card-none">
        None
      </Card>
    );

    expect(screen.getByTestId("card-none")).toHaveStyle("background-color: rgba(0, 0, 0, 0)");
    expect(screen.getByTestId("card-none")).toHaveStyle("border: none");
  });

  it("updates its optional border when metadata colors change and removes it when cleared", () => {
    const { rerender } = render(<Card borderColors={["#7553ad", "#479c85", "#b88736"]}>Tagged content</Card>);
    const card = screen.getByRole("article");
    expect(card).toHaveAttribute("data-mx-border", "true");
    expect(card.style.getPropertyValue("--mx-card-border-background")).toBe("linear-gradient(135deg, #7553ad, #479c85, #b88736)");
    rerender(<Card borderColors={[" #bc4567 ", "", "#bc4567"]}>Tagged content</Card>);
    expect(card.style.getPropertyValue("--mx-card-border-background")).toBe("linear-gradient(135deg, #bc4567, #bc4567)");
    rerender(<Card borderColors={[]}>Tagged content</Card>);
    expect(card).not.toHaveAttribute("data-mx-border");
    expect(card.style.getPropertyValue("--mx-card-border-background")).toBe("");
  });
});
