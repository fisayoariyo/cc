ALTER TYPE public.client_service_type ADD VALUE IF NOT EXISTS 'interior_design';

CREATE TABLE IF NOT EXISTS public.interior_design_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_name text NOT NULL,
  property_address text NOT NULL,
  property_type text NOT NULL,
  rooms text NOT NULL,
  project_scope text NOT NULL,
  style_preferences text,
  budget_range text,
  timeline text,
  additional_notes text,
  current_stage text NOT NULL DEFAULT 'request_received'
    CHECK (current_stage IN (
      'request_received',
      'consultation_scheduled',
      'brief_confirmed',
      'proposal_sent',
      'awaiting_approval',
      'design_in_progress',
      'completed',
      'on_hold'
    )),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.interior_design_stage_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.interior_design_requests(id) ON DELETE CASCADE,
  stage_key text NOT NULL,
  stage_label text NOT NULL,
  note_to_client text,
  changed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS interior_design_requests_client_idx
  ON public.interior_design_requests(client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS interior_design_requests_stage_idx
  ON public.interior_design_requests(current_stage, updated_at DESC);
CREATE INDEX IF NOT EXISTS interior_design_stage_history_request_idx
  ON public.interior_design_stage_history(request_id, changed_at DESC);

ALTER TABLE public.interior_design_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interior_design_stage_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Clients view own interior design requests" ON public.interior_design_requests;
CREATE POLICY "Clients view own interior design requests"
  ON public.interior_design_requests FOR SELECT
  USING (client_id = auth.uid());

DROP POLICY IF EXISTS "Clients create own interior design requests" ON public.interior_design_requests;
CREATE POLICY "Clients create own interior design requests"
  ON public.interior_design_requests FOR INSERT
  WITH CHECK (
    client_id = auth.uid()
    AND current_stage = 'request_received'
  );

DROP POLICY IF EXISTS "Admins manage all interior design requests" ON public.interior_design_requests;
CREATE POLICY "Admins manage all interior design requests"
  ON public.interior_design_requests FOR ALL
  USING (public.is_admin_user(auth.uid()))
  WITH CHECK (public.is_admin_user(auth.uid()));

DROP POLICY IF EXISTS "Clients view own interior design stage history" ON public.interior_design_stage_history;
CREATE POLICY "Clients view own interior design stage history"
  ON public.interior_design_stage_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.interior_design_requests request
      WHERE request.id = interior_design_stage_history.request_id
        AND request.client_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins manage all interior design stage history" ON public.interior_design_stage_history;
CREATE POLICY "Admins manage all interior design stage history"
  ON public.interior_design_stage_history FOR ALL
  USING (public.is_admin_user(auth.uid()))
  WITH CHECK (public.is_admin_user(auth.uid()));

DROP TRIGGER IF EXISTS interior_design_requests_set_updated_at ON public.interior_design_requests;
CREATE TRIGGER interior_design_requests_set_updated_at
  BEFORE UPDATE ON public.interior_design_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.record_interior_design_request_stage()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.interior_design_stage_history (
    request_id,
    stage_key,
    stage_label
  )
  VALUES (
    NEW.id,
    'request_received',
    'Request received'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS interior_design_requests_record_initial_stage ON public.interior_design_requests;
CREATE TRIGGER interior_design_requests_record_initial_stage
  AFTER INSERT ON public.interior_design_requests
  FOR EACH ROW EXECUTE FUNCTION public.record_interior_design_request_stage();

ALTER TABLE public.case_messages
  ADD COLUMN IF NOT EXISTS interior_design_request_id uuid
  REFERENCES public.interior_design_requests(id) ON DELETE CASCADE;

ALTER TABLE public.case_messages
  DROP CONSTRAINT IF EXISTS case_messages_parent_check;
ALTER TABLE public.case_messages
  ADD CONSTRAINT case_messages_parent_check CHECK (
    ((inquiry_id IS NOT NULL)::int +
     (travel_application_id IS NOT NULL)::int +
     (construction_project_id IS NOT NULL)::int +
     (interior_design_request_id IS NOT NULL)::int) = 1
  );

CREATE INDEX IF NOT EXISTS case_messages_interior_design_request_idx
  ON public.case_messages(interior_design_request_id, created_at ASC)
  WHERE interior_design_request_id IS NOT NULL;

DROP POLICY IF EXISTS "Clients read own interior design case messages" ON public.case_messages;
CREATE POLICY "Clients read own interior design case messages"
  ON public.case_messages FOR SELECT
  USING (
    visibility = 'client'
    AND EXISTS (
      SELECT 1
      FROM public.interior_design_requests request
      WHERE request.id = case_messages.interior_design_request_id
        AND request.client_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Clients add own interior design case messages" ON public.case_messages;
CREATE POLICY "Clients add own interior design case messages"
  ON public.case_messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND visibility = 'client'
    AND EXISTS (
      SELECT 1
      FROM public.interior_design_requests request
      WHERE request.id = case_messages.interior_design_request_id
        AND request.client_id = auth.uid()
    )
  );

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r user_role;
  service_text text;
BEGIN
  r := 'client'::user_role;
  IF new.raw_user_meta_data ? 'role' THEN
    IF trim(new.raw_user_meta_data->>'role') = 'agent' THEN
      r := 'agent'::user_role;
    END IF;
  END IF;

  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    role,
    status,
    phone_number,
    passport_number,
    gender,
    onboarding_paid
  )
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    r,
    CASE WHEN r = 'agent'::user_role THEN 'pending' ELSE 'verified' END,
    NULLIF(new.raw_user_meta_data->>'phone', ''),
    NULLIF(new.raw_user_meta_data->>'passport_number', ''),
    NULLIF(new.raw_user_meta_data->>'gender', ''),
    false
  )
  ON CONFLICT (id) DO UPDATE
    SET email = excluded.email,
        full_name = COALESCE(NULLIF(excluded.full_name, ''), profiles.full_name),
        phone_number = COALESCE(NULLIF(excluded.phone_number, ''), profiles.phone_number),
        passport_number = COALESCE(NULLIF(excluded.passport_number, ''), profiles.passport_number),
        gender = COALESCE(NULLIF(excluded.gender, ''), profiles.gender);

  IF r <> 'agent'::user_role THEN
    service_text := NULLIF(new.raw_user_meta_data->>'service_interest', '');
    IF service_text IN ('travel', 'real_estate', 'construction', 'interior_design') THEN
      INSERT INTO public.client_services (user_id, service)
      VALUES (new.id, service_text::client_service_type)
      ON CONFLICT (user_id, service) DO NOTHING;
    END IF;
  END IF;

  RETURN new;
END;
$$;

NOTIFY pgrst, 'reload schema';
