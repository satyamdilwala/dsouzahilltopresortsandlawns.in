/**
 * D'Souza Hill Top Resorts and Lawns — Central Site Configuration
 * ---------------------------------------------------------------
 * Edit this file to configure contact details, WhatsApp defaults,
 * social media links, Google Analytics, Google Search Console verification,
 * enquiry backend/email integration, and admin-configurable labels.
 */

window.RESORT_CONFIG = {
  brand: {
    name: "D'Souza Hill Top Resorts and Lawns",
    shortName: "D'Souza Hill Top",
    tagline: "Relax • Celebrate • Enjoy • Stay",
    experienceYears: 6,
    domain: "https://dsouzahilltopresortsandlawns.in", // Replace with live production domain before launch
  },

  contact: {
    primaryPhoneDisplay: "+91 7028072779",
    primaryPhoneTel: "+917028072779",
    phones: [
      { display: "+91 7028072779", tel: "+917028072779", label: "Primary Booking" },
      { display: "+91 7028021110", tel: "+917028021110", label: "Resort Desk" },
      { display: "+91 9890874239", tel: "+919890874239", label: "Events & Lawns" }
    ],
    email: "dsouzaresortslawns@gmail.com",
    whatsappNumber: "917028072779",
    address: {
      line1: "Survey No. 25/1,",
      line2: "Konhor-Indgaon Road,",
      city: "Badlapur West, Thane,",
      statePin: "Maharashtra – 421503",
      full: "Survey No. 25/1, Konhor-Indgaon Road, Badlapur West, Thane, Maharashtra – 421503"
    },
    mapsQuery: "D'Souza Hill Top Resorts and Lawns, Survey No. 25/1, Konhor-Indgaon Road, Badlapur West, Thane, Maharashtra 421503"
  },

  social: {
    // Replace empty strings with official URLs when ready
    facebookUrl: "",
    instagramUrl: ""
  },

  analytics: {
    // Enter a valid GA4 Measurement ID (e.g. "G-XXXXXXXXXX") to enable Google Analytics
    googleAnalyticsId: ""
  },

  enquiry: {
    // 1. Primary backend endpoint (works out-of-the-box when served via `node server.js`)
    localApiEndpoint: "/api/enquiry",
    // 2. Optional external form endpoint for pure static hosting (e.g., Formspree or Web3Forms URL)
    // Example Formspree: "https://formspree.io/f/your-form-id"
    externalEndpoint: "",
    // Optional Web3Forms access key if using https://api.web3forms.com/submit
    web3formsAccessKey: ""
  },

  whatsappMessages: {
    default: "Hello D'Souza Hill Top Resorts and Lawns, I would like to enquire about your resort packages and booking availability. Please share the details.",
    home: "Hello D'Souza Hill Top Resorts and Lawns, I would like to enquire about your resort packages, day outings, and stay availability in Badlapur West.",
    about: "Hello D'Souza Hill Top Resorts and Lawns, I would like to know more about your resort facilities and event hosting options.",
    activities: "Hello D'Souza Hill Top Resorts and Lawns, I would like details on Swimming Pool, Rain Dance, and group/family outing options.",
    accommodation: "Hello D'Souza Hill Top Resorts and Lawns, I would like to check availability and tariff details for your accommodation options.",
    events: "Hello D'Souza Hill Top Resorts and Lawns, I would like to enquire about booking your venue and event lawn for an upcoming celebration.",
    food: "Hello D'Souza Hill Top Resorts and Lawns, I would like to know more about your vegetarian, non-vegetarian, and catering food arrangements.",
    gallery: "Hello D'Souza Hill Top Resorts and Lawns, I viewed your gallery and would like to enquire about visiting and booking.",
    contact: "Hello D'Souza Hill Top Resorts and Lawns, I would like to get in touch regarding a booking enquiry."
  }
};
