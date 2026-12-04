// Assistente do ZapHub: recebe o prompt montado pela interface (com o conteúdo do ZapHub)
// e responde usando o Lovable AI. A chave LOVABLE_API_KEY é criada pelo Lovable Cloud.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    if (!req.headers.get("authorization")) return json({ error: "Faça login para usar o assistente." }, 401);
    const { prompt } = await req.json();
    if (typeof prompt !== "string" || !prompt.trim()) return json({ error: "Pergunta vazia." }, 400);
    if (prompt.length > 250_000) return json({ error: "Conteúdo grande demais." }, 413);

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ error: "LOVABLE_API_KEY não configurada." }, 500);

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (r.status === 429) return json({ error: "Muitas perguntas seguidas." }, 429);
    if (r.status === 402) return json({ error: "Créditos de IA esgotados." }, 402);
    if (!r.ok) return json({ error: "Falha no serviço de IA." }, 502);

    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content ?? "";
    return json({ text });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
