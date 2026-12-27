"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";
import { GA_ID, isUntrackedPath } from "@/lib/analytics";

/**
 * Loads Google Analytics once NEXT_PUBLIC_GA_ID is set. gtag's own
 * "ga-disable-<id>" switch pauses it on admin pages, including when an admin
 * navigates there from the public site without a full page load.
 */
export default function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!GA_ID) return;
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = isUntrackedPath(pathname);
  }, [pathname]);

  if (!GA_ID) return null;
  return <GoogleAnalytics gaId={GA_ID} />;
}
