import type { Decision } from "@/shared/types";
import {
  DEADLINE_WORDS, PAYMENT_WORDS, PHOTO_TASKS, REVISION_WORDS, STYLE_WORDS, TEXT_TASKS,
} from "./common";

export const mobileApp: Decision[] = [
  {
    id: "app-platforms", category: "scope", label: "Which phones it runs on", impact: 3,
    commitQuestion: "Which phones must the app run on?",
    clientQuestion: "Should the app run on Android, iPhone, or both?",
    options: [
      { id: "android", label: "Android only" }, { id: "iphone", label: "iPhone only" }, { id: "both", label: "Both" },
    ],
    keywords: ["android", "ios", "iphone", "iphones", "ipad", "play store", "app store", "both platforms", "both phones", "all phones"],
    affects: "everything",
  },
  {
    id: "app-login", category: "scope", label: "User accounts", impact: 3,
    commitQuestion: "Do users need an account?",
    clientQuestion: "Do people need to sign in, or can they use the app without an account?",
    options: [
      { id: "none", label: "No account" }, { id: "optional", label: "Optional" }, { id: "required", label: "Required" },
    ],
    keywords: ["login", "log in", "sign in", "sign up", "signup", "account", "accounts", "profile", "profiles", "otp", "password"],
    affects: [
      "login", "log in", "sign in", "sign up", "signup", "account", "profile", "user", "member", "membership", "password",
      "otp", "saved", "save", "favourite", "favorite", "history", "personal", "personalised", "chat", "message",
      "upload", "complaint", "report", "request", "comment", "review", "rating", "feedback", "attendance", "homework", "book", "booking", "order",
      "resident", "student", "parent", "patient", "driver", "vote", "poll", "track", "tracking", "leaderboard", "score", "progress", "share", "friend",
    ],
  },
  {
    id: "app-payments", category: "scope", label: "Payments in the app", impact: 3,
    commitQuestion: "Will users pay inside the app?",
    clientQuestion: "Will people pay for anything inside the app?",
    options: [
      { id: "none", label: "No payments" }, { id: "one-off", label: "One-off payments" }, { id: "subscription", label: "Subscriptions" },
    ],
    keywords: ["pay", "payment", "payments", "upi", "subscription", "subscriptions", "buy", "checkout", "purchase", "in-app"],
    affects: [
      "pay", "payment", "upi", "wallet", "subscription", "subscribe", "buy", "checkout", "cart", "order", "purchase", "price",
      "booking", "book", "shop", "store", "fee", "ticket", "donate", "donation", "delivery", "deliveries",
    ],
  },
  {
    id: "app-content-supplier", category: "content", label: "Who supplies text and pictures", impact: 3,
    commitQuestion: "Who will supply the text and pictures?",
    clientQuestion: "Will you send us the text and pictures for the app, or should we prepare them?",
    options: [{ id: "client", label: "The client" }, { id: "builder", label: "Me" }, { id: "users", label: "Users add their own" }],
    keywords: ["upload", "the content", "our content", "my content", "our photos", "my photos"],
    affects: [...PHOTO_TASKS, ...TEXT_TASKS],
  },
  {
    id: "app-offline", category: "scope", label: "Use without internet", impact: 2,
    commitQuestion: "Must the app work without internet?",
    clientQuestion: "Does the app need to work without an internet connection?",
    options: [{ id: "online", label: "Internet always needed" }, { id: "offline", label: "Must work offline" }],
    keywords: ["offline", "without internet", "no internet", "internet connection"],
    affects: ["offline", "sync", "download", "save", "saved"],
  },
  {
    id: "app-notifications", category: "scope", label: "Notifications", impact: 1,
    commitQuestion: "Should the app send notifications?",
    clientQuestion: "Should the app send notifications, and what about?",
    options: [{ id: "none", label: "None" }, { id: "some", label: "Reminders and updates" }],
    keywords: ["notification", "notifications", "notify", "alert", "alerts", "reminder", "reminders"],
    affects: ["notification", "notify", "alert", "reminder", "remind", "notice", "announcement"],
  },
  {
    id: "app-style", category: "scope", label: "Visual style", impact: 2,
    commitQuestion: "What visual style do they want?",
    clientQuestion: "Can you share two or three apps whose look you like?",
    options: [
      { id: "plain", label: "Plain with lots of space" }, { id: "bold", label: "Bold and colourful" },
      { id: "match-brand", label: "Match their existing brand" },
    ],
    keywords: STYLE_WORDS,
    affects: ["design", "style", "look", "theme", "colour", "color", "font", "layout", "logo", "icon", "branding", "splash screen", "animation"],
  },
  {
    id: "app-deadline", category: "deadline", label: "Deadline", impact: 2,
    commitQuestion: "When is it due?",
    clientQuestion: "Is there a date you need the app ready by?",
    options: [
      { id: "one-month", label: "Within a month" }, { id: "three-months", label: "Within three months" },
      { id: "flexible", label: "No fixed date" },
    ],
    keywords: DEADLINE_WORDS,
    affects: ["launch"],
  },
  {
    id: "app-updates", category: "updates", label: "Who looks after the app", impact: 2,
    commitQuestion: "Who will fix and update the app after launch?",
    clientQuestion: "After launch, who should fix problems and add updates?",
    options: [{ id: "builder", label: "Me, as paid work" }, { id: "client", label: "The client's own team" }],
    keywords: ["update", "updates", "maintain", "maintenance", "support", "manage", "admin"],
    affects: ["update", "maintenance", "support", "admin", "dashboard", "manage", "notice", "news", "announcement", "event", "offer", "schedule", "menu"],
  },
  {
    id: "app-budget", category: "payment", label: "Budget and changes", impact: 2,
    commitQuestion: "Are the budget and rounds of changes agreed?",
    clientQuestion: "What budget do you have in mind, and how many rounds of changes do you expect?",
    options: [
      { id: "agreed", label: "Yes, both" }, { id: "budget-only", label: "Only the budget" }, { id: "not-discussed", label: "Not discussed" },
    ],
    keywords: [...PAYMENT_WORDS, ...REVISION_WORDS],
    affects: [],
  },
  {
    id: "app-store-account", category: "handover", label: "App store accounts", impact: 1,
    commitQuestion: "Whose store account will publish the app?",
    clientQuestion: "Do you have Google Play or Apple developer accounts, or should we help you set them up?",
    options: [{ id: "client", label: "The client's" }, { id: "builder", label: "Mine" }, { id: "set-up", label: "We need to create one" }],
    keywords: ["developer account", "publish", "source code", "play console"],
    affects: ["publish", "play store", "app store", "release", "launch"],
  },
];
