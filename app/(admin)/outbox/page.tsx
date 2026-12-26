"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { BrandLockup } from "@/components/Logo";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { buildEmailPreview, buildSmsPreview, joinNames } from "@/lib/messages";
import { missingItems } from "@/lib/status";

function OutboxInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { state } = useDocChaser();
  const requested = searchParams.get("client");
  const query = useSimulatedQuery(["outbox", state.revision], () => ({
    clients: state.clients,
    firm: state.firm,
    outbox: state.outbox,
  }));
  const [channel, setChannel] = useState<"email" | "sms">("email");

  const client = useMemo(() => {
    const clients = query.data?.clients ?? state.clients;
    return (
      clients.find((item) => item.token === requested) ??
      clients.find((item) => item.token === "apex-plumbing") ??
      clients[0]
    );
  }, [query.data?.clients, requested, state.clients]);

  if (query.isLoading || !query.data || !client) return <PageSkeleton />;

  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const missing = missingItems(client);
  const kind = missing.length === client.items.length ? "initial" : "nudge";
  const email = buildEmailPreview(query.data.firm, client, origin, kind);
  const sms = buildSmsPreview(query.data.firm, client, origin);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Email / SMS Notification"
        subtitle="What the client receives on the 1st and on nudge days. Only missing items are listed."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {query.data.clients.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => router.push(`/outbox?client=${item.token}`)}
            className={`rounded-full border px-3 py-1 text-[12px] font-normal text-[#111111] ${
              item.id === client.id ? "border-[#D1D5DB] bg-[#F3F8A6]" : "border-[#E5E7EB] bg-white"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="mb-4 flex gap-2">
        <Button variant={channel === "email" ? "primary" : "ghost"} onClick={() => setChannel("email")}>
          Email
        </Button>
        <Button variant={channel === "sms" ? "primary" : "ghost"} onClick={() => setChannel("sms")}>
          SMS
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="p-5">
          <div className="text-[12px] font-normal text-[#6B7280]">
            {channel === "email" ? `To: ${client.email}` : `To: ${client.sms || "No SMS number"}`}
          </div>
          <div className="mt-2 text-[18px] font-light">
            {channel === "email"
              ? email.subject
              : missing.length === 0
                ? "SMS confirmation"
                : "SMS reminder"}
          </div>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-[14px] font-light leading-6 text-[#111111]">
            {channel === "email" ? email.body : sms}
          </pre>
          <div className="mt-4 flex flex-wrap gap-2">
            {(channel === "email" ? email.missing : missing.map((item) => item.name)).map((name) => (
              <Badge key={name} tone="soft">
                {name}
              </Badge>
            ))}
          </div>
        </Card>

        <div className="rounded-[24px] border border-[#D1D5DB] bg-[#F4F5F6] p-4">
          <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-[#D1D5DB]" />
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <BrandLockup size={22} />
              <span className="text-[11px] font-normal text-[#6B7280]">now</span>
            </div>
            <div className="text-[15px] font-normal">
              {missing.length === 0
                ? "All documents received"
                : `${missing.length} file${missing.length === 1 ? "" : "s"} left for ${client.monthLabel} close`}
            </div>
            <p className="mt-2 text-[13px] font-light leading-6 text-[#6B7280]">
              {missing.length === 0
                ? "Thank you — automatic reminders have stopped."
                : `Hi ${client.contactName.split(" ")[0]}, we are just waiting on ${joinNames(
                    missing.map((item) => item.name),
                  )}.`}
            </p>
            <Button className="mt-4 w-full" onClick={() => router.push(`/c/${client.token}`)}>
              Open Upload Checklist (No Login) →
            </Button>
            <div className="mt-3 text-center text-[11px] font-normal text-[#9CA3AF]">
              Reminders stop automatically once uploaded.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function OutboxPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OutboxInner />
    </Suspense>
  );
}
