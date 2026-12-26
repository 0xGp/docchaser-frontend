"use client";

import { useParams, useRouter } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import { BrandLockup } from "@/components/Logo";
import { FileKindIcon } from "@/components/icons";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, ProgressBar } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import {
  acceptedLabel,
  buildFileName,
  extensionFromFileName,
  formatBytes,
  kindFromFileName,
} from "@/lib/naming";
import type { FileKind } from "@/lib/types";

const SAMPLES: Array<{ label: string; name: string; kind: FileKind; size: string }> = [
  { label: "Use sample PDF", name: "IMG_8472.pdf", kind: "pdf", size: "312 KB" },
  { label: "Use sample photo", name: "receipt_photo.jpg", kind: "image", size: "1.4 MB" },
  { label: "Use sample spreadsheet", name: "statement_export.csv", kind: "spreadsheet", size: "48 KB" },
];

function UploadInner() {
  const params = useParams<{ token: string; itemId: string }>();
  const router = useRouter();
  const { state, hydrated, uploadItem, showToast } = useDocChaser();
  const inputRef = useRef<HTMLInputElement>(null);
  const query = useSimulatedQuery(
    ["upload", params.token, params.itemId, state.revision],
    () => {
      const client = state.clients.find((item) => item.token === params.token) ?? null;
      const item = client?.items.find((slot) => slot.id === params.itemId) ?? null;
      return { client, item, firm: state.firm };
    },
    hydrated,
  );

  const [dragOver, setDragOver] = useState(false);
  const [selected, setSelected] = useState<{
    originalName: string;
    extension: string;
    kind: FileKind;
    sizeLabel: string;
  } | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [doneName, setDoneName] = useState<string | null>(null);

  const renamed = useMemo(() => {
    if (!query.data?.client || !query.data.item || !selected) return "";
    return buildFileName(
      query.data.firm.namingRule,
      query.data.client.name,
      query.data.client.monthLabel,
      query.data.item.name,
      selected.extension,
    );
  }, [query.data, selected]);

  if (!hydrated || query.isLoading || !query.data) {
    return (
      <div className="mx-auto min-h-screen max-w-md px-4 py-8">
        <PageSkeleton />
      </div>
    );
  }

  const { client, item } = query.data;
  if (!client || !item) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
        <Card className="w-full p-6">
          <div className="text-[18px] font-light">This upload slot is not available</div>
          <Button className="mt-4" onClick={() => router.push(`/c/${params.token}`)}>
            Back to checklist
          </Button>
        </Card>
      </div>
    );
  }

  const currentClient = client;
  const currentItem = item;

  function chooseSample(sample: (typeof SAMPLES)[number]) {
    if (!currentItem.accepted.includes(sample.kind)) {
      showToast(acceptedLabel(currentItem.accepted));
      return;
    }
    setSelected({
      originalName: sample.name,
      extension: extensionFromFileName(sample.name),
      kind: sample.kind,
      sizeLabel: sample.size,
    });
    setDoneName(null);
    setProgress(0);
  }

  function chooseFile(file: File) {
    const kind = kindFromFileName(file.name);
    if (!kind || !currentItem.accepted.includes(kind)) {
      showToast(acceptedLabel(currentItem.accepted));
      return;
    }
    setSelected({
      originalName: file.name,
      extension: extensionFromFileName(file.name),
      kind,
      sizeLabel: formatBytes(file.size),
    });
    setDoneName(null);
    setProgress(0);
  }

  async function startUpload() {
    if (!selected) return;
    setUploading(true);
    setProgress(8);
    for (const value of [22, 41, 63, 81, 100]) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      setProgress(value);
    }
    uploadItem(currentClient.token, currentItem.id, selected);
    setUploading(false);
    setDoneName(renamed);
  }

  const slotIndex = currentClient.items.findIndex((slot) => slot.id === currentItem.id) + 1;

  return (
    <div className="min-h-screen bg-[#F4F5F6] px-4 py-8">
      <div className="mx-auto max-w-md animate-fade-up">
        <div className="mb-5 flex items-center justify-between">
          <BrandLockup size={26} />
          <Badge tone="lemon">No Login Needed</Badge>
        </div>
        <Card className="p-5">
          <div className="text-[12px] font-normal text-[#6B7280]">
            Uploading to slot {slotIndex} of {currentClient.items.length}
          </div>
          <h1 className="mt-1 text-[22px] font-light">{currentItem.name}</h1>
          <p className="mt-2 text-[13px] font-normal text-[#6B7280]">{acceptedLabel(currentItem.accepted)}</p>

          <div
            className={`mt-4 rounded-[12px] border border-dashed px-4 py-8 text-center ${
              dragOver ? "border-[#111111] bg-[#FAFCE0]" : "border-[#D1D5DB] bg-[#F4F5F6]"
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragOver(false);
              const file = event.dataTransfer.files[0];
              if (file) chooseFile(file);
            }}
          >
            {selected ? (
              <div className="flex flex-col items-center gap-2">
                <FileKindIcon kind={selected.kind} size={32} />
                <div className="text-[14px] font-normal">{selected.originalName} selected</div>
                <div className="text-[12px] font-normal text-[#6B7280]">
                  Auto-renaming → {renamed}
                </div>
              </div>
            ) : (
              <div>
                <div className="text-[14px] font-normal">Drop a file here or choose from your phone</div>
                <div className="mt-1 text-[12px] font-normal text-[#6B7280]">
                  PDF, photo, or spreadsheet
                </div>
              </div>
            )}
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.csv,.xls,.xlsx"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) chooseFile(file);
              }}
            />
            <Button className="mt-4" variant="ghost" onClick={() => inputRef.current?.click()}>
              Choose file
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLES.map((sample) => (
              <Button key={sample.name} variant="soft" onClick={() => chooseSample(sample)}>
                {sample.label}
              </Button>
            ))}
          </div>

          {uploading || doneName ? (
            <div className="mt-4">
              <ProgressBar value={progress} />
              <div className="mt-2 text-[12px] font-normal text-[#6B7280]">
                {doneName
                  ? `Synced to bookkeeper's Drive · 100%`
                  : `Uploading · ${progress}%`}
              </div>
            </div>
          ) : null}

          {doneName ? (
            <div className="mt-4 rounded-[10px] border border-[#E5E7EB] bg-[#FAFCE0] p-3 animate-fade-up">
              <div className="text-[12px] font-normal text-[#6B7280]">Saved as</div>
              <div className="mt-1 text-[13px] font-normal">{doneName}</div>
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-2">
            {!doneName ? (
              <Button disabled={!selected || uploading} onClick={startUpload}>
                {uploading ? "Uploading…" : "Upload & auto-rename"}
              </Button>
            ) : (
              <Button onClick={() => router.push(`/c/${currentClient.token}`)}>
                {currentClient.items.filter(
                  (slot) => slot.id !== currentItem.id && slot.status !== "uploaded",
                ).length === 0
                  ? "Finish & see confirmation →"
                  : "Back to checklist"}
              </Button>
            )}
            <Button variant="ghost" onClick={() => router.push(`/c/${currentClient.token}`)}>
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function UploadPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-screen max-w-md px-4 py-8">
          <PageSkeleton />
        </div>
      }
    >
      <UploadInner />
    </Suspense>
  );
}
