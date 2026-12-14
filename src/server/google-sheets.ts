import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { GoogleAuth } from "google-auth-library";
import { getServerSecrets } from "@/config/env";
import type { StoredConsultationRecord } from "@/types/consultation";

export type SheetSyncMode =
  | "google_sheets_api"
  | "google_apps_script_webhook"
  | "local_csv_sheet";

export interface GoogleSheetsStatus {
  configured: boolean;
  mode: SheetSyncMode;
  spreadsheetId: string | null;
}

const SHEET_HEADERS = [
  "Submitted At",
  "Reference ID",
  "Full Name",
  "WhatsApp Number",
  "Email",
  "City",
  "Profile Track",
  "Challenge Focus",
  "Session Type",
  "Living Setup",
  "Birth Date",
  "Birth Time",
  "Birth Place",
  "Goal / Query",
  "Uploaded Files",
  "Storage Path",
  "Join WhatsApp Circle",
];

const LOCAL_CSV_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), "pranagrid-vault", "consultations-sheet.csv")
  : path.join(
      process.cwd(),
      "public",
      "client-vault",
      "consultations-sheet.csv"
    );

function escapeCsvCell(value: string): string {
  const safe = String(value ?? "").replace(/\r?\n/g, " ");
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function buildRowValues(record: StoredConsultationRecord): string[] {
  return [
    record.createdAt,
    record.id,
    record.fullName,
    record.whatsappNumber,
    record.email || "",
    record.city || "",
    record.audienceTrack,
    record.challengeFocus,
    record.sessionType,
    record.livingSetup,
    record.birthDate || "",
    record.birthTime || "",
    record.birthPlace || "",
    record.lifeSkillGoal,
    record.attachments.map((a) => `${a.name} (${a.url})`).join(" | "),
    record.gcsUri,
    record.joinWhatsappCircle ? "Yes" : "No",
  ];
}

function appendLocalCsvRow(record: StoredConsultationRecord): void {
  fs.mkdirSync(path.dirname(LOCAL_CSV_PATH), { recursive: true });
  const needsHeader = !fs.existsSync(LOCAL_CSV_PATH);
  const lines: string[] = [];
  if (needsHeader) {
    lines.push(SHEET_HEADERS.map(escapeCsvCell).join(","));
  }
  lines.push(buildRowValues(record).map(escapeCsvCell).join(","));
  fs.appendFileSync(LOCAL_CSV_PATH, lines.join("\n") + "\n", "utf8");
}

export function getGoogleSheetsStatus(): GoogleSheetsStatus {
  const secrets = getServerSecrets();
  if (secrets.googleSheetsWebhookUrl) {
    return {
      configured: true,
      mode: "google_apps_script_webhook",
      spreadsheetId: null,
    };
  }
  if (
    secrets.googleSheetsSpreadsheetId &&
    ((secrets.gcsClientEmail && secrets.gcsPrivateKey) ||
      secrets.googleApplicationCredentials)
  ) {
    return {
      configured: true,
      mode: "google_sheets_api",
      spreadsheetId: secrets.googleSheetsSpreadsheetId,
    };
  }
  return {
    configured: false,
    mode: "local_csv_sheet",
    spreadsheetId: null,
  };
}

export async function appendConsultationToSheet(
  record: StoredConsultationRecord
): Promise<{
  synced: boolean;
  mode: SheetSyncMode;
  csvPath: string;
  error?: string;
}> {
  // Always keep a clean spreadsheet-compatible CSV log locally as backup
  appendLocalCsvRow(record);

  const secrets = getServerSecrets();
  const rowValues = buildRowValues(record);

  // Option 1: Simple Google Apps Script Webhook (zero OAuth complexity)
  if (secrets.googleSheetsWebhookUrl) {
    try {
      const res = await fetch(secrets.googleSheetsWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headers: SHEET_HEADERS,
          row: rowValues,
          record,
        }),
      });
      if (!res.ok) {
        throw new Error(`Webhook HTTP ${res.status}`);
      }
      return {
        synced: true,
        mode: "google_apps_script_webhook",
        csvPath: "/client-vault/consultations-sheet.csv",
      };
    } catch (err) {
      return {
        synced: false,
        mode: "google_apps_script_webhook",
        csvPath: "/client-vault/consultations-sheet.csv",
        error: err instanceof Error ? err.message : "Sheet webhook failed",
      };
    }
  }

  // Option 2: Direct Google Sheets API v4 via Service Account
  if (
    secrets.googleSheetsSpreadsheetId &&
    ((secrets.gcsClientEmail && secrets.gcsPrivateKey) ||
      secrets.googleApplicationCredentials)
  ) {
    try {
      const auth = new GoogleAuth({
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
        ...(secrets.gcsClientEmail && secrets.gcsPrivateKey
          ? {
              credentials: {
                client_email: secrets.gcsClientEmail,
                private_key: secrets.gcsPrivateKey,
              },
            }
          : { keyFilename: secrets.googleApplicationCredentials }),
      });

      const client = await auth.getClient();
      const tokenRes = await client.getAccessToken();
      const accessToken = tokenRes.token;
      if (!accessToken) {
        throw new Error("Could not obtain Google Sheets access token");
      }

      const range = encodeURIComponent(`${secrets.googleSheetsTabName}!A1`);
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${secrets.googleSheetsSpreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

      const apiRes = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values: [rowValues],
        }),
      });

      if (!apiRes.ok) {
        const errText = await apiRes.text();
        throw new Error(`Sheets API ${apiRes.status}: ${errText.slice(0, 160)}`);
      }

      return {
        synced: true,
        mode: "google_sheets_api",
        csvPath: "/client-vault/consultations-sheet.csv",
      };
    } catch (err) {
      return {
        synced: false,
        mode: "google_sheets_api",
        csvPath: "/client-vault/consultations-sheet.csv",
        error: err instanceof Error ? err.message : "Sheets API error",
      };
    }
  }

  return {
    synced: true,
    mode: "local_csv_sheet",
    csvPath: "/client-vault/consultations-sheet.csv",
  };
}

export function readLocalCsvSheet(): string {
  if (!fs.existsSync(LOCAL_CSV_PATH)) {
    return SHEET_HEADERS.map(escapeCsvCell).join(",") + "\n";
  }
  return fs.readFileSync(LOCAL_CSV_PATH, "utf8");
}
