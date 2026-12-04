// @ts-nocheck
/* ZapHub: interface completa (rotas por hash, busca, editor, assistente).
   Recebe um objeto "claude" com use("db"|"user"|"sample"), implementado em backend.ts sobre o Supabase/Lovable Cloud. */
export function mountZapHub(root, claude, opts = {}) {
  root.innerHTML = `<div class="app">
  <aside class="side" aria-label="Menu">
    <div class="brand"><b>Zap<span>Hub</span></b><small>Hub do time de CX</small></div>
    <button class="side-search" id="side-search" type="button" aria-label="Buscar"><svg class="i" viewBox="0 0 24 24"><path d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M21 21l-4.35-4.35"/></svg><span class="lbl">Buscar</span><kbd>Ctrl K</kbd></button>
    <nav class="nav" id="nav"></nav>
    <div class="side-foot" id="side-foot"></div>
  </aside>
  <main><div class="wrap" id="view"></div></main>
</div>
<button class="btn fab" id="fab" type="button"><svg class="i" viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg><span class="lbl">Perguntar à IA</span></button>
<div id="layer"></div>`;

/* ---------- icons ---------- */
const P={
  inicio:"M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
  guia:"M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  tags:"M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01",
  ferramentas:"M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  time:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 1 0 8a4 4 0 1 1 0-8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  novidades:"M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0",
  assistente:"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  search:"M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M21 21l-4.35-4.35",
  copy:"M9 9h11v11H9zM5 15H4V4h11v1", star:"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z",
  ext:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3", plus:"M12 5v14M5 12h14",
  edit:"M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z", x:"M18 6L6 18M6 6l12 12", check:"M20 6L9 17l-5-5",
  send:"M22 2L11 13M22 2l-7 20-4-9-9-4z", arrow:"M5 12h14M13 6l6 6-6 6", back:"M19 12H5M11 18l-6-6 6-6", chev:"M9 18l6-6-6-6",
  up:"M7 10v12M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z",
  down:"M17 14V2M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88z",
  clock:"M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20M12 6v6l4 2",
  sun:"M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41",
  moon:"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
  processo:"M3 12h4l3-8 4 16 3-8h4", pagamentos:"M2 5h20v14H2zM2 10h20M6 15h4",
  planos:"M12 2l10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5", cancelamento:"M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  "nota-fiscal":"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8",
  acesso:"M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z", documentos:"M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  integracoes:"M16 18l6-6-6-6M8 6l-6 6 6 6", fraude:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  reclamacoes:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 7v4M12 14h.01"
};
const ic=(n,cls)=>`<svg class="i${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]||P.guia}"/></svg>`;

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const arr=v=>Array.isArray(v)?v:(v?String(v).split(',').map(x=>x.trim()).filter(Boolean):[]);
const DIAS=[['dom','Domingo'],['seg','Segunda'],['ter','Terça'],['qua','Quarta'],['qui','Quinta'],['sex','Sexta'],['sab','Sábado']];
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const hojeKey=()=>DIAS[new Date().getDay()][0];
const pad=n=>String(n).padStart(2,'0');
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const isWorkday=()=>{const g=new Date().getDay();return g>=1&&g<=5};
function times(s){const out=[];String(s||'').replace(/(\d{1,2})(?:[:h](\d{2}))?/g,(_,h,m)=>{const v=(+h)*60+(+(m||0));if(+h<24)out.push(v);return _});return out}
function range(s,def){const t=times(s);if(!t.length)return null;return [t[0],t[1]>t[0]?t[1]:t[0]+def]}
const fmtDate=s=>{if(!s)return'';const d=new Date(s.length<=10?s+'T12:00:00':s);return isNaN(d)?s:d.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})};
const dm=s=>{const d=new Date(String(s)+'T12:00:00');return isNaN(d)?'':pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return''}};
const initials=n=>String(n||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
function toast(t){const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=t;document.body.appendChild(el);setTimeout(()=>el.remove(),2000)}
async function copy(text,label){
  try{await navigator.clipboard.writeText(text);toast(label||'Copiado');return}catch(e){}
  const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();toast(ok?(label||'Copiado'):'Selecione o texto e copie com Ctrl+C');
}
function inline(s){
  return esc(s).replace(/\*\*(.+?)\*\*/g,(m,x)=>/a validar/i.test(x)?`<strong class="v">${x}</strong>`:`<strong>${x}</strong>`)
   .replace(/`([^`]+)`/g,'<code>$1</code>')
   .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')
   .replace(/\[([A-ZÀ-Ú0-9 _\/-]{2,})\]/g,'<mark class="var">[$1]</mark>');
}
function md(text){
  const lines=String(text||'').split(/\r?\n/);let out='',list=null;
  const close=()=>{if(list){out+=`</${list}>`;list=null}};
  for(const l of lines){let m;
    if(/^#{1,4}\s/.test(l)){close();out+=`<h4>${inline(l.replace(/^#+\s/,''))}</h4>`}
    else if((m=l.match(/^\s*[-*]\s+(.*)/))){if(list!=='ul'){close();out+='<ul>';list='ul'}out+=`<li>${inline(m[1])}</li>`}
    else if((m=l.match(/^\s*\d+[.)]\s+(.*)/))){if(list!=='ol'){close();out+='<ol>';list='ol'}out+=`<li>${inline(m[1])}</li>`}
    else if(!l.trim())close();
    else{close();if(/^fonte:/i.test(l.trim()))out+=`<p class="src">${inline(l)}</p>`;else if(/^\*\*a validar/i.test(l.trim()))out+=`<p class="val">${inline(l).replace(/class="v"/,'')}</p>`;else out+=`<p>${inline(l)}</p>`}
  }
  close();return out;
}
const hlVars=s=>esc(s).replace(/\[([A-ZÀ-Ú0-9 _\/-]{2,})\]/g,'<mark class="var">[$1]</mark>');

/* ---------- assuntos ---------- */
const ASSUNTOS=[
  {id:'processo',nome:'Fluxo de atendimento',desc:'Zaia, quando transferir, nota de transferência e rotina do atendimento',kw:[]},
  {id:'pagamentos',nome:'Pagamentos e cobrança',desc:'Boleto, Pix, cartão, excedente e cobrança duplicada',kw:['boleto','pix','cartao','excedente','overage','cobranca','pagamento','pagar.me','vindi','billing']},
  {id:'planos',nome:'Planos e checkout',desc:'Preços, upgrade, cupom, Black Friday e Checkout V2',kw:['plano','checkout','cupom','upgrade','downgrade','black friday','preco']},
  {id:'cancelamento',nome:'Cancelamento e reembolso',desc:'Pedido de cancelamento, retenção, reembolso e estorno',kw:['cancel','reembolso','estorno','retencao','churn']},
  {id:'nota-fiscal',nome:'Nota fiscal',desc:'Envio de nota, nota não encontrada e notas atrasadas',kw:['nota fiscal','fiscal']},
  {id:'acesso',nome:'Login e conta',desc:'Senha, bloqueio, troca de e-mail e limite de usuários',kw:['login','senha','acesso','bloque','troca de e-mail','limite de usuarios']},
  {id:'documentos',nome:'Documentos e assinatura',desc:'Link expirado, signatário, modelos, anexos e assinatura em lote',kw:['documento','assinatura','signatario','modelo','lote','anexo','sms','identificacao','biometria','selfie']},
  {id:'integracoes',nome:'API e integrações',desc:'API, webhooks, HubSpot, MCP e clientes LATAM',kw:['api','webhook','hubspot','integra','mcp','latam','token','sandbox']},
  {id:'fraude',nome:'Fraude e segurança',desc:'Conta invadida, uso suspeito e LGPD',kw:['fraude','invadid','lgpd','golpe','suspeit']},
  {id:'reclamacoes',nome:'Reclame Aqui e elogios',desc:'Reclamações públicas, elogios e feedback do cliente',kw:['reclame aqui','reclama','elogio']}
];
const AMAP=Object.fromEntries(ASSUNTOS.map(a=>[a.id,a]));

/* ---------- schema ---------- */
const S={
  artigos:{label:'Procedimento',plural:'Procedimentos',title:d=>d.titulo,sub:d=>assNames(assuntosOf('artigos',d)),
    fields:[['titulo','Título','text',1],['assuntos','Assuntos','assuntos',1],['conteudo','Conteúdo','textarea',1,'## para subtítulos, - para listas, **negrito**, [texto](https://link). Comece um parágrafo com **A validar** para destacá-lo.'],['tags','Palavras-chave','csv',0,'Ajudam a busca. Separe por vírgula']],
    search:['titulo','tags','conteudo']},
  macros:{label:'Resposta pronta',plural:'Respostas prontas',title:d=>d.titulo,sub:d=>[d.canal,assNames(assuntosOf('macros',d))].filter(Boolean).join(' · '),
    fields:[['titulo','Título','text',1],['assuntos','Assuntos','assuntos',1],['canal','Canal','select',0,'',['Todos','E-mail','Chat','WhatsApp']],['texto','Texto','textarea',1,'Variáveis entre colchetes em maiúsculas, ex.: [NOME DO CLIENTE]']],
    search:['titulo','texto']},
  tags:{label:'Tag',plural:'Tags',title:d=>d.nome,sub:d=>d.descricao,
    fields:[['nome','Nome exato da tag','text',1,'Como é digitada na ferramenta de atendimento'],['assuntos','Assuntos','assuntos',1],['descricao','O que significa','text',1],['quando','Quando usar','textarea'],['naoUsar','Quando não usar','textarea'],['sinonimos','Como o cliente costuma descrever','csv',0,'Separe por vírgula'],['relacionadas','Tags relacionadas','csv'],['ativa','Tag ativa','bool'],['substituta','Se descontinuada, usar no lugar','text']],
    search:['nome','descricao','quando','sinonimos']},
  escalonamento:{label:'Regra de escalonamento',plural:'Para quem escalar',title:d=>d.problema,sub:d=>'Escalar para '+(d.para||''),
    fields:[['problema','Situação','text',1],['assuntos','Assuntos','assuntos',1],['para','Para quem escalar','text',1],['canal','Como','text'],['prazo','Prazo','text'],['obs','Observação','textarea']],
    search:['problema','para','canal','obs']},
  novidades:{label:'Novidade',plural:'Novidades',title:d=>d.titulo,sub:d=>fmtDate(d.data),
    fields:[['titulo','Título','text',1],['data','Data','date',1],['assuntos','Assuntos','assuntos',0],['resumo','O que mudou','textarea',1],['impacto','O que muda para o atendimento','textarea']],
    search:['titulo','resumo','impacto']},
  links:{label:'Ferramenta',plural:'Ferramentas',title:d=>d.nome,sub:d=>d.descricao,
    fields:[['nome','Nome','text',1],['url','Endereço (URL)','url',1],['descricao','Para que serve','text'],['categoria','Grupo','text',0,'Ex.: Ferramentas de atendimento, Ferramentas do time'],['rapido','Destacar na página inicial','bool'],['confirmar','Endereço precisa ser confirmado','bool'],['ordem','Ordem','number']],
    search:['nome','descricao','categoria','url']},
  avisos:{label:'Aviso',plural:'Avisos',title:d=>d.titulo,sub:d=>d.texto,
    fields:[['titulo','Título','text',1],['texto','Texto','textarea',1],['importante','Importante (destaque amarelo)','bool'],['expira','Some da página em','date']],
    search:['titulo','texto']},
  metas:{label:'Meta',plural:'Metas do mês',title:d=>d.nome,sub:()=>'',
    fields:[['nome','Indicador','text',1],['atual','Valor atual','number'],['alvo','Meta','number'],['unidade','Unidade','text',0,'Ex.: %, min, pontos'],['menorMelhor','Quanto menor, melhor','bool'],['ordem','Ordem','number']],
    search:['nome']},
  pessoas:{label:'Pessoa',plural:'Pessoas',title:d=>d.nome,sub:d=>funcaoDe(d),
    fields:[['nome','Nome','text',1],['funcao','O que faz na escala','text',1,'Ex.: N1 · HubSpot à tarde'],['fila','Fila / frente','text'],['almoco','Início do almoço','text',0,'Ex.: 12:30 (1 hora)'],['ferias','De férias','bool'],['obs','Observação','textarea']],
    search:['nome','funcao','fila','obs']},
  rotina:{label:'Atividade',plural:'Rotina',title:d=>d.titulo,sub:d=>[d.tipo,d.horario].filter(Boolean).join(' · '),
    fields:[['titulo','Atividade','text',1],['tipo','Tipo','select',1,'',['Ritual','Plantão','Tarefa extra','PDI / CS Academy']],['dias','Dias','days',1],['horario','Horário','text',1,'Ex.: 14:30 às 17:30'],['responsaveis','Responsáveis','csv'],['descricao','Descrição','text']],
    search:['titulo','tipo','responsaveis','descricao']}
};
const CONTENT=Object.keys(S);
function assuntosOf(col,d){
  const a=arr(d.assuntos).filter(x=>AMAP[x]);if(a.length)return a;
  const t=norm(S[col].search.map(f=>[].concat(d[f]||'').join(' ')).join(' '));
  const hit=ASSUNTOS.filter(x=>x.kw.some(k=>t.includes(k))).map(x=>x.id);
  return hit.length?hit:['processo'];
}
const assNames=list=>list.map(id=>AMAP[id]?AMAP[id].nome:id).join(', ');
const funcaoDe=p=>p.funcao||String(p.obs||'').replace(/^Escala:\s*/i,'')||p.fila||'';
const inAss=(col,id)=>st.data[col].filter(d=>assuntosOf(col,d).includes(id));

/* ---------- state ---------- */
const st={data:{},loaded:{},db:null,uid:null,canEdit:false,ready:false,timedOut:false,noDb:false,prefs:{favoritos:[],lidos:[],usos:{}},sample:null,sampleOff:true};
CONTENT.forEach(c=>st.data[c]=[]);
const ui={q:{},tagQ:'',tagAss:'',tagSel:[],tagOpen:null,canal:'',newsAss:'',mode:'chat',chat:[],busy:false,sugg:null,suggFb:null,openArt:null};
const NAV=[['inicio','Início'],['guia','Guia de atendimento'],['tags','Tags'],['ferramentas','Ferramentas'],['time','Time e escala'],['novidades','Novidades'],['assistente','Assistente IA']];
function route(){const h=(location.hash||'').slice(1);if(h.startsWith('assunto-')&&AMAP[h.slice(8)])return h;if(['guia-respostas','guia-escalar'].includes(h))return h;return NAV.some(n=>n[0]===h)?h:'inicio'}
const navKey=r=>r.startsWith('assunto-')||r.startsWith('guia')?'guia':r;
let theme='light';try{theme=localStorage.getItem('zaphub:theme')||'light'}catch(e){}
function applyTheme(){document.documentElement.setAttribute('data-theme',theme);document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.innerHTML=theme==='dark'?ic('sun')+'<span class="lbl">Modo claro</span>':ic('moon')+'<span class="lbl">Modo escuro</span>'})}

