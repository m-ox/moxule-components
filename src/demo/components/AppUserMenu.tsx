import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useId, useState } from "react";
import { UserMenu } from "../../index";
import avatarUrl from "../assets/user.png";
import { appSubpages } from "../navigation/pages";
import { SettingsIcon } from "./SettingsIcon";

export function AppUserMenu() {
  const [open, setOpen] = useState(false);
  const triggerId = useId();
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setOpen(false); }, [pathname, hash]);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey || (!event.ctrlKey && !event.metaKey) || event.key.toLowerCase() !== "k") return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [role="textbox"], [contenteditable]:not([contenteditable="false"])')) return;
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      setOpen(!open);
      if (open) document.getElementById(triggerId)?.focus();
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [open, triggerId]);

  return <UserMenu tail avatar={{ src: avatarUrl, name: "Mox" }} open={open} onOpenChange={setOpen}
    triggerProps={{ id: triggerId, "aria-keyshortcuts": "Control+k Meta+k" }}
    items={appSubpages.map((page) => ({
      id: page.href,
      label: page.label,
      icon: page.href === "/preferences" ? <SettingsIcon /> : undefined,
      separatorBefore: page.href === "/preferences",
      onSelect: () => navigate(page.href)
    }))} />;
}
