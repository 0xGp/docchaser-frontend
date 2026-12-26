"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { DocChaserProvider, useDocChaser } from "@/context/DocChaserContext";

function ToastHost() {
  const { toast } = useDocChaser();
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center px-4">
      <div className="rounded-[10px] border border-[#D1D5DB] bg-[#F3F8A6] px-4 py-2 text-[13px] font-normal text-[#111111] animate-fade-up">
        {toast.message}
      </div>
    </div>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      <DocChaserProvider>
        {children}
        <ToastHost />
      </DocChaserProvider>
    </QueryClientProvider>
  );
}