/* ---------- now / schedule ---------- */
function todayRotina(){const k=hojeKey();return st.data.rotina.filter(r=>arr(r.dias).includes(k)).map(r=>({r,rg:range(r.horario,30)})).filter(x=>x.rg).sort((a,b)=>a.rg[0]-b.rg[0])}
function statusOf(p){
  if(p.ferias)return{k:'off',t:'De férias'};
  const n=nowMin();
  if(!isWorkday()||n<540||n>=1080)return{k:'off',t:'Fora do expediente'};
  const l=range(p.almoco,60);if(l&&n>=l[0]&&n<l[1])return{k:'warn',t:'Almoço até '+hm(l[1])};
  const mine=todayRotina().filter(x=>x.r.tipo!=='Ritual'&&arr(x.r.responsaveis).includes(p.nome)&&n>=x.rg[0]&&n<x.rg[1]);
  if(mine.length)return{k:'',t:mine[0].r.titulo+' até '+hm(mine[0].rg[1])};
  return{k:'ok',t:'Atendendo'};
}

/* ---------- shell ---------- */
function renderNav(){
  const r=navKey(route());const unread=st.data.novidades.filter(n=>!st.prefs.lidos.includes(n.id)).length;
  $('#nav').innerHTML=NAV.map(([k,l])=>`<a href="#${k}" class="${r===k?'on':''}" ${r===k?'aria-current="page"':''} title="${l}">${ic(k)}<span class="lbl">${l}</span>${k==='novidades'&&unread&&st.uid?`<span class="count">${unread}</span>`:''}</a>`).join('');
  $('#side-foot').innerHTML=`<button class="theme-btn" type="button" data-theme-toggle></button>`+(opts.onSignOut?`<button class="theme-btn" type="button" data-signout><span class="lbl">Sair</span></button>`:'')+(st.canEdit?`<span class="txt edit-pill">${ic('edit')}Modo edição</span>`:'');
  $('#fab').hidden=route()==='assistente';
  applyTheme();
}
function render(){
  renderNav();
  const keep={};['ask-input','sugg-input'].forEach(id=>{const el=document.getElementById(id);if(el)keep[id]=[el.value,document.activeElement===el]});
  const r=route();
  let html='';
  if(st.noDb)html+=`<div class="notice">Não foi possível conectar ao banco de dados do ZapHub. Confira se o Lovable Cloud está ativo e se a migration do ZapHub foi aplicada.</div>`;
  else if(st.timedOut&&!st.ready)html+=`<div class="notice">Ainda carregando os dados. Confira a sua conexão; a página continua tentando.</div>`;
  if(r.startsWith('assunto-'))html+=vAssunto(r.slice(8));
  else html+=({inicio:vInicio,guia:vGuia,'guia-respostas':vRespostas,'guia-escalar':vEscalar,tags:vTags,ferramentas:vFerramentas,time:vTime,novidades:vNovidades,assistente:vAssistente}[r])();
  $('#view').innerHTML=html;
  bindView();
  Object.entries(keep).forEach(([id,[v,f]])=>{const el=document.getElementById(id);if(el&&!el.value){el.value=v;if(f)el.focus()}});
  if(ui.openArt){const el=document.getElementById('art-'+ui.openArt);if(el){el.open=true;el.scrollIntoView({block:'start'});}ui.openArt=null}
}
const loading=col=>st.loaded[col]?'':`<div class="empty">Carregando…</div>`;
const addBtn=(col,label,preset)=>st.canEdit?`<button class="btn ghost sm" data-new="${col}" ${preset?`data-preset="${esc(preset)}"`:''}>${ic('plus')}${label||'Adicionar'}</button>`:'';
const editBtn=(col,id)=>st.canEdit?`<button class="icon-btn" title="Editar" aria-label="Editar" data-edit="${col}:${id}">${ic('edit')}</button>`:'';
const favBtn=(col,id)=>{if(!st.uid)return'';const k=col+'/'+id;const on=st.prefs.favoritos.includes(k);return `<button class="icon-btn${on?' on':''}" title="${on?'Tirar dos favoritos':'Favoritar'}" aria-label="Favoritar" aria-pressed="${on}" data-fav="${k}">${ic('star')}</button>`};
const exPill=d=>d.exemplo?'<span class="pill ex">Exemplo</span>':'';

