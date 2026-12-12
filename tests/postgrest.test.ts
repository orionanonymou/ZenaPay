import { describe, expect, it } from "vitest";
import { safeSearch } from "../server/postgrest";

describe("PostgREST search sanitization", () => {
  it("removes filter syntax while preserving ordinary phone and text searches", () => {
    expect(safeSearch("235 66+12,foo(bar)%baz.test")).toBe("235 66+12 foo bar baz test");
    expect(safeSearch("  Amina   Issa  ")).toBe("Amina Issa");
  });

  it("rejects an empty or syntax-only search", () => {
    expect(safeSearch("%,().")).toBeUndefined();
    expect(safeSearch(undefined)).toBeUndefined();
  });
});
