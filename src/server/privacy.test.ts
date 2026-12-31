import { describe, expect, it } from "vitest";
import { SAMPLE_MESSAGE, SAMPLE_REPLY } from "@/shared/sample";
import { maskPrivateDetails } from "./privacy";

/** Every letter and digit of the secret is hidden, and nothing around it moves. */
function expectHidden(secret: string, before = "Contact: ", after = " thanks") {
  const masked = maskPrivateDetails(before + secret + after);
  expect(masked).toHaveLength((before + secret + after).length);
  expect(masked.startsWith(before)).toBe(true);
  expect(masked.endsWith(after)).toBe(true);
  expect(masked.slice(before.length, before.length + secret.length)).not.toMatch(/[\p{L}\p{N}]/u);
}

describe("hides phone numbers", () => {
  it.each([
    "+91 98765 43210",
    "+91-98765-43210",
    "+919876543210",
    "(+91) 98765 43210",
    "+91 (0) 98765 43210",
    "0091 98765 43210",
    "919876543210",
    "09876543210",
    "9876543210",
    "98765 43210",
    "98765-43210",
    "98765 - 43210",
    "987 654 3210",
    "98 76 54 32 10",
    "9 8 7 6 5 4 3 2 1 0",
    "98765\u00a043210",
    "98765\u201143210",
    "022-2345 6789",
    "(022) 23456789",
    "0484 2345678",
    "+91 22 2345 6789",
    "1800 123 4567",
    "+1 (415) 555-2671",
    "(415) 555-2671",
    "415-555-2671",
    "+44 20 7946 0958",
  ])("%s", (phone) => expectHidden(phone));

  it("hides every number when several are given", () => {
    expect(maskPrivateDetails("9876543210/9812345678, 98111 22333")).not.toMatch(/\d/);
  });

  it("hides a number touching other text", () => {
    expectHidden("9876543210", "Ph:", ".");
    expectHidden("9876543210", "WhatsApp", ", ok");
  });

  it("keeps the numbers next to a phone number", () => {
    expect(maskPrivateDetails("Call 9876543210 Rs 500 advance")).toBe("Call ********** Rs 500 advance");
    expectHidden("98765 43210", "By 10-12-2026 ", " 5 pages");
    expectHidden("+91 98765 43210", "7 ", " 2 pages");
    expectHidden("0484 2345678", "Call ", " 2 pages");
  });
});

describe("hides emails", () => {
  it.each([
    "priya@gmail.com",
    "Priya.Shah+cakes@mail.example.co.in",
    "o'brien_99@my-bakery.shop",
    "9876543210@example.com",
    "प्रिया@example.com",
  ])("%s", (email) => expectHidden(email));

  it("leaves the punctuation around an email", () => {
    expectHidden("a@b.com", "<", ">.");
    expectHidden("a@b.com", "mailto:", ", or call");
  });
});

describe("hides UPI IDs", () => {
  it.each(["anika@okaxis", "anika.jain-1@ybl", "9876543210@paytm", "Bakery_99@UPI"])("%s", (id) => expectHidden(id));

  it("leaves the punctuation around a UPI ID", () => {
    expectHidden("anika@okaxis", "Pay (", ").");
    expectHidden("anika@okaxis", "UPI:", ", Rs 500 advance");
  });
});

describe("keeps what the review needs", () => {
  it.each([
    "Budget is ₹1,50,000",
    "Budget is Rs. 9876543210",
    "Budget is 9876543210/-",
    "Between ₹65500-75500",
    "Between 60000-70000",
    "Between 60000 - 70000 rupees",
    "25000-30000 is fine",
    "$1200.50 or 1.5 lakh",
    "By 31-12-2026",
    "By 2026-12-31 10:30",
    "By 8-1-2026 10.30",
    "From 01.01.2027 - 15.02.2027",
    "By 09/08/2026",
    "Image sizes 600 800 1200",
    "Pin code 400001, 10-12 pages, 3 rounds, open 24/7",
    "10 cakes @ 500 each",
    "10@500, 10@Rs500, 10@Rs 500, 10@INR 500, 10@₹500, 10@rupees 500",
    "Follow @mybakery",
    "Site is www.mybakery.com",
  ])("%s", (text) => expect(maskPrivateDetails(text)).toBe(text));

  it("does not change the sample texts or an empty one", () => {
    for (const text of [SAMPLE_MESSAGE, SAMPLE_REPLY, ""]) expect(maskPrivateDetails(text)).toBe(text);
  });
});

it("keeps every other character in place, including emoji and line breaks", () => {
  const text = "Hi 👋🏽\nme: a.b@c.com 🎂\r\n+91 98765 43210 🙏";
  const masked = maskPrivateDetails(text);
  expect(masked).toBe("Hi 👋🏽\nme: *.*@*.*** 🎂\r\n+** ***** ***** 🙏");
  expect(masked).toHaveLength(text.length);
});
