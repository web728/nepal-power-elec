import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  CAMPAIGNS,
  REGISTRATION_URL,
  isCampaignCode,
  getCampaignBatch,
} from "@/lib/campaigns";

import {
  recordCampaignClick,
} from "@/lib/campaign-tracking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    campaign: string;
  }>;
};

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  const { campaign } = await context.params;

  const code = campaign.toLowerCase();

  if (!isCampaignCode(code)) {
    return NextResponse.redirect(
      new URL("/register-to-visit", request.url),
      {
        status: 302,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const config = CAMPAIGNS[code];

  const batch = getCampaignBatch(
    request.nextUrl.searchParams.get("batch")
  );

  const destination = new URL(REGISTRATION_URL);

  destination.searchParams.set(
    "utm_source",
    config.source
  );

  destination.searchParams.set(
    "utm_medium",
    config.medium
  );

  destination.searchParams.set(
    "utm_campaign",
    config.name
  );

  destination.searchParams.set(
    "utm_content",
    `batch_${batch}`
  );

  destination.searchParams.set(
    "campaign_code",
    code
  );

  destination.searchParams.set(
    "batch",
    batch
  );

  try {
    const click = await recordCampaignClick({
      code,
      batch,
      request,
    });

    destination.searchParams.set(
      "click_id",
      click.clickId
    );
  } catch (error) {
    // Tracking failure should not stop registration.
    console.error("Campaign tracking failed", error);
  }

  return NextResponse.redirect(destination, {
    status: 302,
    headers: {
      "Cache-Control":
        "no-store, no-cache, must-revalidate",
      "Referrer-Policy": "no-referrer",
    },
  });
}