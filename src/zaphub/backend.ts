import type { SupabaseClient, Session } from "@supabase/supabase-js";

/*
  Liga a interface do ZapHub (app.js) ao Lovable Cloud (Supabase).
  A interface pede três "capacidades": db (conteúdo), user (quem está logado) e sample (assistente de IA).

  Tabelas (ver supabase/migrations):
  - zaphub_itens: todo o conteúdo, uma linha por item (colecao + id + dados em JSON)
  - zaphub_prefs: favoritos, novidades lidas e respostas mais usadas de cada pessoa
  - zaphub_perguntas: perguntas que o assistente não soube responder
  - zaphub_feedback_tags: avaliação das sugestões de tags
*/

type Snap = { docs: { id: string; data: () => Record<string, unknown> }[]; metadata: { fromCache: boolean; hasPendingWrites: boolean } };
type Unsub = () => void;

const err = (code: string, message = code) => ({ code, message });
const denied = (e: { code?: string; message?: string } | null) =>
  e && (e.code === "42501" || /row-level security|permission/i.test(e.message || "")) ? err("invalid_argument", "Sem permissão") : err("unavailable", e?.message || "Erro");

const newId = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-6);

export function createBackend(supabase: SupabaseClient, session: Session) {
  const uid = session.user.id;

  function collection(colecao: string) {
    if (colecao === "perguntas" || colecao === "feedbacktags") {
      return {
        async add(data: Record<string, unknown>) {
          const { error } =
            colecao === "perguntas"
              ? await supabase.from("zaphub_perguntas").insert({ pergunta: String(data.pergunta || "").slice(0, 500) })
              : await supabase.from("zaphub_feedback_tags").insert({ acertou: !!data.acertou, tags: (data.tags as string[]) || [] });
          if (error) throw denied(error);
        },
      };
    }
    const fetchAll = async () => {
      const { data, error } = await supabase.from("zaphub_itens").select("id,dados,atualizado_em").eq("colecao", colecao);
      if (error) throw denied(error);
      return data || [];
    };
    const docRef = (id?: string) => {
      const docId = id || newId();
      return {
        id: docId,
        async set(dados: Record<string, unknown>) {
          const { error } = await supabase
            .from("zaphub_itens")
            .upsert({ colecao, id: docId, dados, atualizado_em: new Date().toISOString() });
          if (error) throw denied(error);
        },
        async delete() {
          const { error } = await supabase.from("zaphub_itens").delete().eq("colecao", colecao).eq("id", docId);
          if (error) throw denied(error);
        },
      };
    };
    return {
      doc: docRef,
      async add(dados: Record<string, unknown>) {
        const r = docRef();
        await r.set(dados);
        return r;
      },
      onSnapshot(next: (s: Snap) => void, onError?: (e: unknown) => void): Unsub {
        let alive = true;
        const load = () =>
          fetchAll()
            .then((rows) => {
              if (!alive) return;
              next({
                docs: rows.map((r: { id: string; dados: Record<string, unknown>; atualizado_em: string }) => ({ id: r.id, data: () => ({ atualizadoEm: r.atualizado_em, ...(r.dados || {}) }) })),
                metadata: { fromCache: false, hasPendingWrites: false },
              });
            })
            .catch((e) => alive && onError && onError(e));
        load();
        const channel = supabase
          .channel(`zaphub-${colecao}-${newId()}`)
          .on("postgres_changes", { event: "*", schema: "public", table: "zaphub_itens", filter: `colecao=eq.${colecao}` }, () => load())
          .subscribe();
        return () => {
          alive = false;
          supabase.removeChannel(channel);
        };
      },
    };
  }

  function doc(path: string) {
    // Só um documento por pessoa é usado: data/users/<id>/prefs
    return {
      onSnapshot(next: (s: { exists: boolean; data: () => Record<string, unknown> | undefined }) => void, onError?: (e: unknown) => void): Unsub {
        let alive = true;
        supabase
          .from("zaphub_prefs")
          .select("dados")
          .eq("user_id", uid)
          .maybeSingle()
          .then(({ data, error }) => {
            if (!alive) return;
            if (error) return onError && onError(denied(error));
            next({ exists: !!data, data: () => (data ? (data.dados as Record<string, unknown>) : undefined) });
          });
        return () => {
          alive = false;
        };
      },
      async set(dados: Record<string, unknown>) {
        if (!path.includes("/prefs")) return;
        const { error } = await supabase.from("zaphub_prefs").upsert({ user_id: uid, dados });
        if (error) throw denied(error);
      },
    };
  }

  const db = { collection, doc };

  const user = {
    async id() {
      return uid;
    },
    async canEdit() {
      const { data } = await supabase.rpc("zaphub_is_editor");
      return !!data;
    },
  };

  async function callAssistant(prompt: string, json: boolean) {
    const { data, error } = await supabase.functions.invoke("zaphub-assistente", { body: { prompt, json } });
    if (error) {
      const status = (error as { context?: { status?: number } }).context?.status;
      if (status === 429) throw err("rate_limited");
      if (status === 402) throw err("rate_limited", "Créditos de IA esgotados no Lovable");
      throw err("upstream_error", error.message);
    }
    if (!data || typeof data.text !== "string" || !data.text.trim()) throw err("empty_completion");
    return data.text as string;
  }

  const sample = Object.assign(
    async (prompt: string, opts: { onText?: (u: { text: string; delta: string }) => void } = {}) => {
      const text = await callAssistant(prompt, false);
      opts.onText && opts.onText({ text, delta: text });
      return { text, truncated: false };
    },
    {
      async json(prompt: string) {
        const text = await callAssistant(prompt, true);
        const m = text.match(/[[{][\s\S]*[\]}]/);
        try {
          return JSON.parse(m ? m[0] : text);
        } catch {
          throw { code: "invalid_json", message: "Resposta sem JSON", text };
        }
      },
    },
  );

  return {
    async use(name: string) {
      if (name === "db") return db;
      if (name === "user") return user;
      if (name === "sample") return sample;
      return null;
    },
  };
}
