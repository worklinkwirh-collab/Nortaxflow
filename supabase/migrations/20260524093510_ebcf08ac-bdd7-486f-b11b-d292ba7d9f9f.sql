
-- =========================================================
-- 1. Shipments: staff-only reads + public tracking RPC
-- =========================================================
DROP POLICY IF EXISTS "Shipments public read" ON public.shipments;
CREATE POLICY "Shipments staff read" ON public.shipments
  FOR SELECT USING (public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "Shipments public create" ON public.shipments;
CREATE POLICY "Shipments public create" ON public.shipments
  FOR INSERT WITH CHECK (
    length(customer_name) BETWEEN 1 AND 200
    AND length(customer_email) BETWEEN 3 AND 320
    AND length(origin) BETWEEN 1 AND 500
    AND length(destination) BETWEEN 1 AND 500
    AND length(tracking_number) BETWEEN 4 AND 64
  );

DROP POLICY IF EXISTS "Updates public read" ON public.shipment_updates;
CREATE POLICY "Updates staff read" ON public.shipment_updates
  FOR SELECT USING (public.is_staff(auth.uid()));

CREATE OR REPLACE FUNCTION public.get_shipment_by_tracking(_tn text)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  s public.shipments%ROWTYPE;
  ups jsonb;
BEGIN
  IF _tn IS NULL OR length(trim(_tn)) < 3 OR length(_tn) > 64 THEN
    RETURN NULL;
  END IF;
  SELECT * INTO s FROM public.shipments
    WHERE lower(tracking_number) = lower(trim(_tn)) LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT coalesce(jsonb_agg(
    jsonb_build_object('stage', stage, 'note', note, 'created_at', created_at)
    ORDER BY created_at
  ), '[]'::jsonb)
  INTO ups FROM public.shipment_updates WHERE shipment_id = s.id;
  RETURN jsonb_build_object(
    'id', s.id, 'tracking_number', s.tracking_number, 'vehicle_id', s.vehicle_id,
    'customer_name', s.customer_name, 'customer_email', s.customer_email,
    'origin', s.origin, 'destination', s.destination, 'stage', s.stage,
    'created_at', s.created_at, 'updates', ups
  );
END $$;
REVOKE ALL ON FUNCTION public.get_shipment_by_tracking(text) FROM public;
GRANT EXECUTE ON FUNCTION public.get_shipment_by_tracking(text) TO anon, authenticated;

-- =========================================================
-- 2. Chat threads + messages: staff-only reads
-- =========================================================
DROP POLICY IF EXISTS "Threads public read" ON public.chat_threads;
DROP POLICY IF EXISTS "Threads public update" ON public.chat_threads;
DROP POLICY IF EXISTS "Threads public create" ON public.chat_threads;

CREATE POLICY "Threads staff read" ON public.chat_threads
  FOR SELECT USING (public.is_staff(auth.uid()));
CREATE POLICY "Threads staff update" ON public.chat_threads
  FOR UPDATE USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Threads public create" ON public.chat_threads
  FOR INSERT WITH CHECK (
    length(name) BETWEEN 1 AND 200
    AND length(email) BETWEEN 3 AND 320
    AND unread BETWEEN 0 AND 10
  );

DROP POLICY IF EXISTS "Chat msgs public read" ON public.chat_messages;
DROP POLICY IF EXISTS "Chat msgs public insert" ON public.chat_messages;

CREATE POLICY "Chat msgs staff read" ON public.chat_messages
  FOR SELECT USING (public.is_staff(auth.uid()));
CREATE POLICY "Chat msgs staff insert" ON public.chat_messages
  FOR INSERT WITH CHECK (public.is_staff(auth.uid()));

-- Public RPC: read a thread by id (id is a uuid, treated as a capability token)
CREATE OR REPLACE FUNCTION public.get_chat_thread(_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  t public.chat_threads%ROWTYPE;
  msgs jsonb;
BEGIN
  SELECT * INTO t FROM public.chat_threads WHERE id = _id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'thread_id', thread_id, 'from_role', from_role,
    'text', text, 'created_at', created_at
  ) ORDER BY created_at), '[]'::jsonb)
  INTO msgs FROM public.chat_messages WHERE thread_id = _id;
  RETURN jsonb_build_object(
    'id', t.id, 'source', t.source, 'name', t.name, 'email', t.email,
    'unread', t.unread, 'created_at', t.created_at, 'updated_at', t.updated_at,
    'messages', msgs
  );
END $$;
REVOKE ALL ON FUNCTION public.get_chat_thread(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.get_chat_thread(uuid) TO anon, authenticated;

-- Public RPC: append a user message to a thread
CREATE OR REPLACE FUNCTION public.append_user_chat_message(_thread_id uuid, _text text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF _text IS NULL OR length(_text) < 1 OR length(_text) > 4000 THEN
    RAISE EXCEPTION 'invalid text';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.chat_threads WHERE id = _thread_id) THEN
    RAISE EXCEPTION 'thread not found';
  END IF;
  INSERT INTO public.chat_messages (thread_id, from_role, text)
    VALUES (_thread_id, 'user', _text);
  UPDATE public.chat_threads
    SET unread = LEAST(unread + 1, 999), updated_at = now()
    WHERE id = _thread_id;
END $$;
REVOKE ALL ON FUNCTION public.append_user_chat_message(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION public.append_user_chat_message(uuid, text) TO anon, authenticated;

-- =========================================================
-- 3. Messages (contact form): tighten insert
-- =========================================================
DROP POLICY IF EXISTS "Messages public create" ON public.messages;
CREATE POLICY "Messages public create" ON public.messages
  FOR INSERT WITH CHECK (
    length(name) BETWEEN 1 AND 200
    AND length(email) BETWEEN 3 AND 320
    AND length(body) BETWEEN 1 AND 5000
  );

-- =========================================================
-- 4. Realtime: restrict subscriptions to staff
-- =========================================================
ALTER TABLE IF EXISTS realtime.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Realtime staff only" ON realtime.messages;
CREATE POLICY "Realtime staff only"
  ON realtime.messages FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()));

-- =========================================================
-- 5. Revoke EXECUTE on internal trigger helpers
-- =========================================================
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.create_initial_shipment_update() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.log_shipment_stage_change() FROM anon, authenticated, public;
