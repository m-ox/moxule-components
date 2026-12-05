import {ImageExample} from '../../components/examples/ImageExample';
import { Section } from "../../../index";
import { FontStylePreview } from "./sections/FontStylePreview";
import { ThemeColorPreview } from "./sections/ThemeColorPreview";
import { AvatarExamples } from "../../components/examples/AvatarExamples";
import { BadgeExample } from "../../components/examples/BadgeExample";
import { LinkPreviewExample } from "../../components/examples/LinkPreviewExample";
import { ColorPickerExample } from "../../components/examples/ColorPickerExample";

export function CreativeComponentsPage() {
  return <Section title="Creative Components" description="Explore color, type, and avatars. Appearance choices follow you throughout the app." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <FontStylePreview />
    <ThemeColorPreview />
    <ColorPickerExample />
    <ImageExample />
    <AvatarExamples />
    <BadgeExample />
    <LinkPreviewExample />
  </Section>;
}
