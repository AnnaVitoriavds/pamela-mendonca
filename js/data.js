/* CARDÁPIO OFICIAL 2026 — fonte única de dados e preços (em CENTAVOS).
   Para alterar um preço, edite apenas este arquivo. */
(function (root) {
  const R = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const D = {
    bolos: {
      sizes: [['Mini','Até 6 fatias',8500],['PP','Até 10 fatias',10000],['P','Até 15 fatias',14500],['P+','Até 20 fatias',19000],['M','Até 25 fatias',23500],['G','Até 35 fatias',34500],['GG','Até 50 fatias',42500]],
      massas: ['Branca','Chocolate'],
      sabores: ['Chocolate','Chocolate com Leite Ninho','Leite Ninho e maracujá','Chocolate e maracujá','Prestígio','Chocolate e paçoca','Chocolate com cerejas','Leite Ninho com abacaxi','Abacaxi com coco','Ninho com geleia de morango','Ninho e Nutella','Doce de leite com café','Coco com ameixa']
    },
    brigadeiros: {
      pacotes: [[25,1,7000],[50,2,11000],[100,4,22000]],
      sabores: ['Chocolate','Chocolate branco','Casadinho','Maracujá','Churros','Paçoca','Limão','Morango com Nutella','Café','Ninho e Nutella','Leite Ninho','Ferrero Rocher','Coco']
    },
    cupcakes: { min: 10, tipos: [['Chantininho',600],['Brigadeiro',800]], massas: ['Branca','Chocolate'], sabores: ['Chocolate','Leite Ninho','Morango','Paçoca'] },
    bombons: {
      pacotes: [[25,1,8000],[50,2,15500],[100,4,30000]],
      sabores: ['Chocolate','Limão','Ninho','Maracujá','Café','Coco']
    },
    brownies: {
      min: 25, tamanho: '3x3',
      tradicionais: { preco: 320, sabores: ['Chocolate','Leite Ninho','Doce de leite','Maracujá','Chocolate com castanhas'] },
      especiais: { preco: 400, sabores: ['Kit Kat','Leite Ninho com Nutella','Chocolate com cerejas','Ninho ou chocolate com morango','Mini Oreo'] }
    },
    bento: {
      preco: 6000, massas: ['Branca','Chocolate'], sabores: ['Chocolate','Café','Leite Ninho','Maracujá','Coco'],
      adicionais: [['Nutella',600],['Morango',600],['Geleia de morango',600],['Pedaços de chocolate',600],['Foto polaroide',900]],
      inclui: ['Mini bolo de 10 cm','Duas camadas de massa e uma de recheio','Decoração em buttercream','Aproximadamente 300 g','Colherinha, velinha e cartão para mensagem']
    },
    kits: [
      { nome:'Kit 01', ate:6,  itens:['Bolo Mini','25 brigadeiros','6 cupcakes em chantininho'],  semTopo:17000, comTopo:20500 },
      { nome:'Kit 02', ate:15, itens:['Bolo P','50 brigadeiros','12 cupcakes em chantininho'],    semTopo:29500, comTopo:33000 },
      { nome:'Kit 03', ate:25, itens:['Bolo M','100 brigadeiros','22 cupcakes em chantininho'],   semTopo:54000, comTopo:58000 }
    ],
    presentes: ['Cestas personalizadas','Boxes de doces','Caixas de brigadeiros','Presentes românticos','Presentes de aniversário','Lembranças','Datas comemorativas'],
    ocasioes: ['Aniversário','Casamento','Chá de bebê','Presente','Evento corporativo','Confraternização','Outra ocasião'],
    regras: { antecedenciaDias: 3, sinalPct: 50, taxaMaquininhaPct: 5 }
  };

  /* Calcula o preço de um item. Retorna { cents, error } (cents = null → sob orçamento). */
  function calc(type, s) {
    s = s || {};
    switch (type) {
      case 'bolo': { const z = D.bolos.sizes[s.size]; return z ? { cents: z[2] } : { error: 'Escolha o tamanho.' }; }
      case 'brigadeiro': case 'bombom': {
        const p = D[type === 'brigadeiro' ? 'brigadeiros' : 'bombons'].pacotes[s.pacote];
        if (!p) return { error: 'Escolha o pacote.' };
        const n = (s.sabores || []).length;
        if (n !== p[1]) return { error: `Escolha exatamente ${p[1]} sabor(es) — você marcou ${n}.` };
        return { cents: p[2] };
      }
      case 'cupcake': {
        const t = D.cupcakes.tipos[s.tipo]; const q = Math.floor(s.qty);
        if (!t) return { error: 'Escolha o tipo.' };
        if (!(q >= D.cupcakes.min)) return { error: `Pedido mínimo de ${D.cupcakes.min} unidades.` };
        return { cents: t[1] * q };
      }
      case 'brownie': {
        const g = D.brownies[s.cat]; const q = Math.floor(s.qty);
        if (!g) return { error: 'Escolha o sabor.' };
        if (!(q >= D.brownies.min)) return { error: `Pedido mínimo de ${D.brownies.min} unidades por sabor.` };
        return { cents: g.preco * q };
      }
      case 'bento': {
        let c = D.bento.preco;
        for (const i of (s.adic || [])) { const a = D.bento.adicionais[i]; if (a) c += a[1]; }
        return { cents: c };
      }
      case 'kit': { const k = D.kits[s.kit]; return k ? { cents: s.topo ? k.comTopo : k.semTopo } : { error: 'Escolha o kit.' }; }
      default: return { cents: null }; // presentes: sob orçamento
    }
  }
  const cardFee = c => Math.round(c * (100 + D.regras.taxaMaquininhaPct) / 100);
  const sinal = c => Math.ceil(c * D.regras.sinalPct / 100);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const minDate = (from) => { const d = new Date(from || Date.now()); d.setHours(12,0,0,0); d.setDate(d.getDate() + D.regras.antecedenciaDias); return iso(d); };
  const dateOk = (v, blocked, from) => !!v && v >= minDate(from) && !(blocked || []).includes(v);

  root.PM = { D, R, calc, cardFee, sinal, minDate, dateOk };
  if (typeof module !== 'undefined') module.exports = root.PM;
})(typeof window !== 'undefined' ? window : globalThis);
