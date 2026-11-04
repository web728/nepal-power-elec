
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Menu, ChevronDown } from "lucide-react";

import { mainNav } from "@/lib/content/nav";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { siteConfig } from "@/lib/site-config";

const REG_VISITOR = siteConfig.registration.visitor;
const REG_EXHIBITOR = siteConfig.registration.exhibitor;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const lastScrollY = useRef(0);

  // Auto-hide header on scroll down, show on scroll up.
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setScrolled(currentScrollY > 20);

      // Keep header visible while mobile menu is open.
      if (mobileOpen) {
        setVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      if (
        currentScrollY > lastScrollY.current &&
        currentScrollY > 120
      ) {
        setVisible(false);
      } else if (
        currentScrollY < lastScrollY.current ||
        currentScrollY <= 120
      ) {
        setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [mobileOpen]);

  const handleLinkClick = () => {
    if (
      typeof document !== "undefined" &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 inset-x-0 z-50 bg-white",
        "transition-transform duration-300 ease-in-out",
        scrolled
          ? "shadow-md"
          : "border-b border-border/80",
        visible || mobileOpen
          ? "translate-y-0"
          : "-translate-y-full"
      )}
    >
      <div
        className={cn(
          "container-px mx-auto flex w-full",
          "max-w-[1400px] items-center",
          "justify-between gap-3",
          "py-2 lg:gap-5 lg:py-3"
        )}
      >
        {/* MAIN EVENT LOGO */}
        <Link
          href="/"
          aria-label={`${siteConfig.eventName} Home`}
          className={cn(
            "flex shrink-0 items-center rounded",
            "focus-visible:outline",
            "focus-visible:outline-2",
            "focus-visible:outline-sky"
          )}
          onClick={handleLinkClick}
        >
          <Image
            src={siteConfig.eventLogo}
            alt={siteConfig.eventName}
            width={280}
            height={90}
            priority
            className={cn(
              "h-14 w-auto object-contain",
              "transition-transform duration-300",
              "hover:scale-[1.01]",
              "sm:h-16 lg:h-[72px]",
              "xl:h-[76px]"
            )}
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Primary"
          className={cn(
            "hidden min-w-0 flex-1",
            "items-center justify-center",
            "gap-0.5 lg:flex xl:gap-1"
          )}
        >
          {mainNav.map((item) => (
            <div
              key={item.href}
              className="group relative shrink-0"
            >
              <Link
                href={item.href}
                onClick={handleLinkClick}
                aria-haspopup={
                  item.children ? "true" : undefined
                }
                className={cn(
                  "flex items-center gap-1 rounded-md",
                  "px-2 py-2 xl:px-3",
                  "text-xs font-semibold xl:text-sm",
                  "text-ink whitespace-nowrap",
                  "transition-colors duration-200",
                  "hover:bg-gray-50",
                  "hover:text-teal-dark",
                  "focus-visible:outline",
                  "focus-visible:outline-2",
                  "focus-visible:outline-sky"
                )}
              >
                {item.label}

                {item.children && (
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-3.5 w-3.5",
                      "text-muted-foreground",
                      "transition-transform duration-200",
                      "group-hover:rotate-180",
                      "group-focus-within:rotate-180"
                    )}
                  />
                )}
              </Link>

              {/* DROPDOWN MENU */}
              {item.children && (
                <div
                  className={cn(
                    "invisible absolute left-0 top-full",
                    "z-50 w-64 -translate-y-1",
                    "rounded-lg border border-border",
                    "bg-white py-1.5 opacity-0 shadow-xl",
                    "transition-[opacity,transform,visibility]",
                    "duration-150",
                    "group-hover:visible",
                    "group-hover:translate-y-0",
                    "group-hover:opacity-100",
                    "group-focus-within:visible",
                    "group-focus-within:translate-y-0",
                    "group-focus-within:opacity-100"
                  )}
                >
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={handleLinkClick}
                      className={cn(
                        "block px-3.5 py-2",
                        "text-xs font-medium sm:text-sm",
                        "text-ink",
                        "hover:bg-teal-dark/5",
                        "hover:text-teal-dark",
                        "focus-visible:bg-teal-dark/5",
                        "focus-visible:text-teal-dark",
                        "focus-visible:outline-none"
                      )}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* RIGHT SIDE ACTIONS */}
        <div className="flex shrink-0 items-center gap-2">
          {/* DESKTOP CTA BUTTONS */}
          <div
            className={cn(
              "hidden items-center gap-2 lg:flex",
              "xl:gap-2.5"
            )}
          >
            <Button
              href={REG_EXHIBITOR}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              variant="cta-exhibitor"
              className={cn(
                "h-auto whitespace-nowrap",
                "px-3 py-2",
                "text-xs font-semibold",
                "shadow-xs",
                "transition-transform duration-200",
                "hover:scale-[1.02]",
                "xl:px-4"
              )}
            >
              Book a Stand
            </Button>

            <Button
              href={REG_VISITOR}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              variant="cta-visitor"
              className={cn(
                "h-auto whitespace-nowrap",
                "px-3 py-2",
                "text-xs font-semibold",
                "shadow-xs",
                "transition-transform duration-200",
                "hover:scale-[1.02]",
                "xl:px-4"
              )}
            >
              Register to Visit
            </Button>
          </div>

          {/* MOBILE MENU TOGGLE */}
          <button
            type="button"
            aria-label={
              mobileOpen ? "Close menu" : "Open menu"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setVisible(true);
            }}
            className={cn(
              "shrink-0 rounded-lg p-2",
              "text-ink lg:hidden",
              "transition-colors duration-200",
              "hover:bg-gray-100",
              "focus-visible:outline",
              "focus-visible:outline-2",
              "focus-visible:outline-sky"
            )}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <MobileMenu
          onClose={() => setMobileOpen(false)}
        />
      )}
    </header>
  );
}
  