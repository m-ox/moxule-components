import { useState } from "react";
import { Avatar, AvatarGroup, Button, Card, Header, Section, Text, Toggle, type AvatarGroupItem } from "../../../index";
import avatarUrl from "../../assets/user.png";

const people: readonly AvatarGroupItem[] = [
  { id: "morgan", name: "Morgan Lane", src: avatarUrl },
  { id: "alex", name: "Alex Brooks", color: "purple" },
  { id: "jordan", name: "Jordan Diaz", color: "green" },
  { id: "sam", name: "Sam Rivera", color: "blue" },
  { id: "casey", name: "Casey Chen", color: "pink" },
  { id: "taylor", name: "Taylor Singh", color: "red" }
];

function AvatarExample() {
  const [photo, setPhoto] = useState(true);
  return <Card className="mx-demo-card" aria-labelledby="avatar-example-title">
    <Header id="avatar-example-title" variant="h3" className="mx-demo-control-title">Avatar</Header>
    <Text variant="sm">A photo, initials, or a simple person icon, in five sizes.</Text>
    <div className="mx-demo-actions">
      <Avatar name="Morgan Lane" src={photo ? avatarUrl : undefined} size="xl" />
      <Avatar name="Alex Brooks" size="lg" color="purple" />
      <Avatar name="Jordan Diaz" initials="JD" color="green" />
      <Avatar aria-label="Guest avatar" size="sm" />
      <Avatar name="Sam Rivera" size="xs" color="blue" />
    </div>
    <Button variant="secondary" onClick={() => setPhoto(!photo)}>{photo ? "Show initials" : "Show photo"}</Button>
  </Card>;
}

function AvatarGroupExample() {
  const [overlap, setOverlap] = useState(true);
  return <Card className="mx-demo-card" aria-labelledby="avatar-group-example-title">
    <Header id="avatar-group-example-title" variant="h3" className="mx-demo-control-title">Avatar group</Header>
    <Text variant="sm">Keep a few people in view. Open the count to see everyone else.</Text>
    <AvatarGroup aria-label="Project contributors" items={people} max={3} overlap={overlap} />
    <Toggle label="Overlap avatars" checked={overlap} onCheckedChange={setOverlap} />
  </Card>;
}

export function AvatarExamples() {
  return <Section title="Avatars" description="The same circles as the user menu, for individuals and groups."
    headingLevel="h2" headingProps={{ className: "mx-demo-section-title" }} descriptionProps={{ variant: "sm" }}>
    <div className="mx-demo-controls-grid"><AvatarExample /><AvatarGroupExample /></div>
  </Section>;
}
