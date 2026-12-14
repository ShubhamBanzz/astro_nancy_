import type {
  BusinessType,
  SiteLanguageChoice,
  SurveyData,
  UiLanguage,
  VisualMoodId,
} from "@/types/models";

export interface BusinessTypeOption {
  value: BusinessType;
  label: Record<UiLanguage, string>;
  description: Record<UiLanguage, string>;
}

export const BUSINESS_TYPE_OPTIONS: BusinessTypeOption[] = [
  {
    value: "manufacturer",
    label: { en: "Manufacturer", hi: "निर्माता (Manufacturer)" },
    description: {
      en: "Factory, fabrication, OEM or production unit",
      hi: "फ़ैक्टरी, निर्माण या उत्पादन इकाई",
    },
  },
  {
    value: "importer",
    label: { en: "Importer / Exporter", hi: "आयातक / निर्यातक" },
    description: {
      en: "Cross-border sourcing, bulk import & export",
      hi: "विदेशी व्यापार, थोक आयात और निर्यात",
    },
  },
  {
    value: "trader",
    label: { en: "Trader / Wholesaler", hi: "थोक व्यापारी / डीलर" },
    description: {
      en: "B2B distribution, stockist, mandi or dealer",
      hi: "थोक बिक्री, स्टॉकिस्ट या डीलरशिप",
    },
  },
  {
    value: "retailer",
    label: { en: "Shop / Retailer", hi: "दुकान / रिटेलर" },
    description: {
      en: "Showroom, local store or direct-to-consumer shop",
      hi: "शोरूम, स्थानीय दुकान या रिटेल स्टोर",
    },
  },
  {
    value: "service",
    label: { en: "Service Firm", hi: "सेवा प्रदाता (Service)" },
    description: {
      en: "Repair, logistics, contractor, clinic or agency",
      hi: "रिपेयर, ट्रांसपोर्ट, ठेकेदार, क्लिनिक या एजेंसी",
    },
  },
];

export interface UspChipOption {
  id: string;
  label: Record<UiLanguage, string>;
}

export const USP_CHIP_OPTIONS: UspChipOption[] = [
  { id: "direct_factory", label: { en: "Direct Factory Pricing", hi: "सीधे फ़ैक्टरी रेट" } },
  { id: "gst_billing", label: { en: "100% GST Billing", hi: "पक्का GST बिल" } },
  { id: "pan_india", label: { en: "Pan-India Delivery", hi: "पूरे भारत में डिलीवरी" } },
  { id: "same_day", label: { en: "Same-Day Dispatch", hi: "उसी दिन डिस्पैच" } },
  { id: "bulk_stock", label: { en: "Ready Bulk Stock", hi: "थोक स्टॉक हमेशा तैयार" } },
  { id: "custom_sizes", label: { en: "Custom Sizes & Orders", hi: "कस्टम साइज़ उपलब्ध" } },
  { id: "quality_tested", label: { en: "Lab / Mill Test Certified", hi: "क्वालिटी टेस्ट सर्टिफाइड" } },
  { id: "export_grade", label: { en: "Export-Grade Packaging", hi: "एक्सपोर्ट क्वालिटी पैकिंग" } },
  { id: "transparent_weight", label: { en: "Guaranteed Exact Weight", hi: "सही वज़न की गारंटी" } },
  { id: "upi_credit", label: { en: "UPI, NEFT & RTGS Accepted", hi: "UPI, NEFT और RTGS सुविधा" } },
];

export interface VisualMoodOption {
  id: VisualMoodId;
  name: Record<UiLanguage, string>;
  subtitle: Record<UiLanguage, string>;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
  };
}

