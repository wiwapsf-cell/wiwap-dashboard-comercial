// ══════════════════════════════════════════════════════════════
// WIWAP DASHBOARD v5 — dados reais (Bitrix + Faturamento + Meta + Novo Dash)
// ══════════════════════════════════════════════════════════════
const CSV_URL  = "https://docs.google.com/spreadsheets/d/176oVy1668Vy5jRGXkhdMbK5QqXcNUTrmPiaaDikuOv4/export?format=csv&gid=0";
const CSV_FAT  = "https://docs.google.com/spreadsheets/d/176oVy1668Vy5jRGXkhdMbK5QqXcNUTrmPiaaDikuOv4/export?format=csv&gid=2003547034";
const CSV_META = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRh52GL5azhYBBvLzLDVTzNK2oIMsNYxWecBjryXJgG3AvhB_OKI-zNvkKa7DVUX_do-Cca7VmuEoVA/pub?gid=1579259108&single=true&output=csv";
const CSV_NOVO = "https://docs.google.com/spreadsheets/d/176oVy1668Vy5jRGXkhdMbK5QqXcNUTrmPiaaDikuOv4/export?format=csv&gid=156694029";

// Cores mockup
const NV='#003462',TL='#00a0a3',TL2='#5fc7c9',GR='#059669',RD='#dc2626',OR='#d97706',PU='#7c3aed',GY='#94a3b8',AM='#f59e0b',SK='#0ea5e9';
const TP={backgroundColor:'#fff',borderColor:'#e2e8f0',textStyle:{fontFamily:'Plus Jakarta Sans',fontSize:11}};
const AX={fontFamily:'Plus Jakarta Sans',fontSize:10,color:'#64748b'};
const F='Plus Jakarta Sans';
const brasilDateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
const brasilHourFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',hourCycle:'h23'});


const TICKET_MEDIO = 860;
const META_MENSAL = 200000;
const META_POR_HUNTER = 40000;
const META_SETUPS_MES_HUNTER = 47;
const META_SETUPS_SEM_HUNTER = 12;
const OUTROS_SEGMENTOS = 'Outros Segmentoss';

let fatRecords = [];
let metaRecords = [];
let novoMap = {};
let dashboardSync={base:null,bot:null,readAt:null,readError:false};
let dataLoadInProgress=false;
let allRecords = [], flowRecords = [], outrosRecords = [];
let RESOLVED_COLS = {};
let maxDate = '1970-01-01';
let selectedHunter = '';
let activeTab = 'com';
let mktInited = false;

// ===== PARSE =====
function parseBRL(s){ if(!s)return 0; return parseFloat(String(s).replace(/R\$\s*/g,'').replace(/\./g,'').replace(',','.'))||0; }
function parseDateBR(s){
  if(!s)return null;
  const str=String(s).trim();
  const m=str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if(m){const[,d,mo,y]=m;return `${y}-${mo.padStart(2,'0')}-${d.padStart(2,'0')}`;}
  if(/^\d{4}-\d{2}-\d{2}/.test(str))return str.slice(0,10);
  return null;
}
function brToISO(s){ return parseDateBR(s); }

// ===== DIAS ÚTEIS =====
function feriadosBR(ano){
  return [`${ano}-01-01`,`${ano}-04-21`,`${ano}-05-01`,`${ano}-09-07`,`${ano}-10-12`,`${ano}-11-02`,`${ano}-11-15`,`${ano}-12-25`];
}
function isBusinessDay(dateStr){
  const d=new Date(dateStr+'T12:00:00');
  const dow=d.getDay();
  if(dow===0||dow===6)return false;
  return !feriadosBR(d.getFullYear()).includes(dateStr);
}
function countBusinessDaysInMonth(year,month){
  let c=0;const last=new Date(year,month+1,0).getDate();
  for(let day=1;day<=last;day++){const iso=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;if(isBusinessDay(iso))c++;}
  return c;
}
function countBusinessDaysUpTo(year,month,day){
  let c=0;
  for(let d=1;d<=day;d++){const iso=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(isBusinessDay(iso))c++;}
  return c;
}

// ===== HUNTERS =====
const HUNTERS_WHITELIST=['Ana Melo','Elizabete Soares','Jade Sena','Jose Rodrigo Moreira','Vinicius Pedro','Patrícia Rezende','Keitiely Aristeu'];
const normName=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const WHITELIST_NORM=HUNTERS_WHITELIST.map(normName);
function isHunter(name){return WHITELIST_NORM.includes(normName(name));}
function canonHunter(name){if(normName(name)==='jose moreira')return 'Jose Rodrigo Moreira';const i=WHITELIST_NORM.indexOf(normName(name));return i>=0?HUNTERS_WHITELIST[i]:null;}
// Match hunter no faturamento (primeiro nome)
function matchFat(r,hunter){
  if(!hunter)return true;
  if(!r.nome)return false;
  return hunter.trim().split(/\s+/)[0].toLowerCase()===r.nome.trim().split(/\s+/)[0].toLowerCase();
}

