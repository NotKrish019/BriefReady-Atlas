/*
 * Pure functions: no AI, network, storage or clock, so the same input always
 * gives the same result. AI only reads the text. Everything here decides.
 */
export { sortAnswers } from "./blind-spots";
export { buildBrief } from "./brief";
export { buildChecklist } from "./checklist";
export { labelPoints } from "./labels";
export { mergeReply } from "./merge-reply";
export { detectProjectType } from "./project-type";
export { pickQuestions } from "./questions";
export { findVagueWords } from "./vague-words";
