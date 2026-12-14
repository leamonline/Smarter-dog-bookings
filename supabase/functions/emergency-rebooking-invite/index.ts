import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleEmergencyRebookingInvite } from "./handler.ts";

serve(handleEmergencyRebookingInvite);
