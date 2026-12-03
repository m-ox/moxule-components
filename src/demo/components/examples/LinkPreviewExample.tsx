import { Card, LinkPreview, Section } from "../../../index";

export function LinkPreviewExample() {
  return <Section title="Link preview" headingLevel="h2" headingProps={{ className: "mx-demo-section-title" }}>
    <Card className="mx-demo-card">
      <LinkPreview href="https://maudlinoxalis.xyz/" title="m-ox | Home"
        description="Portfolio of Maud Nordby, a full stack developer specializing in React, Node.js, PostgreSQL, and building accessible, modern web applications."
        imageSrc="https://www.maudlinoxalis.xyz/cutiepreview.webp" siteName="maudlinoxalis.xyz" />
    </Card>
  </Section>;
}
