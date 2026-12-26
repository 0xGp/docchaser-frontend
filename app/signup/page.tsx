"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLockup } from "@/components/Logo";
import { Button, Card, Field, TextInput } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { sleep } from "@/lib/delay";

export default function SignupPage() {
  const router = useRouter();
  const { state, signUp, enterWorkspace, connectDrive, showToast } = useDocChaser();
  const [firmName, setFirmName] = useState(state.firm.firmName);
  const [email, setEmail] = useState(state.firm.workEmail);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function sendLink() {
    if (!firmName.trim() || !email.trim()) {
      showToast("Enter a firm name and work email");
      return;
    }
    setSending(true);
    signUp(firmName, email);
    await sleep(420);
    setSending(false);
    setSent(true);
  }

  function enter(completeOnboarding: boolean) {
    enterWorkspace(completeOnboarding);
    if (completeOnboarding) {
      connectDrive("google", "My Drive / Clients");
    }
    router.push(completeOnboarding ? "/dashboard" : "/drive");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F6] px-4 py-10">
      <Card className="w-full max-w-[420px] p-7 animate-fade-up">
        <BrandLockup />
        <h1 className="mt-6 text-[26px] font-light tracking-[-0.03em]">
          Create your firm workspace
        </h1>
        <p className="mt-2 text-[14px] font-normal text-[#6B7280]">
          Sign up with a magic link. No passwords to manage.
        </p>

        {!sent ? (
          <div className="mt-6 space-y-4">
            <Field label="Firm name">
              <TextInput
                value={firmName}
                onChange={(event) => setFirmName(event.target.value)}
                placeholder="Miller Bookkeeping LLC"
              />
            </Field>
            <Field label="Work email">
              <TextInput
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="sarah@millerbookkeeping.co"
              />
            </Field>
            <Button className="w-full" onClick={sendLink} disabled={sending}>
              {sending ? "Sending sign-in link…" : "Send Sign-In Link"}
            </Button>
          </div>
        ) : (
          <div className="mt-6 space-y-4 animate-fade-up">
            <div className="rounded-[10px] border border-[#E5E7EB] bg-[#FAFCE0] p-4">
              <div className="text-[12px] font-normal text-[#6B7280]">Magic link sent</div>
              <div className="mt-1 text-[14px] font-normal text-[#111111]">
                Check {email} for a one-click sign-in.
              </div>
            </div>
            <Card className="p-4">
              <div className="text-[12px] font-normal text-[#6B7280]">Inbox preview</div>
              <div className="mt-2 text-[15px] font-normal">Your DocChaser sign-in link</div>
              <p className="mt-1 text-[13px] font-light leading-6 text-[#6B7280]">
                Tap below to enter {firmName}. This link expires in 15 minutes.
              </p>
              <Button className="mt-4 w-full" onClick={() => enter(false)}>
                Enter workspace
              </Button>
            </Card>
            <button
              type="button"
              className="w-full text-center text-[12px] font-normal text-[#6B7280]"
              onClick={() => enter(true)}
            >
              Open the sample firm dashboard
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
