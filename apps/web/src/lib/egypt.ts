/**
 * Delivery zones. Keep in sync with SHIPPING_ZONES in apps/backend/src/scripts/seed.ts
 * and with the dashboard (Settings → Locations & Shipping): checkout always charges the
 * dashboard's fee; the numbers here are only for the delivery information page.
 */
export const ZONES: { name: string; fee: number; days: string; governorates: Record<string, string> }[] = [
  { name: "Alexandria", fee: 60, days: "1–2 days", governorates: { "eg-alx": "Alexandria" } },
  {
    name: "Cairo & Giza",
    fee: 75,
    days: "2–3 days",
    governorates: { "eg-c": "Cairo", "eg-gz": "Giza", "eg-kb": "Qalyubia" },
  },
  {
    name: "Delta & Canal",
    fee: 85,
    days: "2–4 days",
    governorates: {
      "eg-bh": "Beheira",
      "eg-kfs": "Kafr El Sheikh",
      "eg-gh": "Gharbia",
      "eg-mnf": "Monufia",
      "eg-dk": "Dakahlia",
      "eg-dt": "Damietta",
      "eg-shr": "Sharqia",
      "eg-is": "Ismailia",
      "eg-pts": "Port Said",
      "eg-suz": "Suez",
    },
  },
  {
    name: "Upper Egypt",
    fee: 100,
    days: "3–5 days",
    governorates: {
      "eg-fym": "Faiyum",
      "eg-bns": "Beni Suef",
      "eg-mn": "Minya",
      "eg-ast": "Asyut",
      "eg-shg": "Sohag",
      "eg-kn": "Qena",
      "eg-lx": "Luxor",
      "eg-asn": "Aswan",
    },
  },
  {
    name: "Remote areas",
    fee: 130,
    days: "4–7 days",
    governorates: {
      "eg-ba": "Red Sea",
      "eg-mt": "Matrouh",
      "eg-wad": "New Valley",
      "eg-sin": "North Sinai",
      "eg-js": "South Sinai",
    },
  },
];

/** [code, name], alphabetical — for the checkout dropdown. */
export const GOVERNORATES = ZONES.flatMap((z) => Object.entries(z.governorates)).sort((a, b) =>
  a[1].localeCompare(b[1]),
);

export const governorateName = (code: string) => GOVERNORATES.find(([c]) => c === code)?.[1];

/** Egyptian mobile (01X XXXX XXXX, optionally +20 / 0020) → "+201XXXXXXXXX", or null if invalid. */
export function normaliseMobile(input: string) {
  // People also type Arabic-Indic digits (٠١٢…)
  const digits = input.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[\s()-]/g, "");
  const match = /^(?:\+20|0020|20|0)?(1[0125]\d{8})$/.exec(digits);
  return match ? `+20${match[1]}` : null;
}