// ===== ESTADO =====
const ESTADO_NOMES={SP:'São Paulo',RJ:'Rio de Janeiro',MG:'Minas Gerais',PR:'Paraná',RS:'Rio Grande do Sul',SC:'Santa Catarina',BA:'Bahia',GO:'Goiás',PA:'Pará',CE:'Ceará',MA:'Maranhão',MT:'Mato Grosso',MS:'Mato Grosso do Sul',PE:'Pernambuco',ES:'Espírito Santo',RN:'Rio Grande do Norte',PI:'Piauí',PB:'Paraíba',AL:'Alagoas',SE:'Sergipe',AM:'Amazonas',RO:'Rondônia',TO:'Tocantins',AC:'Acre',AP:'Amapá',RR:'Roraima',DF:'Distrito Federal'};
const ESTADO_NORM={'SAO PAULO':'SP','SÃO PAULO':'SP','SP':'SP','RIO DE JANEIRO':'RJ','RJ':'RJ','MINAS GERAIS':'MG','MG':'MG','MINAS':'MG','PARANA':'PR','PARANÁ':'PR','PR':'PR','RIO GRANDE DO SUL':'RS','RS':'RS','SANTA CATARINA':'SC','SC':'SC','BAHIA':'BA','BA':'BA','GOIAS':'GO','GOIÁS':'GO','GO':'GO','PARA':'PA','PARÁ':'PA','PA':'PA','CEARA':'CE','CEARÁ':'CE','CE':'CE','MARANHAO':'MA','MARANHÃO':'MA','MA':'MA','MATO GROSSO':'MT','MT':'MT','MATO GROSSO DO SUL':'MS','MS':'MS','PERNAMBUCO':'PE','PE':'PE','ESPIRITO SANTO':'ES','ESPÍRITO SANTO':'ES','ES':'ES','RIO GRANDE DO NORTE':'RN','RN':'RN','PIAUI':'PI','PIAUÍ':'PI','PI':'PI','PARAIBA':'PB','PARAÍBA':'PB','PB':'PB','ALAGOAS':'AL','AL':'AL','SERGIPE':'SE','SE':'SE','AMAZONAS':'AM','AM':'AM','RONDONIA':'RO','RONDÔNIA':'RO','RO':'RO','TOCANTINS':'TO','TO':'TO','ACRE':'AC','AC':'AC','AMAPA':'AP','AMAPÁ':'AP','AP':'AP','RORAIMA':'RR','RR':'RR','DISTRITO FEDERAL':'DF','DF':'DF','BRASILIA':'DF','BRASÍLIA':'DF'};
function normEstado(v){ if(!v)return null; return ESTADO_NORM[String(v).trim().toUpperCase()]||null; }