/* ---------- Início ---------- */
function vInicio(){
  const d=new Date();const h=d.getHours();
  const greet=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
  let date=d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});date=date.charAt(0).toUpperCase()+date.slice(1);
  const today=d.toISOString().slice(0,10);
  const avisos=st.data.avisos.filter(a=>!a.expira||a.expira>=today).sort((a,b)=>(b.importante?1:0)-(a.importante?1:0)||String(b.atualizadoEm||'').localeCompare(String(a.atualizadoEm||''))).slice(0,3);
  const metas=st.data.metas.filter(m=>m.atual!=null&&m.atual!=='').sort((a,b)=>(a.ordem||99)-(b.ordem||99));
  const favLinks=st.data.links.filter(l=>st.prefs.favoritos.includes('links/'+l.id));
  const quick=(favLinks.length?favLinks:st.data.links.filter(l=>l.rapido)).sort((a,b)=>(a.ordem||99)-(b.ordem||99)).slice(0,10);
  const unread=[...st.data.novidades].filter(n=>!st.prefs.lidos.includes(n.id)).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const latest=(st.uid?unread:[...st.data.novidades].sort((a,b)=>String(b.data).localeCompare(String(a.data)))).slice(0,4);
  return `
  <section class="hello">
    <div><div class="date">${esc(date)}</div><h1>${greet}, time de CX</h1></div>
    <button class="big-search" data-palette>${ic('search')}O que o cliente precisa? Busque procedimento, tag, resposta, ferramenta…<kbd>Ctrl K</kbd></button>
  </section>
  ${avisos.length?`<section class="mural" aria-label="Avisos do time">${avisos.map(a=>`<div class="aviso ${a.importante?'imp':''}"><div class="body"><div class="t">${esc(a.titulo)}</div><div class="small">${esc(a.texto)}</div></div>${a.expira?`<span class="pill ${a.importante?'warn':'ex'}">até ${dm(a.expira)}</span>`:''}${editBtn('avisos',a.id)}</div>`).join('')}</section>${st.canEdit?`<div>${addBtn('avisos','Novo aviso')}</div>`:''}`:(st.canEdit?`<div>${addBtn('avisos','Novo aviso')}</div>`:'')}
  <div class="home-grid">
    <div class="col">
      <section class="card">
        <div class="card-h"><h2>${ic('guia')}Qual o assunto do atendimento?</h2><div class="r"><a class="btn ghost sm" href="#guia">Guia completo</a></div></div>
        <div class="topics">${ASSUNTOS.map(topicCard).join('')}</div>
      </section>
      ${metas.length?`<section class="card"><div class="card-h"><h2>Metas do mês</h2><div class="r">${addBtn('metas','Adicionar')}</div></div><div class="meta-row">${metas.map(metaCard).join('')}</div></section>`:(st.canEdit?`<section class="card"><div class="card-h"><h2>Metas do mês</h2><div class="r">${st.data.metas.map(m=>`<button class="btn ghost sm" data-edit="metas:${m.id}">${esc(m.nome)}</button>`).join('')}</div></div><div class="small muted">As metas aparecem para o time assim que tiverem valor. Clique em um indicador para preencher.</div></section>`:'')}
      <section class="card">
        <div class="card-h"><h2>${st.uid?'Novidades que você ainda não leu':'Últimas novidades'}</h2><div class="r"><a class="btn ghost sm" href="#novidades">Ver todas</a></div></div>
        ${loading('novidades')||(latest.length?`<div>${latest.map(n=>`<div class="news-row" data-open="novidades:${n.id}"><span class="pill ex">${dm(n.data)}</span><div><div class="t">${esc(n.titulo)}</div><div class="small muted">${esc(n.impacto||'')}</div></div></div>`).join('')}</div>`:`<div class="empty">Você está em dia com as novidades.</div>`)}
      </section>
    </div>
    <div class="col">
      ${agoraCard()}
      <section class="card"><div class="card-h"><h2>${ic('clock')}Hoje</h2><div class="r"><a class="btn ghost sm" href="#time">Semana</a></div></div>${hojeTimeline()}</section>
      <section class="card"><div class="card-h"><h2>${favLinks.length?'Minhas ferramentas':'Ferramentas mais usadas'}</h2><div class="r"><a class="btn ghost sm" href="#ferramentas">Todas</a></div></div>
        ${loading('links')||(quick.length?`<div class="tools-quick">${quick.map(l=>`<a class="tool-row" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="letter">${esc((l.nome||'?')[0])}</span><span>${esc(l.nome)}</span></a>`).join('')}</div>`:`<div class="empty">Favorite ferramentas com a estrela para elas aparecerem aqui.</div>`)}
        ${!favLinks.length&&st.uid?`<div class="small muted" style="margin-top:10px">Dica: marque suas ferramentas com a estrela na página Ferramentas para montar sua lista.</div>`:''}
      </section>
    </div>
  </div>`;
}
function topicCard(a){
  const n=st.data.artigos.length?inAss('artigos',a.id).length:0;
  return `<a class="topic ${a.id==='processo'?'start':''}" href="#assunto-${a.id}"><span class="ico">${ic(a.id)}</span><span style="min-width:0"><b>${esc(a.nome)}</b><span>${a.id==='processo'?'Comece por aqui: quando transferir':esc(a.desc)}</span></span></a>`;
}
function metaCard(m){
  const a=+m.atual,t=+m.alvo,has=m.alvo!=null&&m.alvo!=='';
  const hit=has&&(m.menorMelhor?a<=t:a>=t);const pct=!has?0:m.menorMelhor?(a<=0?100:Math.min(100,t/a*100)):(t?Math.min(100,a/t*100):0);
  return `<div class="meta"><div class="small muted" style="display:flex;gap:6px;align-items:center;font-weight:500">${esc(m.nome)}<span style="margin-left:auto">${editBtn('metas',m.id)}</span></div><div class="v">${esc(m.atual)}<span class="small muted"> ${esc(m.unidade||'')}</span></div><div class="bar"><i class="${hit?'hit':''}" style="width:${pct}%"></i></div><div class="small muted">${has?`Meta ${m.menorMelhor?'até ':''}${esc(m.alvo)} ${esc(m.unidade||'')} · ${hit?'<b style="color:var(--ok)">atingida</b>':'em andamento'}`:'Meta não definida'}</div></div>`;
}
function agoraCard(){
  if(!st.loaded.pessoas)return `<section class="card"><div class="card-h"><h2>Agora no time</h2></div>${loading('pessoas')}</section>`;
  const ps=[...st.data.pessoas].map(p=>({p,s:statusOf(p)}));
  const order={ok:0,'':1,warn:2,off:3};ps.sort((a,b)=>order[a.s.k]-order[b.s.k]||a.p.nome.localeCompare(b.p.nome));
  const c=k=>ps.filter(x=>x.s.k===k).length;
  const fora=!isWorkday()||nowMin()<540||nowMin()>=1080;
  const ritual=todayRotina().find(x=>x.r.tipo==='Ritual'&&nowMin()>=x.rg[0]-15&&nowMin()<x.rg[1]);
  return `<section class="card"><div class="card-h"><h2>Agora no time</h2><div class="r small muted">${hm(nowMin())}</div></div>
  ${ritual?`<div class="aviso" style="margin-bottom:10px;box-shadow:none;background:var(--chip)"><div class="body"><div class="t">${esc(ritual.r.titulo)} às ${hm(ritual.rg[0])}</div><div class="small">${esc(ritual.r.descricao||'')}</div></div></div>`:''}
  <div class="summary" style="margin-bottom:6px">${fora?`<span class="pill off">Fora do expediente</span>`:`<span class="pill ok">${c('ok')} atendendo</span>${c('')?`<span class="pill">${c('')} em plantão ou tarefa</span>`:''}${c('warn')?`<span class="pill warn">${c('warn')} em almoço</span>`:''}`}${ps.some(x=>x.p.ferias)?`<span class="pill off">${ps.filter(x=>x.p.ferias).length} de férias</span>`:''}</div>
  <div class="people">${ps.map(({p,s})=>`<div class="person"><span class="avatar">${esc(initials(p.nome))}</span><div class="body"><div class="n">${esc(p.nome)}</div><div class="f">${esc(funcaoDe(p))}</div></div><span class="pill ${s.k}">${s.k==='ok'||s.k===''?'<span class="dot"></span>':''}${esc(fora&&!p.ferias?'Almoço '+(p.almoco||'—'):s.t)}</span></div>`).join('')}</div></section>`;
}
function hojeTimeline(){
  if(!st.loaded.rotina)return loading('rotina');
  if(!isWorkday())return `<div class="empty">Fim de semana. A rotina volta na segunda-feira.</div>`;
  const it=todayRotina();const n=nowMin();
  if(!it.length)return `<div class="empty">Nada agendado para hoje.</div>`;
  return `<div class="tl">${it.map(({r,rg})=>{const cls=n>=rg[1]?'past':n>=rg[0]?'now':'';return `<div class="tl-item ${cls}"><span class="h">${hm(rg[0])}</span><span class="m"></span><div><div class="t">${esc(r.titulo)}${cls==='now'?' <span class="pill">agora</span>':''}</div><div class="d">${esc(r.tipo)} · ${esc(arr(r.responsaveis).join(', '))}</div></div></div>`}).join('')}</div>`;
}

