"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  Lock,
  Music,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { MarqueeTicker, Reveal } from "@/components/site/MotionPrimitives";
import type { UiLanguage } from "@/types/models";
import { AutomationPipeline } from "./AutomationPipeline";
import { DhanveraShowcaseVideo } from "./DhanveraShowcaseVideo";

const LANDING_COPY = {
  en: {
    brand: "Dhanvera AI",
    subBrand: "AI Business Automation",
    navAutomation: "Automation",
    navDemo: "Live Demo",
    navFaq: "Trust & FAQ",
    navCta: "Create Website",
    heroBadge: "Dhanvera AI · Automated Web & Lead Engine",
    heroTitle: "We Automate Your Business Website, 30s Video & WhatsApp Leads — In 3 Minutes.",
    heroDesc:
      "Built for Indian manufacturers, traders, importers, shops, and service firms. Answer one 3-minute survey on your phone and Dhanvera AI generates a schema-validated, bilingual website with a 30-second product reel and direct WhatsApp quotes.",
    ctaPrimary: "Start 3-Min Website Form",
    ctaSecondary: "View Live Client Example",
    marquee: [
      "3-Minute Phone Survey",
      "Schema-Validated Gemini AI",
      "30s Welcome & Product Video",
      "Customer Retention Psychology",
      "WhatsApp & Instagram Automation",
      "English & हिंदी Support",
      "Zero Hallucinated Reviews",
    ],
    pipelineEyebrow: "What Dhanvera AI Automates",
    pipelineTitle: "From Raw Business Answers to a Conversion-Ready Digital Storefront",
    pipelineDesc:
      "Every step is automated, logged, and validated against strict Zod schemas—so your site stays fast, accurate, and easy to edit anytime in plain language.",
    architectBadge: "AI Automation Architect",
    architectTitle: "No Coding. No Agencies. No Fake Claims.",
    architectBody:
      "Unlike generic AI tools that dump fragile HTML or invent fake customer reviews, Dhanvera AI generates structured JSON strictly from your real products, GSTIN, photos, and service areas.",
    demoEyebrow: "Real Output Preview",
    demoTitle: "See What a 3-Minute Survey Builds Automatically",
    demoCardName: "Shree Ganesh Steel Traders, Hisar",
    demoCardDesc:
      "Generated from our seed survey: includes a 30-second welcome reel, 5 real steel product cards, GSTIN credentials, 3-step buying guide, FAQ accordion, WhatsApp quotes, and 3 switchable templates.",
    demoBtn: "Open Live Preview (/s/shree-ganesh-steel-hisar)",
    faqEyebrow: "Built for Trust",
    faqTitle: "Why Business Owners Trust Dhanvera AI",
    faqs: [
      {
        q: "How is Dhanvera AI different from a basic WordPress or generic AI site?",
        a: "Gemini never writes raw HTML. It outputs a schema-validated SiteBrief JSON that renders into our fast, mobile-first React templates with animations, 30s product video, WhatsApp integration, and zero layout shift.",
      },
      {
        q: "Does the AI ever invent fake reviews, awards, or years of experience?",
        a: "Never. Our brief and copywriting prompts strictly prohibit hallucinated testimonials, ratings, certifications, or stats. If a field is left blank in the survey, that section is cleanly omitted.",
      },
      {
        q: "Can my customers view the website in both Hindi and English?",
        a: "Yes. Both the 3-minute survey and generated client websites support English, Hindi (हिंदी), or bilingual switching with one tap.",
      },
      {
        q: "Can I make changes after my preview website is generated?",
        a: "Yes. Just type your request in plain language (e.g. 'Make the hero about our steel pipes') or switch between our 3 templates. Every edit is versioned so you can roll back anytime.",
      },
    ],
    finalEyebrow: "Ready in 3 Minutes",
    finalTitle: "Launch Your Automated Business Website Today",
    finalDesc:
      "Sign in with Google, Phone OTP, or Demo Mode and complete the 3-minute form from your phone or laptop.",
    finalBtn: "Open Website Builder & Form",
  },
  hi: {
    brand: "धनवेरा AI",
    subBrand: "AI बिज़नेस ऑटोमेशन",
    navAutomation: "ऑटोमेशन",
    navDemo: "लाइव डेमो",
    navFaq: "भरोसा और FAQ",
    navCta: "वेबसाइट बनाएं",
    heroBadge: "धनवेरा AI · स्वचालित वेबसाइट और लीड इंजन",
    heroTitle: "3 मिनट के सर्वे से आपकी बिज़नेस वेबसाइट, 30-सेकंड वीडियो और WhatsApp लीड्स तैयार।",
    heroDesc:
      "भारतीय निर्माताओं, थोक व्यापारियों, दुकानदारों और सेवा प्रदाताओं के लिए। फ़ोन पर 3 मिनट का आसान सर्वे भरें और धनवेरा AI आपकी द्विभाषी वेबसाइट, 30-सेकंड उत्पाद वीडियो और WhatsApp कोटेशन सिस्टम ऑटोमेट कर देता है।",
    ctaPrimary: "3-मिनट वेबसाइट फॉर्म शुरू करें",
    ctaSecondary: "लाइव क्लाइंट डेमो देखें",
    marquee: [
      "3-मिनट मोबाइल सर्वे",
      "Zod-सत्यापित Gemini AI",
      "30-सेकंड उत्पाद वीडियो",
      "ग्राहक विश्वास डिज़ाइन",
      "WhatsApp और Instagram ऑटोमेशन",
      "अंग्रेज़ी और हिंदी भाषा",
      "कोई झूठा रिव्यू नहीं",
    ],
    pipelineEyebrow: "धनवेरा AI क्या ऑटोमेट करता है",
    pipelineTitle: "आपके सर्वे से हाई-कन्वर्ज़न डिजिटल स्टोरफ्रंट तक का पूरा ऑटोमेशन",
    pipelineDesc:
      "हर चरण स्वचालित और सुरक्षित है—आपकी वेबसाइट तेज़, मोबाइल-फ़र्स्ट और सरल भाषा में कभी भी एडिट करने योग्य रहती है।",
    architectBadge: "AI ऑटोमेशन आर्किटेक्ट",
    architectTitle: "न कोडिंग की झंझट, न झूठे दावे।",
    architectBody:
      "अन्य टूल्स के विपरीत, धनवेरा AI केवल आपकी असली जानकारी (उत्पाद, फ़ोटो, GSTIN, पता) से ही वेबसाइट बनाता है—कभी भी नकली रिव्यू या आंकड़े नहीं जोड़ता।",
    demoEyebrow: "असली प्रीव्यू देखें",
    demoTitle: "देखें 3 मिनट का सर्वे कैसी वेबसाइट बनाता है",
    demoCardName: "श्री गणेश स्टील ट्रेडर्स, हिसार",
    demoCardDesc:
      "हमारा लाइव डेमो: 30-सेकंड वेलकम वीडियो, 5 उत्पाद कार्ड, GSTIN जानकारी, 3-चरण ऑर्डर गाइड, FAQ, WhatsApp बटन और 3 आधुनिक टेम्पलेट्स।",
    demoBtn: "लाइव प्रीव्यू खोलें (/s/shree-ganesh-steel-hisar)",
    faqEyebrow: "विश्वास और सुरक्षा",
    faqTitle: "व्यापारी धनवेरा AI पर भरोसा क्यों करते हैं",
    faqs: [
      {
        q: "धनवेरा AI सामान्य WordPress या बेसिक AI साइट से अलग कैसे है?",
        a: "Gemini कभी कच्चा HTML नहीं लिखता—यह सत्यापित JSON बनाता है जिसे हमारे तेज़, एनिमेटेड React टेम्पलेट्स में बदला जाता है, साथ में 30s वीडियो और WhatsApp ऑटोमेशन भी मिलता है।",
      },
      {
        q: "क्या AI कभी नकली रिव्यू, अवॉर्ड या गलत आंकड़े जोड़ता है?",
        a: "बिल्कुल नहीं। हमारे सिस्टम प्रॉम्प्ट में केवल सर्वे की असली जानकारी उपयोग करने का सख्त नियम है।",
      },
      {
        q: "क्या ग्राहक वेबसाइट को हिंदी और अंग्रेज़ी दोनों में देख सकते हैं?",
        a: "जी हां। सर्वे और जनरेट की गई वेबसाइट दोनों हिंदी और अंग्रेज़ी भाषा को सपोर्ट करते हैं।",
      },
      {
        q: "प्रीव्यू बनने के बाद क्या मैं बदलाव कर सकता हूँ?",
        a: "जी हां। आप सरल भाषा में लिखकर (जैसे 'हीरो सेक्शन को स्टील पाइप पर बदलें') तुरंत बदलाव कर सकते हैं और पुराने वर्ज़न पर रोलबैक भी कर सकते हैं।",
      },
    ],
    finalEyebrow: "3 मिनट में तैयार",
    finalTitle: "आज ही अपनी स्वचालित बिज़नेस वेबसाइट बनाएं",
    finalDesc:
      "Google, मोबाइल OTP या डेमो मोड से लॉग इन करें और 3-मिनट का फॉर्म भरकर अपनी वेबसाइट तैयार करें।",
    finalBtn: "वेबसाइट बिल्डर और फॉर्म खोलें",
  },
} as const;

