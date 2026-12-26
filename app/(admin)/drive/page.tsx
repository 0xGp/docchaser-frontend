"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DriveConnectModal } from "@/components/DriveConnectModal";
import { GoogleDriveLogo, OneDriveLogo } from "@/components/icons";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { NAMING_RULES } from "@/lib/naming";
import type { DriveProvider } from "@/lib/types";

export default function DrivePage() {
  const router = useRouter();
  const { state, connectDrive, setNamingRule, showToast } = useDocChaser();
  const [modal, setModal] = useState<DriveProvider | null>(null);
  const query = useSimulatedQuery(["drive", state.revision], () => state.firm);

  if (query.isLoading || !query.data) return <PageSkeleton />;

  const firm = query.data;
  const onboarding = !state.firm.onboardingComplete;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Connect storage & auto-filing"
        subtitle="Uploaded client files are renamed and synced straight into your Drive folders."
      />
      {onboarding ? (
        <div className="mb-4 text-[12px] font-normal tracking-[0.04em] text-[#6B7280]">
          STEP 1 OF 3 · ONBOARDING
        </div>
      ) : null}

      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <Card className={`p-5 ${firm.driveProvider === "google" ? "bg-[#FAFCE0]" : ""}`}>
          <div className="flex items-start gap-3">
            <GoogleDriveLogo size={32} />
            <div className="flex-1">
              <div className="text-[16px] font-normal">Google Drive</div>
              <div className="mt-1 text-[13px] font-normal text-[#6B7280]">
                {firm.driveProvider === "google"
                  ? `Connected · ${firm.driveEmail}`
                  : "Save renamed files to Google Drive"}
              </div>
            </div>
            {firm.driveProvider === "google" ? <Badge tone="lemon">Active</Badge> : null}
          </div>
          <Button
            className="mt-4"
            variant={firm.driveProvider === "google" ? "ghost" : "primary"}
            onClick={() => setModal("google")}
          >
            {firm.driveProvider === "google" ? "Manage connection" : "Connect Google Drive"}
          </Button>
        </Card>

        <Card className={`p-5 ${firm.driveProvider === "onedrive" ? "bg-[#FAFCE0]" : ""}`}>
          <div className="flex items-start gap-3">
            <OneDriveLogo size={32} />
            <div className="flex-1">
              <div className="text-[16px] font-normal">OneDrive</div>
              <div className="mt-1 text-[13px] font-normal text-[#6B7280]">
                {firm.driveProvider === "onedrive"
                  ? `Connected · ${firm.driveEmail}`
                  : "Optional Microsoft 365 sync"}
              </div>
            </div>
            {firm.driveProvider === "onedrive" ? <Badge tone="lemon">Active</Badge> : null}
          </div>
          <Button
            className="mt-4"
            variant={firm.driveProvider === "onedrive" ? "ghost" : "primary"}
            onClick={() => setModal("onedrive")}
          >
            {firm.driveProvider === "onedrive" ? "Manage connection" : "Connect OneDrive"}
          </Button>
        </Card>
      </div>

      <Card className="mb-4 p-5">
        <div className="text-[12px] font-normal text-[#6B7280]">Root folder</div>
        <div className="mt-2 text-[15px] font-light">{firm.rootFolder || "Choose a folder after connecting"}</div>
      </Card>

      <Card className="mb-5 p-5">
        <div className="mb-3 text-[12px] font-normal text-[#6B7280]">
          File naming rule
        </div>
        <div className="space-y-2">
          {NAMING_RULES.map((rule) => {
            const selected = firm.namingRule === rule.id;
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() => setNamingRule(rule.id)}
                className={`w-full rounded-[10px] border px-4 py-3 text-left ${
                  selected ? "border-[#D1D5DB] bg-[#F3F8A6]" : "border-[#E5E7EB] bg-white"
                }`}
              >
                <div className="text-[14px] font-normal text-[#111111]">{rule.label}</div>
                <div className="mt-1 text-[13px] font-light text-[#6B7280]">{rule.example}</div>
              </button>
            );
          })}
        </div>
      </Card>

      <Button
        onClick={() => {
          if (!state.firm.driveProvider) {
            showToast("Connect Google Drive or OneDrive to continue");
            return;
          }
          if (onboarding) {
            router.push("/templates");
            return;
          }
          showToast("Drive and naming rule saved");
        }}
      >
        {onboarding ? "Save & Create First Checklist Template →" : "Save Drive settings"}
      </Button>

      {modal ? (
        <DriveConnectModal
          provider={modal}
          onClose={() => setModal(null)}
          onConnected={(folder) => {
            connectDrive(modal, folder);
            setModal(null);
            showToast(`${modal === "google" ? "Google Drive" : "OneDrive"} connected`);
          }}
        />
      ) : null}
    </div>
  );
}
