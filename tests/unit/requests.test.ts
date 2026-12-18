import { describe, expect, it } from "vitest";
import { getRequestFields, validateRequest } from "@/lib/requests";

const lamps = [{ id: "yuhi", name: "Yuhi" }];

describe("request fields", () => {
  it("normalizes a name and picks only editable fields", () => {
    const form = new FormData();
    form.set("lamp_id", "yuhi");
    form.set("name", "  Тест  ");
    form.set("comment", "");
    form.set("status", "closed");
    form.set("owner_id", "other");
    expect(getRequestFields(form)).toEqual({ lamp_id: "yuhi", name: "Тест", comment: "" });
  });

  it("checks model, name and comment limits", () => {
    const fields = { lamp_id: "yuhi", name: "Тест", comment: "" };
    expect(validateRequest(fields, lamps)).toBeNull();
    expect(validateRequest({ ...fields, lamp_id: "unknown" }, lamps)).toBeTruthy();
    expect(validateRequest({ ...fields, name: "   " }, lamps)).toBeTruthy();
    expect(validateRequest({ ...fields, comment: "a".repeat(1001) }, lamps)).toBeTruthy();
  });
});

describe("order acceptance boundaries", () => {
  it("accepts the maximum allowed field lengths", () => {
    expect(validateRequest({ lamp_id: "yuhi", name: "Я".repeat(100), comment: "а".repeat(1000) }, lamps)).toBeNull();
  });

  it("provides a precise validation error for each invalid field", () => {
    const fields = { lamp_id: "yuhi", name: "Тест", comment: "" };
    expect(validateRequest({ ...fields, lamp_id: "" }, lamps)).toBe("Выберите светильник.");
    expect(validateRequest({ ...fields, name: "Я".repeat(101) }, lamps)).toBe("Укажите имя длиной до 100 символов.");
    expect(validateRequest({ ...fields, comment: "а".repeat(1001) }, lamps)).toBe("Сократите комментарий до 1000 символов.");
  });
});
