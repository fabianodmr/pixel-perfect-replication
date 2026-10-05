ALTER TABLE public.dynamic_qrs
  ADD COLUMN fg text NOT NULL DEFAULT '#000000',
  ADD COLUMN bg text NOT NULL DEFAULT '#ffffff',
  ADD COLUMN ecc text NOT NULL DEFAULT 'M' CHECK (ecc IN ('L','M','Q','H')),
  ADD COLUMN margin integer NOT NULL DEFAULT 2 CHECK (margin BETWEEN 0 AND 8);