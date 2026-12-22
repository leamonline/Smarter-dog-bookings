// Loopback only. Never inherit database settings or fetch a hosted calendar.
import { createServer } from "node:http";
import { bookingHandler } from "../mcp/booking.js";

const env = {
  MCP_CUSTOMER_ENABLED: "true",
  MCP_STAFF_ENABLED: "true",
  VITE_SUPABASE_URL: "https://synthetic.invalid",
  VITE_SUPABASE_PUBLISHABLE_KEY: "synthetic",
};
const readPublicData: typeof fetch = async input => {
  if (String(input).endsWith("/get_public_salon_facts")) return Response.json([{
    business_name: "Synthetic Smarter Dog", business_phone: "", business_email: "", business_address: "",
    business_hours: { Monday: { closed: false, open: "08:30", close: "15:00" } },
  }]);
  if (!String(input).endsWith("/get_public_open_days")) return new Response(null, { status: 404 });
  return Response.json([
    { setting_date: "2099-06-01", is_open: true, is_fully_booked: false },
    { setting_date: "2099-06-02", is_open: true, is_fully_booked: true },
  ]);
};
const customer = bookingHandler("customer", env, readPublicData);
const staff = bookingHandler("staff", env, readPublicData);
createServer((req, res) => {
  if (req.url === "/api/mcp/customer") return void customer(req, res);
  if (req.url === "/api/mcp/staff") return void staff(req, res);
  res.writeHead(404).end();
}).listen(3333, "127.0.0.1");
