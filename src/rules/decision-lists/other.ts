import type { Decision } from "@/shared/types";
import {
  DEADLINE_WORDS, PAYMENT_WORDS, REVISION_WORDS, STYLE_WORDS, TEXT_TASKS,
} from "./common";

/** General list for any project. The AI may pick ids from here, but never writes a decision. */
export const other: Decision[] = [
  {
    id: "any-deliverable", category: "scope", label: "What will be delivered", impact: 3,
    commitQuestion: "Do you know exactly what to deliver?",
    clientQuestion: "What exactly should you have in your hands when the work is finished?",
    options: [
      { id: "clear", label: "Yes, exactly" }, { id: "roughly", label: "Roughly" }, { id: "unknown", label: "Not yet" },
    ],
    keywords: ["deliver", "deliverable", "deliverables", "final version", "end result", "finished"],
    affects: "everything",
  },
  {
    id: "any-amount", category: "scope", label: "How much work", impact: 3,
    commitQuestion: "Is the amount of work agreed?",
    clientQuestion: "How much is needed? For example: the number of items, pages, minutes or rows.",
    options: [
      { id: "fixed", label: "A fixed amount" }, { id: "range", label: "A rough range" }, { id: "ongoing", label: "Ongoing work" },
    ],
    keywords: [
      "how many", "number of", "pages", "minutes", "minute", "hours", "rows", "entries", "items", "words", "slides", "pieces", "length",
    ],
    affects: "everything",
  },
  {
    id: "any-materials", category: "content", label: "Who supplies the materials", impact: 3,
    commitQuestion: "Who supplies the files and materials?",
    clientQuestion: "Will you send us the files and materials we need, or should we find them?",
    options: [{ id: "client", label: "The client" }, { id: "builder", label: "Me" }, { id: "both", label: "Some from each" }],
    keywords: ["i will share", "i'll share", "share with you", "attached", "footage", "raw files", "drive link", "google drive"],
    affects: [
      "file", "footage", "clip", "photo", "picture", "image", "gallery", "galleries", "video", "music", "song", "audio", "recording",
      "data", "document", "scan", "scanned", "spreadsheet", "material", "edit", "editing", "highlight", "slideshow",
    ],
  },
  {
    id: "any-text", category: "content", label: "Who writes the words", impact: 2,
    commitQuestion: "Who will write any text or script?",
    clientQuestion: "Is there any text or script to write, and who should write it?",
    options: [{ id: "client", label: "The client" }, { id: "builder", label: "Me" }, { id: "none", label: "No text needed" }],
    keywords: ["write", "written", "writing", "script", "wording", "the text", "captions", "subtitles"],
    affects: [...TEXT_TASKS, "script", "subtitle", "title", "voiceover", "voice over", "narration", "write", "writing"],
  },
  {
    id: "any-audience", category: "scope", label: "Who it is for", impact: 2,
    commitQuestion: "Who is it for?",
    clientQuestion: "Who will see or use this?",
    options: [
      { id: "customers", label: "Customers" }, { id: "staff", label: "Their own team" }, { id: "private", label: "Family and friends" },
    ],
    keywords: ["audience", "customers", "clients", "students", "guests", "family", "friends", "viewers", "readers"],
    affects: ["audience", "invitation", "advert", "advertisement", "ad", "campaign", "post"],
  },
  {
    id: "any-style", category: "scope", label: "Style", impact: 2,
    commitQuestion: "What style do they want?",
    clientQuestion: "Can you share two or three examples you like?",
    options: [
      { id: "plain", label: "Plain and simple" }, { id: "lively", label: "Lively and colourful" }, { id: "formal", label: "Formal" },
    ],
    keywords: STYLE_WORDS,
    affects: [
      "design", "style", "look", "theme", "colour", "color", "font", "layout", "music", "song", "transition", "effect", "animation", "title",
    ],
  },
  {
    id: "any-deadline", category: "deadline", label: "Deadline", impact: 3,
    commitQuestion: "When is it due?",
    clientQuestion: "Is there a date you need this by?",
    options: [
      { id: "one-week", label: "Within a week" }, { id: "one-month", label: "Within a month" }, { id: "flexible", label: "No fixed date" },
    ],
    keywords: DEADLINE_WORDS,
    affects: [],
  },
  {
    id: "any-budget", category: "payment", label: "Budget and payment", impact: 2,
    commitQuestion: "Is the budget agreed?",
    clientQuestion: "What budget do you have in mind, and how would you like to pay?",
    options: [
      { id: "agreed", label: "Yes, agreed" }, { id: "range", label: "Only a rough range" }, { id: "not-discussed", label: "Not discussed" },
    ],
    keywords: PAYMENT_WORDS,
    affects: [],
  },
  {
    id: "any-revisions", category: "payment", label: "Rounds of changes", impact: 2,
    commitQuestion: "How many rounds of changes are included?",
    clientQuestion: "Are two rounds of changes after the first version enough for you?",
    options: [{ id: "one", label: "One round" }, { id: "two", label: "Two rounds" }, { id: "more", label: "Three or more" }],
    keywords: REVISION_WORDS,
    affects: ["revision"],
  },
  {
    id: "any-approval", category: "scope", label: "Who approves the work", impact: 1,
    commitQuestion: "Who gives the final approval?",
    clientQuestion: "Who will give the final approval: you, or someone else as well?",
    options: [{ id: "client", label: "The person who wrote to me" }, { id: "others", label: "Other people too" }],
    keywords: ["approve", "approval", "my boss", "my partner", "my team", "my manager"],
    affects: ["approval", "final"],
  },
  {
    id: "any-updates", category: "updates", label: "Changes after delivery", impact: 1,
    commitQuestion: "Who makes changes after delivery?",
    clientQuestion: "After we deliver, will you make later changes yourself, or should we?",
    options: [{ id: "client", label: "The client" }, { id: "builder", label: "Me, as new work" }, { id: "none", label: "None expected" }],
    keywords: ["update", "updates", "maintain", "maintenance", "regularly", "every week", "every month", "ongoing"],
    affects: ["update", "maintenance", "weekly", "monthly", "template"],
  },
  {
    id: "any-format", category: "handover", label: "File type and handover", impact: 2,
    commitQuestion: "Which file type must you deliver, and how?",
    clientQuestion: "Which file type do you need, and how should we send it to you?",
    options: [
      { id: "finished", label: "Finished file only" }, { id: "editable", label: "Editable files too" }, { id: "printed", label: "A printed copy" },
    ],
    keywords: ["format", "pdf", "mp4", "excel", "word document", "google sheets", "powerpoint", "usb", "pendrive", "pen drive", "source files"],
    affects: ["format", "export", "pdf", "mp4", "excel", "spreadsheet", "powerpoint", "usb", "print", "printed", "file", "upload"],
  },
];
