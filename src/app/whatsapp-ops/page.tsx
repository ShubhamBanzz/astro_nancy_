import type { Metadata } from "next";
import { WaOpsWorkspace } from "@/components/wa-ops/WaOpsWorkspace";

export const metadata: Metadata = {
  title: "WhatsApp Ops OS — AI Order Kanban, UPI Payments & GST Invoicing",
  description:
    "Turn WhatsApp text, voice notes, images, and videos into structured Kanban tickets with automated UPI advance/balance collection and GST invoicing.",
};

export default function WhatsAppOpsPage() {
  return <WaOpsWorkspace />;
}
