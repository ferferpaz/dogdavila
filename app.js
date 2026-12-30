let cart = ler('cart') || [], loja = {aberta:false, esgotados:[]}, timer, ultimoStatus;
const DIAS = ['dom','seg','ter','qua','qui','sex','sáb'];
const fora = n => loja.esgotados.includes(n);

// Monta o cardápio a partir do config.js
function cardapio() {
  $('#lanches').innerHTML = C.lanches.map((l, i) => `<article><h3>${l.nome}</h3><p>${l.desc}</p>
   ${fora(l.nome) ? '<b>Esgotado</b>' : `<select id="t${i}">${Object.entries(l.precos).map(([t,p]) => `<option value="${t}">${t}${t=='Completa'?' (22 cm)':' (metade)'} ${R$(p)}</option>`).join('')}</select>
   <details><summary>Adicionais</summary>${Object.entries(C.adicionais).map(([a,p]) => `<label class="chk"><input type="checkbox" name="a${i}" value="${a}" ${fora(a)?'disabled':''}>${a} ${fora(a)?'(esgotado)':'+'+R$(p)}</label>`).join('')}</details>
   <input id="o${i}" placeholder="Observação (ex: sem milho)" maxlength="100">
   <div class="linha"><input id="q${i}" type="number" min="1" max="20" value="1" aria-label="Quantidade"><button onclick="add(${i})">Adicionar</button></div>`}</article>`).join('');
  $('#bebidas').innerHTML = Object.entries(C.bebidas).map(([n,p]) => `<div class="linha"><span>${n}<br><small>${fora(n)?'Esgotado':R$(p)}</small></span><button ${fora(n)?'disabled':''} onclick="bebida('${n}')">Adicionar</button></div>`).join('');
}
function add(i) {
  cart.push({nome:C.lanches[i].nome, tam:$('#t'+i).value, qtd:Math.min(20, Math.max(1, +$('#q'+i).value|0)),
    adic:[...document.querySelectorAll(`[name=a${i}]:checked`)].map(x => x.value), obs:$('#o'+i).value.trim()});
  cardapio(); resumo();
}
function bebida(n) {
  const it = cart.find(x => x.nome === n);
  it ? it.qtd++ : cart.push({nome:n, qtd:1, adic:[], obs:''});
  resumo();
}
function menos(i) { if (--cart[i].qtd < 1) cart.splice(i,1); resumo(); }
// Valor mostrado aqui é só provisorio: o total oficial é calculado no servidor
function preco(it) {
  const l = C.lanches.find(x => x.nome === it.nome);
  return (l ? l.precos[it.tam] + it.adic.reduce((s,a) => s + C.adicionais[a], 0) : C.bebidas[it.nome]) * it.qtd;
}
function resumo() {
  guardar('cart', cart);
  const n = cart.filter(i => i.tam === C.promo.tamanho).reduce((s,i) => s+i.qtd, 0), brindes = Math.floor(n / C.promo.qtd);
  $('#resumo').innerHTML = cart.length ? cart.map((i,k) => `<div class="linha"><span>${i.qtd}x ${esc(i.nome)} ${i.tam||''}<br><small>${esc([...i.adic, i.obs].filter(Boolean).join(', '))}</small></span><span>${R$(preco(i))} <button onclick="menos(${k})" aria-label="Remover um">−</button></span></div>`).join('')
    + (brindes ? `<p class="brinde">Brinde: ${brindes}x ${C.promo.brinde}${fora(C.promo.brinde)?' (esgotado, combine a troca com a loja)':''}</p>` : '')
    + `<p class="total">Total: ${R$(cart.reduce((s,i) => s+preco(i), 0))}</p><p>Pronto em ~${C.tempoMin} min</p>` : '<p>Adicione um lanche ou bebida.</p>';
  $('#enviar').disabled = !cart.length || !loja.aberta;
}
async function verLoja() {
  try { const j = await api('loja'); const mudou = String(j.esgotados) !== String(loja.esgotados); loja = j; if (mudou) cardapio(); $('#loja').textContent = j.msg; }
  catch { loja.aberta = false; $('#loja').textContent = 'Sem conexão com a loja. Chame no WhatsApp.'; }
  resumo();
}
$('#dados').pag.onchange = e => $('#troco').hidden = e.target.value !== 'Dinheiro';
$('#dados').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, tel = f.tel.value.replace(/\D/g,'');
  // DDD + celular (9 dígitos começando em 9) ou fixo (8 dígitos)
  if (!/^[1-9]{2}(9\d{8}|[2-5]\d{7})$/.test(tel)) return $('#erro').textContent = 'Telefone inválido. Use DDD + número.';
  $('#enviar').disabled = true; $('#erro').textContent = 'Enviando…';
  if ('Notification' in window) Notification.requestPermission(); // precisa vir de um toque
  try {
    const j = await api('criar', {itens:cart, nome:f.nome.value, tel, pag:f.pag.value, troco:f.troco.value, obs:f.obs.value});
    guardar('ultimo', cart); guardar('atual', {id:j.id, token:j.token});
    cart = []; $('#erro').textContent = ''; resumo(); acompanhar();
  } catch (err) { $('#erro').textContent = err.message + ' Se ficou em dúvida, chame no WhatsApp antes de repetir.'; setTimeout(verLoja, 5000); }
};
// Tela de status: consulta o servidor a cada 10 segundos
async function acompanhar() {
  clearTimeout(timer);
  const a = ler('atual'); if (!a) return;
  $('#pedido').hidden = true; $('#status').hidden = false;
  try {
    const p = await api('status', a);
    $('#status').innerHTML = `<p>Pedido</p><p class="num">${esc(p.id)}</p><h2 aria-live="polite">${NOMES[p.status]}</h2>
     <p>Total: ${R$(p.total)}${p.brindes?`. Brinde: ${p.brindes}x ${C.promo.brinde}`:''}</p>
     ${p.status==='pronto' ? `<p>Retire em: ${esc(C.endereco)}</p>` : p.status!=='cancelado' ? `<p>Tempo estimado: ~${C.tempoMin} min. Deixe esta tela aberta.</p>` : ''}
     ${p.status==='recebido' ? '<button onclick="cancelar()">Cancelar pedido</button>' : ''}
     <button onclick="novo()">Pedir de novo</button><a href="https://wa.me/${C.whatsapp}" target="_blank">Falar no WhatsApp</a>`;
    if (p.status === 'pronto' && ultimoStatus !== 'pronto' && !ler('avisado'+a.token)) { notificar(p.id); guardar('avisado'+a.token, 1); }
    ultimoStatus = p.status;
  } catch (err) { if (!$('#status').innerHTML) $('#status').innerHTML = `<p>${esc(err.message)}</p><button onclick="novo()">Voltar</button>`; }
  if (!['pronto','cancelado'].includes(ultimoStatus)) timer = setTimeout(acompanhar, 10000);
}
async function notificar(id) {
  navigator.vibrate?.(500);
  if (window.Notification?.permission === 'granted') (await navigator.serviceWorker.ready).showNotification('Pedido pronto!', {body:`${id}: retire em ${C.endereco}`, icon:'icone.png'});
}
async function cancelar() {
  if (!confirm('Cancelar o pedido?')) return;
  try { await api('cancelar', ler('atual')); } catch (e) { alert(e.message); }
  acompanhar();
}
function novo() {
  clearTimeout(timer); localStorage.removeItem('atual'); ultimoStatus = null;
  cart = ler('ultimo') || []; $('#status').hidden = true; $('#status').innerHTML = ''; $('#pedido').hidden = false; resumo();
}
// Rodapé e horários
const q = encodeURIComponent(C.endereco);
$('#end').textContent = C.endereco;
$('#mapa').href = 'https://www.google.com/maps/dir/?api=1&destination=' + q;
$('#abrir').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
$('#zap').href = 'https://wa.me/' + C.whatsapp;
$('#share').href = 'https://wa.me/?text=' + encodeURIComponent('Peça no Dog da Vila: ' + location.href.split('#')[0]);
$('#horas').textContent = DIAS.map((d,i) => `${d} ${C.horarios[i] ? C.horarios[i].join('–') : 'fechado'}`).join(' | ');
// Remove do carrinho salvo itens que saíram do cardápio
cart = cart.filter(i => C.lanches.some(l => l.nome===i.nome) || i.nome in C.bebidas);
navigator.serviceWorker?.register('sw.js');
cardapio(); resumo(); verLoja(); setInterval(verLoja, 30000); acompanhar();
