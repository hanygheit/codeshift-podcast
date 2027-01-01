import { describe, expect, it } from "vitest";
import { pollResultsSearchSchema } from "@/lib/poll-results-search";

describe("poll results host search", () => {
  it("accepts boolean query values from direct host-results links", () => {
    expect(pollResultsSearchSchema.parse({ host: true })).toEqual({ host: true });
  });

  it("continues to accept string host values from router links", () => {
    expect(pollResultsSearchSchema.parse({ host: "true" })).toEqual({ host: "true" });
  });
});
