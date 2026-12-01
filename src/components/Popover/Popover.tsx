import { AnchoredPanel, type AnchoredPanelProps } from "./AnchoredPanel";

export interface PopoverProps extends AnchoredPanelProps {
  /** Accessible name for this nonmodal dialog. */
  label: string;
}

export function Popover(props: PopoverProps) {
  return <AnchoredPanel {...props} />;
}
