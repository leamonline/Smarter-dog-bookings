import { describe, expect, it } from "vitest";
import { suggestCare, suggestedDog } from "./careSuggestion";

describe("staff care suggestions", () => {
  it("keeps separate verbatim requests without copying an unrelated question", () => {
    const allergy = "Luna has developed an allergy to oatmeal shampoo.";
    const trim = "Please leave the hair on Luna’s ears longer.";
    expect(suggestCare(allergy + " " + trim + " Is Wednesday free?")).toEqual([
      { kind: "welfare", text: allergy }, { kind: "grooming", text: trim },
    ]);
  });
  it.each(["Wednesday works", "No known allergies.", "Luna isn’t allergic to shampoo.", "Keep Wednesday free"])(
    "does not flag %s", text => expect(suggestCare(text)).toEqual([]),
  );
  it("avoids guessing between dogs, even if names overlap", () => {
    const dogs = [{ id: "1", name: "Lu" }, { id: "2", name: "Luna" }];
    expect(suggestedDog("Luna’s ears", dogs)).toBe("2");
    expect(suggestedDog("Lu and Luna", dogs)).toBe("");
    expect(suggestedDog("Her ears", dogs)).toBe("");
  });
});
