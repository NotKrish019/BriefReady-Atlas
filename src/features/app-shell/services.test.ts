import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SAMPLE_ANALYSIS, SAMPLE_COMMIT_ANSWERS, SAMPLE_MESSAGE, SAMPLE_REPLY, SAMPLE_REPLY_RESULT,
} from "@/shared/sample";
import { liveServices, sampleServices } from "./services";

const respond = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => Response.json(body, { status }));

afterEach(() => vi.unstubAllGlobals());

describe("requests to our server", () => {
  it("send only the message when analysing", async () => {
    const fetched = respond(SAMPLE_ANALYSIS);
    vi.stubGlobal("fetch", fetched);
    await liveServices.analyse(SAMPLE_MESSAGE);
    expect(fetched.mock.calls[0][0]).toBe("/api/analyse");
    expect(JSON.parse(String(fetched.mock.calls[0][1]?.body))).toEqual({ message: SAMPLE_MESSAGE });
  });

  it("send ids of every decision with a reply, and none of the freelancer's answers", async () => {
    const fetched = respond(SAMPLE_REPLY_RESULT);
    vi.stubGlobal("fetch", fetched);
    await liveServices.reply(SAMPLE_MESSAGE, SAMPLE_REPLY, SAMPLE_ANALYSIS.decisions);
    const body = String(fetched.mock.calls[0][1]?.body);
    expect(JSON.parse(body)).toEqual({
      message: SAMPLE_MESSAGE, reply: SAMPLE_REPLY, decisionIds: ["ordering", "photo-supplier", "deadline"],
    });
    for (const answer of SAMPLE_COMMIT_ANSWERS) expect(body).not.toContain(answer.certainty);
  });

  it("turn a server error into a readable message", async () => {
    vi.stubGlobal("fetch", respond({ error: "Not built yet" }, 501));
    await expect(liveServices.analyse("x")).rejects.toThrow("Not built yet");
  });

  it("reject a reply that is not a review", async () => {
    vi.stubGlobal("fetch", respond({ hello: 1 }));
    await expect(liveServices.analyse("x")).rejects.toThrow();
  });

  it("explain a network failure", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(liveServices.analyse("x")).rejects.toThrow("Could not reach the server");
  });
});

describe("sample mode", () => {
  it("never shows sample results for other text", async () => {
    await expect(sampleServices.analyse("my real client")).rejects.toThrow("sample");
    await expect(sampleServices.reply(SAMPLE_MESSAGE, "my real reply", [])).rejects.toThrow("sample");
  });

  it("never calls the server", async () => {
    const fetched = vi.fn();
    vi.stubGlobal("fetch", fetched);
    await sampleServices.analyse(SAMPLE_MESSAGE);
    await sampleServices.reply(SAMPLE_MESSAGE, SAMPLE_REPLY, []);
    expect(fetched).not.toHaveBeenCalled();
  });
});
