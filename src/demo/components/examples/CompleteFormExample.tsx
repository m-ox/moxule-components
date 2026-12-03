import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button, Card, CheckboxGroup, Combobox, Dropdown, Form, FormGrid, Header, Link, Slider, Text, TextArea, TextInput, Toggle } from "../../../index";

export function CompleteFormExample() {
  const base = useId();
  const [budget, setBudget] = useState<number | null>(100);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState<Record<string, string | string[]>>();
  const [plan, setPlan] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const complete = useRef<() => void>();
  const request = useRef(0);
  const focusError = useRef<string>();
  useEffect(() => () => { request.current++; clearTimeout(timer.current); complete.current?.(); }, []);
  const fieldId = (name: string) => `${base}-${name}`;
  const focusField = (name: string) => {
    const element = document.getElementById(fieldId(name));
    (element?.querySelector<HTMLElement>("input, select, textarea, button") ?? element)?.focus();
  };
  useEffect(() => {
    if (!pending && focusError.current) { focusField(focusError.current); focusError.current = undefined; }
  }, [errors, pending]);
  const showErrors = (next: Record<string, string>) => {
    setErrors(next);
    focusError.current = Object.keys(next)[0];
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const next: Record<string, string> = {};
    if (!String(data.get("workspace") ?? "").trim()) next.workspace = "Give your workspace a name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? ""))) next.email = "Enter a valid email address.";
    if (String(data.get("password") ?? "").length < 8) next.password = "Use at least eight characters.";
    if (!data.get("budget") || Number(data.get("budget")) < 0) next.budget = "Enter a valid budget of zero or more.";
    if (!data.get("plan")) next.plan = "Choose a plan.";
    if (!data.get("region")) next.region = "Choose a region from the list.";
    if (!data.get("terms")) next.terms = "Agree to the example terms to continue.";
    setSaved(undefined);
    if (Object.keys(next).length) { showErrors(next); return; }
    setErrors({}); setPending(true);
    const token = ++request.current;
    await new Promise<void>((resolve) => { complete.current = resolve; timer.current = setTimeout(resolve, 400); });
    if (token !== request.current) return;
    setPending(false);
    if (String(data.get("email")).toLowerCase() === "taken@example.com") { showErrors({ email: "This email is already registered. Try another address." }); return; }
    setSaved({ workspace: String(data.get("workspace")), email: String(data.get("email")), budget: String(data.get("budget")), plan: String(data.get("plan")), region: String(data.get("region")), topics: data.getAll("topics").map(String), updates: data.has("updates") ? "on" : "off", volume: String(data.get("volume")) });
  };
  return <Card freestyle className="mx-demo-card mx-demo-complete-form" aria-labelledby="complete-form-title">
    <Header id="complete-form-title" variant="h2" className="mx-demo-control-title">Complete form</Header>
    <Text variant="sm">Create an example workspace. This stays on your device; a short delay demonstrates saving. Use taken@example.com to try a server error.</Text>
    <Form compact aria-label="Example workspace" noValidate onSubmit={(event) => void submit(event)} onReset={() => {
      request.current++; clearTimeout(timer.current); complete.current?.(); setPending(false); setBudget(100); setPlan(""); setErrors({}); setSaved(undefined);
    }}>
      {Object.keys(errors).length ? <div role="alert" aria-label="Form errors" className="mx-demo-form-errors">
        <Text>Check these fields:</Text>
        <ul>{Object.entries(errors).map(([field, message]) => <li key={field}><Link href={`#${fieldId(field)}`} underline="always" onClick={(event) => { event.preventDefault(); focusField(field); }}>{message}</Link></li>)}</ul>
      </div> : null}
      <FormGrid columns={2} disabled={pending}>
        <TextInput id={fieldId("workspace")} label="Workspace name" name="workspace" required error={errors.workspace} autoComplete="organization" />
        <TextInput id={fieldId("email")} label="Contact email" name="email" type="email" required error={errors.email} autoComplete="email" />
        <TextInput id={fieldId("password")} label="Workspace password" name="password" type="password" passwordToggle required minLength={8} error={errors.password} autoComplete="new-password" />
        <TextInput id={fieldId("budget")} label="Monthly budget" name="budget" dataType="currency" currency="USD" min={0} value={budget} onValueChange={setBudget} required error={errors.budget} />
        <Dropdown id={fieldId("plan")} label="Plan" name="plan" required value={plan} onChange={setPlan} error={errors.plan} options={[{ value: "", label: "Choose a plan" }, { value: "personal", label: "Personal" }, { value: "team", label: "Team" }]} />
        <Combobox id={fieldId("region")} label="Region" name="region" required disabled={pending} error={errors.region} options={[{ value: "americas", label: "Americas" }, { value: "europe", label: "Europe" }, { value: "asia-pacific", label: "Asia Pacific" }]} />
        <Combobox label="Workspace topics" name="topics" multiple disabled={pending} options={[{ value: "design", label: "Design" }, { value: "writing", label: "Writing" }, { value: "development", label: "Development" }]} />
        <TextArea label="Workspace notes" name="notes" />
        <Slider label="Notification volume" name="volume" defaultValue={40} step={5} formatValue={(value) => `${value}%`} />
        <Toggle label="Email updates" name="updates" defaultChecked />
        <div id={fieldId("terms")} tabIndex={-1}>
          <CheckboxGroup legend="Example terms" name="terms" options={[{ value: "accepted", label: "I agree to the example terms", required: true }]} error={errors.terms} />
        </div>
      </FormGrid>
      <div className="mx-demo-actions">
        <Button type="submit" loading={pending} loadingLabel="Saving…">Create workspace</Button>
        <Button type="reset" variant="secondary">Reset form</Button>
      </div>
      <Text role="status">{pending ? "Saving your example workspace…" : saved ? "Workspace saved." : ""}</Text>
      {saved ? <pre className="mx-demo-form-result" aria-label="Submitted values">{JSON.stringify(saved, null, 2)}</pre> : null}
    </Form>
  </Card>;
}
