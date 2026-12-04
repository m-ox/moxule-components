import { createPortal } from 'react-dom';
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { vi } from "vitest";
import { Popover } from "./Popover";
import { Accordion } from "../Accordion/Accordion";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { Button } from "../Button/Button";

describe("Popover", () => {
  it("opens a named dialog, focuses its control, and restores focus on Escape", () => {
    render(<Popover label="Details" trigger={<Button>Details</Button>}><button>Inside</button></Popover>);
    const trigger = screen.getByRole("button", { name: "Details" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Details" })).toContainElement(document.activeElement as HTMLElement);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerDown(screen.getByRole("button", { name: "Inside" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("dismisses outside without stealing focus, and keeps controlled state with its owner", () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return <><Popover label="Details" open={open} onOpenChange={setOpen} trigger={<button>Open</button>}>Some details</Popover><button>Outside</button></>;
    }
    render(<Example />);
    fireEvent.click(screen.getByText("Open"));
    expect(screen.getByRole("dialog")).toHaveFocus();
    act(() => screen.getByText("Outside").focus());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Outside")).toHaveFocus();
  });

  it("honors a prevented trigger click and cleans up during an exit", () => {
    vi.useFakeTimers();
    const { unmount } = render(<Popover label="Details" trigger={<button onClick={(event) => event.preventDefault()}>Open</button>}>Details</Popover>);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    unmount();
    act(() => vi.runAllTimers());
    vi.useRealTimers();
  });

  it("allows reopening during a gentle exit and removes the exiting panel after its timer", () => {
    vi.useFakeTimers();
    const { container, unmount } = render(<Popover label="Details" trigger={<button>Open</button>}>Details</Popover>);
    const trigger = screen.getByRole("button");
    fireEvent.click(trigger);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(container.querySelector('[data-mx-state="closing"]')).toHaveAttribute("inert");
    fireEvent.click(trigger);
    act(() => vi.advanceTimersByTime(160));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    act(() => vi.advanceTimersByTime(160));
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    fireEvent.click(trigger);
    fireEvent.pointerDown(document.body);
    unmount();
    act(() => vi.runAllTimers());
    vi.useRealTimers();
  });

  it("removes immediately when reduced motion is requested", () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    try {
      const { container } = render(<Popover label="Details" trigger={<button>Open</button>}>Details</Popover>);
      fireEvent.click(screen.getByRole("button"));
      fireEvent.keyDown(document.activeElement!, { key: "Escape" });
      expect(container.querySelector('[role="dialog"]')).toBeNull();
    } finally { window.matchMedia = original; }
  });
});

describe("Accordion", () => {
  const items = [{ id: "one", title: "First", content: <button>Inner action</button> }, { id: "two", title: "Second", content: "Second details" }, { id: "three", title: "Unavailable", content: "Disabled details", disabled: true }];
  it("associates headers and regions and expands one item at a time", () => {
    render(<Accordion items={items} />);
    const first = screen.getByRole("button", { name: "First" });
    fireEvent.click(first);
    const region = screen.getByRole("region", { name: "First" });
    expect(first).toHaveAttribute("aria-controls", region.id);
    fireEvent.click(screen.getByRole("button", { name: "Second" }));
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: "First" })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Second" })).toBeInTheDocument();
  });
  it("supports multiple items and keyboard navigation skipping disabled headers", () => {
    render(<Accordion items={items} multiple defaultValue={["one"]} />);
    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });
    fireEvent.click(second);
    expect(screen.getAllByRole("region")).toHaveLength(2);
    fireEvent.keyDown(first, { key: "End" }); expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: "ArrowDown" }); expect(first).toHaveFocus();
    fireEvent.click(first); expect(first).toHaveAttribute("aria-expanded", "false");
  });
  it("reports changes without mutating a controlled selection", () => {
    const onValueChange = vi.fn();
    render(<Accordion items={items} value={[]} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "First" }));
    expect(onValueChange).toHaveBeenCalledWith(["one"]);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});