export function DhanveraLandingPage({
  initialLang = "en",
}: {
  initialLang?: UiLanguage;
}) {
  const router = useRouter();
  const [lang, setLang] = useState<UiLanguage>(initialLang);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const copy = LANDING_COPY[lang];

  function goToBuilder() {
    router.push("/builder");
  }

  return (
    <div className="min-h-screen bg-[#050814] text-slate-100 selection:bg-cyan-500/30">
      {/* Sticky Frosted Tech Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050814]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:py-3.5">
          <Link href="/" className="flex shrink-0 items-center gap-2 min-w-0 sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-amber-400 text-slate-950 shadow-lg shadow-cyan-500/20 sm:h-9 sm:w-9">
              <Cpu className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="whitespace-nowrap text-sm font-extrabold tracking-tight text-white sm:text-base">
                {copy.brand}
              </div>
              <div className="hidden sm:block truncate text-[10px] font-semibold uppercase tracking-widest text-cyan-300/90">
                {copy.subBrand}
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <a href="#automation" className="hover:text-white transition">
              {copy.navAutomation}
            </a>
            <a href="#example" className="hover:text-white transition">
              {copy.navDemo}
            </a>
            <a href="#faq" className="hover:text-white transition">
              {copy.navFaq}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Ambient Music Equalizer Pill (desktop navbar; mobile uses Hero Video Music button) */}
            <button
              type="button"
              onClick={() => setMusicEnabled((m) => !m)}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                musicEnabled
                  ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                  : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
              aria-label={musicEnabled ? "Pause ambient music" : "Play ambient music"}
            >
              <Music className={`h-3.5 w-3.5 ${musicEnabled ? "animate-pulse text-amber-300" : ""}`} />
              <span>{musicEnabled ? "♪ On" : "♪ Music"}</span>
            </button>

            {/* EN / हिंदी Switcher */}
            <div className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 p-0.5">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  lang === "en"
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Globe className="h-3 w-3 hidden sm:inline" />
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  lang === "hi"
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                हिंदी
              </button>
            </div>

            <button
              type="button"
              onClick={goToBuilder}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-gradient-to-r from-cyan-400 to-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-105 sm:gap-1.5 sm:px-3.5 sm:py-2"
            >
              <span className="sm:hidden">{lang === "hi" ? "बनाएं" : "Build"}</span>
              <span className="hidden sm:inline">{copy.navCta}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-10 sm:py-16">
        {/* Radial Cyber Tech Mesh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 18% 20%, rgba(34,211,238,0.16) 0%, transparent 45%), radial-gradient(circle at 82% 25%, rgba(245,158,11,0.16) 0%, transparent 45%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(#94a3b8 0.8px, transparent 0.8px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <Reveal>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-bold text-cyan-300">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-cyan-400" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                  </span>
                  {copy.heroBadge}
                </div>
              </Reveal>

              <Reveal delayMs={70}>
                <h1 className="bg-gradient-to-br from-white via-slate-100 to-cyan-200 bg-clip-text text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-transparent sm:text-5xl">
                  {copy.heroTitle}
                </h1>
              </Reveal>

              <Reveal delayMs={130}>
                <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {copy.heroDesc}
                </p>
              </Reveal>

              <Reveal delayMs={190}>
                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                  <button
                    type="button"
                    onClick={goToBuilder}
                    className="relative inline-flex min-h-[50px] items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-400 to-amber-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-xl shadow-cyan-500/20 transition hover:-translate-y-0.5"
                  >
                    <span
                      aria-hidden="true"
                      className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    />
                    <Zap className="relative z-10 h-4 w-4 fill-current" />
                    <span className="relative z-10">{copy.ctaPrimary}</span>
                    <ArrowRight className="relative z-10 h-4 w-4" />
                  </button>

                  <Link
                    href="/s/shree-ganesh-steel-hisar"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/10"
                  >
                    <ExternalLink className="h-4 w-4 text-amber-300" />
                    {copy.ctaSecondary}
                  </Link>
                </div>
              </Reveal>

              {/* Verified Architecture Trust Pills */}
              <Reveal delayMs={240}>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Zod-Validated JSON
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-4 w-4 text-cyan-400" />
                    Zero Fake Reviews
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-amber-400" />
                    3 Modern Templates
                  </span>
                </div>
              </Reveal>
            </div>

            <Reveal delayMs={150} className="lg:col-span-6">
              <DhanveraShowcaseVideo
                lang={lang}
                musicEnabled={musicEnabled}
                onToggleMusic={() => setMusicEnabled((m) => !m)}
                onStartForm={goToBuilder}
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Infinite Tech Marquee */}
      <MarqueeTicker
        items={[...copy.marquee]}
        accentColor="#22D3EE"
        dark
      />

      {/* Interactive Automation Pipeline + 3D AI Architect Character */}
      <section id="automation" className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <Reveal>
          <div className="mb-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-400">
                <Sparkles className="h-3.5 w-3.5" />
                {copy.pipelineEyebrow}
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {copy.pipelineTitle}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {copy.pipelineDesc}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="flex items-center gap-4 rounded-3xl border border-white/15 bg-white/5 p-4 backdrop-blur-md">
                <div className="animate-float-slow h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-cyan-400/40 bg-slate-900 shadow-lg">
                  <img
                    src="/images/brand/dhanvera-architect.jpg"
                    alt="Dhanvera AI Architect"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    {copy.architectBadge}
                  </div>
                  <h3 className="text-sm font-extrabold text-white">
                    {copy.architectTitle}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {copy.architectBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <AutomationPipeline lang={lang} />
        </Reveal>
      </section>

      {/* Live Output Example Showcase */}
      <section
        id="example"
        className="border-y border-white/10 bg-gradient-to-b from-slate-900/60 to-[#050814] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-slate-950/90 shadow-2xl">
              <div className="grid grid-cols-1 items-center lg:grid-cols-12">
                <div className="space-y-4 p-6 sm:p-10 lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    {copy.demoEyebrow}
                  </span>
                  <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {copy.demoTitle}
                  </h2>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-sm font-bold text-white">
                      {copy.demoCardName}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {copy.demoCardDesc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      href="/s/shree-ganesh-steel-hisar"
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:bg-slate-100 sm:text-sm"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {copy.demoBtn}
                    </Link>

                    <button
                      type="button"
                      onClick={goToBuilder}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-5 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25 sm:text-sm"
                    >
                      {copy.ctaPrimary}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden lg:col-span-5 lg:aspect-auto lg:h-full">
                  <img
                    src="/images/stock/steel-hero.jpg"
                    alt="Shree Ganesh Steel Traders Live Preview"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent lg:bg-gradient-to-r lg:from-slate-950/90 lg:via-transparent" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Trust & Retention FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:py-18">
        <Reveal>
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              {copy.faqEyebrow}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              {copy.faqTitle}
            </h2>
          </div>
        </Reveal>

        <div className="space-y-3">
          {copy.faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Reveal key={idx} delayMs={idx * 60}>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-bold text-white sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 bg-slate-950/60 px-5 py-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Final Launch CTA -> Website Builder Form */}
      <section className="mx-auto max-w-5xl px-4 pb-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-slate-900 via-[#0B1228] to-slate-950 p-8 text-center shadow-2xl sm:p-12">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-amber-500/20 blur-3xl" />

            <div className="relative z-10 mx-auto max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                {copy.finalEyebrow}
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {copy.finalTitle}
              </h2>
              <p className="text-sm text-slate-300 sm:text-base">
                {copy.finalDesc}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={goToBuilder}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-amber-400 px-8 py-3 text-sm font-extrabold text-slate-950 shadow-xl transition hover:scale-[1.02]"
                >
                  <Zap className="h-4 w-4 fill-current" />
                  {copy.finalBtn}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Dhanvera AI · Built for Indian SMBs
      </footer>
    </div>
  );
}
