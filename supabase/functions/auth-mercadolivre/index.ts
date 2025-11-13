import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MERCADOLIVRE_CLIENT_ID = "1342791342323203";
const MERCADOLIVRE_CLIENT_SECRET = Deno.env.get("MERCADOLIVRE_CLIENT_SECRET") || "";
const MERCADOLIVRE_REDIRECT_URI = "https://jctglncanlminsravntm.supabase.co/functions/v1/auth-mercadolivre";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const userId = url.searchParams.get("state");

    if (!code) {
      return new Response(null, {
        status: 302,
        headers: {
          Location: "https://bolt.new/~sbl1-7gsuha9/integracoes?ml_status=erro",
        },
      });
    }

    const tokenResponse = await fetch("https://api.mercadolibre.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: MERCADOLIVRE_CLIENT_ID,
        client_secret: MERCADOLIVRE_CLIENT_SECRET,
        code: code,
        redirect_uri: MERCADOLIVRE_REDIRECT_URI,
      }),
    });

    if (!tokenResponse.ok) {
      console.error("Token exchange failed", await tokenResponse.text());
      return new Response(null, {
        status: 302,
        headers: {
          Location: "https://bolt.new/~sbl1-7gsuha9/integracoes?ml_status=erro",
        },
      });
    }

    const tokenData = await tokenResponse.json();
    const { access_token, refresh_token, expires_in, user_id: seller_id } = tokenData;

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const expiresAt = new Date(Date.now() + expires_in * 1000).toISOString();

    const actualUserId = userId || seller_id;

    const { error: upsertError } = await supabase
      .from("mercadolivre_tokens")
      .upsert(
        {
          user_id: actualUserId,
          access_token: access_token,
          refresh_token: refresh_token,
          seller_id: seller_id.toString(),
          expires_at: expiresAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (upsertError) {
      console.error("Database error:", upsertError);
      return new Response(null, {
        status: 302,
        headers: {
          Location: "https://bolt.new/~sbl1-7gsuha9/integracoes?ml_status=erro",
        },
      });
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: `https://bolt.new/~sbl1-7gsuha9/integracoes/mercado-livre/finalizar?user_id=${actualUserId}`,
      },
    });
  } catch (error) {
    console.error("Error in auth-mercadolivre:", error);
    return new Response(null, {
      status: 302,
      headers: {
        Location: "https://bolt.new/~sbl1-7gsuha9/integracoes?ml_status=erro",
      },
    });
  }
});