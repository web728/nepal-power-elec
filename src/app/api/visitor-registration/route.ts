import { NextResponse } from "next/server";
import { visitorRegistrationSchema } from "@/lib/validations/forms";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { submitLead, DuplicateSubmissionError } from "@/lib/db";
import { isHoneypotFilled, honeypotResponse } from "@/lib/honeypot";
import { sendNotificationEmails } from "@/lib/email/send";
import { organizerNotificationEmail } from "@/lib/email/templates";
import { appendToGoogleSheet } from "@/lib/google-sheets";

export const runtime = "nodejs";

async function verifyRecaptcha(
  token: string
): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;

  if (!secretKey) {
    console.error("RECAPTCHA_SECRET_KEY is missing.");
    return false;
  }

  try {
    const response = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          secret: secretKey,
          response: token,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) return false;

    const data = await response.json();

    return data.success === true;
  } catch (error) {
    console.error(
      "reCAPTCHA verification failed",
      error
    );

    return false;
  }
}

export async function POST(request: Request) {
  const clientKey = getClientKey(request);

  const rate = checkRateLimit(
    `visitor-registration:${clientKey}`
  );

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many requests. Please try again shortly.",
      },
      { status: 429 }
    );
  }

  let body;

  try {
    body = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      throw new Error("Invalid request body");
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (isHoneypotFilled(body)) {
    return honeypotResponse();
  }

  const { recaptchaToken, ...formData } = body;

  if (
    typeof recaptchaToken !== "string" ||
    !recaptchaToken
  ) {
    return NextResponse.json(
      {
        error: "reCAPTCHA verification is required.",
      },
      { status: 400 }
    );
  }

  const parsed =
    visitorRegistrationSchema.safeParse(formData);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Invalid submission. Please check all fields.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const isCaptchaValid =
    await verifyRecaptcha(recaptchaToken);

  if (!isCaptchaValid) {
    return NextResponse.json(
      {
        error:
          "Invalid reCAPTCHA verification. Please try again.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    // Save registration to primary database.
    const submission: unknown = await submitLead(
      "visitor_registrations",
      data,
      "VIS"
    );

    // Safely handle the existing database return value.
    const referenceNumber =
      typeof submission === "string"
        ? submission
        : submission &&
            typeof submission === "object" &&
            "referenceNumber" in submission &&
            typeof submission.referenceNumber === "string"
          ? submission.referenceNumber
          : null;

    // Google Sheets sync.
    const sheetTask = async () => {
      await appendToGoogleSheet({
        platform: "Visitor Registration",
        companyName: data.companyName,
        contactPerson: data.fullName,
        designation: data.designation,
        email: data.email,
        mobile: data.phone,
        country: data.country,
        website: data.companyWebsite,
        areaOfInterest: data.industry,
        message:
          `Purpose: ${data.visitPurpose}, ` +
          `Categories: ${data.productCategories.join(", ")}`,
      });
    };

    // Admin notification only.
    const emailTask = async () => {
      const notification =
        organizerNotificationEmail({
          enquiryTypeLabel: "Visitor Registration",
          submittedAt: new Date(),
          fields: [
            {
              label: "Full Name",
              value: data.fullName,
            },
            {
              label: "Designation",
              value: data.designation,
            },
            {
              label: "Email",
              value: data.email,
            },
            {
              label: "Phone",
              value: data.phone,
            },
            {
              label: "Country",
              value: data.country,
            },
            {
              label: "Company / Organization",
              value: data.companyName,
            },
            {
              label: "Company Website",
              value: data.companyWebsite ?? "",
            },
            {
              label: "Industry",
              value: data.industry,
            },
            {
              label: "Company Type",
              value: data.companyType,
            },
            {
              label: "Primary Product Categories",
              value: data.productCategories.join(", "),
            },
            {
              label: "Purpose of Visit",
              value: data.visitPurpose,
            },
          ],
        });

      await sendNotificationEmails({
        subject: notification.subject,
        html: notification.html,
        replyTo: data.email,
      });
    };

    // Secondary integrations should not invalidate
    // an already saved registration.
    const [sheetResult, emailResult] =
      await Promise.allSettled([
        sheetTask(),
        emailTask(),
      ]);

    if (sheetResult.status === "rejected") {
      console.error(
        "Visitor registration Google Sheets sync failed"
      );
    }

    if (emailResult.status === "rejected") {
      console.error(
        "Visitor registration admin notification failed"
      );
    }

    return NextResponse.json(
      {
        success: true,
        referenceNumber,
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof DuplicateSubmissionError) {
      return NextResponse.json(
        {
          error:
            "This looks like a duplicate submission. " +
            "If you already submitted this, " +
            "no further action is needed.",
        },
        { status: 409 }
      );
    }

    console.error(
      "Visitor registration submission failed"
    );

    return NextResponse.json(
      {
        error:
          "Unable to process submission. Please try again later.",
      },
      { status: 500 }
    );
  }
}