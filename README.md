# Dog da Vila — Sistema simples de pedidos

Site de pedidos para a lancheria **Dog da Vila**, feito para rodar no GitHub Pages com back-end gratuito em Google Apps Script + Google Sheets.

## O que faz
- Cardápio digital mobile-first 
- Adicionais, bebidas e promoção automática
- Pedido com nome, telefone, forma de pagamento e observações
- Acompanhamento do pedido em tempo real: Recebido → Em produção → Pronto
- Notificação no celular via PWA quando o lanche fica pronto
- Painel admin protegido por senha: fila de pedidos, abrir/fechar loja, pausar pedidos, esgotado por item
- Fluxo de caixa diário gravado automaticamente em Google Sheets (uma aba por semana)
- Somente retirada (entregas em breve)

## Arquitetura
- Front-end: HTML + CSS + JavaScript puro (sem build), publicado no GitHub Pages
- Back-end: Google Apps Script (Web App) com validação de senha no servidor
- Banco de dados: Google Sheets