/* ---------- Guia ---------- */
function guiaTabs(cur){return `<div class="tabs" role="tablist">${[['guia','Por assunto'],['guia-respostas','Todas as respostas prontas'],['guia-escalar','Para quem escalar']].map(([k,l])=>`<a href="#${k}" class="${cur===k?'on':''}" role="tab" aria-selected="${cur===k}">${l}</a>`).join('')}</div>`}
function vGuia(){
  return `<div class="page-head"><div><h1>Guia de atendimento</h1><p>Escolha o assunto do cliente. Cada assunto reúne o procedimento, as respostas prontas, para quem escalar e as tags para fechar o atendimento.</p></div></div>
  ${guiaTabs('guia')}
  <div class="topics" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${ASSUNTOS.map(a=>{
    const c=['artigos','macros','escalonamento','tags'].map(col=>inAss(col,a.id).length);
    return `<a class="topic ${a.id==='processo'?'start':''}" href="#assunto-${a.id}" style="padding:16px"><span class="ico">${ic(a.id)}</span><span style="min-width:0"><b>${esc(a.nome)}</b><span>${esc(a.desc)}</span><span style="margin-top:8px">${c[0]} procedimento${c[0]===1?'':'s'} · ${c[1]} resposta${c[1]===1?'':'s'} · ${c[3]} tag${c[3]===1?'':'s'}</span></span></a>`}).join('')}</div>`;
}
function vAssunto(id){
  const A=AMAP[id];
  const arts=inAss('artigos',id).sort((a,b)=>String(a.titulo).localeCompare(String(b.titulo),'pt'));
  const macs=inAss('macros',id);const escs=inAss('escalonamento',id);
  const tags=inAss('tags',id).filter(t=>t.ativa!==false).sort((a,b)=>String(a.nome).localeCompare(String(b.nome)));
  const cut=new Date(Date.now()-45*864e5).toISOString().slice(0,10);
  const novs=inAss('novidades',id).filter(n=>String(n.data)>=cut).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const idx=ASSUNTOS.findIndex(a=>a.id===id);
  return `<a class="crumb" href="#guia">${ic('back')}Guia de atendimento</a>
  <div class="topic-head"><span class="ico">${ic(id)}</span><div><h1 style="font-size:27px;font-weight:700;letter-spacing:-.02em">${esc(A.nome)}</h1><p class="muted" style="margin:4px 0 0">${esc(A.desc)}</p></div></div>
  ${novs.length?`<section class="changed"><div class="eyebrow" style="color:var(--chip-ink)">Mudou recentemente</div>${novs.slice(0,4).map(n=>`<a href="#novidades" data-open="novidades:${n.id}"><span class="d">${dm(n.data)}</span><span>${esc(n.titulo)}</span></a>`).join('')}${novs.length>4?`<a href="#novidades" data-newsjump="${id}" style="color:var(--chip-ink)">Ver mais ${novs.length-4} em Novidades</a>`:''}</section>`:''}
  <div class="topic-layout">
    <div class="col">
      <section class="sec"><div class="sec-h"><h2>Como resolver</h2><span class="n">${arts.length}</span><span class="r">${addBtn('artigos','Novo procedimento',id)}</span></div>
        ${loading('artigos')||(arts.length?arts.map((a,i)=>`<details class="proc" id="art-${a.id}" ${i===0&&arts.length<=3?'open':''}><summary>${esc(a.titulo)} ${exPill(a)}${/a validar/i.test(a.conteudo||'')?'<span class="pill warn">tem ponto a validar</span>':''}${ic('chev','chev')}</summary><div class="proc-body"><div class="prose">${md(a.conteudo)}</div><div style="display:flex;gap:8px;margin-top:12px;align-items:center"><span class="small muted">Atualizado em ${fmtDate(a.atualizadoEm)}</span><span style="margin-left:auto">${editBtn('artigos',a.id)}</span></div></div></details>`).join(''):`<div class="empty">Ainda não há procedimento para este assunto. Pergunte ao assistente ou à liderança.</div>`)}
      </section>
      <section class="sec"><div class="sec-h"><h2>Respostas prontas</h2><span class="n">${macs.length}</span><span class="r">${addBtn('macros','Nova resposta',id)}</span></div>
        ${loading('macros')||(macs.length?macs.map(macroCard).join(''):`<div class="empty">Sem respostas prontas para este assunto. As oficiais também ficam no Guia de Macros da Luciane.</div>`)}
      </section>
    </div>
    <aside class="rail">
      <section class="card"><div class="card-h"><h2>Para quem escalar</h2><div class="r">${addBtn('escalonamento','',id)}</div></div>
        ${loading('escalonamento')||(escs.length?escs.map(escItem).join(''):`<div class="small muted">Resolva no Geral. Sem encaixe, chame a liderança.</div>`)}
      </section>
      <section class="card"><div class="card-h"><h2>Tags para fechar</h2><div class="r">${addBtn('tags','',id)}</div></div>
        ${loading('tags')||(tags.length?tags.map(t=>`<div class="tag-line"><div class="body"><span class="tagname">${esc(t.nome)}</span><div class="d">${esc(t.quando||t.descricao||'')}</div>${t.naoUsar?`<div class="d"><b>Não use</b> se: ${esc(t.naoUsar)}</div>`:''}</div><button class="icon-btn" title="Copiar tag" aria-label="Copiar ${esc(t.nome)}" data-copytag="${esc(t.nome)}">${ic('copy')}</button></div>`).join('')+`<a class="btn ghost sm" href="#tags" style="margin-top:10px">Todas as tags</a>`:`<div class="small muted">Nenhuma tag ligada a este assunto. <a href="#tags">Ver todas</a>.</div>`)}
      </section>
      <nav class="card" aria-label="Outros assuntos" style="padding:14px 16px"><div class="eyebrow" style="margin-bottom:8px">Outros assuntos</div><div class="chips">${ASSUNTOS.filter(a=>a.id!==id).map(a=>`<a class="chip" style="text-decoration:none" href="#assunto-${a.id}">${esc(a.nome)}</a>`).join('')}</div></nav>
    </aside>
  </div>`;
}
function macroCard(m){
  const u=(st.prefs.usos||{})[m.id];
  return `<div class="macro"><div class="macro-h"><b>${esc(m.titulo)}</b>${m.canal&&m.canal!=='Todos'?`<span class="pill">${esc(m.canal)}</span>`:''}${exPill(m)}${u?`<span class="small muted">usada ${u}x por você</span>`:''}<span style="margin-left:auto;display:flex">${favBtn('macros',m.id)}${editBtn('macros',m.id)}</span></div><div class="macro-text">${hlVars(m.texto)}</div><div><button class="btn sm" data-copymacro="${m.id}">${ic('copy')}Copiar resposta</button></div></div>`;
}
function escItem(e){
  return `<div class="esc-item"><div class="p">${esc(e.problema)}</div><div class="to">${ic('arrow')}${esc(e.para)}<span style="margin-left:auto">${editBtn('escalonamento',e.id)}</span></div><div class="meta">${e.canal?`<span class="pill ex">${esc(e.canal)}</span>`:''}${e.prazo?`<span class="pill warn">${ic('clock')}${esc(e.prazo)}</span>`:''}</div>${e.obs?`<div class="small muted">${esc(e.obs)}</div>`:''}</div>`;
}
function vRespostas(){
  const q=ui.q.macros||'';
  let items=(q?searchCol('macros',q):st.data.macros).filter(m=>!ui.canal||m.canal===ui.canal||m.canal==='Todos'||!m.canal);
  const groups=ASSUNTOS.map(a=>({a,list:items.filter(m=>assuntosOf('macros',m)[0]===a.id)})).filter(g=>g.list.length);
  return `<div class="page-head"><div><h1>Guia de atendimento</h1><p>Todas as respostas prontas, por assunto. Personalize os campos em <mark class="var">[DESTAQUE]</mark> antes de enviar.</p></div>${addBtn('macros','Nova resposta')}</div>
  ${guiaTabs('guia-respostas')}
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><label class="field" style="flex:1;min-width:220px">${ic('search')}<input id="q-macros" data-q="macros" type="text" placeholder="Buscar respostas" value="${esc(q)}"></label>
  <div class="tabs" role="group" aria-label="Canal">${['','E-mail','Chat','WhatsApp'].map(c=>`<button data-canal="${c}" class="${ui.canal===c?'on':''}">${c||'Todos os canais'}</button>`).join('')}</div></div>
  ${loading('macros')||(groups.length?groups.map(g=>`<div class="group-title">${ic(g.a.id)}${esc(g.a.nome)}</div><div class="grid g2">${g.list.map(macroCard).join('')}</div>`).join(''):`<div class="empty">Nenhuma resposta encontrada.</div>`)}`;
}
function vEscalar(){
  const q=ui.q.escalonamento||'';const items=q?searchCol('escalonamento',q):st.data.escalonamento;
  return `<div class="page-head"><div><h1>Guia de atendimento</h1><p>Para cada situação: para quem escalar, como e em quanto tempo. Antes de transferir, cole a nota de transferência no ticket.</p></div>${addBtn('escalonamento','Nova regra')}</div>
  ${guiaTabs('guia-escalar')}
  <label class="field">${ic('search')}<input id="q-esc" data-q="escalonamento" type="text" placeholder="Buscar por situação ou time" value="${esc(q)}"></label>
  <section class="card">${loading('escalonamento')||(items.length?`<div class="tbl-wrap"><table><thead><tr><th>Situação</th><th>Escalar para</th><th>Como</th><th>Prazo</th><th>Assunto</th><th></th></tr></thead><tbody>${items.map(e=>`<tr><td><b>${esc(e.problema)}</b>${e.obs?`<div class="small muted">${esc(e.obs)}</div>`:''}</td><td>${esc(e.para)}</td><td>${esc(e.canal||'')}</td><td style="white-space:nowrap">${esc(e.prazo||'—')}</td><td>${assuntosOf('escalonamento',e).map(a=>`<a class="pill ex" style="text-decoration:none" href="#assunto-${a}">${esc(AMAP[a].nome)}</a>`).join(' ')}</td><td>${editBtn('escalonamento',e.id)}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">Nenhuma regra encontrada.</div>`)}</section>`;
}

/* ---------- Tags ---------- */
function vTags(){
  const q=ui.tagQ;
  let items=(q?searchCol('tags',q):[...st.data.tags].sort((a,b)=>(b.ativa!==false)-(a.ativa!==false)||String(a.nome).localeCompare(String(b.nome)))).filter(t=>!ui.tagAss||assuntosOf('tags',t).includes(ui.tagAss));
  const favs=st.data.tags.filter(t=>st.prefs.favoritos.includes('tags/'+t.id));
  return `<div class="page-head"><div><h1>Tags de finalização</h1><p>Encontre a tag certa para fechar o atendimento. Busque pelo nome da tag ou pelo jeito que o cliente descreveu o problema.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" data-mode="tags">${ic('assistente')}Sugerir tags com IA</button>${addBtn('tags','Nova tag')}</div></div>
  <label class="field big">${ic('search')}<input id="q-tags" type="text" placeholder="Ex.: cobrou duas vezes, link não abre, webhook" value="${esc(q)}" autocomplete="off"></label>
  <div class="chips">${[['','Todos os assuntos'],...ASSUNTOS.map(a=>[a.id,a.nome])].filter(([k])=>!k||st.data.tags.some(t=>assuntosOf('tags',t).includes(k))).map(([k,l])=>`<button class="chip ${ui.tagAss===k?'on':''}" data-tagass="${k}">${esc(l)}</button>`).join('')}</div>
  ${!q&&favs.length?`<div><div class="eyebrow" style="margin-bottom:8px">Minhas favoritas</div><div class="chips">${favs.map(t=>`<button class="chip" data-copytag="${esc(t.nome)}">${ic('copy')}<span class="tagname" style="font-size:13px">${esc(t.nome)}</span></button>`).join('')}</div></div>`:''}
  ${loading('tags')||(items.length?`<div class="grid g2">${items.map(tagCard).join('')}</div>`:`<div class="empty">Nenhuma tag para “${esc(q)}”. ${st.canEdit?'Se faltar uma tag ou um sinônimo, cadastre em Nova tag.':'Avise o CX Ops se faltar uma tag.'}</div>`)}
  ${ui.tagSel.length?`<div class="selbar"><b>${ui.tagSel.length} selecionada${ui.tagSel.length>1?'s':''}</b><code>${esc(ui.tagSel.join(', '))}</code><button class="btn sm" data-copysel>${ic('copy')}Copiar todas</button><button class="btn ghost sm" data-clearsel>Limpar</button></div>`:''}`;
}
function tagCard(t){
  const off=t.ativa===false,sel=ui.tagSel.includes(t.nome),open=ui.tagOpen===t.id;
  return `<div class="tag-card ${off?'offc':''} ${sel?'sel':''}">
  <div class="tag-top"><span class="tagname">${esc(t.nome)}</span>${off?'<span class="pill bad">Descontinuada</span>':''}${exPill(t)}<span class="sp"></span>${favBtn('tags',t.id)}${editBtn('tags',t.id)}</div>
  <div class="small muted">${esc(t.descricao||'')}</div>
  ${off&&t.substituta?`<div class="small">Use no lugar: <span class="tagname">${esc(t.substituta)}</span></div>`:''}
  ${open?`<div class="tag-more">${t.quando?`<div><b>Quando usar</b>${esc(t.quando)}</div>`:''}${t.naoUsar?`<div><b>Quando não usar</b>${esc(t.naoUsar)}</div>`:''}${arr(t.sinonimos).length?`<div><b>Também buscada como</b>${esc(arr(t.sinonimos).join(', '))}</div>`:''}${arr(t.relacionadas).length?`<div><b>Relacionadas</b><div class="chips" style="margin-top:4px">${arr(t.relacionadas).map(r=>`<button class="chip" data-tagjump="${esc(r)}"><span class="tagname" style="font-size:12.5px">${esc(r)}</span></button>`).join('')}</div></div>`:''}<div><b>Assunto</b>${assuntosOf('tags',t).map(a=>`<a href="#assunto-${a}">${esc(AMAP[a].nome)}</a>`).join(', ')}</div></div>`:''}
  <div style="display:flex;gap:8px;flex-wrap:wrap">${off?'':`<button class="btn sm" data-copytag="${esc(t.nome)}">${ic('copy')}Copiar</button><button class="btn ghost sm" data-seltag="${esc(t.nome)}" aria-pressed="${sel}">${sel?ic('check')+'Selecionada':ic('plus')+'Selecionar'}</button>`}<button class="btn ghost sm" data-tagopen="${t.id}" aria-expanded="${open}">${open?'Menos detalhes':'Quando usar'}</button></div></div>`;
}

/* ---------- Ferramentas ---------- */
function vFerramentas(){
  const q=ui.q.links||'';const items=q?searchCol('links',q):[...st.data.links].sort((a,b)=>(a.ordem||99)-(b.ordem||99));
  const favs=st.data.links.filter(l=>st.prefs.favoritos.includes('links/'+l.id));
  const groups={};items.forEach(l=>{(groups[l.categoria||'Outros']=groups[l.categoria||'Outros']||[]).push(l)});
  return `<div class="page-head"><div><h1>Ferramentas</h1><p>Sistemas, painéis e formulários do time. Tudo abre em uma nova aba. Marque com a estrela as que você mais usa para elas aparecerem na página inicial.</p></div>${addBtn('links','Nova ferramenta')}</div>
  <label class="field">${ic('search')}<input id="q-links" data-q="links" type="text" placeholder="Buscar ferramenta" value="${esc(q)}"></label>
  ${!q&&favs.length?`<section class="sec"><div class="group-title">${ic('star')}Minhas favoritas</div><div class="tool-grid">${favs.map(toolTile).join('')}</div></section>`:''}
  ${loading('links')||(Object.keys(groups).length?Object.entries(groups).map(([g,ls])=>`<section class="sec"><div class="group-title">${esc(g)}<span class="pill ex">${ls.length}</span></div><div class="tool-grid">${ls.map(toolTile).join('')}</div></section>`).join(''):`<div class="empty">Nenhuma ferramenta encontrada.</div>`)}`;
}
function toolTile(l){return `<div class="tool"><span class="letter">${esc((l.nome||'?')[0])}</span><div class="body"><a class="name" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.nome)}${ic('ext')}</a>${l.confirmar?' <span class="pill warn">confirmar endereço</span>':''}<div class="d">${esc(l.descricao||'')}</div><div class="h">${esc(host(l.url))}</div></div><div style="display:flex;flex-direction:column">${favBtn('links',l.id)}${editBtn('links',l.id)}</div></div>`}

/* ---------- Time ---------- */
function vTime(){
  const k=hojeKey();
  const tipoCls=t=>t==='Tarefa extra'?'Tarefa':t==='PDI / CS Academy'?'PDI':t;
  const week=DIAS.slice(1,6).map(([dk,dl])=>{
    const its=st.data.rotina.filter(r=>arr(r.dias).includes(dk)).map(r=>({r,rg:range(r.horario,30)||[9999,9999]})).sort((a,b)=>a.rg[0]-b.rg[0]);
    return `<div class="day ${dk===k?'today':''}"><div class="day-h">${dl}${dk===k?'<span class="pill">hoje</span>':''}</div>${its.length?its.map(({r})=>`<div class="ev ${tipoCls(r.tipo)}"><span class="h">${esc(r.horario)}</span><span class="t">${esc(r.titulo)}</span><span class="r">${esc(arr(r.responsaveis).join(', '))}</span>${st.canEdit?`<span><button class="btn ghost sm" style="margin-top:4px;padding:2px 8px" data-edit="rotina:${r.id}">${ic('edit')}Editar</button></span>`:''}</div>`).join(''):'<span class="small muted">Sem atividades</span>'}</div>`}).join('');
  const ps=[...st.data.pessoas].sort((a,b)=>a.nome.localeCompare(b.nome));
  return `<div class="page-head"><div><h1>Time e escala</h1><p>Quem faz o quê, horários de almoço e a rotina da semana.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${addBtn('pessoas','Adicionar pessoa')}${addBtn('rotina','Nova atividade')}</div></div>
  <div class="home-grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">${agoraCard()}
  <section class="card"><div class="card-h"><h2>Escala do dia</h2></div>${loading('pessoas')||`<div class="tbl-wrap"><table><thead><tr><th>Pessoa</th><th>Faz hoje</th><th>Almoço</th><th></th></tr></thead><tbody>${ps.map(p=>{const l=range(p.almoco,60);return `<tr><td><b>${esc(p.nome)}</b>${p.obs?`<div class="small muted">${esc(p.obs)}</div>`:''}</td><td>${p.ferias?'<span class="pill off">De férias</span>':esc(funcaoDe(p))}</td><td style="white-space:nowrap;font-family:var(--mono);font-size:13px">${l?hm(l[0])+'–'+hm(l[1]):'—'}</td><td>${editBtn('pessoas',p.id)}</td></tr>`}).join('')}</tbody></table></div>`}</section></div>
  <section class="sec"><div class="sec-h"><h2>Rotina da semana</h2><div class="r legend"><span><i style="background:#2C68F5"></i>Ritual</span><span><i style="background:#E8A317"></i>Plantão</span><span><i style="background:#9B7BE8"></i>PDI / CS Academy</span><span><i style="background:#2FA968"></i>Tarefa extra</span></div></div>${loading('rotina')||`<div class="week">${week}</div>`}</section>`;
}

/* ---------- Novidades ---------- */
function vNovidades(){
  const items=[...st.data.novidades].filter(n=>!ui.newsAss||assuntosOf('novidades',n).includes(ui.newsAss)).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const unread=st.data.novidades.filter(n=>!st.prefs.lidos.includes(n.id)).length;
  const byMonth={};items.forEach(n=>{const d=new Date(String(n.data)+'T12:00:00');const k=isNaN(d)?'Sem data':MESES[d.getMonth()]+' de '+d.getFullYear();(byMonth[k]=byMonth[k]||[]).push(n)});
  return `<div class="page-head"><div><h1>Novidades do produto</h1><p>O que mudou na plataforma e o que isso muda no atendimento. ${st.uid?(unread?`<b>${unread} não lida${unread>1?'s':''}.</b>`:'Você está em dia.'):''}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${unread&&st.uid?`<button class="btn ghost" data-readall>${ic('check')}Marcar todas como lidas</button>`:''}${addBtn('novidades','Nova novidade')}</div></div>
  <div class="chips">${[['','Todos os assuntos'],...ASSUNTOS.map(a=>[a.id,a.nome])].filter(([k])=>!k||st.data.novidades.some(n=>assuntosOf('novidades',n).includes(k))).map(([k,l])=>`<button class="chip ${ui.newsAss===k?'on':''}" data-newsass="${k}">${esc(l)}</button>`).join('')}</div>
  ${loading('novidades')||(items.length?Object.entries(byMonth).map(([m,ns])=>`<div class="month">${esc(m)}</div>${ns.map(n=>{const lido=!st.uid||st.prefs.lidos.includes(n.id);return `<article class="news ${lido?'':'unread'}" id="nov-${n.id}"><div class="date">${dm(n.data)}</div><div><h3>${esc(n.titulo)}${assuntosOf('novidades',n).map(a=>`<a class="pill ex" style="text-decoration:none" href="#assunto-${a}">${esc(AMAP[a].nome)}</a>`).join('')}</h3><div class="prose">${md(n.resumo)}</div>${n.impacto?`<div class="impact"><b>Para o atendimento</b>${esc(n.impacto)}</div>`:''}<div style="display:flex;gap:8px;margin-top:10px">${st.uid&&!lido?`<button class="btn ghost sm" data-read="${n.id}">${ic('check')}Marcar como lida</button>`:''}${editBtn('novidades',n.id)}</div></div></article>`}).join('')}`).join(''):`<div class="empty">Nenhuma novidade neste assunto.</div>`)}`;
}

/* ---------- Assistente ---------- */
function vAssistente(){
  return `<div class="page-head"><div><h1>Assistente IA</h1><p>Responde com base no que está no ZapHub e mostra de onde tirou cada resposta. Se a informação não estiver aqui, ele avisa.</p></div>
  <div class="tabs" role="tablist"><button role="tab" class="${ui.mode==='chat'?'on':''}" data-mode="chat">Perguntar</button><button role="tab" class="${ui.mode==='tags'?'on':''}" data-mode="tags">Sugerir tags</button></div></div>
  ${st.sampleOff?`<div class="notice">O assistente não está disponível. Confira se a função zaphub-assistente foi publicada no Lovable Cloud.</div>`:''}
  <div class="privacy">${ic('fraude')}<span>Não cole dados sensíveis de clientes (CPF, documentos, dados de cartão). No modo Sugerir tags, o texto do atendimento não é guardado.</span></div>
  ${ui.mode==='chat'?chatView():suggView()}`;
}
function chatView(){
  const starters=['Cliente pagou o Pix e continua bloqueado, o que faço?','Quando transfiro para o N2?','Quem está no plantão de fraude hoje?','O que mudou nos pagamentos este mês?'];
  return `<div class="chat">${ui.chat.length?ui.chat.map(msgHtml).join(''):`<div class="card"><div class="eyebrow" style="margin-bottom:10px">Experimente perguntar</div><div class="chips">${starters.map(s=>`<button class="chip" data-ask="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`}</div>
  <form class="composer" id="ask-form"><textarea id="ask-input" rows="2" placeholder="Descreva a situação do cliente ou faça uma pergunta" ${st.sampleOff?'disabled':''}></textarea><button class="btn" type="submit" ${ui.busy||st.sampleOff?'disabled':''}>${ic('send')}${ui.busy?'Pensando…':'Enviar'}</button></form>
  ${ui.chat.length?`<div><button class="btn ghost sm" data-clearchat>Nova conversa</button></div>`:''}`;
}
function msgHtml(m,i){
  if(m.role==='user')return `<div class="msg u">${esc(m.content)}</div>`;
  const srcs=(m.sources||[]).map(k=>{const[c,id]=k.split('/');const d=(st.data[c]||[]).find(x=>x.id===id);return d?`<button data-open="${c}:${id}">${esc(S[c].label)}: ${esc(S[c].title(d))}</button>`:''}).join('');
  return `<div class="msg a"><div class="prose" ${i===ui.chat.length-1?'id="live"':''}>${m.content?md(m.content):'<span class="muted">Pensando…</span>'}</div>${m.error?`<div class="small" style="color:var(--bad);margin-top:6px">${esc(m.error)}</div>`:''}${srcs?`<div class="src2"><span class="small muted">Fontes:</span>${srcs}</div>`:''}${m.notFound?`<div class="small muted" style="margin-top:8px">Pergunta registrada para o CX Ops saber o que falta documentar.</div>`:''}</div>`;
}
function suggView(){
  const s=ui.sugg;
  return `<section class="card" style="display:flex;flex-direction:column;gap:12px"><label for="sugg-input" style="font-weight:600">Resumo do atendimento</label>
  <textarea id="sugg-input" rows="5" style="border:1px solid var(--line);background:var(--bg);border-radius:8px;padding:10px 12px;resize:vertical" placeholder="Ex.: Cliente foi cobrado duas vezes no cartão neste mês. Expliquei o prazo e abri o estorno."></textarea>
  <div><button class="btn" data-dosugg ${ui.busy||st.sampleOff?'disabled':''}>${ic('assistente')}${ui.busy?'Analisando…':'Sugerir tags'}</button></div></section>
  ${s?(s.error?`<div class="notice">${esc(s.error)}</div>`:`<section class="card"><div class="card-h"><h2>Tags sugeridas</h2><div class="r">${s.items.length?`<button class="btn sm" data-copysugg>${ic('copy')}Copiar todas</button>`:''}</div></div>
  ${s.items.length?`<div style="display:flex;flex-direction:column;gap:8px">${s.items.map(x=>`<div class="sugg-item"><div style="flex:1;min-width:0"><span class="tagname">${esc(x.tag)}</span><div class="small muted">${esc(x.motivo)}</div></div><button class="icon-btn" aria-label="Copiar tag" data-copytag="${esc(x.tag)}">${ic('copy')}</button></div>`).join('')}</div>`:`<div class="empty">Nenhuma tag ativa combina com esse atendimento. Confira a página de Tags.</div>`}
  <div style="display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap"><span class="small muted">A sugestão ajudou?</span>${ui.suggFb?`<span class="pill ok">Obrigado pelo retorno</span>`:`<button class="btn ghost sm" data-fb="1">${ic('up')}Sim</button><button class="btn ghost sm" data-fb="0">${ic('down')}Não</button>`}</div></section>`):''}`;
}

/* ---------- search ---------- */
function lev1(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
function score(col,d,q){
  const toks=norm(q).split(/\s+/).filter(Boolean);if(!toks.length)return 0;
  const title=norm(S[col].title(d));
  const hay=norm(S[col].search.map(f=>[].concat(d[f]||'').join(' ')).join(' '));
  const words=hay.split(/[^a-z0-9_]+/);let s=0;
  for(const t of toks){
    if(title.includes(t))s+=5;else if(hay.includes(t))s+=2;
    else if(t.length>=4&&words.some(w=>lev1(w,t)||(w.length>t.length&&lev1(w.slice(0,t.length),t))))s+=1;else return 0;
  }
  if(col==='tags'&&d.ativa===false)s-=1;return s;
}
function searchCol(col,q){return st.data[col].map(d=>({d,s:score(col,d,q)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).map(x=>x.d)}
function openPalette(){
  closeLayer();
  $('#layer').innerHTML=`<div class="overlay" data-close><div class="modal" role="dialog" aria-label="Buscar no ZapHub"><div style="padding:12px"><label class="field big" style="border:0">${ic('search')}<input id="pal-q" type="text" placeholder="Buscar em todo o ZapHub" autocomplete="off" aria-label="Buscar"></label></div><div class="pal-res" id="pal-res"></div></div></div>`;
  const inp=$('#pal-q');let sel=0,flat=[];
  const mark=()=>flat.forEach((el,i)=>el.classList.toggle('on',i===sel));
  const run=()=>{
    const q=inp.value.trim();const res=$('#pal-res');
    if(!q){res.innerHTML=`<div class="pal-group">Assuntos</div>`+ASSUNTOS.map(a=>`<a class="pal-item" href="#assunto-${a.id}" data-close>${ic(a.id)}<div class="body"><div class="t">${esc(a.nome)}</div><div class="d">${esc(a.desc)}</div></div></a>`).join('')}
    else{
      const qa=norm(q);let html='';
      const as=ASSUNTOS.filter(a=>norm(a.nome+' '+a.desc).includes(qa)||a.kw.some(k=>qa.includes(k)||k.includes(qa)));
      if(as.length)html+=`<div class="pal-group">Assuntos</div>`+as.map(a=>`<a class="pal-item" href="#assunto-${a.id}" data-close>${ic(a.id)}<div class="body"><div class="t">${esc(a.nome)}</div><div class="d">${esc(a.desc)}</div></div></a>`).join('');
      [['artigos','guia'],['tags','tags'],['macros','respostas'],['escalonamento','arrow'],['links','ferramentas'],['pessoas','time'],['novidades','novidades']].forEach(([c,icn])=>{
        const hits=searchCol(c,q).slice(0,6);if(!hits.length)return;
        html+=`<div class="pal-group">${esc(S[c].plural)}</div>`+hits.map(d=>c==='links'?`<a class="pal-item" href="${esc(d.url)}" target="_blank" rel="noopener">${ic('ext')}<div class="body"><div class="t">${esc(d.nome)}</div><div class="d">${esc(d.descricao||host(d.url))}</div></div></a>`:`<div class="pal-item" data-open="${c}:${d.id}">${ic(icn)}<div class="body"><div class="t ${c==='tags'?'tagname':''}">${esc(S[c].title(d))}</div><div class="d">${esc(S[c].sub(d)||'')}</div></div></div>`).join('');
      });
      res.innerHTML=html||`<div class="empty" style="margin:8px">Nada encontrado para “${esc(q)}”.<div style="margin-top:10px"><button class="btn sm" data-askai="${esc(q)}">${ic('assistente')}Perguntar ao assistente</button></div></div>`;
    }
    flat=[...res.querySelectorAll('.pal-item')];sel=0;mark();
  };
  inp.addEventListener('input',run);
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){sel=Math.min(flat.length-1,sel+1);mark();flat[sel]&&flat[sel].scrollIntoView({block:'nearest'});e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);mark();flat[sel]&&flat[sel].scrollIntoView({block:'nearest'});e.preventDefault()}else if(e.key==='Enter'&&flat[sel]){flat[sel].click()}});
  run();inp.focus();
}
function closeLayer(){$('#layer').innerHTML=''}

/* ---------- open item ---------- */
function openItem(col,id){
  const d=st.data[col].find(x=>x.id===id);if(!d)return;
  closeLayer();
  if(col==='artigos'){ui.openArt=id;const a='assunto-'+assuntosOf(col,d)[0];if(route()===a)render();else location.hash=a;return}
  if(col==='tags'){ui.tagQ=d.nome;ui.tagOpen=d.id;ui.tagAss='';if(route()==='tags')render();else location.hash='tags';return}
  if(col==='escalonamento'){const a='assunto-'+assuntosOf(col,d)[0];if(route()!==a)location.hash=a;return}
  if(col==='pessoas'||col==='rotina'){location.hash='time';return}
  if(col==='novidades'){markRead(id);ui.newsAss='';if(route()!=='novidades')location.hash='novidades';else render();setTimeout(()=>{const el=document.getElementById('nov-'+id);if(el)el.scrollIntoView({block:'start'})},60);return}
  if(col==='macros'){
    $('#layer').innerHTML=`<div class="overlay" data-close><div class="modal" role="dialog" aria-label="${esc(d.titulo)}"><div class="modal-h"><h3>${esc(d.titulo)}</h3><button class="icon-btn" data-close aria-label="Fechar">${ic('x')}</button></div><div class="modal-b"><div class="small muted">${esc(S.macros.sub(d))}</div><div class="macro-text">${hlVars(d.texto)}</div></div><div class="modal-f">${st.canEdit?`<button class="btn ghost" data-edit="macros:${id}">${ic('edit')}Editar</button>`:''}<button class="btn" data-copymacro="${id}">${ic('copy')}Copiar resposta</button></div></div></div>`;return}
  if(col==='avisos'||col==='metas'){location.hash='inicio';return}
}

/* ---------- editor ---------- */
function openEditor(col,id,preset){
  const d=id?st.data[col].find(x=>x.id===id)||{}:Object.assign({ativa:true},preset?{assuntos:[preset]}:{});
  const f=S[col].fields.map(([k,l,t,req,hint,opts])=>{
    const v=d[k];const fid='f-'+k;const h=hint?`<span class="hint">${esc(hint)}</span>`:'';
    if(t==='bool')return `<label class="check" for="${fid}"><input id="${fid}" type="checkbox" data-k="${k}" data-t="bool" ${v?'checked':''}>${esc(l)}</label>`;
    if(t==='textarea')return `<label for="${fid}">${esc(l)}${req?' *':''}${h}<textarea id="${fid}" data-k="${k}" data-t="text" ${req?'required':''}>${esc(v||'')}</textarea></label>`;
    if(t==='select')return `<label for="${fid}">${esc(l)}${req?' *':''}<select id="${fid}" data-k="${k}" data-t="text" ${req?'required':''}><option value="">Selecione</option>${opts.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
    if(t==='days')return `<fieldset><legend>${esc(l)}</legend><div class="chips">${DIAS.slice(1,6).map(([dk,dl])=>`<label class="check" style="font-size:13px" for="${fid}-${dk}"><input id="${fid}-${dk}" type="checkbox" data-day="${dk}" ${arr(v).includes(dk)?'checked':''}>${dl}</label>`).join('')}</div></fieldset>`;
    if(t==='assuntos'){const cur=id?assuntosOf(col,d):arr(v);return `<fieldset><legend>${esc(l)}${req?' *':''}</legend><div class="chips">${ASSUNTOS.map(a=>`<label class="check chip" style="font-size:13px" for="${fid}-${a.id}"><input id="${fid}-${a.id}" type="checkbox" data-ass="${a.id}" ${cur.includes(a.id)?'checked':''}>${esc(a.nome)}</label>`).join('')}</div></fieldset>`}
    return `<label for="${fid}">${esc(l)}${req?' *':''}${h}<input id="${fid}" type="${t==='csv'?'text':t}" data-k="${k}" data-t="${t}" value="${esc(Array.isArray(v)?v.join(', '):v==null?'':v)}" ${req&&t!=='number'?'required':''}></label>`;
  }).join('');
  $('#layer').innerHTML=`<div class="overlay"><form class="modal" id="edit-form" aria-label="Editar"><div class="modal-h"><h3>${id?'Editar':'Novo'}: ${esc(S[col].label.toLowerCase())}</h3><button type="button" class="icon-btn" data-close aria-label="Fechar">${ic('x')}</button></div><div class="modal-b"><div class="form">${f}</div><div id="form-err" class="small" style="color:var(--bad)"></div></div><div class="modal-f">${id?`<button type="button" class="btn danger" id="del-btn" style="margin-right:auto">Excluir</button>`:''}<button type="button" class="btn ghost" data-close>Cancelar</button><button class="btn" type="submit">Salvar</button></div></form></div>`;
  const form=$('#edit-form');
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const out={...d};delete out.id;
    form.querySelectorAll('[data-k]').forEach(el=>{const k=el.dataset.k,t=el.dataset.t;
      if(t==='bool')out[k]=el.checked;else if(t==='csv')out[k]=arr(el.value);else if(t==='number')out[k]=el.value===''?null:Number(el.value);else out[k]=el.value.trim()});
    if(form.querySelector('[data-day]'))out.dias=[...form.querySelectorAll('[data-day]:checked')].map(x=>x.dataset.day);
    if(form.querySelector('[data-ass]'))out.assuntos=[...form.querySelectorAll('[data-ass]:checked')].map(x=>x.dataset.ass);
    const need=S[col].fields.find(x=>x[2]==='assuntos'&&x[3]);
    if(need&&!out.assuntos.length){$('#form-err').textContent='Escolha pelo menos um assunto.';return}
    if(col==='rotina'&&!out.dias.length){$('#form-err').textContent='Escolha pelo menos um dia.';return}
    out.atualizadoEm=new Date().toISOString();if(out.exemplo)out.exemplo=false;
    try{const ref=id?st.db.collection(col).doc(id):st.db.collection(col).doc();await ref.set(out);closeLayer();toast('Salvo')}
    catch(err){$('#form-err').textContent=err&&err.code==='invalid_argument'?'Você não tem permissão para editar. Peça para ser incluído na lista de editores do ZapHub.':err&&err.code==='quota_exceeded'?'O espaço do ZapHub está cheio. Exclua itens antigos.':'Não foi possível salvar. Tente de novo.'}
  });
  const del=$('#del-btn');
  if(del)del.addEventListener('click',async()=>{if(!del.dataset.arm){del.dataset.arm='1';del.textContent='Clique de novo para excluir';return}
    try{await st.db.collection(col).doc(id).delete();closeLayer();toast('Excluído')}catch(e){$('#form-err').textContent='Não foi possível excluir.'}});
  const first=form.querySelector('input,textarea,select');first&&first.focus();
}

