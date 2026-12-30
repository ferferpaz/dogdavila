const C = window.CONFIG, $ = s => document.querySelector(s);
const R$ = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
// Escapa texto digitado por clientes antes de pôr no HTML
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// text/plain evita o "preflight" de CORS, que o Apps Script não responde
async function api(action, dados = {}) {
  const r = await fetch(C.apiUrl, {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify({action, ...dados})});
  const j = await r.json();
  if (!j.ok) throw new Error(j.erro);
  return j;
}
const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const NOMES = {recebido:'Recebido', aceito:'Recebido e aceito', producao:'Em produção', pronto:'Pronto para retirada', cancelado:'Cancelado'};
