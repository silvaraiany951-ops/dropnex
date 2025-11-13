/*
  # Create Mercado Livre tokens table

  1. New Tables
    - `mercadolivre_tokens`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `access_token` (text, encrypted token)
      - `refresh_token` (text, encrypted refresh token)
      - `seller_id` (text, Mercado Livre seller ID)
      - `expires_at` (timestamptz, token expiration date)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `mercadolivre_tokens` table
    - Add policy for authenticated users to read their own tokens
    - Add policy for authenticated users to insert their own tokens
    - Add policy for authenticated users to update their own tokens
    - Add policy for authenticated users to delete their own tokens

  3. Notes
    - Only one token per user (unique constraint on user_id)
    - Tokens are sensitive data and should be handled securely
*/

CREATE TABLE IF NOT EXISTS mercadolivre_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  access_token text NOT NULL,
  refresh_token text NOT NULL,
  seller_id text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE mercadolivre_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own tokens"
  ON mercadolivre_tokens
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tokens"
  ON mercadolivre_tokens
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tokens"
  ON mercadolivre_tokens
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own tokens"
  ON mercadolivre_tokens
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);