-- public.notify() is meant to be called only from inside other SECURITY
-- DEFINER functions (accept_join_request, remove_participant, etc.) — those
-- calls run under the function owner's privileges regardless of the caller's
-- own grants, so revoking direct client access here does not break them.
--
-- Without this revoke, any authenticated client could call
-- `supabase.rpc('notify', {...})` directly (it inherited EXECUTE from the
-- default-privilege grant in 0001) and forge arbitrary notifications —
-- fake "request accepted" messages, spam, etc. — to any other user.

revoke execute on function public.notify(uuid, notification_type, text, text, uuid, uuid, text)
  from public, anon, authenticated;
