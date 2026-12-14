import { NextRequest, NextResponse } from "next/server";
import { readWaOpsDb, writeWaOpsDb } from "@/server/wa-ops/store";
import {
  applyTicketAction,
  type TicketActionPayload,
} from "@/server/wa-ops/ticket-service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as TicketActionPayload;
    const updated = await applyTicketAction(id, body);
    const db = readWaOpsDb();
    return NextResponse.json({
      ticket: updated,
      invoices: db.invoices,
      ledger: db.ledger,
      merchant: db.merchant,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed updating ticket";
    return NextResponse.json(
      { error: msg },
      { status: msg === "Ticket not found" ? 404 : 500 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const db = readWaOpsDb();
  const nextTickets = db.tickets.filter((t) => t.id !== id);
  if (nextTickets.length === db.tickets.length) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }
  db.tickets = nextTickets;
  writeWaOpsDb(db);
  return NextResponse.json({ deleted: true });
}
