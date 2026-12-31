import type { Decision } from "@/shared/types";
import {
  DEADLINE_WORDS, PAYMENT_WORDS, PHOTO_TASKS, REVISION_WORDS, STYLE_WORDS, TEXT_TASKS,
} from "./common";

export const website: Decision[] = [
  {
    id: "web-ordering", category: "scope", label: "How customers order or join", impact: 3,
    commitQuestion: "What should visitors be able to do: enquire, book or pay?",
    clientQuestion: "Should visitors send you an enquiry, book a time, or pay on the website?",
    options: [
      { id: "enquiry", label: "Send an enquiry" }, { id: "booking", label: "Book or join" },
      { id: "pay-online", label: "Pay online" }, { id: "none", label: "Just read about the business" },
    ],
    keywords: [
      "order", "orders", "ordering", "form", "buy", "checkout", "cart", "pay online", "online payment", "book",
      "booking", "bookings", "appointment", "appointments", "enquiry", "enquiries", "inquiry", "sign up", "signup",
      "join", "register", "registration", "membership",
      "donate", "donation", "donations", "give money", "time slot", "slot", "slots", "sell online",
      "online fees", "pay fees", "should pay", "call me directly", "token", "accept payments", "take payments", "rsvp", "reserve", "reservation", "reservations", "upi", "contact us", "contact form",
      "whatsapp", "call us", "customers pay", "customers should pay", "cash on delivery", "delivery",
      "ऑर्डर", "बुकिंग", "बुक", "फॉर्म", "फ़ॉर्म", "अपॉइंटमेंट",
    ],
    affects: [
      "order", "ordering", "form", "checkout", "cart", "basket", "buy", "shop", "store", "payment", "pay", "book",
      "booking", "appointment", "reservation", "calendar", "enquiry", "enquiries", "inquiry", "inquiries", "contact",
      "sign up", "signup", "join", "register", "registration", "member", "membership", "login", "account", "reserve", "slot", "apply", "application", "admission", "enrol", "enroll", "enrolment", "callback", "call back", "quotation",
      "estimate", "volunteer", "complaint", "feedback", "survey", "calculator", "coupon", "discount", "wishlist", "tracking", "track", "portal",
      "donate", "donation", "subscribe", "subscription", "whatsapp", "chat", "request", "ticket", "upload", "rsvp", "delivery",
      "ऑर्डर", "बुकिंग", "बुक", "फॉर्म", "फ़ॉर्म", "भुगतान", "पेमेंट", "डिलीवरी", "अपॉइंटमेंट",
    ],
  },
  {
    id: "web-photo-supplier", category: "content", label: "Who supplies photos", impact: 3,
    commitQuestion: "Who will supply the photos?",
    clientQuestion: "Will you send us the photos, or should we arrange them?",
    options: [
      { id: "client", label: "The client" }, { id: "builder", label: "Me" }, { id: "stock", label: "Stock photos" },
    ],
    keywords: [
      "photoshoot", "photo shoot", "stock photos", "stock images",
      "our own photos", "my own photos", "have photos", "have pictures", "take photos", "take pictures",
    ],
    affects: PHOTO_TASKS,
  },
  {
    id: "web-text-supplier", category: "content", label: "Who writes the text", impact: 3,
    commitQuestion: "Who will write the text?",
    clientQuestion: "Will you send us the text for each page, or should we write it?",
    options: [
      { id: "client", label: "The client" }, { id: "builder", label: "Me" }, { id: "together", label: "They draft, I edit" },
    ],
    keywords: [
      "write", "written", "writing", "wording", "copywriting", "copywriter", "the text", "our text", "my text",
      "the content", "our content", "my content",
    ],
    affects: TEXT_TASKS,
  },
  {
    id: "web-pages", category: "scope", label: "Number of pages", impact: 3,
    commitQuestion: "How many pages will the website have?",
    clientQuestion: "Which pages do you need? For example: Home, About and Contact.",
    options: [
      { id: "one", label: "One page" }, { id: "two-to-five", label: "2 to 5 pages" }, { id: "six-plus", label: "6 or more pages" },
    ],
    keywords: ["page", "pages", "one-page", "single-page", "landing page", "homepage", "sections", "home, about", "about us", "about page", "contact page", "gallery page"],
    affects: ["page", "homepage", "sitemap", "navigation", "nav", "menu bar", "header", "footer", "section", "website", "site"],
  },
  {
    id: "web-style", category: "scope", label: "Visual style", impact: 2,
    commitQuestion: "What visual style do they want?",
    clientQuestion: "Can you share two or three websites whose look you like?",
    options: [
      { id: "plain", label: "Plain with lots of space" }, { id: "bold", label: "Bold and colourful" },
      { id: "warm", label: "Warm and traditional" }, { id: "match-brand", label: "Match their existing brand" },
    ],
    keywords: STYLE_WORDS,
    affects: ["design", "style", "look", "theme", "colour", "color", "font", "layout", "logo", "branding", "banner", "animation"],
  },
  {
    id: "web-deadline", category: "deadline", label: "Deadline", impact: 2,
    commitQuestion: "When is it due?",
    clientQuestion: "Is there a date you need the website live by?",
    options: [
      { id: "two-weeks", label: "Within two weeks" }, { id: "one-month", label: "Within a month" },
      { id: "flexible", label: "No fixed date" },
    ],
    keywords: DEADLINE_WORDS,
    affects: ["launch", "countdown"],
  },
  {
    id: "web-updates", category: "updates", label: "Who updates the website", impact: 2,
    commitQuestion: "Who will update the website after launch?",
    clientQuestion: "After launch, do you want to update the website yourself, or should we do it?",
    options: [
      { id: "client", label: "The client" }, { id: "builder", label: "Me" }, { id: "nobody", label: "It rarely changes" },
    ],
    keywords: ["update", "updates", "updated", "updating", "maintain", "maintenance", "manage", "edit", "admin", "cms", "myself", "ourselves", "himself", "herself", "themselves",
      "add new", "change the", "khud", "खुद", "ख़ुद", "अपडेट"],
    affects: ["update", "edit", "editable", "admin", "dashboard", "cms", "manage", "news", "blog", "event", "stock", "inventory", "feed", "newsletter", "post", "notice", "announcement", "offer", "result",
      "schedule", "job", "vacancy", "vacancies", "latest", "facebook", "instagram", "youtube"],
  },
  {
    id: "web-revisions", category: "payment", label: "Rounds of changes", impact: 2,
    commitQuestion: "How many rounds of changes are included?",
    clientQuestion: "Are two rounds of changes after the first version enough for you?",
    options: [
      { id: "one", label: "One round" }, { id: "two", label: "Two rounds" }, { id: "more", label: "Three or more" },
    ],
    keywords: REVISION_WORDS,
    affects: ["revision"],
  },
  {
    id: "web-budget", category: "payment", label: "Budget and payment", impact: 2,
    commitQuestion: "Is the budget agreed?",
    clientQuestion: "What budget do you have in mind, and how would you like to pay?",
    options: [
      { id: "agreed", label: "Yes, agreed" }, { id: "range", label: "Only a rough range" }, { id: "not-discussed", label: "Not discussed" },
    ],
    keywords: PAYMENT_WORDS,
    affects: [],
  },
  {
    id: "web-hosting", category: "handover", label: "Domain and hosting", impact: 1,
    commitQuestion: "Who arranges the domain name and hosting?",
    clientQuestion: "Do you already have a domain name and hosting, or should we set them up?",
    options: [
      { id: "client-has", label: "The client has them" }, { id: "builder", label: "I set them up" }, { id: "client-buys", label: "The client will buy them" },
    ],
    keywords: ["domain", "domain name", "hosting", "host", "url", "godaddy", "web address"],
    affects: ["domain", "hosting", "host", "deploy", "deployment", "publish", "go live", "launch", "email address"],
  },
];
