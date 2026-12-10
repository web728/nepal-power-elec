
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const EVENT_START = Date.parse(
  "2026-12-18T00:00:00+05:45"
);

const FINAL_DAY = Date.parse(
  "2026-12-20T00:00:00+05:45"
);

const EVENT_END = Date.parse(
  "2026-12-21T00:00:00+05:45"
);

const CAMPAIGN_START =
  EVENT_START - 10 * 24 * 60 * 60 * 1000;

const STORAGE_KEY =
  "nepal-power-elec-2026-popup-seen";

const REGISTRATION_URL =
  "https://exporegistration.in/nepalpowerelec-visitor.aspx";

let shownInMemory = false;

function hasSeenPopup() {
  try {
    return (
      shownInMemory ||
      sessionStorage.getItem(STORAGE_KEY) === "true"
    );
  } catch {
    return shownInMemory;
  }
}

function markAsSeen() {
  shownInMemory = true;

  try {
    sessionStorage.setItem(STORAGE_KEY, "true");
  } catch {
    // In-memory fallback
  }
}

function getCountdown(now: number) {
  const seconds = Math.max(
    0,
    Math.ceil((EVENT_START - now) / 1000)
  );

  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

function formatNumber(value: number) {
  return String(value).padStart(2, "0");
}

export function ExpoCountdownPopup() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(0);

  // Homepage only, once per tab session.
  useEffect(() => {
    const currentTime = Date.now();

    if (
      currentTime < CAMPAIGN_START ||
      currentTime >= EVENT_END ||
      hasSeenPopup()
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      const time = Date.now();

      if (hasSeenPopup() || time >= EVENT_END) {
        return;
      }

      setNow(time);
      setOpen(true);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, []);

  // Native accessible modal.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!open || !dialog) return;

    const previousOverflow =
      document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    markAsSeen();

    document.body.style.overflow = "hidden";

    const timer = window.setInterval(() => {
      const time = Date.now();

      if (time >= EVENT_END) {
        setOpen(false);
        return;
      }

      setNow(time);
    }, 1000);

    return () => {
      window.clearInterval(timer);

      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  const countdown = getCountdown(now);
  const isLive = now >= EVENT_START;
  const isFinalDay = now >= FINAL_DAY;

  const closePopup = () => setOpen(false);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="expo-popup-heading"
      aria-describedby="expo-popup-description"
      onCancel={(event) => {
        event.preventDefault();
        closePopup();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closePopup();
        }
      }}
      className="
        expo-countdown-dialog
        fixed inset-0 m-auto
        max-h-[calc(100dvh-24px)]
        w-[calc(100%-24px)]
        max-w-[900px]
        overflow-y-auto
        overscroll-contain
        rounded-xl border-0
        bg-white p-0
        text-ink shadow-2xl
        backdrop:bg-black/70
      "
    >
      <div className="relative">

        {/* Close button */}
        <button
          type="button"
          onClick={closePopup}
          aria-label="Close exhibition popup"
          className="
            absolute right-3 top-3 z-20
            flex size-10 cursor-pointer
            items-center justify-center
            rounded-full border border-border
            bg-white text-ink shadow-sm
            transition-colors hover:bg-bg
          "
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="size-5"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="grid md:grid-cols-[42%_58%]">

          {/* LEFT: Actual exhibition photograph */}
          <div className="flex flex-col bg-teal-dark">

            <div
              className="
                relative min-h-[130px]
                flex-1 overflow-hidden
                sm:min-h-[220px]
                md:min-h-[360px]
              "
            >
              <Image
                src="/uploads/poopup.jpg"
                alt="Visitors exploring exhibition stands"
                fill
                sizes="(max-width: 767px) 95vw, 380px"
                quality={75}
                loading="eager"
                className="object-cover object-center"
              />

              {/* Solid image label — no gradient */}
              <div
                className="
                  absolute bottom-3 left-3
                  bg-white px-3 py-2
                  text-[9px] font-semibold
                  uppercase tracking-widest
                  text-teal-dark
                "
              >
                Experience the Expo
              </div>
            </div>

            {/* Previous edition social proof */}
            <div
              className="
                bg-teal-dark px-5 py-4
                text-white
                md:px-6 md:py-6
              "
            >
              <p
                className="
                  mb-3 text-[9px]
                  font-medium uppercase
                  tracking-[0.2em] text-white/70
                "
              >
                2025 Edition Highlights
              </p>

              <div className="grid grid-cols-2">

                <div>
                  <p
                    className="
                      text-xl font-bold
                      leading-none text-yellow
                      sm:text-2xl
                    "
                  >
                    150+
                  </p>

                  <p className="mt-1.5 text-[10px]">
                    Exhibitors
                  </p>
                </div>

                <div className="border-l border-white/25 pl-5">
                  <p
                    className="
                      text-xl font-bold
                      leading-none text-yellow
                      sm:text-2xl
                    "
                  >
                    15,000+
                  </p>

                  <p className="mt-1.5 text-[10px]">
                    Trade Visitors
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* RIGHT: Countdown and registration */}
          <div className="px-5 py-6 sm:px-8 md:py-9">

            {/* Brand identity */}
            <div className="pr-10">
              <div className="flex items-center gap-2">
                <span className="h-[3px] w-6 bg-yellow" />

                <p
                  className="
                    text-[10px] font-semibold
                    uppercase tracking-[0.18em]
                    text-teal
                  "
                >
                  5th International Edition
                </p>
              </div>

              <p
                className="
                  mt-2 text-[11px] font-semibold
                  uppercase leading-relaxed
                  tracking-wide text-ink
                "
              >
                Nepal Electric, Power and Lights
                International Expo 2026
              </p>
            </div>

            {/* Main headline */}
            <div className="mt-5">

              <p
                className="
                  mb-2 text-[10px] font-semibold
                  uppercase tracking-[0.2em]
                  text-teal
                "
              >
                {isFinalDay
                  ? "Final day of the expo"
                  : isLive
                    ? "The expo is live"
                    : "The countdown is on"}
              </p>

              <h2
                id="expo-popup-heading"
                className="
                  text-[28px] font-bold
                  leading-[1.16] tracking-tight
                  sm:text-[36px] md:text-[39px]
                "
              >
                {isFinalDay ? (
                  <>
                    Your Last Chance.
                    <br />
                    <span className="text-teal">
                      Visit Today.
                    </span>
                  </>
                ) : isLive ? (
                  <>
                    The Wait Is Over.
                    <br />
                    <span className="text-teal">
                      Join Us Today.
                    </span>
                  </>
                ) : (
                  <>
                    Power Your Next
                    <br />
                    <span className="text-teal">
                      Big Opportunity.
                    </span>
                  </>
                )}
              </h2>

              <p
                id="expo-popup-description"
                className="
                  mt-3 text-xs leading-relaxed
                  text-muted sm:text-[13px]
                "
              >
                Discover new technologies, meet industry
                leaders and make connections that move
                your business forward.
              </p>
            </div>

            {/* Countdown */}
            {!isLive && (
              <div
                role="timer"
                aria-live="off"
                aria-label="Time until the exhibition"
                className="
                  mt-5 grid grid-cols-4
                  gap-2 border-y border-border
                  py-4
                "
              >
                {[
                  {
                    label: "Days",
                    value: countdown.days,
                  },
                  {
                    label: "Hours",
                    value: countdown.hours,
                  },
                  {
                    label: "Mins",
                    value: countdown.minutes,
                  },
                  {
                    label: "Secs",
                    value: countdown.seconds,
                  },
                ].map(({ label, value }, index) => (
                  <div
                    key={label}
                    className={`
                      text-center
                      ${index !== 0
                        ? "border-l border-border"
                        : ""}
                    `}
                  >
                    <span
                      className={`
                        block text-[27px]
                        font-bold leading-none
                        tabular-nums sm:text-[38px]
                        ${index === 0
                          ? "text-teal"
                          : "text-ink"}
                      `}
                    >
                      {formatNumber(value)}
                    </span>

                    <span
                      className="
                        mt-2 block text-[9px]
                        font-medium uppercase
                        tracking-widest text-muted
                      "
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Date and venue */}
            <div className="mt-5 flex items-start gap-3">

              <div
                className="
                  flex size-11 shrink-0
                  items-center justify-center
                  rounded-md bg-bg text-teal
                "
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="16"
                    rx="2"
                  />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
              </div>

              <div>
                <p className="text-sm font-bold sm:text-base">
                  18–20 December 2026
                </p>

                <p className="mt-1 text-[11px] text-muted">
                  Bhrikuti Mandap Exhibition Hall,
                  Kathmandu, Nepal
                </p>
              </div>
            </div>

            {/* Registration CTA */}
            <a
              href={REGISTRATION_URL}
              onClick={closePopup}
              className="
                mt-5 flex min-h-[50px]
                w-full items-center
                justify-between gap-3
                rounded-md bg-yellow
                px-5 py-3.5
                text-[13px] font-bold
                text-ink transition-colors
                hover:bg-yellow-dark
                sm:text-sm
              "
            >
              {isLive
                ? "Register & Visit Today"
                : "Secure Your Visitor Pass"}

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5 shrink-0"
                aria-hidden="true"
              >
                <path d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </a>

            <p
              className="
                mt-3 text-center text-[10px]
                font-medium text-muted
              "
            >
              Three days. Endless business opportunities.
            </p>

            <button
              type="button"
              onClick={closePopup}
              className="
                mx-auto mt-2 block cursor-pointer
                py-2 text-[11px] text-muted
                underline-offset-4
                hover:text-ink hover:underline
              "
            >
              Continue to website
            </button>
          </div>
        </div>

        {/* Official brand strip */}
        <div
          aria-hidden="true"
          className="flex h-1"
        >
          <div className="flex-1 bg-sky" />
          <div className="flex-1 bg-yellow" />
          <div className="flex-1 bg-teal" />
        </div>
      </div>
    </dialog>
  );
}
