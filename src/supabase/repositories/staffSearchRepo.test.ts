import { describe, expect, it, vi } from "vitest";
import { bookingDate, readStaffSearch } from "./staffSearchRepo";

const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("../client", () => ({ supabase: { rpc, from } }));

function directories() {
  const dogs = [
    { id: "one", name: "Juniper", owner_name: "Jess", owner_surname: "Hill", owner_phone: "07700 900111" },
    { id: "two", name: "Oak", owner_name: "Will", owner_surname: "Hill", owner_phone: "07700 900112" },
  ];
  rpc.mockImplementation(name => ({
    abortSignal: () => ({ data: { rows: name === "search_dogs_directory" ? dogs : [] } }),
  }));
  const rows = [{
    id: "appointment", booking_date: "2027-06-11", slot: "09:30", dog_name_snapshot: "Older name",
    dogs: { name: "Juniper", humans: { name: "Jess", surname: "Hill" } },
  }];
  const query = {
    select: vi.fn().mockReturnThis(), in: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(), lt: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(),
    abortSignal: vi.fn().mockResolvedValueOnce({ data: rows }).mockResolvedValue({ data: [] }),
  };
  from.mockReturnValue(query);
  return query;
}

describe("staff search reads", () => {
  it.each(["Jess Hill", "+44 7700 900111"])("narrows broad RPC matches before searching appointments for %s", async term => {
    const query = directories();
    const result = await readStaffSearch(term, [], new AbortController().signal);
    expect(result.dogs.map(dog => dog.id)).toEqual(["one"]);
    expect(query.in.mock.calls).toEqual([["dog_id", ["one"]], ["dog_id", ["one"]]]);
    expect(result.bookings).toEqual([
      { id: "appointment", date: "2027-06-11", slot: "09:30", dogName: "Juniper", owner: "Jess Hill" },
    ]);
  });

  it("only accepts real calendar dates", () => {
    expect(bookingDate("29/2/2028")).toBe("2028-02-29");
    expect(bookingDate("2027-02-29")).toBeNull();
  });
});
