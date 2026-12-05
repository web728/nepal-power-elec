import "server-only";
import { randomUUID } from "node:crypto";

import {
  CAMPAIGNS,
  type CampaignCode,
} from "@/lib/campaigns";

interface CampaignClickInput {
  code: CampaignCode;
  batch: string;
  request: Request;
}

export async function recordCampaignClick({
  code,
  batch,
  request,
}: CampaignClickInput) {
  const campaign = CAMPAIGNS[code];

  const userAgent =
    request.headers.get("user-agent") || "";

  const isAutomated =
    /bot|crawler|spider|preview|facebookexternalhit|scanner/i
      .test(userAgent) ||
    request.headers.get("purpose") === "prefetch" ||
    request.headers.get("sec-purpose")?.includes("prefetch") === true;

  const click = {
    clickId: randomUUID(),
    campaignCode: code,
    campaignName: campaign.name,
    source: campaign.source,
    medium: campaign.medium,
    batch,
    isAutomated,
    createdAt: new Date().toISOString(),
  };

  // Temporary structured server logging.
  // Replace with durable database insert.
  console.info(
    "[CAMPAIGN_CLICK]",
    JSON.stringify(click)
  );

  return click;
}