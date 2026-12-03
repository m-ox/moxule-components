import { Link as RouterLink } from "react-router-dom";
import { Card, Header, Link, Section, Text } from "../../../index";
import { componentGroups } from "../../navigation/pages";

export function DashboardPage() {
  return <Section title="Dashboard" description="A little home for the library. Choose a group to explore its components."
    headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <nav className="mx-demo-controls-grid" aria-label="Component groups">
      {componentGroups.map((group) => <Card key={group.href} className="mx-demo-card">
        <Header variant="h2" className="mx-demo-control-title">{group.label}</Header>
        <Text variant="sm">{group.description}</Text>
        <Link asChild><RouterLink to={group.href}>View {group.label}</RouterLink></Link>
      </Card>)}
    </nav>
    <Text variant="sm">Make yourself comfortable in <Link asChild underline="always"><RouterLink to="/preferences">Preferences</RouterLink></Link>.</Text>
  </Section>;
}
