import { z } from "zod";

export const MAX_REPRESENTATIVES = 10;

export const representativeSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  designation: z.string().trim().min(2, "Designation is required.").max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s()-]{7,20}$/, "Enter a valid mobile number."),
  email: z.string().trim().email("Enter a valid email address.").max(254),
});

export const exhibitorBadgeSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required.").max(200),
  stallNumber: z.string().trim().min(1, "Stall / booth number is required.").max(50),
  representatives: z
    .array(representativeSchema)
    .min(1, "Add at least one representative.")
    .max(MAX_REPRESENTATIVES, `Maximum ${MAX_REPRESENTATIVES} representatives allowed.`),
  privacyConsent: z.boolean().refine((v) => v, "Please accept the Privacy Policy and Terms."),
});

export type RepresentativeInput = z.infer<typeof representativeSchema>;
export type ExhibitorBadgeInput = z.infer<typeof exhibitorBadgeSchema>;