import "server-only";

import { randomUUID } from "node:crypto";

import {
  CAMPAIGNS,
  REGISTRATION_URL,
  type CampaignCode,
} from "@/lib/campaigns";

import {
  appendCampaignClickToSheet,
} from "@/lib/campaign-sheets";

interface CampaignClickInput {
  code: CampaignCode;
  batch: string;
  request: Request;
}

function detectDevice(userAgent: string): string {
  if (!userAgent) {
    return "Unknown";
  }

  if (
    /ipad|tablet|playbook|silk/i.test(userAgent) ||
    (
      /android/i.test(userAgent) &&
      !/mobile/i.test(userAgent)
    )
  ) {
    return "Tablet";
  }

  if (
    /mobile|iphone|ipod|android|windows phone/i
      .test(userAgent)
  ) {
    return "Mobile";
  }

  return "Desktop";
}

export async function recordCampaignClick({
  code,
  batch,
  request,
}: CampaignClickInput) {
  const campaign = CAMPAIGNS[code];

  const userAgent =
    request.headers.get("user-agent") || "";

  const purpose =
    request.headers.get("purpose") || "";

  const secPurpose =
    request.headers.get("sec-purpose") || "";

  const isAutomated =
    !userAgent ||
    /bot|crawler|spider|preview|facebookexternalhit|scanner|curl|wget|headless|python-requests|slackbot|discordbot|telegrambot|whatsapp/i
      .test(userAgent) ||
    /prefetch|prerender/i.test(purpose) ||
    /prefetch|prerender/i.test(secPurpose);

  const clickId = randomUUID();

  const campaignLink = new URL(
    `https://www.nepalpowerelec.com/register-to-visit/${code}`
  );

  // Store only the validated batch parameter.
  const incomingUrl = new URL(request.url);

  if (incomingUrl.searchParams.has("batch")) {
    campaignLink.searchParams.set("batch", batch);
  }

  const destinationUrl = new URL(REGISTRATION_URL);

  destinationUrl.searchParams.set(
    "utm_source",
    campaign.source
  );

  destinationUrl.searchParams.set(
    "utm_medium",
    campaign.medium
  );

  destinationUrl.searchParams.set(
    "utm_campaign",
    campaign.name
  );

  destinationUrl.searchParams.set(
    "utm_content",
    `batch_${batch}`
  );

  destinationUrl.searchParams.set(
    "campaign_code",
    code
  );

  destinationUrl.searchParams.set("batch", batch);

  destinationUrl.searchParams.set(
    "click_id",
    clickId
  );

  const click = {
    clickId,

    campaignCode: code,

    campaignName: campaign.name,

    campaignLabel: campaign.label,

    source: campaign.source,

    medium: campaign.medium,

    databaseFile: campaign.databaseFile,

    databaseRecords: campaign.records,

    batch,

    device: detectDevice(userAgent),

    isAutomated,

    campaignLink: campaignLink.toString(),

    destinationUrl: destinationUrl.toString(),

    createdAt: new Date().toISOString(),
  };

  // Preserve existing Hostinger logging.
  console.info(
    "[CAMPAIGN_CLICK]",
    JSON.stringify(click)
  );

  return click;
}

export type CampaignClick = Awaited<
  ReturnType<typeof recordCampaignClick>
>;

export async function syncCampaignClickToSheet(
  click: CampaignClick
): Promise<boolean> {
  return appendCampaignClickToSheet({
    clickId: click.clickId,

    campaignCode: click.campaignCode,

    campaignName: click.campaignLabel,

    source: click.source,

    medium: click.medium,

    databaseFile: click.databaseFile,

    databaseRecords: click.databaseRecords,

    batch: click.batch,

    device: click.device,

    isAutomated: click.isAutomated,

    campaignLink: click.campaignLink,

    destinationUrl: click.destinationUrl,

    createdAt: click.createdAt,
  });
}