// ===== COLUNAS BITRIX =====
const COL_MAP={
  criado_em:['Criado no'], responsavel:['Pessoa responsável'], etapa:['Etapa'], fonte:['Fonte de Lead'],
  nome_card:['Nome'], segmento_loja:['Qual o Segmento da Sua Loja?'], segmento_aberto:['Qual o segmento da sua loja? (Campo Aberto Tráfego):'],
  cidade:['Cidade:'], estado_raw:['Estado:'], motivo_descarte:['Motivo de Descarte:'],
  criado_hora: ['Hora criacao', 'Hora criação'],
  dt_msg_wpp_hunter:['dt_<msg._wpp_hunter>_first','dt_<msg_wpp_hunter>_first'],
  dt_reuniao_agendada:['dt_<reuniao_agendada)_first','dt_<reuniao_agendada>_first'],
  horario_agenda:['Horário de Agenda (Opções):'], dt_interacao:['dt_<interacao>_first'],
  dt_pagamento:['dt_<pagamento_recebido>_first'], ultima_interacao:['Qual foi a última interação?'],
  motivo_wpp_hunter:['Porque você está movendo para Msg. de Wpp Hunter?'],
  utm_source:['UTM Source'], utm_medium:['UTM Medium'], campanha_n8n:['Campanha ativa n8n:'],
  enviou_card:['Enviou o card de geração de valor? (SDR)'],
  resultado_ligacao_sdr:['Resultado das ligações (SDR):','Resultado das ligações (SDR)'],
  dt_apresentacao:['Data da Apresentação:','Data da Apresentação','Data da Apresentacao:'],
  id_bitrix:['ID Bitrix']
};
const DATE_FIELDS=['criado_em','dt_msg_wpp_hunter','dt_reuniao_agendada','dt_apresentacao','dt_interacao','dt_pagamento'];
function resolveColumns(rawRows){
  RESOLVED_COLS={}; if(!rawRows.length)return;
  const realCols=Object.keys(rawRows[0]);
  const norm=s=>String(s).trim().replace(/\r/g,'');
  const realByNorm={}; for(const rc of realCols)realByNorm[norm(rc)]=rc;
  for(const[k,poss]of Object.entries(COL_MAP)){
    let best=null,bestCount=-1;
    for(const p of poss){const rc=realByNorm[norm(p)];if(!rc)continue;let c=0;for(const r of rawRows){const v=r[rc];if(v!==undefined&&v!==null&&String(v).trim()!=='')c++;}if(c>bestCount){bestCount=c;best=rc;}}
    RESOLVED_COLS[k]=best;
  }
}
function processRow(row){
  const obj={};
  for(const[k,col]of Object.entries(RESOLVED_COLS)){const v=col?row[col]:undefined;obj[k]=(v===undefined||v===null||String(v).trim()==='')?null:String(v).trim();}
  const createdRaw=RESOLVED_COLS.criado_em?String(row[RESOLVED_COLS.criado_em]||''):'';
  if(/^\d{4}-\d{2}-\d{2}T/.test(createdRaw))obj.criado_iso=createdRaw;
  DATE_FIELDS.forEach(f=>{obj[f]=brToISO(obj[f]);});
  obj.estado_uf=normEstado(obj.estado_raw); delete obj.estado_raw;
  obj.hunter=canonHunter(obj.responsavel);
  return obj;
}
function processFatRow(row){
  return { bandeira:(row['Bandeira']||'').trim(), forma_pgto:(row['Forma Pagamento']||'').trim(),
    valor:parseBRL(row['Valor']), dt_pagamento:parseDateBR(row['Data Pagamento']), nome:(row['Nome']||'').trim(),
    dt_estorno:parseDateBR(row['Data de Modificação']), estorno:!!(row['Data de Modificação']&&row['Data de Modificação'].trim()) };
}
function processMetaRow(row){
  const keys=Object.keys(row);
  const dtKey=keys.find(k=>k.includes('nício'))||keys[0];
  const valKey=keys.find(k=>k.includes('Valor'))||keys[4];
  const campKey=keys.find(k=>k.includes('campanha'))||keys[2];
  return { dt_inicio:parseDateBR(row[dtKey]), campanha:(row[campKey]||'').trim(), valor:parseFloat(String(row[valKey]||'0').replace(',','.'))||0 };
}

// ===== FORMATTERS =====
const fmt=n=>new Intl.NumberFormat('pt-BR').format(n);
const fmtMoney=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n);
const fmtPct=(n,dec=1)=>isNaN(n)||!isFinite(n)?'—':(n*100).toFixed(dec).replace('.',',')+'%';
const pct=(a,t)=>t>0?+(a/t*100).toFixed(1):0;
const fmtR=n=>'R$ '+Math.round(n).toLocaleString('pt-BR');
function setTxt(id,v){const e=document.getElementById(id);if(e)e.textContent=v;}

// ===== TICKET MÉDIO REAL =====
function getTicketMedioReal(){
  const f=fatRecords.filter(r=>r.dt_pagamento&&inPeriod(r.dt_pagamento)&&!r.estorno&&matchFat(r,selectedHunter));
  if(!f.length)return TICKET_MEDIO;
  return f.reduce((s,r)=>s+r.valor,0)/f.length;
}

// ===== PERÍODO =====
let periodState={type:'preset',preset:'30d',start:null,end:null};
function computeRange(){
  const end=brasilDateFormat.format(new Date()); const endD=new Date(end+'T12:00:00'); let startD=new Date(endD);
  if(periodState.type==='custom'&&periodState.start&&periodState.end)return{start:periodState.start,end:periodState.end};
  switch(periodState.preset){
    case'hoje':return{start:end,end};
    case'd1':{const d=new Date(endD);d.setDate(d.getDate()-1);const s=d.toISOString().slice(0,10);return{start:s,end:s};}
    case'7d':startD.setDate(endD.getDate()-6);break;
    case'30d':startD.setDate(endD.getDate()-29);break;
    case'90d':startD.setDate(endD.getDate()-89);break;
    case'12m':startD.setMonth(endD.getMonth()-12);break;
    case'tudo':return{start:'2000-01-01',end};
    default:startD.setDate(endD.getDate()-29);
  }
  return{start:startD.toISOString().slice(0,10),end};
}
function inPeriod(dateStr){ if(!dateStr)return false; const{start,end}=computeRange(); return dateStr>=start&&dateStr<=end; }

