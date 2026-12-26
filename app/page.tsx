"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDocChaser } from "@/context/DocChaserContext";

export default function HomePage() {
  const router = useRouter();
  const { hydrated, state } = useDocChaser();

  useEffect(() => {
    if (!hydrated) return;
    if (!state.firm.signedIn) {
      router.replace("/signup");
      return;
    }
    router.replace(state.firm.onboardingComplete ? "/dashboard" : "/drive");
  }, [hydrated, router, state.firm.onboardingComplete, state.firm.signedIn]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F6]">
      <div className="skeleton h-10 w-40" />
    </div>
  );
}
