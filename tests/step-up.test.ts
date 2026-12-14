import { describe, expect, it } from "vitest";

import { hashPin, verifyPin } from "../server/step-up";

describe("step-up PIN cryptography", () => {
  it("hashes a PIN with a verifiable salted scrypt digest", () => {
    const encoded = hashPin("123456");

    expect(encoded).toMatch(/^scrypt\$16384\$8\$1\$/);
    expect(encoded).not.toBe("1234");
    expect(verifyPin("123456", encoded)).toBe(true);
    expect(verifyPin("654321", encoded)).toBe(false);
  });

  it("uses a different salt for each PIN hash", () => {
    expect(hashPin("123456")).not.toBe(hashPin("123456"));
  });

  it("rejects malformed or invalid encoded hashes", () => {
    expect(verifyPin("1234", "invalid")).toBe(false);
    expect(verifyPin("1234", "scrypt$16384$8$1$bad$bad")).toBe(false);
  });
});