describe("DropdownMenu", () => {
  const items = [{ id: "save", label: "Save" }, { id: "disabled", label: "Disabled", disabled: true }, { id: "share", label: "Share" }, { id: "archive", label: "Archive" }];
  it("separates groups with Spacer lines without adding keyboard stops or leading dividers", () => {
    const onSelect = vi.fn();
    render(<DropdownMenu label="Grouped actions" onSelect={onSelect} trigger={<button>Actions</button>}
      items={items.map((item) => ({ ...item, separatorBefore: item.id === "save" || item.id === "share" }))} />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Actions" }), { key: "ArrowDown" });
    const menu = screen.getByRole("menu", { name: "Grouped actions" });
    const share = within(menu).getByRole("menuitem", { name: "Share" });
    expect(menu.querySelectorAll('.mx-spacer[data-mx-line="true"]')).toHaveLength(1);
    expect(share.previousElementSibling).toHaveAttribute("aria-hidden", "true");
    expect(within(menu).getByRole("menuitem", { name: "Save" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(share).toHaveFocus();
    fireEvent.click(share);
    expect(onSelect).toHaveBeenCalledWith("share");
    expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
  it("opens with arrow keys, navigates, searches, selects and restores focus", () => {
    const onSelect = vi.fn();
    render(<DropdownMenu label="Actions" items={items} onSelect={onSelect} trigger={<Button>Actions</Button>} />);
    const trigger = screen.getByRole("button");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const menu = screen.getByRole("menu", { name: "Actions" });
    expect(within(menu).getByRole("menuitem", { name: "Save" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Share" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "a" });
    expect(screen.getByRole("menuitem", { name: "Archive" })).toHaveFocus();
    fireEvent.click(document.activeElement!);
    expect(onSelect).toHaveBeenCalledWith("archive");
    expect(trigger).toHaveFocus();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
  it("ArrowUp opens at the last item and Escape returns to the trigger", () => {
    render(<DropdownMenu label="Actions" items={items} trigger={<button>Actions</button>} />);
    const trigger = screen.getByRole("button");
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Archive" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(screen.getByRole("menuitem", { name: "Save" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
it('keeps accordion controls accessible when a custom header places them beside a count',()=>{
 render(<Accordion renderHeader={header=><div data-testid="custom-toolbar"><span>10 items</span>{header}</div>} items={[{id:'filters',title:'Filters',content:<button>Choose tag</button>}]}/>);
 const trigger=screen.getByRole('button',{name:'Filters'});
 expect(screen.getByTestId('custom-toolbar')).toContainElement(trigger);
 expect(screen.queryByRole('button',{name:'Choose tag'})).not.toBeInTheDocument();
 fireEvent.click(trigger);expect(screen.getByRole('button',{name:'Choose tag'})).toBeInTheDocument();
 expect(trigger).toHaveAttribute('aria-controls',screen.getByRole('region',{name:'Filters'}).id);
});

it('preserves accordion keyboard and panel state when controls use external slots',()=>{
 const target=document.createElement('div');document.body.append(target);
 const result=render(<Accordion renderHeader={header=>createPortal(header,target)} renderPanel={panel=>createPortal(panel,target)} items={[{id:'a',title:'First external',content:'First panel'},{id:'b',title:'Second external',content:'Second panel'}]}/>);
 const first=screen.getByRole('button',{name:'First external'}),second=screen.getByRole('button',{name:'Second external'});
 first.focus();fireEvent.keyDown(first,{key:'ArrowDown'});expect(second).toHaveFocus();
 fireEvent.click(first);expect(screen.getByRole('region',{name:'First external'})).toHaveAttribute('data-mx-expanded','true');
 fireEvent.click(first);expect(screen.queryByRole('region',{name:'First external'})).not.toBeInTheDocument();
 result.unmount();expect(target).toBeEmptyDOMElement();target.remove();
});
