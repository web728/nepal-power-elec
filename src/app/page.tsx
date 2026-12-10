
import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { QuickActionCards } from "@/components/sections/quick-action-cards";
import { EventOverview } from "@/components/sections/event-overview";
import { SectorsAccordion } from "@/components/sections/sectors-accordion";
import { StatsSection } from "@/components/sections/stats-section";
import { BenefitSection } from "@/components/sections/benefit-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { DownloadsSection } from "@/components/sections/downloads-section";
import { OrganizersSection } from "@/components/sections/organizers-section";
import { EnquirySection } from "@/components/sections/enquiry-section";
import { FinalCta } from "@/components/sections/final-cta";

import { ExpoCountdownPopup } from "@/components/sections/expo-countdown-popup";

import {
  whyExhibitBenefits,
  whyVisitBenefits,
} from "@/lib/content/home-content";

export const metadata: Metadata = {
  title:
    "5th Nepal Electric, Power and Lights International Expo 2026 | Kathmandu",
  description:
    "Join the 5th Nepal Electric, Power and Lights International Expo, 18-20 December 2026 at Bhrikuti Mandap Exhibition Hall, Kathmandu.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <ExpoCountdownPopup />

      <Hero />
      <QuickActionCards />
      <EventOverview />
      <SectorsAccordion />

      <BenefitSection
        eyebrow="For Exhibitors"
        title="Why Exhibit"
        benefits={whyExhibitBenefits}
        ctaLabel="Why Exhibit"
        ctaHref="/why-exhibit"
        tone="light"
        showTopGraphic={true}
      />

      <BenefitSection
        eyebrow="For Visitors"
        title="Why Visit"
        benefits={whyVisitBenefits}
        ctaLabel="Why Visit"
        ctaHref="/why-visit"
        tone="dark"
        bgImage="/uploads/nepal-electric-website-banner.jpeg"
        bgOpacity="opacity-90"
      />

      <StatsSection />
      <GallerySection />
      <DownloadsSection />
      <OrganizersSection />
      <EnquirySection />
      <FinalCta />
    </>
  );
}
