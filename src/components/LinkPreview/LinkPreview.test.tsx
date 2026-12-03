import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { LinkPreview } from "./LinkPreview";

it("renders supplied metadata as one native accessible link with a forwarded ref", () => {
  const ref = createRef<HTMLAnchorElement>();
  render(<LinkPreview ref={ref} href="https://maudlinoxalis.xyz/" title="Portfolio" description="A developer's work." siteName="m-ox" imageSrc="https://maudlinoxalis.xyz/photo.webp" target="_blank" rel="author" />);
  const link = screen.getByRole("link");
  expect(ref.current).toBe(link);
  expect(link).toHaveAttribute("href", "https://maudlinoxalis.xyz/");
  expect(link).toHaveAttribute("rel", "author noopener noreferrer");
  expect(link).toHaveAccessibleName("Portfolio A developer's work. m-ox");
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});
it("falls back to the hostname and rejects unsupported destinations", () => {
  const { rerender } = render(<LinkPreview href="https://www.example.com/story" />);
  expect(screen.getByRole("link")).toHaveTextContent("example.com");
  for (const href of ["javascript:alert(1)", "data:text/html,hi", "not a url"]) {
    rerender(<LinkPreview href={href} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Link preview").closest("a")).toHaveAttribute("aria-disabled", "true");
  }
});
it("removes failed images and retries a new image source while preserving the link", () => {
  const { rerender, container } = render(<LinkPreview href="https://example.com" imageSrc="https://example.com/first.png" />);
  const link = screen.getByRole("link");
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByRole("link")).toBe(link);
  rerender(<LinkPreview href="https://example.com" imageSrc="https://example.com/second.png" />);
  expect(container.querySelector("img")).toHaveAttribute("src", "https://example.com/second.png");
});
