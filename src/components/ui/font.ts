import { Urbanist } from "next/font/google";

/** Next.js serves this from our own site, so visitors never contact Google. */
export const displayFont = Urbanist({ subsets: ["latin"] });
