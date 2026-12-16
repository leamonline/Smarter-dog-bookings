-- Some local defaults grant anon directly, independently of PUBLIC. Keep
-- the existing staff check and authenticated grant. See pgTAP 273, case 10.
revoke execute on function public.mark_whatsapp_conversation_read(uuid) from anon;
