import { NextResponse } from "next/server";
import { readLocalCsvSheet } from "@/server/google-sheets";

export async function GET() {
  const csv = readLocalCsvSheet();
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="dr-nancy-clients-sheet.csv"',
    },
  });
}
