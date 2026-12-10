import { describe, expect, it } from "vitest";
import type { WizardDog } from "../types/index";
import { toggleDogSelection } from "./wizardSelection";

const dog = (id: string): WizardDog => ({ dogId: id, name: id.toUpperCase(), size: "small" });

describe("toggleDogSelection", () => {
  it("adds a dog that is not chosen yet", () => {
    expect(toggleDogSelection([dog("a")], dog("b")).map((d) => d.dogId)).toEqual(["a", "b"]);
  });

  it("removes a dog that is already chosen", () => {
    expect(toggleDogSelection([dog("a"), dog("b")], dog("a")).map((d) => d.dogId)).toEqual(["b"]);
  });

  it("refuses a fifth dog and hands back the very same array", () => {
    const four = [dog("a"), dog("b"), dog("c"), dog("d")];
    expect(toggleDogSelection(four, dog("e"))).toBe(four);
  });

  it("still lets a dog be removed when the visit is full", () => {
    const four = [dog("a"), dog("b"), dog("c"), dog("d")];
    expect(toggleDogSelection(four, dog("d")).map((d) => d.dogId)).toEqual(["a", "b", "c"]);
  });

  it("honours a different ceiling", () => {
    const one = [dog("a")];
    expect(toggleDogSelection(one, dog("b"), 1)).toBe(one);
  });

  it("never mutates its input", () => {
    const prev = Object.freeze([dog("a")]) as WizardDog[];
    expect(() => toggleDogSelection(prev, dog("b"))).not.toThrow();
    expect(() => toggleDogSelection(prev, dog("a"))).not.toThrow();
    expect(prev).toHaveLength(1);
  });
});
