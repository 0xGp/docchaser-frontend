"use client";

import { useState } from "react";
import { GoogleDriveLogo, OneDriveLogo } from "@/components/icons";
import { Button, Card } from "@/components/ui";
import { sleep } from "@/lib/delay";
import type { DriveProvider } from "@/lib/types";

const FOLDERS = [
  "My Drive / Clients",
  "My Drive / Bookkeeping / Client Uploads",
  "Shared drives / Firm Files / Clients",
];

export function DriveConnectModal({
  provider,
  onClose,
  onConnected,
}: {
  provider: DriveProvider;
  onClose: () => void;
  onConnected: (folder: string) => void;
}) {
  const [step, setStep] = useState<"consent" | "connecting" | "folder">("consent");
  const [folder, setFolder] = useState(FOLDERS[0]);
  const name = provider === "google" ? "Google Drive" : "OneDrive";

  async function connect() {
    setStep("connecting");
    await sleep(700);
    setStep("folder");
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#111111]/20 px-4 animate-fade-in">
      <Card className="w-full max-w-md p-6 animate-fade-up">
        <div className="mb-4 flex items-center gap-3">
          {provider === "google" ? <GoogleDriveLogo size={32} /> : <OneDriveLogo size={32} />}
          <div>
            <div className="text-[18px] font-light">Connect {name}</div>
            <div className="text-[13px] font-normal text-[#6B7280]">
              Simulated connection for this sample workspace
            </div>
          </div>
        </div>

        {step === "consent" ? (
          <div className="space-y-4">
            <p className="text-[14px] font-light leading-6 text-[#111111]">
              DocChaser will save renamed client files into a folder you choose. This demo
              simulates the connection and does not open a real {name} sign-in.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={connect}>Allow access</Button>
            </div>
          </div>
        ) : null}

        {step === "connecting" ? (
          <div className="space-y-3 py-4">
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-2/3" />
            <p className="text-[13px] font-normal text-[#6B7280]">Connecting to {name}…</p>
          </div>
        ) : null}

        {step === "folder" ? (
          <div className="space-y-4">
            <p className="text-[13px] font-normal text-[#6B7280]">Choose the root folder</p>
            <div className="space-y-2">
              {FOLDERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFolder(item)}
                  className={`w-full rounded-[10px] border px-3 py-2.5 text-left text-[13px] font-normal text-[#111111] ${
                    folder === item
                      ? "border-[#D1D5DB] bg-[#F3F8A6]"
                      : "border-[#E5E7EB] bg-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={() => onConnected(folder)}>Use this folder</Button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
