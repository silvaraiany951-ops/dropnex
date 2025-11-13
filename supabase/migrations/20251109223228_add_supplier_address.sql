/*
  # Add address field to suppliers table

  1. Changes
    - Add `address` column to `suppliers` table
      - Type: text
      - Nullable: true (existing records won't have addresses)
  
  2. Notes
    - This allows storing full supplier addresses
    - Existing suppliers will have NULL addresses until updated
*/

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'suppliers' AND column_name = 'address'
  ) THEN
    ALTER TABLE suppliers ADD COLUMN address text;
  END IF;
END $$;
