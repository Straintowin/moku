import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/advisor/route";
import { parseAdvisorChoice } from "@/lib/advisor";

function request(query: string) {
  return new Request("http://localhost/api/advisor", { method: "POST", body: JSON.stringify({ query }) });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("advisor API", () => {
  it("rejects invalid input and reports missing configuration", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect((await POST(request("   "))).status).toBe(400);
    expect((await POST(request("a".repeat(601)))).status).toBe(400);
    expect((await POST(request("Нужен светильник"))).status).toBe(503);
  });

  it("maps a provider choice onto a confirmed catalog product", async () => {
    vi.stubEnv("GEMINI_API_KEY", "fake-test-key");
    vi.stubEnv("GEMINI_MODEL", "gemini-test");
    const provider = vi.fn(async () => Response.json({
      modelVersion: "gemini-test",
      candidates: [{ content: { parts: [{ text: '{"choice":"yuhi","message":"Придуманная цена"}' }] } }],
    }));
    vi.stubGlobal("fetch", provider);
    const response = await POST(request("Напольный светильник"));
    expect(response.status).toBe(200);
    const reply = await response.json();
    expect(reply).toMatchObject({ choice: "yuhi", lamp: { href: "/catalog/yuhi" } });
    expect(reply.message).not.toContain("Придуманная цена");
    expect(provider).toHaveBeenCalledWith(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent",
      expect.objectContaining({ headers: expect.objectContaining({ "x-goog-api-key": "fake-test-key" }) }),
    );
  });

  it("retries a temporary provider error once with the same deadline", async () => {
    vi.stubEnv("GEMINI_API_KEY", "fake-test-key");
    const provider = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({}, { status: 503 }))
      .mockResolvedValueOnce(Response.json({
        candidates: [{ content: { parts: [{ text: '{"choice":"yuhi"}' }] } }],
      }));
    vi.stubGlobal("fetch", provider);
    const response = await POST(request("Нужен напольный светильник"));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ choice: "yuhi" });
    expect(provider).toHaveBeenCalledTimes(2);
    expect(provider.mock.calls[0][1]?.signal).toBe(provider.mock.calls[1][1]?.signal);
  });

  it("reports a distinct error when the provider deadline expires", async () => {
    vi.stubEnv("GEMINI_API_KEY", "fake-test-key");
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
    vi.stubGlobal("fetch", vi.fn(async () => { throw new DOMException("Timed out", "AbortError"); }));
    const response = await POST(request("Нужен светильник"));
    expect(response.status).toBe(504);
    expect(await response.json()).toEqual({ error: "timeout" });
  });

  it("does not expose provider error response or unknown products", async () => {
    vi.stubEnv("GEMINI_API_KEY", "fake-test-key");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "provider body" }, { status: 429 })));
    const response = await POST(request("Нужен светильник"));
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(parseAdvisorChoice('{"choice":"sakura"}')).toBeUndefined();
  });
});