/* ---------- prefs ---------- */
let prefsQ=Promise.resolve();
function savePrefs(){if(!st.db||!st.uid)return;const body=JSON.parse(JSON.stringify(st.prefs));prefsQ=prefsQ.then(()=>st.db.doc('data/users/'+st.uid+'/prefs').set(body)).catch(()=>{})}
function toggleFav(k){const f=st.prefs.favoritos;const i=f.indexOf(k);if(i>=0)f.splice(i,1);else f.push(k);savePrefs();toast(i>=0?'Tirado dos favoritos':'Adicionado aos favoritos')}
function markRead(id){if(st.uid&&!st.prefs.lidos.includes(id)){st.prefs.lidos.push(id);savePrefs()}}

/* ---------- AI ---------- */
function knowledge(){
  const cut=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n)+'…':s};
  const parts=[];const add=(c,fn)=>st.data[c].forEach(d=>parts.push(`[${c}/${d.id}] ${fn(d)}`));
  add('artigos',d=>`PROCEDIMENTO "${d.titulo}" (assunto ${assNames(assuntosOf('artigos',d))}): ${cut(d.conteudo,2500)}`);
  add('macros',d=>`RESPOSTA PRONTA "${d.titulo}" (canal ${d.canal||'todos'}): ${cut(d.texto,1200)}`);
  add('escalonamento',d=>`ESCALONAMENTO situação "${d.problema}" -> escalar para ${d.para}; como ${d.canal||'-'}; prazo ${d.prazo||'-'}; obs ${d.obs||'-'}`);
  add('tags',d=>`TAG ${d.nome} (${d.ativa===false?'DESCONTINUADA, usar '+(d.substituta||'?'):'ativa'}): ${d.descricao}. Quando usar: ${d.quando||'-'}. Quando não usar: ${d.naoUsar||'-'}`);
  add('novidades',d=>`NOVIDADE ${d.data} "${d.titulo}": ${cut(d.resumo,700)} Para o atendimento: ${d.impacto||'-'}`);
  add('links',d=>`FERRAMENTA "${d.nome}": ${d.url} — ${d.descricao||''}`);
  add('pessoas',d=>`PESSOA ${d.nome}: faz ${funcaoDe(d)}${d.ferias?' (DE FÉRIAS)':''}, almoço ${d.almoco||'-'} por 1 hora${d.obs?', '+d.obs:''}`);
  add('rotina',d=>`ROTINA ${d.tipo} "${d.titulo}": dias ${arr(d.dias).join(',')}, horário ${d.horario}, responsáveis ${arr(d.responsaveis).join(', ')}`);
  add('avisos',d=>`AVISO "${d.titulo}": ${d.texto}`);
  let t=parts.join('\n');if(t.length>180000)t=t.slice(0,180000);return t;
}
function aiError(e){
  const c=e&&e.code;
  if(['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'].includes(c)){st.sampleOff=true;return 'O assistente não está disponível agora.'}
  if(c==='rate_limited')return 'Muitas perguntas seguidas. Aguarde um pouco e tente de novo.';
  if(c==='session_expired')return 'Sua sessão expirou. Entre de novo no Claude.';
  if(c==='refused')return 'O assistente não respondeu a essa pergunta. Reformule e tente de novo.';
  if(c==='invalid_json'||c==='empty_completion')return 'A resposta veio incompleta. Tente de novo.';
  return 'A resposta foi interrompida por uma falha de conexão. Tente de novo.';
}
async function ask(q){
  if(!st.sample||ui.busy)return;
  ui.chat.push({role:'user',content:q});const msg={role:'assistant',content:'',sources:[]};ui.chat.push(msg);ui.busy=true;render();scrollChat();
  const d=new Date();const hoje=d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+', '+hm(nowMin());
  const hist=ui.chat.slice(0,-2).slice(-6).map(m=>`${m.role==='user'?'ATENDENTE':'ASSISTENTE'}: ${m.content}`).join('\n');
  const prompt=`Você é o assistente do ZapHub, o hub do time de CX da ZapSign. Agora é ${hoje}.
Responda em português do Brasil, curto e prático, para alguém no meio de um atendimento: primeiro o que fazer, depois para quem escalar se for o caso e a tag para fechar, quando houver. Use listas curtas.
Use APENAS o conteúdo do ZapHub abaixo. Nunca invente políticas, prazos, valores, nomes ou links. Se a informação não estiver no conteúdo, diga que não encontrou no ZapHub e indique o caminho de escalonamento mais próximo que exista.
Na ÚLTIMA linha escreva "FONTES:" seguido dos ids entre colchetes que você usou, separados por vírgula (ex.: FONTES: artigos/abc, macros/xyz). Se não encontrou, escreva "FONTES: nenhuma".

=== CONTEÚDO DO ZAPHUB ===
${knowledge()}
=== FIM ===
${hist?`\nConversa anterior:\n${hist}\n`:''}
Pergunta do atendente: ${q}`;
  const strip=t=>t.replace(/\n?\s*FONTES:[\s\S]*$/i,'').trim();
  try{
    const r=await st.sample(prompt,{cache:false,onText:({text})=>{msg.content=strip(text);const el=document.getElementById('live');if(el)el.innerHTML=md(msg.content)}});
    const m=r.text.match(/FONTES:\s*(.*)\s*$/i);msg.content=strip(r.text);const src=m?m[1]:'';
    msg.notFound=/nenhuma/i.test(src);if(msg.notFound&&st.db)st.db.collection('perguntas').add({pergunta:q.slice(0,500),em:new Date().toISOString()}).catch(()=>{});
    msg.sources=[...new Set((src.match(/[a-z]+\/[A-Za-z0-9_\-.~:@+]+/g)||[]).filter(k=>{const[c,id]=k.split('/');return st.data[c]&&st.data[c].some(x=>x.id===id)}))];
  }catch(e){msg.error=aiError(e);if(e&&e.text)msg.content=strip(e.text)}
  ui.busy=false;render();scrollChat();
}
function scrollChat(){const c=$('#ask-form');if(c)c.scrollIntoView({block:'end'})}
async function suggestTags(){
  const ta=$('#sugg-input');const txt=(ta&&ta.value||'').trim();
  if(!txt){toast('Descreva o atendimento primeiro');return}
  if(!st.sample)return;
  const ativas=st.data.tags.filter(t=>t.ativa!==false);
  if(!ativas.length){ui.sugg={error:'Ainda não há tags cadastradas.'};render();return}
  ui.busy=true;ui.suggFb=null;ui.sugg=null;ui.suggText=txt;render();$('#sugg-input').value=txt;
  const list=ativas.map(t=>`- ${t.nome} | ${t.descricao} | quando usar: ${t.quando||'-'} | quando NÃO usar: ${t.naoUsar||'-'} | cliente descreve como: ${arr(t.sinonimos).join(', ')||'-'}`).join('\n');
  try{
    const res=await st.sample.json(`Você ajuda o time de suporte da ZapSign a escolher as tags de finalização de um atendimento.
Tags disponíveis:
${list}

Resumo do atendimento:
"""${txt.slice(0,6000)}"""

Escolha de 1 a 4 tags da lista que melhor descrevem o atendimento, respeitando "quando usar" e "quando NÃO usar". Use só nomes exatamente como na lista. Se nenhuma servir, devolva lista vazia.
Responda apenas com JSON: [{"tag":"nome_exato","motivo":"uma frase curta em português"}]`,{cache:false});
    const names=new Set(ativas.map(t=>t.nome));
    ui.sugg={items:(Array.isArray(res)?res:[]).filter(x=>x&&names.has(x.tag)).slice(0,4).map(x=>({tag:x.tag,motivo:String(x.motivo||'')}))};
  }catch(e){ui.sugg={error:aiError(e)}}
  ui.busy=false;render();const t2=$('#sugg-input');if(t2)t2.value=ui.suggText||'';
}

