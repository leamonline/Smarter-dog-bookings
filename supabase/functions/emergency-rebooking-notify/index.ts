import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleEmergencyRebookingNotify } from "./handler.ts";

serve(handleEmergencyRebookingNotify);
