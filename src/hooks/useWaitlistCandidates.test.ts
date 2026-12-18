import { describe, expect, it } from "vitest";
import { buildWaitlistCandidates } from "./useWaitlistCandidates";

describe("buildWaitlistCandidates", () => {
  it("adds an owner the app has not loaded when the directory finds their dog", () => {
    const remote = {
      humans: [],
      dogs: [{ id: "d1", name: "Rex", _humanId: "h9", ownerFullName: "Sam Smith", ownerPhone: "07123456789" }],
    };
    expect(buildWaitlistCandidates("rex", [{ humans: [], dogs: [] }, remote])).toEqual([
      { id: "h9", fullName: "Sam Smith", phone: "07123456789", dogNames: ["Rex"] },
    ]);
  });

  it("merges the same customer from both sources once, with every dog", () => {
    const local = { humans: [{ id: "h1", fullName: "Jo Bloggs", phone: "07000 000001" }], dogs: [{ id: "d1", name: "Alfie", _humanId: "h1" }] };
    const remote = { humans: [{ id: "h1", fullName: "Jo Bloggs", phone: "07000 000001" }], dogs: [{ id: "d2", name: "Bramble", _humanId: "h1", ownerFullName: "Jo Bloggs" }] };
    const result = buildWaitlistCandidates("jo bloggs", [local, remote]);
    expect(result).toHaveLength(1);
    expect(result[0].dogNames).toEqual(["Alfie", "Bramble"]);
  });

  it("matches a full name typed with a space and puts name matches first", () => {
    const local = {
      humans: [
        { id: "h1", name: "Ann", surname: "Lee" },
        { id: "h2", name: "Lee", surname: "Ann" },
      ],
      dogs: [],
    };
    expect(buildWaitlistCandidates("lee", [local]).map((c) => c.id)).toEqual(["h2", "h1"]);
    expect(buildWaitlistCandidates("ann lee", [local]).map((c) => c.id)).toEqual(["h1"]);
  });

  it("returns nothing for a blank term", () => {
    expect(buildWaitlistCandidates("  ", [{ humans: [{ id: "h1", fullName: "A" }], dogs: [] }])).toEqual([]);
  });
});
