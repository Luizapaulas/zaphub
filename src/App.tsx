import { useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "@/integrations/supabase/client";
import { createBackend } from "@/zaphub/backend";
// @ts-ignore - módulo JS da interface
import { mountZapHub } from "@/zaphub/app.js";

const DOMINIO = "zapsign.com.br";

function ZapHub({ session }: { session: Session }) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  useEffect(() => {
    if (!ref.current || mounted.current) return;
    mounted.current = true;
    mountZapHub(ref.current, createBackend(supabase, session), {
      onSignOut: () => supabase.auth.signOut().then(() => window.location.reload()),
    });
  }, [session]);
  return <div ref={ref} style={{ height: "100%" }} />;
}

function Tela({ children }: { children: React.ReactNode }) {
  return (
    <div className="login">
      <div className="login-card">
        <div className="login-brand">
          Zap<span>Hub</span>
        </div>
        <div className="login-sub">Hub do time de CX</div>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [member, setMember] = useState<boolean | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!supabaseConfigured) {
      setChecking(false);
      return;
    }
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setMember(null);
      return;
    }
    supabase.rpc("zaphub_is_member").then(({ data, error }) => setMember(error ? false : !!data));
  }, [session]);

  const entrar = async () => {
    setErro("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin, queryParams: { hd: DOMINIO, prompt: "select_account" } },
    });
    if (error) setErro("Não foi possível abrir o login do Google. Confira se o login com Google está ativado no Lovable Cloud.");
  };

  if (!supabaseConfigured)
    return (
      <Tela>
        <p className="login-text">Ative o Lovable Cloud neste projeto para conectar o banco de dados e o login.</p>
      </Tela>
    );
  if (checking || (session && member === null))
    return (
      <Tela>
        <p className="login-text">Carregando…</p>
      </Tela>
    );
  if (!session)
    return (
      <Tela>
        <p className="login-text">Entre com o seu e-mail @{DOMINIO} para acessar.</p>
        <button className="btn login-btn" onClick={entrar}>
          Entrar com Google
        </button>
        {erro && <p className="login-err">{erro}</p>}
      </Tela>
    );
  if (!member)
    return (
      <Tela>
        <p className="login-text">
          O ZapHub é só para o time da ZapSign. Você entrou como <b>{session.user.email}</b>. Use o seu e-mail @{DOMINIO}.
        </p>
        <button className="btn login-btn" onClick={() => supabase.auth.signOut()}>
          Trocar de conta
        </button>
      </Tela>
    );
  return <ZapHub session={session} />;
}
