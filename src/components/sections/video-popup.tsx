"use client";

import { useState, useEffect, useRef } from "react";
import { useHydrated } from "@/lib/hooks/use-hydrated";

export function VideoPopup() {
  const mounted = useHydrated();
  return mounted ? <VideoPopupContent /> : null;
}

function VideoPopupContent() {
  const [isOpen, setIsOpen] = useState(true);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    openingTimer.current = setTimeout(() => setIsAnimating(true), 50);
    return () => {
      if (openingTimer.current !== null) clearTimeout(openingTimer.current);
      if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    };
  }, []);

  const handleClose = () => {
    if (closeTimer.current !== null) return;
    if (openingTimer.current !== null) clearTimeout(openingTimer.current);
    setIsAnimating(false);
    closeTimer.current = setTimeout(() => setIsOpen(false), 300);
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={handleClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm transition-opacity duration-300 p-4 ${
        isAnimating ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative max-w-2xl lg:max-w-3xl max-h-[90vh] transition-all duration-300 transform ${
          isAnimating ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        {/* Floating Close Button */}
        <button
          onClick={handleClose}
          className="absolute -top-3 -right-3 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#14212b] hover:bg-[#ebbc17] text-white hover:text-[#14212b] font-bold flex items-center justify-center text-sm sm:text-base transition-all duration-200 border border-white/20 shadow-lg"
          aria-label="Close popup"
        >
          ✕
        </button>

        {/* Pure Image */}
        {/* eslint-disable-next-line @next/next/no-img-element -- Preserve intrinsic banner sizing without hardcoded dimensions. */}
        <img
          src="/downloads/popup.jpeg"
          alt="Event Popup Banner"
          className="w-full h-auto max-h-[85vh] rounded-xl sm:rounded-2xl object-contain shadow-2xl"
          loading="eager"
        />
      </div>
    </div>
  );
}
