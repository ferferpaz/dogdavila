let token = sessionStorage.getItem('adm'), vistos = null, audio, est = {pausado:false, esgotados:[]}, timer;
const adm = (a, d={}) => api(a, {...d, sessao:token});
const erro = e => $('#erro').textContent = e?.message || '';

$('#login').onsubmit = async e => {
  e.preventDefault(); audio = new AudioContext(); // som só é liberado após um toque
  try { token = (await api('login', {senha:$('#senha').value})).sessao; sessionStorage.setItem('adm', token); erro(); entrar(); } catch (x) { erro(x); }
};
function bip() {
  if (!audio) return;
  [0, .3, .6].forEach(t => { const o = audio.createOscillator(); o.frequency.value = 880; o.connect(audio.destination); o.start(audio.currentTime+t); o.stop(audio.currentTime+t+.2); });
}
async function atualizar() {
  clearTimeout(timer);
  try {
    est = await adm('fila'); erro();
    if (vistos && est.pedidos.some(p => !vistos.has(p.id))) bip();
    vistos = new Set(est.pedidos.map(p => p.id));
    $('#loja').textContent = est.msg;
    $('#pausa').textContent = est.pausado ? 'Retomar pedidos' : 'Pausar novos pedidos';
    $('#fila').innerHTML = est.pedidos.map(p => `<article class="${p.status}"><h3>${p.id} ${esc(p.nome)}</h3><p>${NOMES[p.status]} | <a href="https://wa.me/55${p.tel}" target="_blank">${p.tel}</a></p>
     <ul>${p.itens.map(i => `<li>${i.qtd}x ${esc(i.nome)} ${i.tam||''} ${i.adic.length?'<br>+ '+esc(i.adic.join(', ')):''} ${i.obs?'<br><b>Obs: '+esc(i.obs)+'</b>':''}</li>`).join('')}${p.brindes?`<li><b>Brinde: ${p.brindes}x ${C.promo.brinde}</b></li>`:''}</ul>
     ${p.obs?`<p><b>${esc(p.obs)}</b></p>`:''}<p>${p.pag}${p.troco?' (troco para '+R$(p.troco)+')':''} | <b>${R$(p.total)}</b></p>
     <div class="botoes">${[['aceito','Aceitar'],['producao','Em produção'],['pronto','Pronto'],['cancelado','Cancelar']].map(([s,t]) => `<button onclick="mudar('${p.id}','${s}')">${t}</button>`).join('')}</div></article>`).join('') || '<p>Nenhum pedido na fila.</p>';
    const nomes = [...C.lanches.map(l => l.nome), ...Object.keys(C.adicionais), ...Object.keys(C.bebidas)];
    $('#itens').innerHTML = nomes.map((n,k) => `<button data-item="${k}" class="${est.esgotados.includes(n)?'off':''}">${n}${est.esgotados.includes(n)?': esgotado':''}</button>`).join('');
    $('#itens').onclick = e => { const k = e.target.dataset.item; if (k) acao('esgotado', {item:nomes[k], valor:!est.esgotados.includes(nomes[k])}); };
  } catch (x) {
    erro(x);
    if (x.message.startsWith('Sessão')) { sessionStorage.removeItem('adm'); $('#painel').hidden = true; $('#login').hidden = false; return; }
  }
  timer = setTimeout(atualizar, 8000);
}
async function acao(a, d) { try { await adm(a, d); await atualizar(); } catch (x) { erro(x); } }
function mudar(id, status) { if (status !== 'cancelado' || confirm('Cancelar '+id+'?')) acao('mudar', {id, status}); }
document.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => acao('modo', {modo:b.dataset.modo}));
$('#pausa').onclick = () => acao('pausar', {valor:!est.pausado});
$('#caixa').onclick = async () => {
  if (!confirm('Fechar o caixa de hoje?')) return;
  try { const r = await adm('fechar'); alert(`Pedidos: ${r.qtd}\nTotal: ${R$(r.total)}`); } catch (x) { alert(x.message); }
};
function entrar() {
  $('#login').hidden = true; $('#painel').hidden = false;
  const url = new URL('./', location.href).href;
  $('#qr').innerHTML = ''; new QRCode($('#qr'), {text:url, width:240, height:240}); $('#link').textContent = url;
  atualizar();
}
document.addEventListener('click', () => audio ||= new AudioContext());
if (token) entrar();
