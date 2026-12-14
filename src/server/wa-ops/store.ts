import fs from "node:fs";
import path from "node:path";
import type {
  MerchantSettings,
  OrderLineItem,
  OrderTicket,
  WaOpsDatabase,
} from "@/types/wa-ops";

const DB_FILE_PATH = path.join(process.cwd(), ".wa-ops-db.json");

export function recalculateTicketTotals(
  ticket: OrderTicket,
  gstEnabled: boolean,
): OrderTicket {
  let subtotal = 0;
  let taxTotal = 0;

  for (const item of ticket.items) {
    const lineNet = item.qty * item.unitPrice;
    const lineTax = gstEnabled ? (lineNet * item.gstRate) / 100 : 0;
    subtotal += lineNet;
    taxTotal += lineTax;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  taxTotal = Math.round(taxTotal * 100) / 100;
  const grandTotal = Math.round((subtotal + taxTotal) * 100) / 100;

  const paidPayments = ticket.payments.filter((p) => p.status === "paid");
  const amountPaid =
    Math.round(paidPayments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
  const advanceAmount =
    Math.round(((grandTotal * ticket.advancePercent) / 100) * 100) / 100;
  const balanceDue = Math.max(
    0,
    Math.round((grandTotal - amountPaid) * 100) / 100,
  );

  return {
    ...ticket,
    subtotal,
    taxTotal,
    grandTotal,
    advanceAmount,
    amountPaid,
    balanceDue,
  };
}

function buildSeedData(): WaOpsDatabase {
  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();
  const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();

  const merchant: MerchantSettings = {
    businessName: "Shree Ganesh Traders & Custom Supplies",
    ownerName: "Vikram Aggarwal",
    whatsappDisplayNumber: "+91 98110 45210",
    upiVpa: "shreeganesh.biz@okicici",
    gstin: "07AABCS1429B1Z5",
    stateName: "Delhi",
    defaultAdvancePercent: 40,
    gstEnabled: true,
    invoicePrefix: "SGT-26",
    nextInvoiceSeq: 104,
    nextTicketSeq: 1046,
  };

  const t1: OrderTicket = recalculateTicketTotals(
    {
      id: "tkt_1041",
      ticketNumber: "ORD-1041",
      stage: "ai_draft",
      customerName: "Ananya Verma (Blossom Events)",
      customerPhone: "+91 98712 33401",
      deliveryAddress: "B-42, Lajpat Nagar II, New Delhi 110024",
      requestedDeliveryDate: "Tomorrow, 5:00 PM",
      languageDetected: "Hinglish (Voice + Photo)",
      aiSummary:
        "Needs 25 Gold Brass Diya Hampers & 10 Velvet Gift Boxes by tomorrow 5 PM. Confirm ribbon color (maroon vs gold) from photo.",
      aiTranscriptOrOcr:
        '[Voice Note 0:38 - Hinglish]: "Bhaiya kal shaam 5 baje tak Lajpat Nagar pe 25 brass diya hamper aur 10 velvet box chahiye. Photo bheji hai, ribbon gold kar dena agar stock mein ho, urgent hai advance abhi bhej dungi."\n[Image OCR/Vision]: Custom gift box sample photo with maroon/gold satin ribbon.',
      aiConfidence: 0.94,
      sourceChannels: ["audio", "image", "text"],
      items: [
        {
          id: "itm_1",
          name: "Gold Brass Diya Hamper (Set of 2)",
          qty: 25,
          unit: "pcs",
          unitPrice: 480,
          gstRate: 12,
          confidence: "high",
        },
        {
          id: "itm_2",
          name: "Velvet Rigid Gift Box (Medium)",
          qty: 10,
          unit: "pcs",
          unitPrice: 220,
          gstRate: 18,
          confidence: "medium",
          note: "Confirm gold vs maroon ribbon availability",
        },
      ],
      attachments: [
        {
          id: "att_1",
          type: "audio",
          fileName: "ananya_voice_order.ogg",
          mimeType: "audio/ogg",
          durationSec: 38,
          aiNotes: "Hinglish voice note transcribed & translated automatically",
        },
        {
          id: "att_2",
          type: "image",
          fileName: "ribbon_sample_photo.png",
          mimeType: "image/png",
          caption: "Reference gift box & gold ribbon",
          aiNotes: "Detected velvet box packaging with gold satin ribbon",
        },
      ],
      messages: [
        {
          id: "msg_1",
          direction: "inbound",
          kind: "customer_message",
          mediaType: "audio",
          text: '🎤 Voice Note (0:38): "Bhaiya kal shaam 5 baje tak Lajpat Nagar pe 25 brass diya hamper aur 10 velvet box chahiye..."',
          timestamp: minsAgo(14),
        },
        {
          id: "msg_2",
          direction: "inbound",
          kind: "customer_message",
          mediaType: "image",
          text: "📷 Photo attached: ribbon_sample_photo.png — Please keep gold ribbon!",
          timestamp: minsAgo(13),
        },
      ],
      payments: [],
      advancePercent: 40,
      advanceAmount: 0,
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      amountPaid: 0,
      balanceDue: 0,
      createdAt: minsAgo(14),
      updatedAt: minsAgo(13),
      lastCustomerInboundAt: minsAgo(13),
    },
    merchant.gstEnabled,
  );

  const t2: OrderTicket = recalculateTicketTotals(
    {
      id: "tkt_1042",
      ticketNumber: "ORD-1042",
      stage: "ai_draft",
      customerName: "Sharma Electricals & Hardware",
      customerPhone: "+91 99104 88219",
      customerGstin: "07AAECS9921K1Z8",
      deliveryAddress: "Shop 14, Bhagirath Place, Chandni Chowk, Delhi",
      requestedDeliveryDate: "Today Evening",
      languageDetected: "Handwritten Hindi/English Parchi",
      aiSummary:
        "B2B handwritten list (parchi) for 40 MCB switches, 15 LED flood lights, and 6 copper cable coils. GST bill requested.",
      aiTranscriptOrOcr:
        "[Image OCR - Handwritten Parchi]:\n1) Havells 32A MCB - 40 nos\n2) 50W IP66 Flood Light - 15 nos\n3) 2.5mm FR Copper Wire Coil (90m) - 6 coils\nNote: GST bill banwana hai.",
      aiConfidence: 0.89,
      sourceChannels: ["image", "text"],
      items: [
        {
          id: "itm_3",
          name: "Havells 32A SP MCB Switch",
          qty: 40,
          unit: "pcs",
          unitPrice: 185,
          gstRate: 18,
          confidence: "high",
        },
        {
          id: "itm_4",
          name: "50W IP66 LED Flood Light",
          qty: 15,
          unit: "pcs",
          unitPrice: 620,
          gstRate: 18,
          confidence: "high",
        },
        {
          id: "itm_5",
          name: "2.5mm FR Copper Cable (90m Coil)",
          qty: 6,
          unit: "coils",
          unitPrice: 2150,
          gstRate: 18,
          confidence: "medium",
          note: "Verify red/black color split with customer",
        },
      ],
      attachments: [
        {
          id: "att_3",
          type: "image",
          fileName: "handwritten_parchi_sharma.jpg",
          mimeType: "image/jpeg",
          caption: "Handwritten order slip",
          aiNotes: "OCR extracted 3 line items with quantities",
        },
      ],
      messages: [
        {
          id: "msg_3",
          direction: "inbound",
          kind: "customer_message",
          mediaType: "image",
          text: "📷 Handwritten Parchi photo + 'Bhaiya jaldi rate bhej do, transport wala khada hai'",
          timestamp: minsAgo(28),
        },
      ],
      payments: [],
      advancePercent: 50,
      advanceAmount: 0,
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      amountPaid: 0,
      balanceDue: 0,
      createdAt: minsAgo(28),
      updatedAt: minsAgo(28),
      lastCustomerInboundAt: minsAgo(28),
    },
    merchant.gstEnabled,
  );

  const t3UpiAmount = 5428;
  const t3: OrderTicket = recalculateTicketTotals(
    {
      id: "tkt_1043",
      ticketNumber: "ORD-1043",
      stage: "advance_requested",
      customerName: "Ritu Kapoor",
      customerPhone: "+91 98201 77412",
      deliveryAddress: "Tower 4, Flat 902, DLF Phase 5, Gurugram",
      requestedDeliveryDate: "Day after tomorrow",
      languageDetected: "English + Video Clip",
      aiSummary:
        "2-Tier Belgian Truffle Custom Cake (3 kg) + 30 Macaron Favors based on reference video clip. 40% advance UPI link pushed.",
      aiTranscriptOrOcr:
        '[Video 0:18 Analysis]: Rotating cake display showing white buttercream finish with gold leaf accents.\n[Text]: "Need same design as video for Saturday, 3kg eggless Belgian truffle + 30 macarons."',
      aiConfidence: 0.96,
      sourceChannels: ["video", "text"],
      items: [
        {
          id: "itm_6",
          name: "Custom 2-Tier Eggless Belgian Truffle Cake",
          qty: 3,
          unit: "kg",
          unitPrice: 2400,
          gstRate: 18,
          confidence: "high",
        },
        {
          id: "itm_7",
          name: "Assorted French Macarons (Gift Box)",
          qty: 30,
          unit: "pcs",
          unitPrice: 140,
          gstRate: 18,
          confidence: "high",
        },
      ],
      attachments: [
        {
          id: "att_4",
          type: "video",
          fileName: "cake_design_reference.mp4",
          mimeType: "video/mp4",
          durationSec: 18,
          aiNotes: "Keyframes extracted: 2-tier white textured finish + gold leaf",
        },
      ],
      messages: [
        {
          id: "msg_4",
          direction: "inbound",
          kind: "customer_message",
          mediaType: "video",
          text: "🎥 Video (0:18): Need same design for Saturday, 3kg eggless Belgian truffle + 30 macarons.",
          timestamp: hoursAgo(2),
        },
        {
          id: "msg_5",
          direction: "outbound",
          kind: "upi_request",
          text: `🔔 Advance UPI Request Sent: ₹${t3UpiAmount.toLocaleString("en-IN")} (40% of ₹13,452) via upi://pay?pa=shreeganesh.biz@okicici&am=${t3UpiAmount}`,
          timestamp: hoursAgo(1.5),
        },
      ],
      payments: [
        {
          id: "pay_1",
          ticketId: "tkt_1043",
          type: "advance",
          amount: t3UpiAmount,
          status: "pending",
          method: "upi_link",
          upiUri: `upi://pay?pa=shreeganesh.biz@okicici&pn=Shree%20Ganesh%20Traders&am=${t3UpiAmount}&cu=INR&tn=ORD-1043%20Advance`,
          referenceId: "UPI-ADV-1043",
          createdAt: hoursAgo(1.5),
        },
      ],
      advancePercent: 40,
      advanceAmount: 0,
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      amountPaid: 0,
      balanceDue: 0,
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(1.5),
      lastCustomerInboundAt: hoursAgo(2),
    },
    merchant.gstEnabled,
  );

  const t4: OrderTicket = recalculateTicketTotals(
    {
      id: "tkt_1044",
      ticketNumber: "ORD-1044",
      stage: "in_progress",
      customerName: "Mehta Auto Spares",
      customerPhone: "+91 97115 60902",
      customerGstin: "07AABFM4520Q1Z1",
      deliveryAddress: "Plot 21, Kashmere Gate Auto Market, Delhi",
      requestedDeliveryDate: "Today, 6:30 PM",
      languageDetected: "Hindi Voice Note",
      aiSummary:
        "12 Clutch Plate Kits + 24 Synthetic Oil Bottles. 40% advance (₹8,779.20) verified via UPI webhook; packing in progress.",
      aiTranscriptOrOcr:
        '[Voice Note 0:24 - Hindi]: "Vikram ji 12 clutch plate set aur 24 litre synthetic oil bhej dena aaj shaam tak. Advance UPI kar raha hun."',
      aiConfidence: 0.95,
      sourceChannels: ["audio"],
      items: [
        {
          id: "itm_8",
          name: "OEM Clutch Plate Assembly Kit",
          qty: 12,
          unit: "sets",
          unitPrice: 1150,
          gstRate: 18,
          confidence: "high",
        },
        {
          id: "itm_9",
          name: "5W-30 Synthetic Engine Oil (1L)",
          qty: 24,
          unit: "bottles",
          unitPrice: 200,
          gstRate: 18,
          confidence: "high",
        },
      ],
      attachments: [
        {
          id: "att_5",
          type: "audio",
          fileName: "mehta_auto_voice.ogg",
          mimeType: "audio/ogg",
          durationSec: 24,
        },
      ],
      messages: [
        {
          id: "msg_6",
          direction: "inbound",
          kind: "customer_message",
          mediaType: "audio",
          text: '🎤 Voice Note (0:24): "Vikram ji 12 clutch plate set aur 24 litre synthetic oil bhej dena aaj shaam tak."',
          timestamp: hoursAgo(4),
        },
        {
          id: "msg_7",
          direction: "inbound",
          kind: "payment_receipt",
          text: "✅ UPI Payment Captured (Webhook): ₹8,779.20 received (Ref: UTR4329812041)",
          timestamp: hoursAgo(3.2),
        },
      ],
      payments: [
        {
          id: "pay_2",
          ticketId: "tkt_1044",
          type: "advance",
          amount: 8779.2,
          status: "paid",
          method: "upi_link",
          upiUri:
            "upi://pay?pa=shreeganesh.biz@okicici&pn=Shree%20Ganesh%20Traders&am=8779.20&cu=INR&tn=ORD-1044%20Advance",
          referenceId: "UTR4329812041",
          createdAt: hoursAgo(3.5),
          paidAt: hoursAgo(3.2),
        },
      ],
      advancePercent: 40,
      advanceAmount: 0,
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      amountPaid: 0,
      balanceDue: 0,
      createdAt: hoursAgo(4),
      updatedAt: hoursAgo(3.2),
      lastCustomerInboundAt: hoursAgo(4),
    },
    merchant.gstEnabled,
  );

  const t5: OrderTicket = recalculateTicketTotals(
    {
      id: "tkt_1045",
      ticketNumber: "ORD-1045",
      stage: "out_for_delivery",
      customerName: "Kiran Boutique & Studio",
      customerPhone: "+91 98182 11904",
      deliveryAddress: "M-18, Greater Kailash Part 1, New Delhi",
      requestedDeliveryDate: "Today",
      languageDetected: "English + Photo",
      aiSummary:
        "50 Printed Kraft Packaging Bags + 200 Logo Stickers. Full ₹4,720 paid via UPI; Porter rider Raju en route.",
      aiTranscriptOrOcr:
        '[Text + Image]: "Attached our boutique logo PNG, need 50 kraft bags and 200 gold foil stickers today."',
      aiConfidence: 0.97,
      sourceChannels: ["image", "text"],
      items: [
        {
          id: "itm_10",
          name: "Custom Printed Kraft Carry Bag",
          qty: 50,
          unit: "pcs",
          unitPrice: 48,
          gstRate: 18,
          confidence: "high",
        },
        {
          id: "itm_11",
          name: "Gold Foil Die-Cut Logo Stickers",
          qty: 200,
          unit: "pcs",
          unitPrice: 8,
          gstRate: 18,
          confidence: "high",
        },
      ],
      attachments: [
        {
          id: "att_6",
          type: "image",
          fileName: "kiran_boutique_logo.png",
          mimeType: "image/png",
        },
      ],
      messages: [
        {
          id: "msg_8",
          direction: "inbound",
          kind: "customer_message",
          text: "Need 50 kraft bags & 200 gold foil stickers today.",
          timestamp: hoursAgo(6),
        },
        {
          id: "msg_9",
          direction: "outbound",
          kind: "delivery_update",
          text: "🚚 Dispatched via Porter Two-Wheeler (Rider: Raju • Tracking: PRT-88412). Click 'Mark Delivered' on drop-off to auto-issue invoice.",
          timestamp: hoursAgo(1),
        },
      ],
      payments: [
        {
          id: "pay_3",
          ticketId: "tkt_1045",
          type: "advance",
          amount: 1888,
          status: "paid",
          method: "upi_link",
          upiUri:
            "upi://pay?pa=shreeganesh.biz@okicici&pn=Shree%20Ganesh%20Traders&am=1888&cu=INR&tn=ORD-1045%20Advance",
          referenceId: "UTR7719201188",
          createdAt: hoursAgo(5.5),
          paidAt: hoursAgo(5.4),
        },
        {
          id: "pay_4",
          ticketId: "tkt_1045",
          type: "balance",
          amount: 2832,
          status: "paid",
          method: "upi_link",
          upiUri:
            "upi://pay?pa=shreeganesh.biz@okicici&pn=Shree%20Ganesh%20Traders&am=2832&cu=INR&tn=ORD-1045%20Balance",
          referenceId: "UTR7719209944",
          createdAt: hoursAgo(1.5),
          paidAt: hoursAgo(1.3),
        },
      ],
      advancePercent: 40,
      advanceAmount: 0,
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      amountPaid: 0,
      balanceDue: 0,
      deliveryPartner: "Porter (Rider: Raju)",
      trackingCode: "PRT-88412",
      createdAt: hoursAgo(6),
      updatedAt: hoursAgo(1),
      lastCustomerInboundAt: hoursAgo(5),
    },
    merchant.gstEnabled,
  );

  const t0Items: OrderLineItem[] = [
    {
      id: "itm_12",
      name: "Thermal Shipping Labels (4x6 Roll)",
      qty: 20,
      unit: "rolls",
      unitPrice: 280,
      gstRate: 18,
      confidence: "high",
    },
  ];
  const t0: OrderTicket = recalculateTicketTotals(
    {
      id: "tkt_1040",
      ticketNumber: "ORD-1040",
      stage: "delivered_invoiced",
      customerName: "UrbanSpice D2C Kitchen",
      customerPhone: "+91 98103 55210",
      customerGstin: "07AADCU8812L1Z3",
      deliveryAddress: "Okhla Industrial Area Phase 3, New Delhi",
      requestedDeliveryDate: "Delivered Yesterday",
      languageDetected: "English Text",
      aiSummary:
        "20 Thermal Label Rolls delivered & paid in full (₹6,608). GST Invoice SGT-26/0103 stored in Accounts and sent on WhatsApp.",
      aiTranscriptOrOcr:
        '[Text]: "Repeat order of 20 thermal label rolls 4x6, same Okhla warehouse."',
      aiConfidence: 0.99,
      sourceChannels: ["text"],
      items: t0Items,
      attachments: [],
      messages: [
        {
          id: "msg_10",
          direction: "inbound",
          kind: "customer_message",
          text: "Repeat order of 20 thermal label rolls 4x6, same Okhla warehouse.",
          timestamp: hoursAgo(22),
        },
        {
          id: "msg_11",
          direction: "outbound",
          kind: "invoice_pdf",
          text: "📄 GST Invoice SGT-26/0103 (₹6,608.00) generated, posted to Accounts, and PDF copy delivered to customer on WhatsApp.",
          timestamp: hoursAgo(16),
        },
      ],
      payments: [
        {
          id: "pay_0",
          ticketId: "tkt_1040",
          type: "full",
          amount: 6608,
          status: "paid",
          method: "upi_link",
          upiUri:
            "upi://pay?pa=shreeganesh.biz@okicici&pn=Shree%20Ganesh%20Traders&am=6608&cu=INR&tn=ORD-1040%20Full",
          referenceId: "UTR6610293847",
          createdAt: hoursAgo(20),
          paidAt: hoursAgo(19),
        },
      ],
      advancePercent: 40,
      advanceAmount: 0,
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      amountPaid: 0,
      balanceDue: 0,
      deliveryPartner: "Self Rider (Mohan)",
      trackingCode: "DEL-1040",
      invoiceId: "inv_103",
      invoiceNumber: "SGT-26/0103",
      createdAt: hoursAgo(22),
      updatedAt: hoursAgo(16),
      lastCustomerInboundAt: hoursAgo(22),
    },
    merchant.gstEnabled,
  );

  return {
    merchant,
    tickets: [t1, t2, t3, t4, t5, t0],
    invoices: [
      {
        id: "inv_103",
        invoiceNumber: "SGT-26/0103",
        ticketId: "tkt_1040",
        ticketNumber: "ORD-1040",
        customerName: "UrbanSpice D2C Kitchen",
        customerPhone: "+91 98103 55210",
        customerGstin: "07AADCU8812L1Z3",
        deliveryAddress: "Okhla Industrial Area Phase 3, New Delhi",
        items: t0Items,
        subtotal: 5600,
        cgstAmount: 504,
        sgstAmount: 504,
        igstAmount: 0,
        totalTax: 1008,
        grandTotal: 6608,
        amountPaid: 6608,
        issuedAt: hoursAgo(16),
        sentToWhatsAppAt: hoursAgo(16),
        postedToAccounts: true,
      },
    ],
    ledger: [
      {
        id: "led_1",
        date: hoursAgo(19),
        type: "balance_receipt",
        ticketNumber: "ORD-1040",
        partyName: "UrbanSpice D2C Kitchen",
        debit: 0,
        credit: 6608,
        taxComponent: 0,
        mode: "UPI (UTR6610293847)",
        notes: "Full payment received via UPI link",
      },
      {
        id: "led_2",
        date: hoursAgo(16),
        type: "sales_invoice",
        ticketNumber: "ORD-1040",
        invoiceNumber: "SGT-26/0103",
        partyName: "UrbanSpice D2C Kitchen",
        debit: 6608,
        credit: 0,
        taxComponent: 1008,
        mode: "GST Tax Invoice",
        notes: "Auto-generated on delivery & sent via WhatsApp",
      },
      {
        id: "led_3",
        date: hoursAgo(5.4),
        type: "advance_receipt",
        ticketNumber: "ORD-1045",
        partyName: "Kiran Boutique & Studio",
        debit: 0,
        credit: 1888,
        taxComponent: 0,
        mode: "UPI (UTR7719201188)",
        notes: "40% advance payment captured",
      },
      {
        id: "led_4",
        date: hoursAgo(3.2),
        type: "advance_receipt",
        ticketNumber: "ORD-1044",
        partyName: "Mehta Auto Spares",
        debit: 0,
        credit: 8779.2,
        taxComponent: 0,
        mode: "UPI (UTR4329812041)",
        notes: "40% advance payment captured",
      },
      {
        id: "led_5",
        date: hoursAgo(1.3),
        type: "balance_receipt",
        ticketNumber: "ORD-1045",
        partyName: "Kiran Boutique & Studio",
        debit: 0,
        credit: 2832,
        taxComponent: 0,
        mode: "UPI (UTR7719209944)",
        notes: "60% final balance payment captured",
      },
    ],
  };
}

export function readWaOpsDb(): WaOpsDatabase {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, "utf8");
      const parsed = JSON.parse(raw) as WaOpsDatabase;
      if (parsed && Array.isArray(parsed.tickets) && parsed.merchant) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("[wa-ops/store] Failed to read DB, re-seeding:", err);
  }
  const seeded = buildSeedData();
  writeWaOpsDb(seeded);
  return seeded;
}

export function writeWaOpsDb(db: WaOpsDatabase): void {
  const tmpPath = `${DB_FILE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_FILE_PATH);
}

export function resetWaOpsDb(): WaOpsDatabase {
  const seeded = buildSeedData();
  writeWaOpsDb(seeded);
  return seeded;
}
