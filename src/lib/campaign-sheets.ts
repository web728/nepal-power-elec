import "server-only";

import { google } from "googleapis";

export interface CampaignSheetData {
  clickId: string;
  campaignCode: string;
  campaignName: string;
  source: string;
  medium: string;
  databaseFile: string;
  databaseRecords: number;
  batch: string;
  device: string;
  isAutomated: boolean;
  campaignLink: string;
  destinationUrl: string;
  createdAt: string;
}

const SHEET_NAME = "Campaign_Clicks";

let sheetsClient: ReturnType<typeof google.sheets> | null = null;

function getGoogleSheetsClient() {
  if (sheetsClient) {
    return sheetsClient;
  }

  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;

  const base64Key =
    process.env.GOOGLE_SERVICE_ACCOUNT_BASE64 ||
    process.env.GOOGLE_PRIVATE_KEY ||
    "";

  if (!clientEmail || !base64Key) {
    throw new Error("Google Sheets credentials missing.");
  }

  // Support raw PEM, raw JSON and Base64 credentials.
  const raw = base64Key.trim();

  const decoded =
    raw.startsWith("-----BEGIN") || raw.startsWith("{")
      ? raw
      : Buffer.from(raw, "base64")
          .toString("utf8")
          .trim();

  let privateKey = decoded;

  if (decoded.startsWith("{")) {
    const credentials: unknown = JSON.parse(decoded);

    if (
      typeof credentials !== "object" ||
      credentials === null ||
      !("private_key" in credentials) ||
      typeof credentials.private_key !== "string"
    ) {
      throw new Error(
        "Invalid Google service account credentials."
      );
    }

    privateKey = credentials.private_key;
  }

  privateKey = privateKey.replace(/\\n/g, "\n");

  if (!privateKey.startsWith("-----BEGIN")) {
    throw new Error("Invalid Google private key format.");
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
    ],
  });

  sheetsClient = google.sheets({
    version: "v4",
    auth,
  });

  return sheetsClient;
}

export async function appendCampaignClickToSheet(
  data: CampaignSheetData
): Promise<boolean> {
  try {
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    if (!spreadsheetId) {
      throw new Error("GOOGLE_SHEET_ID is missing.");
    }

    const sheets = getGoogleSheetsClient();

    const currentDate = new Date(
      data.createdAt
    ).toLocaleString("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const rowValues = [
      currentDate,                       // A
      data.campaignName,                 // B
      data.campaignCode,                 // C
      data.source,                       // D
      data.medium,                       // E
      data.databaseFile,                 // F
      data.databaseRecords,              // G
      data.batch,                        // H
      data.clickId,                      // I
      data.device,                       // J
      data.isAutomated
        ? "Automated"
        : "Possible Human",              // K
      data.campaignLink,                 // L
      data.destinationUrl,               // M
      data.createdAt,                    // N
    ];

    const response =
      await sheets.spreadsheets.values.append(
        {
          spreadsheetId,

          range: `'${SHEET_NAME}'!A:N`,

          valueInputOption: "RAW",

          insertDataOption: "INSERT_ROWS",

          requestBody: {
            values: [rowValues],
          },
        },
        {
          timeout: 10000,
          retry: false,
        }
      );

    console.info(
      "[CAMPAIGN_SHEET_SUCCESS]",
      JSON.stringify({
        clickId: data.clickId,
        campaignCode: data.campaignCode,
        campaignName: data.campaignName,
        updatedRange:
          response.data.updates?.updatedRange,
      })
    );

    return true;
  } catch (error: unknown) {
    // Never log private keys or credentials.
    const status =
      typeof error === "object" &&
      error !== null &&
      "code" in error
        ? String(error.code)
        : "UNKNOWN";

    console.error(
      "[CAMPAIGN_SHEET_FAILED]",
      JSON.stringify({
        clickId: data.clickId,
        campaignCode: data.campaignCode,
        status,
      })
    );

    return false;
  }
}