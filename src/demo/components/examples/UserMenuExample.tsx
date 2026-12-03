import { useState } from "react";
import { Card, Header, Text, UserMenu } from "../../../index";
import { SettingsIcon } from "../SettingsIcon";
import avatarUrl from "../../assets/user.png";

export function UserMenuExample() {
  const [selected, setSelected] = useState("Choose an action from any user menu.");
  const items = [
    { id: "profile", label: "View profile" },
    { id: "preferences", label: "Preferences", icon: <SettingsIcon />, separatorBefore: true },
    { id: "sign-out", label: "Sign out", disabled: true }
  ];
  const select = (id: string) => setSelected(id === "profile" ? "Profile selected (example)." : "Preferences selected (example).");

  return <Card className="mx-demo-card" aria-labelledby="user-menu-demo-title">
    <Header id="user-menu-demo-title" variant="h2" className="mx-demo-control-title">User menu</Header>
    <Text variant="sm">Use a person icon, initials, or an avatar inside a circular menu trigger.</Text>
    <div className="mx-demo-actions">
      <UserMenu label="Example user menu" items={items} onSelect={select} />
      <UserMenu label="Initials user menu" icon="MX" items={items} onSelect={select} />
      <UserMenu tail label="Avatar user menu" avatar={{ src: avatarUrl, name: "Mox" }} items={items} onSelect={select} />
    </div>
    <Text variant="sm" role="status">{selected}</Text>
  </Card>;
}
