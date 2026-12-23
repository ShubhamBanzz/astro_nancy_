# Dr. Nancy Bansal: WhatsApp, social links and Google listing

All links are set in **Vercel → Project → Settings → Environment Variables**
(Production). After saving, redeploy so the new values are built in.
A variable that is left blank is simply hidden on the site.

## 1. WhatsApp and social links

| Variable | Example |
| --- | --- |
| `NEXT_PUBLIC_CONSULTATION_WHATSAPP` | `91XXXXXXXXXX` (digits only, with country code) |
| `NEXT_PUBLIC_SOCIAL_INSTAGRAM` | `https://www.instagram.com/<handle>` |
| `NEXT_PUBLIC_SOCIAL_YOUTUBE` | `https://www.youtube.com/@<handle>` |
| `NEXT_PUBLIC_SOCIAL_LINKEDIN` | `https://www.linkedin.com/in/<profile>` |
| `NEXT_PUBLIC_SOCIAL_FACEBOOK` | `https://www.facebook.com/<page>` |
| `NEXT_PUBLIC_SOCIAL_TIKTOK` | `https://www.tiktok.com/@<handle>` (TikTok is blocked in India; skip it if the audience is Indian) |
| `NEXT_PUBLIC_SOCIAL_X` | `https://x.com/<handle>` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | public contact email shown in the footer |
| `NEXT_PUBLIC_APP_URL` | `https://<live domain>` (no trailing slash) |

The floating WhatsApp button, the "Join WhatsApp Circle" buttons and the footer
icons all read these values. The same links go into the page's structured data
(`sameAs`) so Google ties the site, the profiles and the Maps listing together.

Also add the website link to the bio of every social profile, so the link goes
both ways.

## 2. Google Search (Search Console)

1. Open https://search.google.com/search-console and sign in with the Google
   account that will own the listing.
2. Add a property:
   - **Domain** property (recommended): copy the `google-site-verification=...`
     TXT record and add it at the domain registrar's DNS settings.
   - or **URL prefix** property: choose "HTML tag", copy only the `content`
     value, put it in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, redeploy, then
     press Verify.
3. Sitemaps → submit `sitemap.xml`.
4. URL inspection → paste the home page → "Request indexing".
5. Check the Rich Results test (https://search.google.com/test/rich-results)
   on the home page; it should find a `ProfessionalService`.

## 3. Google Maps (Google Business Profile)

1. Open https://business.google.com and create a profile named
   **Dr. Nancy Bansal** (category: *Astrologer*; add *Vastu consultant* as a
   secondary category if offered).
2. Nancy works online from Delhi and takes clients from all over India, so
   choose "I deliver goods and services to my customers", **do not show a
   street address**, and set the service area to **India**. Google still asks
   for a Delhi address privately for verification; it is not shown publicly.
3. Add the WhatsApp/phone number, the website link, hours, services
   (Kundali reading, Vedic astrology, Vastu, life-skills coaching), a real
   photo of Dr. Nancy and a short description.
4. Complete Google's verification (video, phone/SMS or postcard, Google picks).
5. Once verified, copy the profile's share link into
   `NEXT_PUBLIC_GOOGLE_MAPS_URL` and the address fields into the
   `NEXT_PUBLIC_BUSINESS_*` variables, then redeploy. The name, phone and
   address on the site must match the profile exactly.
