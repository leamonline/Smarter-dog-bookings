import { previewCalendar } from "../../mcp/preview.js";
import { bookingHandler } from "../../mcp/booking.js";

export default bookingHandler("customer", process.env.VERCEL_ENV === "preview" ? previewCalendar : fetch);
