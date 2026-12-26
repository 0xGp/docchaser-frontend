"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { BrandLockup } from "@/components/Logo";
import { FileKindIcon } from "@/components/icons";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, ProgressBar } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { acceptedLabel, buildFileName } from "@/lib/naming";
import { uploadedCount } from "@/lib/status";

function PortalInner() {
  const params = useParams<{ token: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { state, hydrated, markPortalOpened } = useDocChaser();
  const query = useSimulatedQuery(
    ["portal", params.token, state.revision],
    () => ({
      client: state.clients.find((item) => item.token === params.token) ?? null,
      firm: state.firm,
    }),
    hydrated,
  );

  useEffect(() => {
    if (hydrated) markPortalOpened(params.token);
  }, [hydrated, markPortalOpened, params.token]);

  useEffect(() => {
    const itemId = searchParams.get("item");
    if (itemId) router.replace(`/c/${params.token}/upload/${itemId}`);
  }, [params.token, router, searchParams]);

  if (!hydrated || query.isLoading || !query.data) {
    return (
      <div className="mx-auto min-h-screen max-w-md px-4 py-8">
        <PageSkeleton />
      </div>
    );
  }

  const { client, firm } = query.data;
  if (!client) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <Card className="w-full p-6">
          <div className="text-[18px] font-light">This upload link is not valid</div>
          <p className="mt-2 text-[13px] font-normal text-[#6B7280]">
            Ask your bookkeeper for a fresh checklist link.
          </p>
        </Card>
      </div>
    );
  }

  const done = uploadedCount(client);
  const complete = done === client.items.length;

  if (complete) {
    return (
      <div className="min-h-screen bg-[#F4F5F6] px-4 py-8">
        <div className="mx-auto max-w-md animate-fade-up">
          <div className="mb-8 flex items-center justify-between">
            <BrandLockup size={26} />
            <Badge tone="lemon">No Login Needed</Badge>
          </div>
          <Card className="p-6 text-center">
            <div className="animate-check mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#D1D5DB] bg-[#F3F8A6] text-[22px] font-light">
              ✓
            </div>
            <h1 className="text-[24px] font-light">All {client.items.length} documents received</h1>
            <p className="mt-2 text-[14px] font-light leading-6 text-[#6B7280]">
              Thank you, {client.contactName.split(" ")[0]}. Your {client.monthLabel} files are saved
              for {firm.firmName}, and automatic reminders have stopped.
            </p>
            <div className="mt-5 space-y-2 text-left">
              {client.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-[10px] border border-[#E5E7EB] px-3 py-2"
                >
                  <span className="text-[13px] font-normal">{item.name}</span>
                  <span className="text-[12px] font-normal text-[#6B7280]">In Drive</span>
                </div>
              ))}
            </div>
            <Link href="/dashboard" className="mt-5 block">
              <Button className="w-full">See Updated Admin Dashboard →</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F5F6] px-4 py-8">
      <div className="mx-auto max-w-md animate-fade-up">
        <div className="mb-5 flex items-center justify-between">
          <BrandLockup size={26} />
          <Badge tone="lemon">No Login Needed</Badge>
        </div>
        <Card className="mb-4 p-5">
          <h1 className="text-[22px] font-light">{client.monthLabel} Documents</h1>
          <p className="mt-1 text-[13px] font-normal text-[#6B7280]">
            {client.name} · Due {client.dueDateLabel}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1">
              <ProgressBar value={(done / client.items.length) * 100} />
            </div>
            <span className="text-[12px] font-normal text-[#6B7280]">
              {done} of {client.items.length}
            </span>
          </div>
        </Card>

        <div className="space-y-3">
          {client.items.map((item) => {
            const uploaded = item.status === "uploaded" && item.file;
            return (
              <Card
                key={item.id}
                className={`p-4 ${uploaded ? "bg-[#FAFCE0]" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <FileKindIcon kind={item.file?.kind ?? item.accepted[0] ?? "pdf"} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-normal">
                      {uploaded ? "✓ " : ""}
                      {item.name}
                    </div>
                    <div className="mt-1 text-[12px] font-normal text-[#6B7280]">
                      {uploaded && item.file
                        ? buildFileName(
                            firm.namingRule,
                            client.name,
                            client.monthLabel,
                            item.name,
                            item.file.extension,
                          )
                        : acceptedLabel(item.accepted)}
                    </div>
                    {item.reuploadNote ? (
                      <div className="mt-1 text-[12px] font-normal text-[#6B7280]">
                        {item.reuploadNote}
                      </div>
                    ) : null}
                  </div>
                </div>
                {!uploaded ? (
                  <Button
                    className="mt-3 w-full"
                    onClick={() => router.push(`/c/${client.token}/upload/${item.id}`)}
                  >
                    Upload File or Photo →
                  </Button>
                ) : null}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ClientPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-screen max-w-md px-4 py-8">
          <PageSkeleton />
        </div>
      }
    >
      <PortalInner />
    </Suspense>
  );
}
