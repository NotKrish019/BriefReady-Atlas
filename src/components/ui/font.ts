import { Fredoka, Urbanist } from "next/font/google";

/** Next.js serves these from our own site, so visitors never contact Google. */
export const displayFont = Urbanist({ subsets: ["latin"] });
export const brandFont = Fredoka({ subsets: ["latin"], weight: ["600", "700"] });
