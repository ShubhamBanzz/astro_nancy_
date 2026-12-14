import type { UiLanguage } from "@/types/models";

export interface TranslationDict {
  appTitle: string;
  tagline: string;
  demoModeBadge: string;
  firebaseModeBadge: string;
  signInTitle: string;
  signInSubtitle: string;
  continueGoogle: string;
  orPhoneOtp: string;
  phoneLabel: string;
  phonePlaceholder: string;
  sendOtp: string;
  otpLabel: string;
  verifyOtp: string;
  demoSignInOwner: string;
  demoSignInAdmin: string;
  signOut: string;
  dashboardTitle: string;
  startNewSurvey: string;
  resumeSurvey: string;
  loadDemoBusiness: string;
  demoLoadedToast: string;
  myBusinesses: string;
  noSurveysYet: string;
  statusDraft: string;
  statusSubmitted: string;
  stepOf: string;
  savedJustNow: string;
  saving: string;
  saveAndExit: string;
  back: string;
  next: string;
  submitSurvey: string;
  submitting: string;
  surveyCompletedTitle: string;
  surveyCompletedDesc: string;
  editSurvey: string;
  backToDashboard: string;
  // Steps
  steps: {
    [key: number]: {
      title: string;
      subtitle: string;
    };
  };
  fields: {
    businessName: string;
    businessNamePh: string;
    ownerName: string;
    ownerNamePh: string;
    businessType: string;
    addProduct: string;
    productName: string;
    productDesc: string;
    productPrice: string;
    priceOnRequest: string;
    productPhoto: string;
    remove: string;
    maxProductsHint: string;
    uspSelectHint: string;
    customUspLabel: string;
    customUspPh: string;
    add: string;
    city: string;
    cityPh: string;
    fullAddress: string;
    fullAddressPh: string;
    mapsLink: string;
    mapsLinkPh: string;
    serviceAreas: string;
    serviceAreasPh: string;
    phone: string;
    whatsapp: string;
    whatsappSame: string;
    email: string;
    instagram: string;
    facebook: string;
    gstin: string;
    iecCode: string;
    certifications: string;
    yearEstablished: string;
    moq: string;
    logoUpload: string;
    photosUpload: string;
    catalogueUpload: string;
    visualMoodHint: string;
    preferredPrimary: string;
    preferredAccent: string;
    websiteLanguageHint: string;
    domainsHint: string;
    domainPlaceholder: string;
    phase3Badge: string;
    reviewTitle: string;
    reviewHint: string;
    edit: string;
  };
}

