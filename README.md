# ZapHub

Hub do time de CX da ZapSign. Reúne, organizado por assunto do atendimento:

- procedimentos;
- respostas prontas;
- tags de finalização;
- para quem escalar;
- ferramentas;
- novidades do produto;
- escala do time;
- um assistente de IA que responde com base nesse conteúdo.

## Como funciona

| Parte | Onde está |
|---|---|
| Interface (todas as páginas, busca Ctrl+K, editor, assistente) | `src/zaphub/app.js` e `src/zaphub/zaphub.css` |
| Ligação com o banco de dados, login e IA | `src/zaphub/backend.ts` |
| Tela de login com Google (só e-mails @zapsign.com.br) | `src/App.tsx` |
| Tabelas, regras de acesso e conteúdo atual do time | `supabase/migrations/20261204190000_zaphub.sql` |
| Assistente de IA (Lovable AI) | `supabase/functions/zaphub-assistente/index.ts` |

Stack: Vite, React, TypeScript, Tailwind e Supabase (Lovable Cloud).

## Colocar para funcionar no Lovable

1. **Ative o Lovable Cloud** no projeto.
2. **Aplique a migration.** No chat do Lovable, peça:
   > Aplique a migration `supabase/migrations/20261204190000_zaphub.sql` no banco de dados.

   Ela cria as tabelas e as regras de acesso. O conteúdo do time entra numa segunda migration, que só é adicionada com o repositório privado.
3. **Ative o login com Google** em Cloud → Users → Auth settings.
4. **Publique a função do assistente.** No chat do Lovable, peça:
   > Publique a edge function `zaphub-assistente` usando o Lovable AI.
5. **Defina quem pode editar.** No chat do Lovable, peça para rodar este SQL, com os e-mails dos editores:
   ```sql
   insert into public.zaphub_editores (email) values ('nome@zapsign.com.br');
   ```
   - Quem não está nessa lista consegue consultar, favoritar e marcar novidades como lidas, mas não edita.
   - E-mails dessa lista também conseguem entrar mesmo se não forem @zapsign.com.br.

## Rodar localmente

```bash
cp .env.example .env   # preencha com a URL e a chave pública do Supabase
npm install
npm run dev
```
