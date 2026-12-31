import { afterEach, describe, expect, it, vi } from "vitest";
import { AiUnavailableError } from "./errors";
import { askGroq } from "./groq";

const call = { step: "check" as const, instructions: "Check the quotes", input: "a cake form", schema: { type: "object" } };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("missing key", () => {
  it("reports the AI as unavailable instead of calling it", async () => {
    vi.stubEnv("GROQ_API_KEY", "");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await expect(askGroq(call)).rejects.toThrow(AiUnavailableError);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("askGroq", () => {
  function stubReply(body: unknown, status = 200) {
    vi.stubEnv("GROQ_API_KEY", "test-key");
    const fetchSpy = vi.fn(async (_url: string, _init: RequestInit) => Response.json(body, { status }));
    vi.stubGlobal("fetch", fetchSpy);
    return fetchSpy;
  }

  it("keeps client text out of the instructions and returns parsed JSON", async () => {
    const fetchSpy = stubReply({ choices: [{ message: { content: '{"ok":true}' } }] });
    await expect(askGroq(call)).resolves.toEqual({ ok: true });
    const sent = JSON.parse(fetchSpy.mock.calls[0][1].body as string);
    expect(sent.messages).toEqual([
      { role: "system", content: call.instructions },
      { role: "user", content: call.input },
    ]);
  });

  it("uses a different model for each step", async () => {
    const fetchSpy = stubReply({ choices: [{ message: { content: "{}" } }] });
    await askGroq({ ...call, step: "read" });
    await askGroq({ ...call, step: "check" });
    const models = fetchSpy.mock.calls.map(([, init]) => JSON.parse(init.body as string).model);
    expect(new Set(models).size).toBe(2);
  });

  it("uses the second key for the check, or the main key if there is no second one", async () => {
    const fetchSpy = stubReply({ choices: [{ message: { content: "{}" } }] });
    const keyOf = (index: number) => new Headers(fetchSpy.mock.calls[index][1].headers).get("Authorization");
    vi.stubEnv("GROQ_CHECK_API_KEY", "second-key");
    await askGroq({ ...call, step: "read" });
    await askGroq({ ...call, step: "check" });
    vi.stubEnv("GROQ_CHECK_API_KEY", "");
    await askGroq({ ...call, step: "check" });
    expect([0, 1, 2].map(keyOf)).toEqual(["Bearer test-key", "Bearer second-key", "Bearer test-key"]);
  });

  it("tries once more, with less thinking, when Groq got no valid JSON from the model", async () => {
    const fetchSpy = stubReply({ error: { code: "json_validate_failed" } }, 400);
    await expect(askGroq(call)).rejects.toThrow("status 400");
    const efforts = fetchSpy.mock.calls.map(([, init]) => JSON.parse(init.body as string).reasoning_effort);
    expect(efforts).toEqual(["medium", "low"]);
    fetchSpy.mockResolvedValueOnce(Response.json({}, { status: 400 }));
    fetchSpy.mockResolvedValueOnce(Response.json({ choices: [{ message: { content: '{"ok":true}' } }] }));
    await expect(askGroq(call)).resolves.toEqual({ ok: true });
  });

  it("starts with less thinking on a long text, which would otherwise use up the minute's allowance", async () => {
    const fetchSpy = stubReply({ choices: [{ message: { content: "{}" } }] });
    await askGroq({ ...call, input: "a".repeat(2501) });
    expect(JSON.parse(fetchSpy.mock.calls[0][1].body as string).reasoning_effort).toBe("low");
  });

  it("waits and tries again when Groq says the wait is only seconds", async () => {
    const fetchSpy = stubReply({ choices: [{ message: { content: '{"ok":true}' } }] });
    fetchSpy.mockResolvedValueOnce(Response.json({}, { status: 429, headers: { "retry-after": "0.01" } }));
    await expect(askGroq(call)).resolves.toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("does not wait when the day's allowance is used up", async () => {
    const fetchSpy = stubReply({});
    fetchSpy.mockResolvedValue(Response.json({}, { status: 429, headers: { "retry-after": "840" } }));
    await expect(askGroq(call)).rejects.toThrow("status 429");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("does not repeat a request after a rate limit with no waiting time", async () => {
    const fetchSpy = stubReply({}, 429);
    await expect(askGroq(call)).rejects.toThrow("status 429");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("treats a rate limit and broken JSON as unavailable", async () => {
    stubReply({}, 429);
    await expect(askGroq(call)).rejects.toThrow("status 429");
    stubReply({ choices: [{ message: { content: "not json" } }] });
    await expect(askGroq(call)).rejects.toThrow(AiUnavailableError);
  });

  it("rotates through comma-separated keys round-robin and falls over on 429", async () => {
    vi.stubEnv("GROQ_API_KEYS", "key-a, key-b, key-c");
    const fetchSpy = vi.fn(async (_url: string, _init: RequestInit) =>
      Response.json({ choices: [{ message: { content: '{"ok":true}' } }] }),
    );
    vi.stubGlobal("fetch", fetchSpy);
    const keyOf = (index: number) => new Headers(fetchSpy.mock.calls[index][1].headers).get("Authorization");

    await askGroq({ ...call, step: "read" });
    await askGroq({ ...call, step: "read" });
    await askGroq({ ...call, step: "read" });
    expect([0, 1, 2].map(keyOf)).toEqual(["Bearer key-a", "Bearer key-b", "Bearer key-c"]);

    fetchSpy.mockResolvedValueOnce(Response.json({}, { status: 429, headers: { "retry-after": "840" } }));
    fetchSpy.mockResolvedValueOnce(Response.json({ choices: [{ message: { content: '{"rotated":true}' } }] }));
    await expect(askGroq({ ...call, step: "read" })).resolves.toEqual({ rotated: true });
    expect([3, 4].map(keyOf)).toEqual(["Bearer key-a", "Bearer key-b"]);
  });

  it("fails with status 429 when every key in the pool is exhausted", async () => {
    vi.stubEnv("GROQ_API_KEYS", "key-x,key-y");
    const fetchSpy = vi.fn(async () => Response.json({}, { status: 429, headers: { "retry-after": "840" } }));
    vi.stubGlobal("fetch", fetchSpy);
    await expect(askGroq({ ...call, step: "read" })).rejects.toThrow("status 429");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
