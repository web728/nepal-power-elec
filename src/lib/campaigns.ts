export const REGISTRATION_URL =
  "https://exporegistration.in/nepalpowerelec-visitor.aspx";

export const CAMPAIGNS = {
  et: {
    name: "email_targeted",
    label: "Email Targeted",
    source: "email",
    medium: "email",
    records: 16829,
  },
  em: {
    name: "email_mass",
    label: "Email Mass",
    source: "email",
    medium: "email",
    records: 67141,
  },
  wt: {
    name: "whatsapp_targeted",
    label: "WhatsApp Targeted",
    source: "whatsapp",
    medium: "messaging",
    records: 20024,
  },
  wm: {
    name: "whatsapp_mass",
    label: "WhatsApp Mass",
    source: "whatsapp",
    medium: "messaging",
    records: 85345,
  },
  t1: {
    name: "telecalling_p1",
    label: "Telecalling P1",
    source: "telecalling",
    medium: "outreach",
    records: 5540,
  },
  t2: {
    name: "telecalling_p2",
    label: "Telecalling P2",
    source: "telecalling",
    medium: "outreach",
    records: 13676,
  },
  tr: {
    name: "telecalling_reserve",
    label: "Telecalling Reserve",
    source: "telecalling",
    medium: "outreach",
    records: 14037,
  },
  vip: {
    name: "vip_invitations",
    label: "VIP Invitations",
    source: "vip",
    medium: "invitation",
    records: 3494,
  },
} as const;

export type CampaignCode = keyof typeof CAMPAIGNS;

export function isCampaignCode(
  value: string
): value is CampaignCode {
  return Object.prototype.hasOwnProperty.call(
    CAMPAIGNS,
    value
  );
}

export function getCampaign(code: string) {
  return isCampaignCode(code)
    ? CAMPAIGNS[code]
    : null;
}

export function getCampaignBatch(value: string | null) {
  return value && /^[a-zA-Z0-9_-]{1,30}$/.test(value)
    ? value
    : "01";
}