export const TRANSLATIONS: Record<UiLanguage, TranslationDict> = {
  en: {
    appTitle: "Dhanvera Sites",
    tagline: "3-minute business survey to your live website",
    demoModeBadge: "Local Preview Mode",
    firebaseModeBadge: "Firebase Connected",
    signInTitle: "Welcome to Dhanvera Sites",
    signInSubtitle:
      "Answer a quick 3-minute survey on your phone to launch your business website with WhatsApp & Instagram.",
    continueGoogle: "Continue with Google",
    orPhoneOtp: "Or sign in with Phone OTP",
    phoneLabel: "Mobile Number",
    phonePlaceholder: "+91 98120 00000",
    sendOtp: "Send OTP",
    otpLabel: "6-digit OTP",
    verifyOtp: "Verify & Sign In",
    demoSignInOwner: "Continue as Demo Business Owner",
    demoSignInAdmin: "Sign in as Admin (Preview)",
    signOut: "Sign out",
    dashboardTitle: "Your Business Websites",
    startNewSurvey: "Start 3-Min Survey",
    resumeSurvey: "Resume Survey",
    loadDemoBusiness: "Load Seed: Shree Ganesh Steel Traders, Hisar",
    demoLoadedToast: "Seed business loaded and saved!",
    myBusinesses: "Saved Surveys & Sites",
    noSurveysYet: "No business surveys started yet. Start a 3-minute survey or load the Hisar steel trader demo.",
    statusDraft: "Draft (In Progress)",
    statusSubmitted: "Survey Submitted (Ready for Phase 2)",
    stepOf: "Step {current} of {total}",
    savedJustNow: "Saved automatically",
    saving: "Saving...",
    saveAndExit: "Save & Exit",
    back: "Back",
    next: "Next",
    submitSurvey: "Save & Complete Survey",
    submitting: "Submitting...",
    surveyCompletedTitle: "Survey Saved & Ready!",
    surveyCompletedDesc:
      "Your business details, assets, and brand mood are stored safely. In Phase 2, our AI Brief Agent will turn this into your live preview website.",
    editSurvey: "Edit Answers",
    backToDashboard: "Back to Dashboard",
    steps: {
      1: {
        title: "About Your Business",
        subtitle: "Tell us your business name, your name, and what kind of business you run.",
      },
      2: {
        title: "What Do You Sell?",
        subtitle: "Add up to 12 main products or services with optional price & photo.",
      },
      3: {
        title: "Why Customers Choose You",
        subtitle: "Tap your key strengths or add your own.",
      },
      4: {
        title: "Location & Delivery Areas",
        subtitle: "Help local buyers and trade partners find where you operate.",
      },
      5: {
        title: "Phone, WhatsApp & Social",
        subtitle: "Customers will contact you directly on WhatsApp, Call, or Instagram.",
      },
      6: {
        title: "Trade & Trust Details (Optional)",
        subtitle: "Only share details you actually have — skip anything that doesn't apply.",
      },
      7: {
        title: "Logo, Photos & Catalogue",
        subtitle: "Upload real photos of your shop, factory, or products (optional).",
      },
      8: {
        title: "Pick Your Website Look",
        subtitle: "Choose 1 of 6 visual moods and optional preferred brand colours.",
      },
      9: {
        title: "Website Language",
        subtitle: "Choose the language your customers prefer to read.",
      },
      10: {
        title: "Preferred Domain Names",
        subtitle: "Enter up to 3 website domain names you would like.",
      },
      11: {
        title: "Review & Submit",
        subtitle: "Check your answers once. You can jump back to edit any section.",
      },
    },
    fields: {
      businessName: "Business Name *",
      businessNamePh: "e.g., Shree Ganesh Steel Traders",
      ownerName: "Owner / Contact Person Name *",
      ownerNamePh: "e.g., Rajesh Bansal",
      businessType: "Business Type *",
      addProduct: "+ Add Product / Service",
      productName: "Product or Service Name *",
      productDesc: "Short Description",
      productPrice: "Price (₹)",
      priceOnRequest: "Price on request",
      productPhoto: "Product Photo (Optional)",
      remove: "Remove",
      maxProductsHint: "You can add up to 12 products or services.",
      uspSelectHint: "Pick all that apply:",
      customUspLabel: "Add your own strength",
      customUspPh: "e.g., 24-hour dispatch in Haryana",
      add: "Add",
      city: "City *",
      cityPh: "e.g., Hisar, Haryana",
      fullAddress: "Full Shop / Factory Address *",
      fullAddressPh: "Plot / Shop No., Street, Industrial Area, PIN",
      mapsLink: "Google Maps Link (Optional)",
      mapsLinkPh: "https://maps.google.com/?q=...",
      serviceAreas: "Service Areas / Export Markets",
      serviceAreasPh: "e.g., Hisar, Rohtak, Delhi NCR, Pan-India",
      phone: "Business Phone Number *",
      whatsapp: "WhatsApp Number *",
      whatsappSame: "WhatsApp is same as phone number",
      email: "Business Email (Optional)",
      instagram: "Instagram Handle (Optional)",
      facebook: "Facebook Page URL (Optional)",
      gstin: "GSTIN (Optional)",
      iecCode: "IEC Code for Importers/Exporters (Optional)",
      certifications: "ISO or Other Certifications (Optional)",
      yearEstablished: "Year Established (Optional)",
      moq: "Minimum Order Quantity / MOQ (Optional)",
      logoUpload: "Business Logo (Optional, PNG/JPG up to 5MB)",
      photosUpload: "Shop / Factory / Product Photos (Up to 10 images)",
      catalogueUpload: "Product Catalogue PDF (Optional, up to 15MB)",
      visualMoodHint: "Tap one card that matches your business style:",
      preferredPrimary: "Preferred Primary Colour (Optional)",
      preferredAccent: "Preferred Accent Colour (Optional)",
      websiteLanguageHint: "What language should your generated website be in?",
      domainsHint: "List up to 3 domain ideas (e.g., yourbusiness.in or yourbusiness.com):",
      domainPlaceholder: "e.g., shreeganeshsteel.in",
      phase3Badge: "Live availability check & registration runs in Phase 3",
      reviewTitle: "Everything looks good?",
      reviewHint: "Tap Edit on any section to update it before saving.",
      edit: "Edit",
    },
  },
  hi: {
    appTitle: "धनवेरा साइट्स",
    tagline: "3 मिनट के सर्वे से आपकी बिज़नेस वेबसाइट तैयार",
    demoModeBadge: "लोकल प्रीव्यू मोड",
    firebaseModeBadge: "फ़ायरबेस कनेक्टेड",
    signInTitle: "धनवेरा साइट्स में आपका स्वागत है",
    signInSubtitle:
      "अपने फ़ोन से 3 मिनट का आसान सर्वे भरें और WhatsApp व Instagram बटन वाली वेबसाइट पाएं।",
    continueGoogle: "Google से लॉग इन करें",
    orPhoneOtp: "या मोबाइल OTP से लॉग इन करें",
    phoneLabel: "मोबाइल नंबर",
    phonePlaceholder: "+91 98120 00000",
    sendOtp: "OTP भेजें",
    otpLabel: "6-अंकों का OTP",
    verifyOtp: "सत्यापित करें और आगे बढ़ें",
    demoSignInOwner: "डेमो बिज़नेस ओनर के रूप में शुरू करें",
    demoSignInAdmin: "एडमिन के रूप में लॉग इन करें (प्रीव्यू)",
    signOut: "लॉग आउट",
    dashboardTitle: "आपकी बिज़नेस वेबसाइट्स",
    startNewSurvey: "नया 3-मिनट सर्वे शुरू करें",
    resumeSurvey: "सर्वे जारी रखें",
    loadDemoBusiness: "डेमो डेटा लोड करें: श्री गणेश स्टील ट्रेडर्स, हिसार",
    demoLoadedToast: "डेमो बिज़नेस डेटा सेव हो गया!",
    myBusinesses: "सेव किए गए सर्वे और साइट्स",
    noSurveysYet: "अभी कोई सर्वे नहीं है। नया सर्वे शुरू करें या हिसार स्टील ट्रेडर्स डेमो लोड करें।",
    statusDraft: "ड्राफ्ट (अधूरा)",
    statusSubmitted: "सर्वे पूरा हुआ (Phase 2 के लिए तैयार)",
    stepOf: "चरण {current} / {total}",
    savedJustNow: "अपने आप सेव हो गया",
    saving: "सेव हो रहा है...",
    saveAndExit: "सेव करके बाहर जाएं",
    back: "पीछे",
    next: "आगे बढ़ें",
    submitSurvey: "सर्वे सेव और पूरा करें",
    submitting: "सबमिट हो रहा है...",
    surveyCompletedTitle: "आपका सर्वे सेव हो गया है!",
    surveyCompletedDesc:
      "आपकी बिज़नेस जानकारी और फ़ोटो सुरक्षित हैं। Phase 2 में हमारा AI इसे आपकी प्रीव्यू वेबसाइट में बदल देगा।",
    editSurvey: "जवाब बदलें",
    backToDashboard: "डैशबोर्ड पर जाएं",
    steps: {
      1: {
        title: "आपके बिज़नेस के बारे में",
        subtitle: "अपने बिज़नेस का नाम, अपना नाम और व्यापार का प्रकार बताएं।",
      },
      2: {
        title: "आप क्या बेचते हैं?",
        subtitle: "अधिकतम 12 मुख्य उत्पाद या सेवाएं जोड़ें (फ़ोटो और कीमत वैकल्पिक)।",
      },
      3: {
        title: "ग्राहक आपको क्यों चुनें?",
        subtitle: "अपनी खासियत चुनें या खुद लिखें।",
      },
      4: {
        title: "पता और डिलीवरी क्षेत्र",
        subtitle: "ग्राहकों को बताएं कि आप कहाँ स्थित हैं और कहाँ सप्लाई करते हैं।",
      },
      5: {
        title: "फ़ोन, WhatsApp और सोशल मीडिया",
        subtitle: "ग्राहक सीधे WhatsApp, कॉल या Instagram से संपर्क कर पाएंगे।",
      },
      6: {
        title: "व्यापार और प्रमाणपत्र (वैकल्पिक)",
        subtitle: "केवल वही जानकारी भरें जो आपके पास है — बाकी छोड़ सकते हैं।",
      },
      7: {
        title: "लोगो, फ़ोटो और कैटलॉग",
        subtitle: "अपनी दुकान, फ़ैक्टरी या उत्पादों की असली फ़ोटो अपलोड करें (वैकल्पिक)।",
      },
      8: {
        title: "वेबसाइट का डिज़ाइन चुनें",
        subtitle: "6 में से 1 स्टाइल चुनें और पसंदीदा रंग बताएं।",
      },
      9: {
        title: "वेबसाइट की भाषा",
        subtitle: "आपकी वेबसाइट किस भाषा में बननी चाहिए?",
      },
      10: {
        title: "पसंदीदा डोमेन नाम",
        subtitle: "अपनी पसंद के अधिकतम 3 वेबसाइट डोमेन नाम लिखें।",
      },
      11: {
        title: "समीक्षा करें और सबमिट करें",
        subtitle: "सबमिट करने से पहले अपनी जानकारी जांच लें।",
      },
    },
    fields: {
      businessName: "बिज़नेस का नाम *",
      businessNamePh: "जैसे: श्री गणेश स्टील ट्रेडर्स",
      ownerName: "मालिक / संपर्क व्यक्ति का नाम *",
      ownerNamePh: "जैसे: राजेश बंसल",
      businessType: "बिज़नेस का प्रकार *",
      addProduct: "+ नया उत्पाद / सेवा जोड़ें",
      productName: "उत्पाद या सेवा का नाम *",
      productDesc: "संक्षिप्त विवरण",
      productPrice: "कीमत (₹)",
      priceOnRequest: "पूछताछ पर कीमत (Price on request)",
      productPhoto: "उत्पाद की फ़ोटो (वैकल्पिक)",
      remove: "हटाएं",
      maxProductsHint: "आप अधिकतम 12 उत्पाद या सेवाएं जोड़ सकते हैं।",
      uspSelectHint: "लागू होने वाले विकल्प चुनें:",
      customUspLabel: "अपनी खासियत जोड़ें",
      customUspPh: "जैसे: हरियाणा में 24 घंटे में डिलीवरी",
      add: "जोड़ें",
      city: "शहर *",
      cityPh: "जैसे: हिसार, हरियाणा",
      fullAddress: "दुकान / फ़ैक्टरी का पूरा पता *",
      fullAddressPh: "प्लॉट / दुकान नं., गली, इंडस्ट्रियल एरिया, पिन कोड",
      mapsLink: "Google Maps लिंक (वैकल्पिक)",
      mapsLinkPh: "https://maps.google.com/?q=...",
      serviceAreas: "सप्लाई क्षेत्र / एक्सपोर्ट मार्केट",
      serviceAreasPh: "जैसे: हिसार, रोहतक, दिल्ली NCR, पूरे भारत में",
      phone: "बिज़नेस फ़ोन नंबर *",
      whatsapp: "WhatsApp नंबर *",
      whatsappSame: "WhatsApp नंबर फ़ोन नंबर जैसा ही है",
      email: "बिज़नेस ईमेल (वैकल्पिक)",
      instagram: "Instagram हैंडल (वैकल्पिक)",
      facebook: "Facebook पेज लिंक (वैकल्पिक)",
      gstin: "GSTIN नंबर (वैकल्पिक)",
      iecCode: "IEC कोड (वैकल्पिक)",
      certifications: "ISO या अन्य प्रमाणपत्र (वैकल्पिक)",
      yearEstablished: "स्थापना का वर्ष (वैकल्पिक)",
      moq: "न्यूनतम ऑर्डर मात्रा / MOQ (वैकल्पिक)",
      logoUpload: "बिज़नेस लोगो (वैकल्पिक, PNG/JPG अधिकतम 5MB)",
      photosUpload: "दुकान / फ़ैक्टरी / उत्पाद फ़ोटो (अधिकतम 10)",
      catalogueUpload: "प्रोडक्ट कैटलॉग PDF (वैकल्पिक, अधिकतम 15MB)",
      visualMoodHint: "अपने व्यापार से मेल खाने वाला एक स्टाइल चुनें:",
      preferredPrimary: "पसंदीदा मुख्य रंग (वैकल्पिक)",
      preferredAccent: "पसंदीदा हाइलाइट रंग (वैकल्पिक)",
      websiteLanguageHint: "आपकी वेबसाइट किस भाषा में दिखाई देगी?",
      domainsHint: "अधिकतम 3 डोमेन नाम लिखें (जैसे: yourbusiness.in):",
      domainPlaceholder: "जैसे: shreeganeshsteel.in",
      phase3Badge: "डोमेन उपलब्धता और रजिस्ट्रेशन Phase 3 में होगा",
      reviewTitle: "क्या सब जानकारी सही है?",
      reviewHint: "बदलाव करने के लिए किसी भी सेक्शन पर 'बदलें' दबाएं।",
      edit: "बदलें",
    },
  },
};
