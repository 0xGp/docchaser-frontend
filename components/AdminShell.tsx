"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BrandLockup } from "@/components/Logo";
import { Button } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/clients", label: "Clients" },
  { href: "/templates", label: "Templates" },
  { href: "/settings", label: "Auto-Reminders" },
  { href: "/drive", label: "Drive" },
  { href: "/outbox", label: "Outbox" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, hydrated, resetDemo } = useDocChaser();

  useEffect(() => {
    if (hydrated && !state.firm.signedIn) {
      router.replace("/signup");
    }
  }, [hydrated, router, state.firm.signedIn]);

  if (!hydrated || !state.firm.signedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F5F6]">
        <div className="h-10 w-40 skeleton" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F5F6] text-[#111111]">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <aside className="hidden w-[230px] shrink-0 border-r border-[#E5E7EB] bg-white px-4 py-6 md:flex md:flex-col">
          <Link href="/dashboard" className="px-2 pb-6">
            <BrandLockup />
          </Link>
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-[10px] px-3 py-2 text-[14px] ${
                    active
                      ? "border border-[#E5E7EB] bg-[#F3F8A6] font-normal text-[#111111]"
                      : "border border-transparent font-light text-[#6B7280] hover:bg-[#FAFCE0] hover:text-[#111111]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto space-y-3 border-t border-[#E5E7EB] pt-4">
            <Link
              href="/c/apex-plumbing"
              className="block rounded-[10px] border border-[#E5E7EB] bg-[#FAFCE0] px-3 py-2 text-[12px] font-normal text-[#111111]"
            >
              Preview Client Mobile →
            </Link>
            <div className="flex items-center gap-2 px-1">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#FAFCE0] text-[12px] font-normal">
                MB
              </div>
              <div>
                <div className="text-[13px] font-normal">{state.firm.firmName}</div>
                <div className="text-[11px] font-normal text-[#6B7280]">Firm owner</div>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => {
                resetDemo();
                router.push("/signup");
              }}
            >
              Reset Demo Data
            </Button>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-4 py-3 md:hidden">
            <BrandLockup size={24} />
            <Link href="/c/apex-plumbing" className="text-[12px] font-normal text-[#111111]">
              Client portal
            </Link>
          </header>
          <div className="flex gap-2 overflow-x-auto border-b border-[#E5E7EB] bg-white px-4 py-2 md:hidden">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full border px-3 py-1 text-[12px] font-normal text-[#111111] ${
                  pathname.startsWith(item.href)
                    ? "border-[#D1D5DB] bg-[#F3F8A6]"
                    : "border-[#E5E7EB] bg-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
