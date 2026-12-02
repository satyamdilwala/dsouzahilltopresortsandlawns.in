# D'Souza Hill Top Resorts and Lawns — Website

Responsive, SEO-friendly HTML/CSS/JavaScript website for **D'Souza Hill Top Resorts and Lawns**, located at Survey No. 25/1, Konhor-Indgaon Road, Badlapur West, Thane, Maharashtra – 421503.

## Quick Start (With Built-In Enquiry API)
```bash
node server.js
```
Open `http://localhost:3000` in your browser. Enquiries submitted via `contact.html` are validated and saved to `data/enquiries.json` (and optionally forwarded if `ENQUIRY_WEBHOOK_URL` is set).

## Configuration & Content Management
1. **Business Config, Socials, Analytics & Enquiry Email Integration** (`assets/js/config.js`):
   - Set `social.facebookUrl` and `social.instagramUrl` to show Facebook/Instagram footer icons.
   - Set `analytics.googleAnalyticsId` (`G-XXXXXXXXXX`) to enable Google Analytics 4.
   - For static hosting without `server.js`, set `enquiry.web3formsAccessKey` or `enquiry.externalEndpoint` (e.g., Formspree). If neither server nor external endpoint is active, the form explicitly alerts the user instead of showing a fake confirmation and offers pre-filled WhatsApp + Call Now actions.
2. **Admin / CMS-Ready Content & Images** (`assets/js/site-data.js` & `assets/images/`):
   - Replace any `.webp` photo in `assets/images/` with real resort photographs keeping the same filename, or add new entries in `assets/js/site-data.js`.
   - Configure accommodation guest counts/tariffs and event capacities in `assets/js/site-data.js`.
3. **Production Domain & SEO**:
   - Update `https://dsouzahilltopresortsandlawns.in` in `<link rel="canonical">`, Open Graph tags, `sitemap.xml`, and `robots.txt` once the production domain is live.
   - Add your Google Search Console verification `<meta name="google-site-verification" ...>` token in `index.html`.
