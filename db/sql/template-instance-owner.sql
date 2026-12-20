-- Existing installations may already have the owner column, FK and owner index.
-- No customer rows are linked by this script.
BEGIN;
ALTER TABLE public.template_instance ADD COLUMN IF NOT EXISTS user_id uuid;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.template_instance'::regclass
      AND conname = 'template_instance_user_id_users_id_fkey'
  ) THEN
    ALTER TABLE public.template_instance
      ADD CONSTRAINT template_instance_user_id_users_id_fkey
      FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE RESTRICT;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS template_instance_user_id_idx ON public.template_instance (user_id);
CREATE INDEX IF NOT EXISTS template_instance_unowned_email_idx
  ON public.template_instance (lower(btrim(email)))
  WHERE user_id IS NULL AND paid;
COMMIT;
