"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GoogleDriveLogo, OneDriveLogo } from "@/components/icons";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, Field, PageHeader, TextArea, TextInput } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";

export default function SettingsPage() {
  const router = useRouter();
  const { state, updateSettings, resetDemo, showToast } = useDocChaser();
  const query = useSimulatedQuery(["settings", state.revision], () => state.firm);
  const [emailCopy, setEmailCopy] = useState(state.firm.emailCopy);
  const [smsCopy, setSmsCopy] = useState(state.firm.smsCopy);
  const [smsEnabled, setSmsEnabled] = useState(state.firm.smsEnabled);
  const [day1, setDay1] = useState(String(state.firm.nudgeDay1));
  const [day3, setDay3] = useState(String(state.firm.nudgeDay3));
  const [day6, setDay6] = useState(String(state.firm.nudgeDay6));

  if (query.isLoading || !query.data) return <PageSkeleton />;
  const firm = query.data;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Auto-Reminders & Firm Plan"
        subtitle="Customize reminder wording once. Only unchecked items are listed in each nudge."
      />

      <Card className="mb-4 p-5">
        <Field label="Polite follow-up email">
          <TextArea rows={4} value={emailCopy} onChange={(event) => setEmailCopy(event.target.value)} />
        </Field>
        <div className="mt-4">
          <Field label="SMS copy">
            <TextArea rows={3} value={smsCopy} onChange={(event) => setSmsCopy(event.target.value)} />
          </Field>
        </div>
        <p className="mt-3 text-[12px] font-normal text-[#9CA3AF]">
          Placeholders: ClientFirstName, MissingList, Month, MagicLink
        </p>
      </Card>

      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <Card className="p-4">
          <Field label="Day 1">
            <TextInput value={day1} onChange={(event) => setDay1(event.target.value)} />
          </Field>
        </Card>
        <Card className="p-4">
          <Field label="Day 3">
            <TextInput value={day3} onChange={(event) => setDay3(event.target.value)} />
          </Field>
        </Card>
        <Card className="p-4">
          <Field label="Day 6">
            <TextInput value={day6} onChange={(event) => setDay6(event.target.value)} />
          </Field>
        </Card>
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <Card className="p-5">
          <div className="text-[12px] font-normal text-[#6B7280]">Channels</div>
          <div className="mt-2 text-[15px] font-normal">
            Email {smsEnabled ? "+ SMS enabled" : "only"}
          </div>
          <button
            type="button"
            onClick={() => setSmsEnabled((value) => !value)}
            className={`mt-4 inline-flex h-7 w-12 items-center rounded-full border px-0.5 ${
              smsEnabled ? "border-[#D1D5DB] bg-[#F3F8A6]" : "border-[#E5E7EB] bg-[#E5E7EB]"
            }`}
            aria-pressed={smsEnabled}
          >
            <span
              className={`h-5 w-5 rounded-full border border-[#D1D5DB] bg-white transition-transform ${
                smsEnabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </Card>
        <Card className="bg-[#FAFCE0] p-5">
          <div className="text-[12px] font-normal text-[#6B7280]">Current Plan</div>
          <div className="mt-2 text-[15px] font-normal">
            {firm.planName} · {firm.planPrice}
          </div>
          <div className="mt-2 text-[13px] font-normal text-[#6B7280]">
            Flat firm pricing. Unlimited clients and monthly chasers.
          </div>
        </Card>
      </div>

      <Card className="mb-4 p-5">
        <div className="mb-3 text-[12px] font-normal text-[#6B7280]">Drive connection</div>
        <div className="flex items-center gap-3">
          {firm.driveProvider === "onedrive" ? <OneDriveLogo /> : <GoogleDriveLogo />}
          <div>
            <div className="text-[14px] font-normal">
              {firm.driveProvider
                ? `${firm.driveProvider === "google" ? "Google Drive" : "OneDrive"} connected`
                : "No Drive connected"}
            </div>
            <div className="text-[12px] font-normal text-[#6B7280]">
              {firm.rootFolder || "Connect a folder from the Drive screen"}
            </div>
          </div>
          {firm.driveProvider ? <Badge tone="lemon">Active</Badge> : null}
        </div>
        <Button className="mt-4" variant="ghost" onClick={() => router.push("/drive")}>
          Manage Drive & naming
        </Button>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            updateSettings({
              emailCopy,
              smsCopy,
              smsEnabled,
              nudgeDay1: Number(day1) || 1,
              nudgeDay3: Number(day3) || 3,
              nudgeDay6: Number(day6) || 6,
            });
            showToast("Reminder settings saved");
          }}
        >
          Save settings
        </Button>
        <Button variant="ghost" onClick={() => router.push("/outbox")}>
          Preview Client Mobile Flow →
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            resetDemo();
            router.push("/signup");
          }}
        >
          Reset Demo Data
        </Button>
      </div>
    </div>
  );
}
