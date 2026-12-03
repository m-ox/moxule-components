import { Badge, Card, Section, Text } from "../../../index";

export function BadgeExample() {
  return <Section title="Badges" headingLevel="h2" headingProps={{ className: "mx-demo-section-title" }}>
    <Card className="mx-demo-card" aria-label="Badge examples">
      <Text variant="sm">Small labels for categories, counts, and status.</Text>
      <div className="mx-demo-actions">
        <Badge>Default</Badge>
        <Badge color="green">Published</Badge>
        <Badge color="purple">Design</Badge>
        <Badge color="blue">3 updates</Badge>
        <Badge color="red">Needs review</Badge>
        <Badge color="#c97b98">Custom color</Badge>
      </div>
    </Card>
  </Section>;
}
