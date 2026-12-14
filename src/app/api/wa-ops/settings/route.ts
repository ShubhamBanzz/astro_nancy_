import { NextRequest, NextResponse } from "next/server";
import {
  readWaOpsDb,
  recalculateTicketTotals,
  writeWaOpsDb,
} from "@/server/wa-ops/store";

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      businessName?: string;
      ownerName?: string;
      whatsappDisplayNumber?: string;
      upiVpa?: string;
      gstin?: string;
      stateName?: string;
      defaultAdvancePercent?: number;
      gstEnabled?: boolean;
      invoicePrefix?: string;
    };

    const db = readWaOpsDb();
    db.merchant = {
      ...db.merchant,
      ...(body.businessName !== undefined && {
        businessName: body.businessName.trim() || db.merchant.businessName,
      }),
      ...(body.ownerName !== undefined && {
        ownerName: body.ownerName.trim() || db.merchant.ownerName,
      }),
      ...(body.whatsappDisplayNumber !== undefined && {
        whatsappDisplayNumber: body.whatsappDisplayNumber.trim(),
      }),
      ...(body.upiVpa !== undefined && {
        upiVpa: body.upiVpa.trim() || db.merchant.upiVpa,
      }),
      ...(body.gstin !== undefined && { gstin: body.gstin.trim() }),
      ...(body.stateName !== undefined && { stateName: body.stateName.trim() }),
      ...(body.defaultAdvancePercent !== undefined && {
        defaultAdvancePercent: Math.min(
          100,
          Math.max(0, Number(body.defaultAdvancePercent)),
        ),
      }),
      ...(body.gstEnabled !== undefined && { gstEnabled: body.gstEnabled }),
      ...(body.invoicePrefix !== undefined && {
        invoicePrefix: body.invoicePrefix.trim() || db.merchant.invoicePrefix,
      }),
    };

    // Recalculate open non-invoiced tickets when GST toggle changes
    db.tickets = db.tickets.map((t) =>
      t.stage === "delivered_invoiced"
        ? t
        : recalculateTicketTotals(t, db.merchant.gstEnabled),
    );

    writeWaOpsDb(db);
    return NextResponse.json({ merchant: db.merchant, tickets: db.tickets });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed saving settings" },
      { status: 500 },
    );
  }
}
