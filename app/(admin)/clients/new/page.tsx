"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, Field, PageHeader, TextInput } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { sleep } from "@/lib/delay";

export default function AddClientPage() {
  const router = useRouter();
  const { state, addClient, showToast } = useDocChaser();
  const query = useSimulatedQuery(["add-client", state.revision], () => ({
    templates: state.templates,
    firm: state.firm,
  }));

  const [name, setName] = useState("Apex Plumbing");
  const [contactName, setContactName] = useState("Mike Alvarez");
  const [email, setEmail] = useState("mike@apexplumbing.com");
  const [sms, setSms] = useState("+1 (512) 555-0194");
  const [templateId, setTemplateId] = useState(state.templates[0]?.id ?? "");
  const [saving, setSaving] = useState(false);
  const [createdToken, setCreatedToken] = useState<string | null>(null);

  const template = useMemo(
    () => state.templates.find((item) => item.id === templateId) ?? state.templates[0],
    [state.templates, templateId],
  );

  if (query.isLoading || !query.data) return <PageSkeleton />;

  async function save() {
    if (!name.trim() || !email.trim()) {
      showToast("Client name and email are required");
      return;
    }
    setSaving(true);
    await sleep(320);
    const client = addClient({
      name,
      contactName,
      email,
      sms,
      templateId: template?.id ?? state.templates[0].id,
      sendNow: true,
    });
    setCreatedToken(client.token);
    setSaving(false);
    showToast("December request sent");
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Add Client & Schedule"
        subtitle="Set once—requests and polite follow-ups run automatically every month."
      />
      {!state.firm.onboardingComplete ? (
        <div className="mb-4 text-[12px] font-normal tracking-[0.04em] text-[#6B7280]">
          STEP 3 OF 3 · ONBOARDING
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.8fr]">
        <Card className="p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client business name">
              <TextInput value={name} onChange={(event) => setName(event.target.value)} />
            </Field>
            <Field label="Contact name">
              <TextInput
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
              />
            </Field>
            <Field label="Client contact email">
              <TextInput value={email} onChange={(event) => setEmail(event.target.value)} />
            </Field>
            <Field label="SMS number (optional)">
              <TextInput value={sms} onChange={(event) => setSms(event.target.value)} />
            </Field>
            <Field label="Checklist template">
              <select
                value={templateId}
                onChange={(event) => setTemplateId(event.target.value)}
                className="h-11 w-full rounded-[10px] border border-[#E5E7EB] bg-white px-3 text-[14px] font-light text-[#111111]"
              >
                {state.templates.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.items.length} docs)
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Monthly send & due date">
              <TextInput value="Send 1st of month · Due 7th" readOnly />
            </Field>
          </div>

          <div className="mt-4 rounded-[10px] border border-[#E5E7EB] bg-[#FAFCE0] px-4 py-3 text-[13px] font-normal">
            Auto-chaser schedule: Day {state.firm.nudgeDay1}, Day {state.firm.nudgeDay3}, Day{" "}
            {state.firm.nudgeDay6} (missing items only)
          </div>

          {createdToken ? (
            <div className="mt-4 rounded-[10px] border border-[#E5E7EB] bg-white p-4">
              <div className="text-[12px] font-normal text-[#6B7280]">
                Shareable no-login mobile upload link
              </div>
              <div className="mt-1 break-all text-[13px] font-normal">
                {typeof window === "undefined" ? `/c/${createdToken}` : `${window.location.origin}/c/${createdToken}`}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => router.push("/dashboard")}>Open Overview Dashboard</Button>
                <Button variant="ghost" onClick={() => router.push(`/outbox?client=${createdToken}`)}>
                  See What Client Receives
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={save} disabled={saving}>
                {saving ? "Sending request…" : "Save & Send December Request →"}
              </Button>
              <Button variant="ghost" onClick={() => router.push("/outbox")}>
                See What Client Receives
              </Button>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="bg-[#FAFCE0] p-5">
            <div className="text-[12px] font-normal text-[#6B7280]">What the client receives</div>
            <Card className="mt-3 p-4">
              <div className="text-[13px] font-normal">{state.firm.firmName}</div>
              <div className="mt-2 text-[16px] font-light">December documents requested</div>
              <p className="mt-2 text-[13px] font-light leading-6 text-[#6B7280]">
                Hi {contactName.split(" ")[0] || name}, please upload {template?.items.length ?? 4}{" "}
                documents for your December close by the 7th.
              </p>
              <div className="mt-3 rounded-[10px] border border-[#D1D5DB] bg-[#F3F8A6] px-3 py-2 text-center text-[13px] font-normal text-[#111111]">
                Open Upload Checklist (No Login)
              </div>
            </Card>
          </Card>
          <Card className="p-5">
            <div className="mb-3 text-[12px] font-normal text-[#6B7280]">Reminder schedule</div>
            {[
              [`Day ${state.firm.nudgeDay1}`, "Request sent with link"],
              [`Day ${state.firm.nudgeDay3}`, "Nudge for missing items only"],
              [`Day ${state.firm.nudgeDay6}`, "Final nudge before due date"],
            ].map(([day, label]) => (
              <div key={day} className="flex items-center gap-3 py-2">
                <Badge>{day}</Badge>
                <span className="text-[13px] font-normal">{label}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}
