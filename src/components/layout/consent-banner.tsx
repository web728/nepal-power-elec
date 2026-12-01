"use client";

import { useEffect, useState } from "react";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { Button } from "@/components/ui/button";

export type ConsentState = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
};

const STORAGE_KEY = "nepal-expo-cookie-consent";

export function getConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null ||
        !("essential" in value) || value.essential !== true ||
        !("analytics" in value) || typeof value.analytics !== "boolean" ||
        !("marketing" in value) || typeof value.marketing !== "boolean") return null;
    return { essential: true, analytics: value.analytics, marketing: value.marketing };
  } catch {
    return null;
  }
}

function saveConsent(consent: ConsentState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  } catch {
    // Consent still applies for this page when browser storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent("consent-updated", { detail: consent }));
}

export function ConsentBanner() {
  const mounted = useHydrated();
  return mounted ? <ConsentBannerContent /> : null;
}

function ConsentBannerContent() {
  const [visible, setVisible] = useState(() => !getConsent());
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(() => getConsent()?.analytics ?? false);
  const [marketing, setMarketing] = useState(() => getConsent()?.marketing ?? false);

  useEffect(() => {
    const openSettings = () => {
      const consent = getConsent();
      if (consent) {
        setAnalytics(consent.analytics);
        setMarketing(consent.marketing);
      }
      setManaging(true);
      setVisible(true);
    };
    window.addEventListener("open-cookie-settings", openSettings);
    return () => window.removeEventListener("open-cookie-settings", openSettings);
  }, []);

  // Prevent layout shifts during hydration
  if (!visible) return null;

  const acceptAll = () => {
    setAnalytics(true);
    setMarketing(true);
    saveConsent({ essential: true, analytics: true, marketing: true });
    setVisible(false);
  };
  const rejectNonEssential = () => {
    setAnalytics(false);
    setMarketing(false);
    saveConsent({ essential: true, analytics: false, marketing: false });
    setVisible(false);
  };
  const savePreferences = () => {
    saveConsent({ essential: true, analytics, marketing });
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie preferences"
      // Added mb-[57px] xl:mb-0 to prevent overlapping with StickyMobileBar on mobile
      className="fixed inset-x-0 bottom-0 z-[70] mb-[57px] border-t border-border bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.12)] sm:p-6 xl:mb-0"
    >
      <div className="mx-auto max-w-4xl">
        <p className="text-sm text-ink">
          We use essential cookies to run this website, and optional analytics cookies only with your consent. See our{" "}
          <a href="/cookie-policy" className="font-semibold text-sky-dark underline">
            Cookie Policy
          </a>
          .
        </p>

        {managing && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-bg p-4">
            <label className="flex items-start gap-2.5 text-sm">
              <input type="checkbox" checked disabled className="mt-1 h-4 w-4" />
              <span>
                <strong>Essential</strong> — required for security, forms and navigation. Always on.
              </span>
            </label>
            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="mt-1 h-4 w-4"
              />
              <span>
                <strong>Analytics</strong> — helps us understand aggregate site usage.
              </span>
            </label>
            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                className="mt-1 h-4 w-4"
              />
              <span>
                <strong>Marketing</strong> — used for campaign measurement, only if enabled.
              </span>
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          {managing ? (
            <Button size="sm" onClick={savePreferences}>
              Save Preferences
            </Button>
          ) : (
            <>
              <Button size="sm" onClick={acceptAll}>
                Accept All
              </Button>
              <Button size="sm" variant="outline" onClick={rejectNonEssential}>
                Reject Non-Essential
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setManaging(true)}>
                Manage Preferences
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