// ── Correção de fuso: Bitrix grava DATE_CREATE em UTC ────────────
// criado_em (data) + criado_hora (hora) chegam crus em UTC do n8n.
// Estas funções reconstroem o datetime e convertem para BRT (UTC-3),
// garantindo que TODOS os gráficos usem o mesmo dia/hora reais.
function criadoBRT(r){
  if(!r || !r.criado_em) return null;
  if(r.criado_iso&&Number.isFinite(Date.parse(r.criado_iso)))return brasilDateFormat.format(new Date(r.criado_iso));
  const hUTCraw = r.criado_hora ? parseInt(String(r.criado_hora).split(':')[0], 10) : 12;
  const hUTC = isNaN(hUTCraw) ? 12 : hUTCraw;
  const utc = new Date(r.criado_em + 'T' + String(hUTC).padStart(2,'0') + ':00:00Z');
  const brt = new Date(utc.getTime() - 3 * 3600000);
  return brt.toISOString().slice(0, 10);
}
function horaBRT(r){
  if(r?.criado_iso&&Number.isFinite(Date.parse(r.criado_iso)))return Number(brasilHourFormat.format(new Date(r.criado_iso)));
  if(!r || !r.criado_hora) return null;
  const hUTC = parseInt(String(r.criado_hora).split(':')[0], 10);
  if(isNaN(hUTC)) return null;
  return ((hUTC - 3) + 24) % 24;
}

// ===== FONTES =====
function simplifyFonte(f){
  if(!f)return'Sem fonte';
  const s=String(f).trim();
  const m=s.match(/PB\d{2}/i); if(m)return'Meta - '+m[0].toUpperCase();
  if(/meta|facebook|instagram|fb|ig/i.test(s))return'Meta Ads';
  if(/google|gads/i.test(s))return'Google Ads';
  if(/organ/i.test(s))return'Orgânico';
  if(/indica/i.test(s))return'Indicação';
  return s.length>22?s.slice(0,20)+'…':s;
}
// Versão detalhada: mantém distinção LP x Forms por campanha (gráfico Fonte SDR)
function simplifyFonteDetalhado(r){
  const f=r.fonte||'', med=r.utm_medium||'', src=r.utm_source||'';
  const s=String(f).trim(), combo=s+' '+med+' '+src;
  const m=s.match(/PB\d{2}/i);
  if(m){
    const pb=m[0].toUpperCase();
    const isLP  = /\blp\b|landing|pagina/i.test(combo);
    const isForm= /form|lead.gen|leadgen/i.test(combo);
    if(isLP)  return 'Meta '+pb+' \xb7 LP';
    if(isForm)return 'Meta '+pb+' \xb7 Forms';
    return 'Meta '+pb;
  }
  if(/meta|facebook|instagram|fb|ig/i.test(s))return'Meta Ads';
  if(/google|gads/i.test(s))return'Google Ads';
  if(/organ/i.test(s))return'Org\xe2nico';
  if(/indica/i.test(s))return'Indica\xe7\xe3o';
  if(/vivo|chamada/i.test(s))return'Chamada Vivo';
  if(/formulario|form.*site|site.*form/i.test(s))return'Formul\xe1rio Site';
  return s.length>25?s.slice(0,23)+'\u2026':s;
}

// ===== ECHARTS helper (dispose+init) =====
function ec(id){const e=document.getElementById(id);if(!e)return null;const ex=echarts.getInstanceByDom(e);if(ex)ex.dispose();return echarts.init(e);}
function resizeVisible(){document.querySelectorAll('.pane.on [id^="ch-"], .pane.on [id^="sdr-ch-"]').forEach(e=>{const i=echarts.getInstanceByDom(e);if(i)i.resize();});}

// Os registros são reconstruídos a cada leitura das planilhas; WeakMap libera caches antigos.
(function cacheStableDates(){
 const originalRange=computeRange,originalCreated=criadoBRT,originalHour=horaBRT,originalHunter=canonHunter;
 const created=new WeakMap(),hours=new WeakMap(),names=new Map();
 let key='',value=null,clockDay='',nextClock=0;
 computeRange=function(){
  const now=Date.now();if(now>=nextClock){clockDay=brasilDateFormat.format(new Date(now));nextClock=(Math.floor(now/60000)+1)*60000;}
  const next=[periodState.type,periodState.preset,periodState.start,periodState.end,clockDay].join('|');
  if(next!==key){key=next;value=originalRange();}return value;
 };
 function cachedRecord(fn,map,r){
  if(!r||typeof r!=='object')return fn(r);
  const prior=map.get(r);
  if(prior&&prior.iso===r.criado_iso&&prior.day===r.criado_em&&prior.hour===r.criado_hora)return prior.value;
  const value=fn(r);map.set(r,{iso:r.criado_iso,day:r.criado_em,hour:r.criado_hora,value});return value;
 }
 criadoBRT=r=>cachedRecord(originalCreated,created,r);
 horaBRT=r=>cachedRecord(originalHour,hours,r);
 canonHunter=function(name){if(names.has(name))return names.get(name);const result=originalHunter(name);names.set(name,result);return result;};
})();
