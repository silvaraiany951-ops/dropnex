/*
  # Add integration_name field to mercadolivre_tokens

  1. Changes
    - Add `integration_name` column to `mercadolivre_tokens` table
      - Type: text
      - Nullable: true (users can name it after OAuth)
      - No default value initially

  2. Notes
    - This field will be populated after the OAuth flow completes
    - Users can provide a friendly name for their integration
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mercadolivre_tokens' AND column_name = 'integration_name'
  ) THEN
    ALTER TABLE mercadolivre_tokens ADD COLUMN integration_name text;
  END IF;
END $$;
