import { previewCalendar } from "../../mcp/preview.js";
import { bookingHandler } from "../../mcp/booking.js";

export default bookingHandler("staff", process.env.VERCEL_ENV === "preview" ? previewCalendar : fetch);
