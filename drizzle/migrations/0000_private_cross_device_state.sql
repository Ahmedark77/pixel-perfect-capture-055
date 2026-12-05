CREATE TABLE public.app_state (
 user_id uuid NOT NULL,
 key text NOT NULL CHECK (char_length(key) BETWEEN 1 AND 200),
 value jsonb,
 deleted boolean NOT NULL DEFAULT false,
 revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, key)
);
GRANT SELECT, INSERT, UPDATE ON public.app_state TO authenticated;
GRANT ALL ON public.app_state TO service_role;
ALTER TABLE public.app_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their state" ON public.app_state FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Owners create their state" ON public.app_state FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "Owners update their state" ON public.app_state FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE FUNCTION public.save_app_state(p_key text, p_value jsonb, p_deleted boolean, p_revision integer)
RETURNS SETOF public.app_state LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF p_revision < 0 THEN RAISE EXCEPTION 'Invalid revision'; END IF;
 RETURN QUERY INSERT INTO public.app_state AS s (user_id, key, value, deleted, revision)
 SELECT auth.uid(), p_key, CASE WHEN p_deleted THEN NULL ELSE p_value END, p_deleted, 1 WHERE p_revision = 0
 ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value, deleted = EXCLUDED.deleted, revision = s.revision + 1, updated_at = now() WHERE s.revision = p_revision;
 IF NOT FOUND AND p_revision > 0 THEN
  RETURN QUERY UPDATE public.app_state AS s SET value = CASE WHEN p_deleted THEN NULL ELSE p_value END, deleted = p_deleted, revision = s.revision + 1, updated_at = now()
  WHERE s.user_id = auth.uid() AND s.key = p_key AND s.revision = p_revision RETURNING s.*;
 END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.save_app_state(text,jsonb,boolean,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_app_state(text,jsonb,boolean,integer) TO authenticated, service_role;
CREATE FUNCTION public.notify_app_state() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 PERFORM realtime.send('{}'::jsonb, 'changed', 'app-state:' || NEW.user_id::text, true);
 RETURN NEW;
END;
$$;
CREATE TRIGGER notify_app_state AFTER INSERT OR UPDATE ON public.app_state FOR EACH ROW EXECUTE FUNCTION public.notify_app_state();
CREATE POLICY "Owners receive private state notifications" ON realtime.messages FOR SELECT TO authenticated USING (realtime.topic() = 'app-state:' || (SELECT auth.uid())::text);