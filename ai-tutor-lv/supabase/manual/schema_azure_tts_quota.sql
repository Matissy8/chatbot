-- Apply manually on the verified target with administrator approval. No audio storage is configured.
BEGIN;

CREATE TABLE IF NOT EXISTS public.tts_daily_usage (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL,
  chars_used INTEGER NOT NULL DEFAULT 0 CHECK (chars_used >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, usage_date)
);

ALTER TABLE public.tts_daily_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tts_daily_usage FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.tts_daily_usage TO authenticated;

DROP POLICY IF EXISTS "tts_daily_usage_select_own" ON public.tts_daily_usage;
CREATE POLICY "tts_daily_usage_select_own"
  ON public.tts_daily_usage
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.consume_tts_chars(
  p_chars INTEGER,
  p_daily_limit INTEGER DEFAULT 15000
)
RETURNS TABLE (allowed BOOLEAN, remaining INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_today DATE := (NOW() AT TIME ZONE 'Europe/Riga')::DATE;
  v_current INTEGER;
  -- RPC is callable by signed-in clients, so do not trust a caller-supplied ceiling.
  v_limit INTEGER := LEAST(GREATEST(COALESCE(p_daily_limit, 15000), 0), 15000);
BEGIN
  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT FALSE, 0;
    RETURN;
  END IF;

  IF p_chars IS NULL OR p_chars <= 0 OR p_chars > 4000 THEN
    RETURN QUERY SELECT FALSE, 0;
    RETURN;
  END IF;

  INSERT INTO public.tts_daily_usage (user_id, usage_date, chars_used)
  VALUES (v_user_id, v_today, 0)
  ON CONFLICT (user_id, usage_date) DO NOTHING;

  SELECT u.chars_used
  INTO v_current
  FROM public.tts_daily_usage u
  WHERE u.user_id = v_user_id AND u.usage_date = v_today
  FOR UPDATE;

  IF v_current + p_chars > v_limit THEN
    RETURN QUERY SELECT FALSE, GREATEST(v_limit - v_current, 0);
    RETURN;
  END IF;

  UPDATE public.tts_daily_usage
  SET chars_used = v_current + p_chars,
      updated_at = NOW()
  WHERE user_id = v_user_id AND usage_date = v_today;

  RETURN QUERY SELECT TRUE, GREATEST(v_limit - (v_current + p_chars), 0);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_tts_chars(INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_tts_chars(INTEGER, INTEGER) TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
