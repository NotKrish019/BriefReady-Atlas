import type { Decision } from "@/shared/types";
import { DEADLINE_WORDS, PAYMENT_WORDS, REVISION_WORDS, STYLE_WORDS } from "./common";

export const logo: Decision[] = [
  {
    id: "logo-name", category: "content", label: "Exact name on the logo", impact: 3,
    commitQuestion: "Do you know the exact name to put on the logo?",
    clientQuestion: "What exact name should the logo show, with its spelling and capital letters?",
    options: [
      { id: "full", label: "The full business name" }, { id: "short", label: "A short name or initials" }, { id: "none", label: "Symbol only" },
    ],
    keywords: ["name", "named", "called", "initials", "tagline", "slogan"],
    affects: "everything",
  },
  {
    id: "logo-type", category: "scope", label: "Kind of logo", impact: 3,
    commitQuestion: "What kind of logo do they want?",
    clientQuestion: "Would you like a symbol, just the name in special lettering, or both?",
    options: [
      { id: "symbol", label: "A symbol" }, { id: "lettering", label: "Lettering only" }, { id: "both", label: "Both together" },
    ],
    keywords: ["symbol", "icon", "wordmark", "lettering", "mascot", "monogram", "emblem"],
    affects: "everything",
  },
  {
    id: "logo-style", category: "scope", label: "Visual style", impact: 3,
    commitQuestion: "What style do they want?",
    clientQuestion: "Can you share two or three logos you like, and say why?",
    options: [
      { id: "plain", label: "Plain and simple" }, { id: "playful", label: "Playful" },
      { id: "traditional", label: "Traditional" }, { id: "luxury", label: "Luxury" },
    ],
    keywords: STYLE_WORDS.filter((word) => !word.startsWith("colo")),
    affects: "everything",
  },
  {
    id: "logo-colours", category: "scope", label: "Colours", impact: 2,
    commitQuestion: "Are the colours decided?",
    clientQuestion: "Are there colours we must use or avoid?",
    options: [
      { id: "given", label: "They gave colours" }, { id: "free", label: "I choose" }, { id: "mono", label: "Black and white" },
    ],
    keywords: [
      "colour", "colours", "color", "colors", "red", "blue", "green", "yellow", "orange", "purple", "pink", "black",
      "white", "gold", "golden", "silver", "brown", "grey", "gray",
    ],
    affects: ["colour", "color", "coloured", "colored", "palette", "background", "version", "black and white"],
  },
  {
    id: "logo-uses", category: "scope", label: "Where it will be used", impact: 2,
    commitQuestion: "Where will the logo be used?",
    clientQuestion: "Where will you use the logo? For example: signs, packaging, clothes or social media.",
    options: [
      { id: "online", label: "Online only" }, { id: "print", label: "Print only" }, { id: "both", label: "Online and print" },
    ],
    keywords: [
      "print", "printed", "sign", "signboard", "signage", "packaging", "business card", "business cards", "visiting card",
      "visiting cards", "t-shirt", "t-shirts", "social media", "instagram", "banner", "sticker", "stickers",
    ],
    affects: [
      "print", "printed", "sign", "signboard", "signage", "packaging", "card", "t-shirt", "banner", "sticker", "social media",
      "instagram", "letterhead", "stationery", "favicon", "size", "version",
    ],
  },
  {
    id: "logo-files", category: "handover", label: "Files to deliver", impact: 2,
    commitQuestion: "Which files must you deliver?",
    clientQuestion: "Which file types do you need: PNG for screens, or SVG and PDF for printing too?",
    options: [
      { id: "png", label: "PNG only" }, { id: "print-ready", label: "PNG, SVG and PDF" }, { id: "editable", label: "Editable source files too" },
    ],
    keywords: ["file", "files", "png", "svg", "pdf", "vector", "source file", "source files", "transparent"],
    affects: ["file", "format", "png", "svg", "pdf", "vector", "export", "transparent"],
  },
  {
    id: "logo-options", category: "payment", label: "First ideas and changes", impact: 2,
    commitQuestion: "How many first ideas and rounds of changes are included?",
    clientQuestion: "Would three first ideas and two rounds of changes suit you?",
    options: [
      { id: "small", label: "One idea, one round" }, { id: "standard", label: "Three ideas, two rounds" }, { id: "unlimited", label: "Until they are happy" },
    ],
    keywords: [...REVISION_WORDS, "options", "concepts", "ideas", "samples", "drafts"],
    affects: ["concept", "option", "draft", "sample", "idea", "variation", "revision"],
  },
  {
    id: "logo-budget", category: "payment", label: "Budget and payment", impact: 2,
    commitQuestion: "Is the budget agreed?",
    clientQuestion: "What budget do you have in mind for the logo?",
    options: [
      { id: "agreed", label: "Yes, agreed" }, { id: "range", label: "Only a rough range" }, { id: "not-discussed", label: "Not discussed" },
    ],
    keywords: PAYMENT_WORDS,
    affects: [],
  },
  {
    id: "logo-deadline", category: "deadline", label: "Deadline", impact: 2,
    commitQuestion: "When is it due?",
    clientQuestion: "Is there a date you need the logo by?",
    options: [
      { id: "one-week", label: "Within a week" }, { id: "one-month", label: "Within a month" }, { id: "flexible", label: "No fixed date" },
    ],
    keywords: DEADLINE_WORDS,
    affects: [],
  },
  {
    id: "logo-later-changes", category: "updates", label: "Changes after delivery", impact: 1,
    commitQuestion: "Who makes changes after the logo is delivered?",
    clientQuestion: "If you need a new size or version later, should we make it, or will you edit it yourself?",
    options: [{ id: "builder", label: "Me, as new work" }, { id: "client", label: "The client" }],
    keywords: ["later", "in future", "in the future", "edit", "update"],
    affects: ["editable", "template"],
  },
];