/* ---------- events ---------- */
function bindView(){
  document.querySelectorAll('[data-q]').forEach(el=>el.addEventListener('input',()=>{const c=el.dataset.q;ui.q[c]=el.value;const pos=el.selectionStart;render();const n=document.querySelector(`[data-q="${c}"]`);if(n){n.focus();n.setSelectionRange(pos,pos)}}));
  const tq=$('#q-tags');if(tq){tq.addEventListener('input',()=>{ui.tagQ=tq.value;ui.tagOpen=null;const pos=tq.selectionStart;render();const n=$('#q-tags');n.focus();n.setSelectionRange(pos,pos)});if(!ui._tf){ui._tf=true;setTimeout(()=>{const n=$('#q-tags');n&&n.focus()},0)}}
  const af=$('#ask-form');if(af){const ta=$('#ask-input');ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();af.requestSubmit()}});af.addEventListener('submit',e=>{e.preventDefault();const q=ta.value.trim();if(q){ta.value='';ask(q)}})}
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-signout]')){opts.onSignOut&&opts.onSignOut();return}
  if(e.target.closest('[data-theme-toggle]')){theme=theme==='dark'?'light':'dark';try{localStorage.setItem('zaphub:theme',theme)}catch(_){}applyTheme();return}
  const t=e.target.closest('[data-new],[data-edit],[data-open],[data-fav],[data-close],[data-palette],[data-copymacro],[data-copytag],[data-seltag],[data-copysel],[data-clearsel],[data-tagass],[data-tagopen],[data-tagjump],[data-read],[data-readall],[data-mode],[data-ask],[data-askai],[data-clearchat],[data-dosugg],[data-copysugg],[data-fb],[data-canal],[data-newsass],[data-newsjump]');
  if(!t)return;const ds=t.dataset;
  if('close' in ds){if(t.classList.contains('overlay')&&e.target!==t)return;closeLayer();return}
  if(ds.new){openEditor(ds.new,null,ds.preset);return}
  if(ds.edit){const[c,id]=ds.edit.split(':');openEditor(c,id);return}
  if(ds.open){e.preventDefault();const[c,id]=ds.open.split(':');openItem(c,id);return}
  if(ds.fav){toggleFav(ds.fav);render();return}
  if('palette' in ds){openPalette();return}
  if(ds.copymacro){const m=st.data.macros.find(x=>x.id===ds.copymacro);if(m){copy(m.texto,'Resposta copiada. Personalize os campos destacados.');st.prefs.usos[m.id]=(st.prefs.usos[m.id]||0)+1;savePrefs()}return}
  if(ds.copytag){copy(ds.copytag,'Tag copiada: '+ds.copytag);return}
  if(ds.seltag){const i=ui.tagSel.indexOf(ds.seltag);if(i>=0)ui.tagSel.splice(i,1);else ui.tagSel.push(ds.seltag);render();return}
  if('copysel' in ds){copy(ui.tagSel.join(', '),'Tags copiadas');return}
  if('clearsel' in ds){ui.tagSel=[];render();return}
  if('tagass' in ds){ui.tagAss=ds.tagass;render();return}
  if(ds.newsjump){ui.newsAss=ds.newsjump;return}
  if('newsass' in ds){ui.newsAss=ds.newsass;render();return}
  if('canal' in ds){ui.canal=ds.canal;render();return}
  if(ds.tagopen){ui.tagOpen=ui.tagOpen===ds.tagopen?null:ds.tagopen;render();return}
  if(ds.tagjump){ui.tagQ=ds.tagjump;ui.tagOpen=null;render();return}
  if(ds.read){markRead(ds.read);render();toast('Marcada como lida');return}
  if('readall' in ds){st.data.novidades.forEach(n=>{if(!st.prefs.lidos.includes(n.id))st.prefs.lidos.push(n.id)});savePrefs();render();return}
  if(ds.mode){ui.mode=ds.mode;if(route()!=='assistente')location.hash='assistente';else render();return}
  if(ds.ask){ask(ds.ask);return}
  if(ds.askai){closeLayer();ui.mode='chat';location.hash='assistente';setTimeout(()=>ask(ds.askai),60);return}
  if('clearchat' in ds){ui.chat=[];render();return}
  if('dosugg' in ds){suggestTags();return}
  if('copysugg' in ds){copy(ui.sugg.items.map(x=>x.tag).join(', '),'Tags copiadas');return}
  if(ds.fb){ui.suggFb=ds.fb;if(st.db)st.db.collection('feedbacktags').add({acertou:ds.fb==='1',tags:(ui.sugg&&ui.sugg.items||[]).map(x=>x.tag),em:new Date().toISOString()}).catch(()=>{});render();return}
});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette()}
  else if(e.key==='Escape'&&$('#layer').innerHTML)closeLayer();
});
$('#side-search').addEventListener('click',openPalette);
$('#fab').addEventListener('click',()=>{ui.mode='chat';location.hash='assistente'});
window.addEventListener('hashchange',()=>{closeLayer();ui._tf=false;render();if(!ui.openArt)window.scrollTo(0,0)});
setInterval(()=>{if(['inicio','time'].includes(route())&&!$('#layer').innerHTML&&!document.activeElement.matches('input,textarea'))render()},60000);

