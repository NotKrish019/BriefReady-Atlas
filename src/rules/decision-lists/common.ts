/** Word groups used by more than one list. Always whole words, in lower case. */

/** The look of something: a style is not settled by any of these alone. */
export const STYLE_WORDS = [
  "style", "look", "colour", "colours", "color", "colors", "theme", "modern", "simple", "clean", "minimal",
  "attractive", "pretty", "beautiful", "nice", "cool", "stylish", "elegant", "professional", "premium",
  "classy", "trendy", "fancy", "unique", "eye-catching", "eye catching", "catchy",
  "sundar", "saaf suthra", "rang", "सुंदर", "सुन्दर", "रंग", "मॉडर्न", "डिज़ाइन", "डिजाइन",
  "looks", "looks like", "feel", "similar to", "inspired by", "calm", "flashy", "elegance", "design ekdum", "serious", "playful", "traditional", "dark", "bright", "colourful", "colorful", "jaisa", "jaisi", "जैसा", "जैसी",
  "red", "blue", "green", "yellow", "purple", "pink", "white", "gold", "golden", "brown",
];

/** Someone supplying something. Only counts beside one of the SUPPLIED_THINGS. */
export const SUPPLY_WORDS = [
  "supply", "supplied", "provide", "provided", "send", "sent", "share", "give", "upload", "arrange", "use", "attached", "attach",
  "i'll shoot", "there are", "will do the", "lena padega", "lena hoga", "lenge", "i have", "we have", "i've", "we've", "i already have", "we already have", "i don't have", "we don't have", "don't have any",
  "do not have", "i will have", "i need you to", "take", "taken", "click", "shoot", "hire", "write", "writes", "written", "draft", "prepare",
  "our own", "my own", "bhej", "bhejunga", "bhejungi", "bhejenge", "de denge", "de dunga", "de dungi", "dunga", "dungi", "denge",
  "mere paas", "hamare paas", "humare paas", "kheech", "kheechna", "khich", "likh", "likhna",
  "भेज", "भेजेंगे", "भेजूंगा", "भेजूंगी", "दे देंगे", "दूंगा", "दूंगी", "देंगे", "मेरे पास", "हमारे पास", "खींच", "खींचना", "लिख", "लिखना",
];

const PHOTOS = [
  "photo", "photos", "photograph", "photographs", "picture", "pictures", "pic", "pics", "image", "images", "photographer",
  "फोटो", "फ़ोटो", "तस्वीर", "तस्वीरें",
];
const TEXTS = [
  "text", "texts", "writing", "content", "wording", "copy", "descriptions", "matter", "everything",
  "कंटेंट", "टेक्स्ट", "जानकारी",
];

/** For decisions about who supplies something: the things to look for, by decision id. */
export const SUPPLIED_THINGS: Partial<Record<string, string[]>> = {
  "web-photo-supplier": PHOTOS,
  "web-text-supplier": TEXTS,
  "app-content-supplier": [...PHOTOS, ...TEXTS],
  "any-materials": [
    ...PHOTOS, ...TEXTS, "file", "files", "footage", "video", "videos", "clips", "recording", "recordings", "data", "documents", "scans", "link",
  ],
  "any-text": ["text", "script", "wording", "captions", "subtitles"],
};

export const DEADLINE_WORDS = [
  "deadline", "due", "launch", "asap", "as soon as possible", "soon", "urgent", "urgently", "quickly",
  "day", "days", "week", "weeks", "month", "months", "today", "tomorrow", "tonight", "weekend",
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "january", "february", "by march", "april", "by may", "june", "july", "august",
  "september", "october", "november", "december", "jan", "feb", "mar", "apr", "jun", "jul", "aug",
  "sep", "sept", "oct", "nov", "dec", "diwali", "christmas", "new year",
  "no rush", "no hurry", "take your time", "no fixed date", "date",
  "jaldi", "hafte", "hafta", "mahine", "mahina", "din", "tareekh", "tarikh", "kab tak",
  "जल्दी", "हफ्ते", "हफ़्ते", "हफ्ता", "महीने", "महीना", "दिन", "दिनों", "तारीख", "तारीख़", "कब तक", "दिवाली",
];

export const PAYMENT_WORDS = [
  "budget", "i will pay", "i'll pay", "we will pay", "we'll pay", "can pay", "payment terms", "payment after", "payment before",
  "kitna paisa", "kitne paise", "paisa", "paise", "kharcha", "kharch", "sasta", "kitna lagega", "kitne ka",
  "पैसा", "पैसे", "खर्च", "ख़र्च", "खर्चा", "बजट", "रुपये", "रुपए", "सस्ता", "कीमत",
  "price range", "quote", "quotation", "cost", "costs", "charge", "charges", "your fee", "your fees", "your rate", "your rates", "rate per",
  "advance", "deposit", "instalment", "instalments", "installment", "installments", "affordable", "cheap", "reasonable", "afford", "spend", "free of cost",
];

export const REVISION_WORDS = ["revision", "revisions", "rounds", "changes", "tweaks", "amendments", "iterations", "edits", "corrections", "unlimited"];

/** Tasks that need pictures. */
export const PHOTO_TASKS = [
  "photo", "photograph", "photography", "picture", "pic", "image", "gallery", "galleries", "slideshow", "slider",
  "carousel", "banner", "portfolio", "video", "lookbook", "project", "past work", "our work", "case study", "case studies", "before after", "room", "property", "properties", "collection", "showcase", "brochure", "shot",
  "before and after", "before-and-after", "catalogue", "catalog", "product",
  "tasveer", "फोटो", "फ़ोटो", "तस्वीर", "तस्वीरें", "वीडियो", "गैलरी",
];

/** Tasks that need words written. */
export const TEXT_TASKS = [
  "text", "copy", "content", "wording", "description", "about", "bio", "story", "stories", "blog", "article",
  "faq", "testimonial", "review", "caption", "headline", "tagline", "terms", "policy", "service", "project", "course", "syllabus", "package", "itinerary", "itineraries", "recipe", "guide", "tips",
  "profile", "mission", "history", "event", "job", "vacancy", "vacancies", "doctor", "teacher", "partner", "sponsor", "brochure", "instruction", "rules", "facilities", "case study", "case studies", "policies",
  "menu", "dish", "dishes", "catalogue", "catalog", "team", "staff", "certificate", "award", "newsletter",
  "language", "bilingual", "translate", "translation", "hindi", "english",
  "मेन्यू", "मेनू", "जानकारी", "कहानी",
];

/**
 * Safe Start: small facts that can be laid out before the big questions are answered.
 * A task with none of these words, and none we know to be affected, counts as "in doubt".
 */
export const SAFE_TASKS = [
  "price", "weight", "opening hours", "working hours", "timing", "timetable", "address", "map", "directions",
  "phone number", "search", "back to top", "emi",
];

/** Safe Start: tasks this wide need every big question answered first. */
export const WHOLE_JOB = [
  "website", "web site", "site", "webpage", "homepage", "home page", "landing page", "pages", "app", "application", "online store", "online shop",
];
