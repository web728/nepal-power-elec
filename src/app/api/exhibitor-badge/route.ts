import { NextResponse } from "next/server";
import { exhibitorBadgeSchema } from "@/lib/validations/exhibitor-badge";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { submitLead, DuplicateSubmissionError } from "@/lib/db";
import { isHoneypotFilled, honeypotResponse } from "@/lib/honeypot";
import { sendNotificationEmails } from "@/lib/email/send";
import { organizerNotificationEmail } from "@/lib/email/templates";
import { appendToGoogleSheet } from "@/lib/google-sheets";

async function verifyRecaptcha(token: string) {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    console.error("RECAPTCHA_SECRET_KEY is missing in environment variables.");
    return false;
  }

  try {
    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `secret=${encodeURIComponent(secretKey)}&response=${encodeURIComponent(token)}`,
    });
    const data = await response.json();
    return data.success === true;
  } catch (error) {
    console.error("reCAPTCHA verification error:", error);
    return false;
  }
}

function getReferenceNumber(saved: unknown): string | null {
  if (typeof saved === "string") return saved;
  if (saved && typeof saved === "object" && "referenceNumber" in saved) {
    return String((saved as { referenceNumber: unknown }).referenceNumber);
  }
  return null;
}

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const rate = checkRateLimit(`exhibitor-badge:${clientKey}`);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }
  if (isHoneypotFilled(body)) return honeypotResponse();

  const { recaptchaToken, ...formData } = body;
  if (typeof recaptchaToken !== "string" || !recaptchaToken) {
    return NextResponse.json({ error: "Please complete the reCAPTCHA verification." }, { status: 400 });
  }
  if (!(await verifyRecaptcha(recaptchaToken))) {
    return NextResponse.json({ error: "reCAPTCHA verification failed. Please try again." }, { status: 400 });
  }

  const parsed = exhibitorBadgeSchema.safeParse(formData);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const { companyName, stallNumber, representatives } = parsed.data;

  try {
    const saved: unknown = await submitLead("exhibitor_badges", parsed.data, "BDG");
    const referenceNumber = getReferenceNumber(saved);

    // 1. Google Sheet: one row per representative
    for (const rep of representatives) {
      await appendToGoogleSheet({
        platform: "Exhibitor Badge Registration",
        companyName,
        contactPerson: rep.fullName,
        email: rep.email,
        mobile: rep.mobile,
        country: "",
        message: `Stall/Booth: ${stallNumber}, Designation: ${rep.designation}${referenceNumber ? `, Ref: ${referenceNumber}` : ""}`,
      });
    }

    // 2. Notification ONLY to admin emails
    const notification = organizerNotificationEmail({
      enquiryTypeLabel: "Exhibitor Badge Registration",
      submittedAt: new Date(),
      fields: [
        { label: "Company Name", value: companyName },
        { label: "Stall / Booth Number", value: stallNumber },
        { label: "Total Representatives", value: String(representatives.length) },
        ...representatives.flatMap((rep, i) => [
          { label: `Representative ${i + 1} - Full Name`, value: rep.fullName },
          { label: `Representative ${i + 1} - Designation`, value: rep.designation },
          { label: `Representative ${i + 1} - Mobile`, value: rep.mobile },
          { label: `Representative ${i + 1} - Email`, value: rep.email },
        ]),
      ],
    });

    await sendNotificationEmails({
      subject: notification.subject,
      html: notification.html,
      replyTo: representatives[0].email,
    });

    return NextResponse.json({ success: true, referenceNumber });
  } catch (err) {
    if (err instanceof DuplicateSubmissionError) {
      return NextResponse.json(
        { error: "This looks like a duplicate submission. If you already submitted this, no further action is needed." },
        { status: 409 }
      );
    }
    console.error("exhibitor badge submission failed", err);
    return NextResponse.json({ error: "Unable to process submission." }, { status: 500 });
  }
}