export const VISUAL_MOOD_OPTIONS: VisualMoodOption[] = [
  {
    id: "industrial_steel",
    name: { en: "Industrial Steel & Bold", hi: "इंडस्ट्रियल स्टील और दमदार" },
    subtitle: {
      en: "High-contrast slate & amber for steel, machinery, hardware",
      hi: "स्टील, मशीनरी और हार्डवेयर के लिए दमदार लुक",
    },
    palette: {
      primary: "#0F172A",
      secondary: "#334155",
      accent: "#EA580C",
      background: "#F8FAFC",
      surface: "#FFFFFF",
    },
  },
  {
    id: "warm_heritage",
    name: { en: "Warm Heritage & Craft", hi: "पारंपरिक और भरोसेमंद" },
    subtitle: {
      en: "Rich maroon & gold for textiles, jewellery, handicrafts, spices",
      hi: "कपड़ा, मसाले, हस्तशिल्प और ज्वेलरी के लिए",
    },
    palette: {
      primary: "#7C2D12",
      secondary: "#9A3412",
      accent: "#D97706",
      background: "#FFFBEB",
      surface: "#FFFFFF",
    },
  },
  {
    id: "clean_corporate",
    name: { en: "Clean Modern Corporate", hi: "आधुनिक कॉर्पोरेट" },
    subtitle: {
      en: "Crisp royal blue & white for B2B importers, electronics, IT",
      hi: "B2B इम्पोर्टर, इलेक्ट्रॉनिक्स और सेवाओं के लिए",
    },
    palette: {
      primary: "#1E3A8A",
      secondary: "#1D4ED8",
      accent: "#0EA5E9",
      background: "#F1F5F9",
      surface: "#FFFFFF",
    },
  },
  {
    id: "vibrant_bazaar",
    name: { en: "Vibrant Retail & Bazaar", hi: "आकर्षक रिटेल बाज़ार" },
    subtitle: {
      en: "Energetic indigo & coral for showrooms, FMCG & local retail",
      hi: "शोरूम, FMCG और लोकल दुकानों के लिए",
    },
    palette: {
      primary: "#4338CA",
      secondary: "#6D28D9",
      accent: "#F43F5E",
      background: "#FAF5FF",
      surface: "#FFFFFF",
    },
  },
  {
    id: "trust_service",
    name: { en: "Trustworthy Service & Care", hi: "सेवा और विश्वास" },
    subtitle: {
      en: "Calm teal & navy for clinics, logistics, repair & consulting",
      hi: "क्लिनिक, ट्रांसपोर्ट, रिपेयर और कंसल्टिंग के लिए",
    },
    palette: {
      primary: "#0F766E",
      secondary: "#115E59",
      accent: "#0284C7",
      background: "#F0FDFA",
      surface: "#FFFFFF",
    },
  },
  {
    id: "earthy_agro",
    name: { en: "Earthy Organic & Agro", hi: "प्राकृतिक और कृषि" },
    subtitle: {
      en: "Fresh forest green & harvest tones for agro, food & timber",
      hi: "कृषि, अनाज, फ़ूड और लकड़ी व्यापार के लिए",
    },
    palette: {
      primary: "#14532D",
      secondary: "#166534",
      accent: "#CA8A04",
      background: "#F7FEE7",
      surface: "#FFFFFF",
    },
  },
];

export const WEBSITE_LANGUAGE_OPTIONS: Array<{
  value: SiteLanguageChoice;
  label: Record<UiLanguage, string>;
  hint: Record<UiLanguage, string>;
}> = [
  {
    value: "both",
    label: { en: "Both English & Hindi", hi: "अंग्रेज़ी और हिंदी दोनों" },
    hint: {
      en: "Recommended: visitors can switch between English and Hindi",
      hi: "अनुशंसित: ग्राहक भाषा बदल सकते हैं",
    },
  },
  {
    value: "en",
    label: { en: "English Only", hi: "केवल अंग्रेज़ी" },
    hint: {
      en: "Best for pan-India B2B & export buyers",
      hi: "पूरे भारत और एक्सपोर्ट ग्राहकों के लिए",
    },
  },
  {
    value: "hi",
    label: { en: "Hindi Only (हिंदी)", hi: "केवल हिंदी" },
    hint: {
      en: "Best for local regional buyers",
      hi: "स्थानीय ग्राहकों के लिए सरल और स्पष्ट",
    },
  },
];