/* ---------- boot ---------- */
applyTheme();render();
const timer=setTimeout(()=>{if(!st.ready){st.timedOut=true;render()}},10000);
(async()=>{
  const c=claude;
  if(!c||!c.use){st.noDb=true;clearTimeout(timer);CONTENT.forEach(k=>st.loaded[k]=true);render();return}
  const [db,user,sample]=await Promise.all([c.use('db'),c.use('user'),c.use('sample')]);
  st.sample=sample;st.sampleOff=!sample;
  if(user){try{st.canEdit=!!(await user.canEdit())}catch(e){}try{st.uid=await user.id()}catch(e){}}
  if(!db){st.noDb=true;clearTimeout(timer);CONTENT.forEach(k=>st.loaded[k]=true);render();return}
  st.db=db;let pending=CONTENT.length;
  const done=col=>{if(!st.loaded[col]){st.loaded[col]=true;if(--pending===0){st.ready=true;clearTimeout(timer)}}};
  CONTENT.forEach(col=>{
    db.collection(col).onSnapshot(snap=>{
      st.data[col]=snap.docs.map(d=>({id:d.id,...d.data()}));
      if(!snap.metadata.fromCache||snap.docs.length)done(col);
      if(!$('#edit-form')&&!$('#pal-q'))render();
    },()=>{done(col);render()});
  });
  if(st.uid)db.doc('data/users/'+st.uid+'/prefs').onSnapshot(s=>{if(s.exists){const p=s.data();st.prefs={favoritos:[...(p.favoritos||[])],lidos:[...(p.lidos||[])],usos:{...(p.usos||{})}};if(!$('#edit-form')&&!$('#pal-q'))render()}},()=>{});
})();

}
