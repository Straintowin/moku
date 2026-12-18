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
