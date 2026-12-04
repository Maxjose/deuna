"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { recoveryLanding } from "@/lib/recovery-landing";
import { AppUpdate } from "./app-update";
import { HapticFeedback } from "./haptic-feedback";
import { InstallGate } from "./install-gate";
import { LaunchScreen } from "./launch-screen";

export function AppEntry({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;

    function redirectRecovery() {
      const destination = recoveryLanding("/", window.location.hash);
      if (destination) window.location.replace(destination);
    }

    redirectRecovery();
    window.addEventListener("hashchange", redirectRecovery);
    return () => window.removeEventListener("hashchange", redirectRecovery);
  }, [pathname]);

  if (["/", "/privacidad", "/terminos"].includes(pathname)) return children;

  return (
    <>
      <HapticFeedback />
      <LaunchScreen>
        <InstallGate>
          <AppUpdate />
          {children}
        </InstallGate>
      </LaunchScreen>
    </>
  );
}
