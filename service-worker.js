
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

Deno.serve(async (req) => {
  const responder = (dados: unknown, status = 200) =>
    new Response(JSON.stringify(dados), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");

    if (!publicKey) throw new Error("Chave pública VAPID não configurada.");

    if (req.method === "GET") {
      return responder({ publicKey });
    }

    if (req.method !== "POST") {
      return responder({ error: "Método não permitido." }, 405);
    }

    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!url || !serviceKey) {
      throw new Error("Configuração do Supabase não encontrada.");
    }

    const supabase = createClient(url, serviceKey);
    const { installation_id, subscription, dispositivo } = await req.json();

    if (
      !installation_id ||
      !subscription?.endpoint ||
      !subscription?.keys?.p256dh ||
      !subscription?.keys?.auth
    ) {
      return responder({ error: "Assinatura Push inválida." }, 400);
    }

    const { error } = await supabase
      .from("app_push_subscriptions")
      .upsert({
        installation_id,
        endpoint: subscription.endpoint,
        subscription,
        dispositivo: dispositivo || "Não identificado",
        ativo: true,
        atualizado_em: new Date().toISOString(),
      }, { onConflict: "installation_id" });

    if (error) throw error;

    return responder({ ok: true, message: "Aparelho cadastrado." });

  } catch (erro) {
    console.error("Erro no BID Push:", erro);
    return responder({
      error: erro instanceof Error ? erro.message : "Erro interno."
    }, 500);
  }
});
