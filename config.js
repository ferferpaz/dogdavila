// Horários: 0=domingo ... 6=sábado; null = fechado. Exceções: "2026-12-31": null ou ["18:00","22:00"]
window.CONFIG = {
 "nome": "Dog da Vila",
 "apiUrl": "urlimplatacao",
 "endereco": "Rua Comendador Henrique Pancada, 591, Lagoa, Rio Grande - RS",
 "whatsapp": "5553999003722",
 "tempoMin": 25,
 "horarios": {"0":null,"1":["18:00","23:00"],"2":["18:00","23:00"],"3":["18:00","23:00"],"4":["18:00","23:00"],"5":["18:00","23:00"],"6":null},
 "excecoes": {"2027-01-01": null},
 "lanches": [
  {"nome":"Cachorrão Comum","desc":"2 salsichas, milho, ervilha, maionese da casa, mussarela, tempero verde, molho vermelho e pão","precos":{"Canetinha":15,"Completa":30}},
  {"nome":"Cachorrão Galinhão","desc":"Frango cremoso, milho, ervilha, maionese da casa, mussarela, tempero verde, molho vermelho e pão","precos":{"Canetinha":20,"Completa":35}}
 ],
 "adicionais": {"Milho":2.5,"Ervilha":2.5,"Maionese da casa":3.5,"Queijo mussarela":5,"Tempero verde":1.5,"Molho vermelho":1.5,"Salsicha":1.5,"Azeitona":1.5,"Ketchup apimentado":2.5,"Mostarda":2},
 "bebidas": {"Coca 1L":8,"Coca 2L":12.50,"Fanta 2L":10,"Coca 600ml":6.50,"Coca lata 350ml":5,"Sprite 2L":10,"Coca 250ml":2.5,"Fruki Guaraná 2L":8.50,"Refri R$5 (Zitto ou outra)":5},
 "promo": {"qtd":4,"tamanho":"Completa","brinde":"Fruki Guaraná 2L"}
};
