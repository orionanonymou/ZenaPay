import { describe, expect, it } from "vitest";
import { normalizeChadPhone } from "../server/otp";

describe("OTP phone normalization", () => {
  it("normalizes local, 00235 and international forms", () => {
    expect(normalizeChadPhone("66 12 34 56")).toBe("+23566123456");
    expect(normalizeChadPhone("0023566123456")).toBe("+23566123456");
    expect(normalizeChadPhone("+235 66 12 34 56")).toBe("+23566123456");
  });

  it("rejects non-Chadian or malformed numbers", () => {
    expect(() => normalizeChadPhone("+33612345678")).toThrow("PHONE_CHAD_INVALID");
    expect(() => normalizeChadPhone("6612345")).toThrow("PHONE_CHAD_INVALID");
    expect(() => normalizeChadPhone("+23512345678")).toThrow("PHONE_CHAD_INVALID");
  });
});