export function createEmptySurveyData(): SurveyData {
  return {
    businessName: "",
    ownerName: "",
    businessType: "trader",
    products: [
      {
        id: "prod_1",
        name: "",
        description: "",
        priceInr: "",
        priceOnRequest: true,
        photo: null,
      },
    ],
    uspChips: [],
    customUsps: [],
    city: "",
    fullAddress: "",
    googleMapsLink: "",
    serviceAreas: [],
    phone: "",
    whatsapp: "",
    whatsappSameAsPhone: true,
    email: "",
    instagramHandle: "",
    facebookPage: "",
    gstin: "",
    iecCode: "",
    certifications: [],
    yearEstablished: "",
    minimumOrderQuantity: "",
    logo: null,
    photos: [],
    cataloguePdf: null,
    visualMood: "industrial_steel",
    preferredPrimaryColor: "#0F172A",
    preferredAccentColor: "#EA580C",
    websiteLanguage: "both",
    preferredDomains: ["", "", ""],
  };
}

/**
 * Seed / Demo Data: "Shree Ganesh Steel Traders, Hisar"
 * Realistically populated Indian SMB steel trader survey for instant testing.
 */
export const SEED_SURVEY_SHREE_GANESH_STEEL: SurveyData = {
  businessName: "Shree Ganesh Steel Traders",
  ownerName: "Rajesh Bansal",
  businessType: "trader",
  products: [
    {
      id: "seed_prod_1",
      name: "Fe-550D TMT Sariya Bars (8mm – 32mm)",
      description:
        "Earthquake-resistant high-ductility TMT bars for residential & commercial RCC construction. Mill test certificate supplied with every lot.",
      priceInr: "58500",
      priceOnRequest: false,
      photo: null,
    },
    {
      id: "seed_prod_2",
      name: "MS ERW Square & Rectangular Pipes",
      description:
        "Heavy-duty mild steel structural hollow sections (Apollo / Jindal grade) for sheds, gates, and industrial fabrication.",
      priceInr: "",
      priceOnRequest: true,
      photo: null,
    },
    {
      id: "seed_prod_3",
      name: "MS Angle, Channel & I-Beam (ISMC / ISMB)",
      description:
        "Standard structural steel sections in 6m and 12m lengths for factory trusses, godowns, and fabrication workshops.",
      priceInr: "",
      priceOnRequest: true,
      photo: null,
    },
    {
      id: "seed_prod_4",
      name: "GI Colour-Coated Roofing Sheets",
      description:
        "Weather-proof corrugated galvanized & colour-coated sheets in 0.40mm to 0.60mm thickness for warehouses and farms.",
      priceInr: "690",
      priceOnRequest: false,
      photo: null,
    },
    {
      id: "seed_prod_5",
      name: "HR & CR Mild Steel Plates / Coils",
      description:
        "Hot-rolled and cold-rolled sheets cut to custom lengths for agricultural implements and auto-component fabricators.",
      priceInr: "",
      priceOnRequest: true,
      photo: null,
    },
  ],
  uspChips: ["gst_billing", "bulk_stock", "transparent_weight", "same_day", "upi_credit"],
  customUsps: [
    "Authorized Jindal & Kamdhenu stockist in Hisar",
    "Electronic Dharam Kanta weighbridge slip on every dispatch",
  ],
  city: "Hisar, Haryana",
  fullAddress: "Plot 42, Auto Market & Steel Mandi, Sirsa Road, Hisar, Haryana 125001",
  googleMapsLink: "https://maps.google.com/?q=Hisar+Steel+Mandi+Haryana",
  serviceAreas: ["Hisar", "Bhiwani", "Sirsa", "Fatehabad", "Rohtak", "Jind", "Delhi NCR"],
  phone: "+91 98120 45678",
  whatsapp: "+91 98120 45678",
  whatsappSameAsPhone: true,
  email: "sales@shreeganeshsteelhisar.in",
  instagramHandle: "@shreeganeshsteel.hisar",
  facebookPage: "https://facebook.com/shreeganeshsteelhisar",
  gstin: "06AABCS1429B1Z5",
  iecCode: "",
  certifications: ["IS 1786 Mill Test Certified Stock", "Authorized Regional Dealer"],
  yearEstablished: "2008",
  minimumOrderQuantity: "500 kg (Retail & Bulk Orders Welcome)",
  logo: null,
  photos: [],
  cataloguePdf: null,
  visualMood: "industrial_steel",
  preferredPrimaryColor: "#0F172A",
  preferredAccentColor: "#EA580C",
  websiteLanguage: "both",
  preferredDomains: [
    "shreeganeshsteel.in",
    "ganeshsteelhisar.com",
    "sgsteeltraders.co.in",
  ],
};
