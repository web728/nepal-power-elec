"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import ReCAPTCHA from "react-google-recaptcha";
import {
  exhibitorBadgeSchema,
  MAX_REPRESENTATIVES,
  type ExhibitorBadgeInput,
  type RepresentativeInput,
} from "@/lib/validations/exhibitor-badge";
import { TextField, CheckboxField } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { HoneypotField } from "@/components/ui/honeypot-field";
import { HONEYPOT_FIELD } from "@/lib/honeypot";
import { CheckCircle2, AlertCircle, Send, ShieldCheck, Building2, UserRound, Plus, Trash2 } from "lucide-react";

type Rep = RepresentativeInput & { uid: number };
type Errors = Record<string, string | undefined>;

const emptyRep = (uid: number): Rep => ({ uid, fullName: "", designation: "", mobile: "", email: "" });

const repFields = [
  { key: "fullName", label: "Full Name", type: "text", placeholder: "e.g. John Doe" },
  { key: "designation", label: "Designation", type: "text", placeholder: "e.g. Sales Manager" },
  { key: "mobile", label: "Mobile Number", type: "tel", placeholder: "+977 98XXXXXXXX" },
  { key: "email", label: "Email Address", type: "email", placeholder: "john@company.com" },
] as const;

const fieldId = (path: (string | number)[]) => path.join("-");
const card = "rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-8 shadow-xs";

export function ExhibitorBadgeForm() {
  const [companyName, setCompanyName] = useState("");
  const [stallNumber, setStallNumber] = useState("");
  const [reps, setReps] = useState<Rep[]>([emptyRep(0)]);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ referenceNumber: string | null } | null>(null);

  const nextUid = useRef(1);
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const { showToast } = useToast();

  function updateRep(uid: number, key: keyof RepresentativeInput, value: string) {
    setReps((prev) => prev.map((r) => (r.uid === uid ? { ...r, [key]: value } : r)));
  }

  function addRep() {
    const uid = nextUid.current++;
    setReps((prev) => (prev.length < MAX_REPRESENTATIVES ? [...prev, emptyRep(uid)] : prev));
  }

  function removeRep(uid: number) {
    setReps((prev) => prev.filter((r) => r.uid !== uid));
    setErrors({});
  }

  function fail(message: string) {
    setSubmitError(message);
    showToast(message, "error");
    recaptchaRef.current?.reset();
    setCaptchaToken(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);

    const values: ExhibitorBadgeInput = {
      companyName,
      stallNumber,
      privacyConsent,
      representatives: reps.map(({ fullName, designation, mobile, email }) => ({
        fullName, designation, mobile, email,
      })),
    };

    const result = exhibitorBadgeSchema.safeParse(values);
    const nextErrors: Errors = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const id = fieldId(issue.path as (string | number)[]);
        nextErrors[id] ??= issue.message;
      }
    }
    if (!captchaToken) nextErrors.recaptcha = "Please complete the reCAPTCHA verification.";

    setErrors(nextErrors);
    if (!result.success || !captchaToken) {
      const first = Object.keys(nextErrors).find((k) => k !== "recaptcha");
      if (first) document.getElementById(first)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/exhibitor-badge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...result.data,
          recaptchaToken: captchaToken,
          [HONEYPOT_FIELD]: (document.getElementById(HONEYPOT_FIELD) as HTMLInputElement)?.value ?? "",
        }),
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        fail(body?.error || "The form could not be submitted. Please try again.");
        return;
      }

      setSuccess({ referenceNumber: body?.referenceNumber ?? null });
      showToast("Registration submitted successfully.", "success");
    } catch {
      fail("The form could not be submitted. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-emerald-200/80 bg-white p-8 text-center shadow-md sm:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100/80 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="text-2xl font-black text-slate-900">Thank You!</h3>
        <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
          Your exhibitor badge registration has been submitted to the organizing team. Badges are subject to
          verification by the organizers.
        </p>
        {success.referenceNumber && (
          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-5 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reference Number:</span>
            <span className="font-mono text-base font-extrabold text-teal">{success.referenceNumber}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <form onSubmit={handleSubmit} noValidate className="relative flex flex-col gap-8">
        <HoneypotField />

        {submitError && (
          <div role="alert" className="flex items-center gap-3 rounded-xl border border-rose-200/80 bg-rose-50/80 px-5 py-4 text-sm font-medium text-rose-800">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            <span>{submitError}</span>
          </div>
        )}

        <section className={card}>
          <div className="mb-6 flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
              <Building2 className="h-4 w-4" />
            </div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">Company Information</h3>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="companyName"
              label="Company Name"
              required
              placeholder="e.g. Acme Electricals"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              error={errors.companyName}
            />
            <TextField
              id="stallNumber"
              label="Stall / Booth Number"
              required
              placeholder="e.g. A-12"
              value={stallNumber}
              onChange={(e) => setStallNumber(e.target.value)}
              error={errors.stallNumber}
            />
          </div>
        </section>

        {reps.map((rep, index) => (
          <section key={rep.uid} className={card}>
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 text-teal">
                  <UserRound className="h-4 w-4" />
                </div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900">Representative {index + 1}</h3>
              </div>
              {reps.length > 1 && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => removeRep(rep.uid)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              )}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {repFields.map((f) => {
                const id = fieldId(["representatives", index, f.key]);
                return (
                  <TextField
                    key={f.key}
                    id={id}
                    type={f.type}
                    label={f.label}
                    required
                    placeholder={f.placeholder}
                    value={rep[f.key]}
                    onChange={(e) => updateRep(rep.uid, f.key, e.target.value)}
                    error={errors[id]}
                  />
                );
              })}
            </div>
          </section>
        ))}

        {reps.length < MAX_REPRESENTATIVES && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={addRep}
            className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-teal/50 px-5 py-3 text-sm font-bold text-teal transition-colors hover:bg-teal/5"
          >
            <Plus className="h-4 w-4" /> Add Another Representative
          </button>
        )}

        <div className="flex flex-col gap-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            <ShieldCheck className="h-4 w-4 text-teal" />
            <span>Verification & Privacy</span>
          </div>

          <CheckboxField
            id="privacyConsent"
            required
            checked={privacyConsent}
            onChange={(e) => setPrivacyConsent(e.target.checked)}
            error={errors.privacyConsent}
            label={
              <span className="text-sm font-medium text-slate-700">
                I agree to the{" "}
                <Link href="/privacy-policy" className="font-semibold text-teal underline">Privacy Policy</Link>{" "}
                and{" "}
                <Link href="/terms-and-conditions" className="font-semibold text-teal underline">Terms and Conditions</Link>.
              </span>
            }
          />

          <div className="flex flex-col items-start gap-2">
            {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ? (
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                onChange={(token) => {
                  setCaptchaToken(token);
                  if (token) setErrors((prev) => ({ ...prev, recaptcha: undefined }));
                }}
                onExpired={() => setCaptchaToken(null)}
              />
            ) : (
              <p className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 font-mono text-xs text-rose-600">
                [reCAPTCHA Error: NEXT_PUBLIC_RECAPTCHA_SITE_KEY is missing in .env.local]
              </p>
            )}
            {errors.recaptcha && <p className="text-xs font-semibold text-rose-600">{errors.recaptcha}</p>}
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={isSubmitting}
            size="lg"
            variant="cta-submit"
            className="w-full min-w-[220px] justify-center gap-2 text-base font-bold sm:w-auto"
          >
            {isSubmitting ? "Submitting…" : (<><span>Submit Registration</span><Send className="h-4 w-4" /></>)}
          </Button>
        </div>
      </form>
    </div>
  );
}