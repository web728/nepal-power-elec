import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { ExhibitorBadgeForm } from "@/components/forms/exhibitor-badge-form";

export const metadata: Metadata = {
  title: { absolute: "Exhibitor Badge Registration | Nepal Electric, Power and Lights Expo 2026" },
  description: "Register exhibitor badges for your company representatives.",
  alternates: { canonical: "/exhibitor-badge" },
};

export default function ExhibitorBadgePage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Exhibitor Badge Registration", href: "/exhibitor-badge" }]} />
      <PageHero
        title="Exhibitor Badge Registration"
        breadcrumbs={[{ label: "Exhibitor Badge Registration" }]}
        bgImage="/images/hero/excellent-business-opportunities-for-upvc-dealers-and-upvc-profile-distributors.jpg"
        bgOpacity="opacity-50"
      />
      <Container as="section" className="py-12 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeading title="Register Your Team" />
          <p className="mb-8 mt-4 text-base leading-relaxed text-muted-foreground">
            Enter your company and stall details, then add each representative who needs an exhibitor badge.
          </p>
          <ExhibitorBadgeForm />
        </div>
      </Container>
    </>
  );
}