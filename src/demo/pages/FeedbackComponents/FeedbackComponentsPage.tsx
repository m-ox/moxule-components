import { Section } from "../../../index";
import { NudgeExample } from "../../components/examples/NudgeExample";
import { LoadingIndicatorExample } from "../../components/examples/TabsAndLoadingExamples";
import { BannerExamples } from "../../components/examples/BannerExamples";

export function FeedbackComponentsPage() {
  return <Section title="Feedback Components" description="Keep people informed with gentle, timely feedback." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <div className="mx-demo-controls-grid"><NudgeExample /><LoadingIndicatorExample /></div>
    <BannerExamples />
  </Section>;
}
