import {
  CAMPAIGNS,
  isCampaignCode,
  getCampaignBatch,
} from "@/lib/campaigns";

export const AnalyticsEvents = {
  BOOK_STAND_START: "book_stand_start",
  BOOK_STAND_SUBMIT: "book_stand_submit",
  VISITOR_REGISTER_START: "visitor_register_start",
  VISITOR_REGISTER_SUBMIT: "visitor_register_submit",
  MEDIA_ENQUIRY_SUBMIT: "media_enquiry_submit",
  CONTACT_SUBMIT: "contact_submit",
  BROCHURE_DOWNLOAD: "brochure_download",
  REPORT_DOWNLOAD: "report_download",
  PHONE_CLICK: "phone_click",
  EMAIL_CLICK: "email_click",
  OUTBOUND_EXHIBITOR_CLICK: "outbound_exhibitor_click",
  SEARCH_NO_RESULTS: "search_no_results",

  // New campaign events
  CAMPAIGN_CLICK: "campaign_click",
  REGISTRATION_REDIRECT: "registration_redirect",
  REGISTRATION_VIEW: "registration_view",
  REGISTRATION_SUCCESS: "registration_success",
  REGISTRATION_ERROR: "registration_error",
} as const;

type AnalyticsParams = Record<
  string,
  string | number | boolean
>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function getCampaignAttribution(): AnalyticsParams {
  if (typeof window === "undefined") return {};

  const params = new URLSearchParams(
    window.location.search
  );

  const code = params.get("campaign_code");

  if (!code || !isCampaignCode(code)) {
    return {};
  }

  const campaign = CAMPAIGNS[code];

  return {
    campaign_code: code,
    campaign_name: campaign.name,
    campaign_source: campaign.source,
    campaign_medium: campaign.medium,
    campaign_batch: getCampaignBatch(
      params.get("batch")
    ),
  };
}

export function trackEvent(
  name: string,
  params: AnalyticsParams = {}
) {
  if (typeof window === "undefined") return;

  // Do not queue events before analytics consent.
  if (typeof window.gtag !== "function") return;

  try {
    window.gtag("event", name, {
      ...getCampaignAttribution(),
      ...params,
    });
  } catch {
    // Analytics failure must never break the form.
  }
}