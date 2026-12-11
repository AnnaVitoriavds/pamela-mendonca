
(function () {

  /* ==========================================
     01. CONFIGURAÇÕES GERAIS
  ========================================== */

  const { D, R, calc, cardFee, sinal, minDate, dateOk } = window.PM, C = window.PM_CONFIG;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const LS = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      return null;
    }
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));


  /* ==========================================
     02. ÍCONES DOS PRODUTOS
  ========================================== */

  const icons = {
    bolo: '<path d="M5 14h30v15H5zM3 30h34M7 14v-3c5 4 8-4 13 0s8-4 13 0v3M20 11V5m-2 1 2-3 2 3"/>',
    brigadeiro: '<path d="M8 23h24l-4 10H12zM8 23a12 12 0 0 1 24 0M15 16l2-2m5 3 2-2m-9 5 2-2m8 2 2-2"/>',
    cupcake: '<path d="M9 22h22l-5 13H14zM9 22c-5-5 2-9 7-8-3-4 2-9 7-9 0 4 4 5 4 9 6 0 9 5 4 8M17 24l1 9m5-9-1 9"/>',
    bombom: '<rect x="9" y="10" width="22" height="22" rx="8"/><path d="m13 17 11 11m-6-14 10 10"/>',
    brownie: '<path d="m6 15 15-7 13 8-15 8zM6 15v12l13 7 15-8V16M19 24v10M13 15l8 5m1-8 7 4"/>',
    bento: '<rect x="6" y="10" width="28" height="24" rx="5"/><path d="M20 26c-12-7-5-15 0-9 5-6 12 2 0 9z"/>',
    kit: '<path d="M5 34h30M9 33V20h22v13M12 20V13h16v7M16 13V7m8 6V7M9 25c5 4 7-3 11 0s7-4 11 0"/>',
    presente: '<path d="M6 16h28v7H6zM9 23v12h22V23M20 16v19M20 16c-16-1-10-14-4-8 3 3 4 8 4 8s1-5 4-8c6-6 12 7-4 8z"/>',
    all: '<rect x="7" y="7" width="10" height="10" rx="2"/><rect x="23" y="7" width="10" height="10" rx="2"/><rect x="7" y="23" width="10" height="10" rx="2"/><rect x="23" y="23" width="10" height="10" rx="2"/>'
  };

  const icon = n => `
    <svg viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true">
      ${icons[n] || icons.presente}
    </svg>
  `;


    /* ==========================================
     03. FOTOS DOS PRODUTOS E FEED DO INSTAGRAM

     TODAS AS FOTOS FICAM EM:
     assets/fotos/
  ========================================== */

  const photos = new Set([

    // Bolos e doces
    'bolo',
    'brigadeiro',
    'bombom',
    'bento',
    'presentes',
    'bolo-chocolate',
    'doces-chocolate',
    'hero-1',

    // Kits Festa
    'kit-1',
    'kit-2',
    'kit-3',

    // Cupcakes
    'cupcake',

    // Mini brownies
    'brownie',

    // Feed do Instagram
    'feed-1',
    'feed-2',
    'feed-3',
    'feed-4',
    'feed-5',
    'feed-6'

  ]);
  const ph = (n, type = n) => `
    <div class="photo">

      <div class="photo-fallback">
        ${icon(type)}
        <span>FEITO COM AFETO</span>
      </div>

      ${photos.has(n)
        ? `<img
            src="assets/fotos/${n}.jpg"
            alt=""
            loading="lazy"
            onerror="this.remove()">`
        : ''}

    </div>
  `;


  /* ==========================================
     04. COMPONENTES DOS FORMULÁRIOS
  ========================================== */

  const P = a => a.map(x => [x, x]);

  const OPT = (n, pairs, type = 'radio') => `
    <div class="chips">

      ${pairs.map(([v, l], i) => `
        <label class="chip">

          <input
            type="${type}"
            name="${n}"
            value="${esc(v)}"
            ${type === 'radio' && i === 0 ? 'checked' : ''}>

          <span>${esc(l)}</span>

        </label>
      `).join('')}

    </div>
  `;

  const TXT = (n, l, p = '') => `
    <label class="fld">
      ${l}
      <input name="${n}" placeholder="${p}">
    </label>
  `;

  const TA = (n, l) => `
    <label class="fld">
      ${l}
      <textarea name="${n}"></textarea>
    </label>
  `;

  const COMMON = `
    <h4>Personalização</h4>

    <div class="grid2">
      ${TXT('tema', 'Tema')}
      ${TXT('cores', 'Cores')}
      ${TXT('nome', 'Nome')}
      ${TXT('idade', 'Idade')}
    </div>

    ${TXT('frase', 'Frase personalizada')}
  `;

  const DECOR = TA(
    'decor',
    'Decoração e topo desejados (orçados depois pelo WhatsApp)'
  );


  /* ==========================================
     05. CARRINHO DE COMPRAS
  ========================================== */

  let bag = LS('pm_bag') || [];

  const saveBag = () => {

    LS('pm_bag', bag);

    $('#bagCount').textContent = bag.reduce(
      (a, i) => a + (i.multi ? i.qty : 1),
      0
    );

  };

  const lineCents = i =>
    i.cents == null
      ? null
      : i.cents * (i.multi ? i.qty : 1);

  const totals = () => {

    let k = 0;
    let pend = 0;

    bag.forEach(i => {

      const c = lineCents(i);

      c == null ? pend++ : k += c;

    });

    return { k, pend };

  };


  /* ==========================================
     06. PERSONALIZAÇÃO DOS PRODUTOS
  ========================================== */

  const T = {

    /* ---------- BOLOS ---------- */

    bolo: {

      t: 'Bolo — Linha Comemorar',

      multi: true,

      f: () => `

        <h4>Tamanho</h4>

        ${OPT('size', D.bolos.sizes.map(
          (s, i) => [
            i,
            `${s[0]} · ${s[1]} · ${R(s[2])}`
          ]
        ))}

        <h4>Massa</h4>

        ${OPT('massa', P(D.bolos.massas))}

        <h4>Sabor</h4>

        ${OPT('sabor', P(D.bolos.sabores))}

        ${COMMON}

        ${DECOR}

        <p class="note">
          Os valores não incluem decoração.
          O peso aproximado varia conforme o sabor.
        </p>

      `,

      d: (s, g) => [

        `Tamanho: ${D.bolos.sizes[s.size][0]} (${D.bolos.sizes[s.size][1]})`,

        `Massa: ${g('massa')}`,

        `Sabor: ${g('sabor')}`

      ]

    },


    /* ---------- BRIGADEIROS ---------- */

    brigadeiro: {

      t: 'Brigadeiros gourmet',

      multi: true,

      pk: 'brigadeiros',

      f: () => `

        <h4>Pacote</h4>

        ${OPT('pacote', D.brigadeiros.pacotes.map(
          (p, i) => [
            i,
            `${p[0]} un · ${p[1]} sabor(es) · ${R(p[2])}`
          ]
        ))}

        <h4>
          Sabores
          <small class="note" id="hint"></small>
        </h4>

        ${OPT(
          'sabores',
          P(D.brigadeiros.sabores),
          'checkbox'
        )}

        ${COMMON}

      `,

      d: (s, g, a) => [

        `Pacote: ${D.brigadeiros.pacotes[s.pacote][0]} unidades`,

        `Sabores: ${a('sabores').join(', ')}`

      ]

    },


    /* ---------- MINI BOMBONS ---------- */

    bombom: {

      t: 'Mini bombons',

      multi: true,

      pk: 'bombons',

      f: () => `

        <h4>Pacote</h4>

        ${OPT('pacote', D.bombons.pacotes.map(
          (p, i) => [
            i,
            `${p[0]} un · ${p[1]} sabor(es) · ${R(p[2])}`
          ]
        ))}

        <h4>
          Sabores
          <small class="note" id="hint"></small>
        </h4>

        ${OPT(
          'sabores',
          P(D.bombons.sabores),
          'checkbox'
        )}

        ${COMMON}

      `,

      d: (s, g, a) => [

        `Pacote: ${D.bombons.pacotes[s.pacote][0]} unidades`,

        `Sabores: ${a('sabores').join(', ')}`

      ]

    },


    /* ---------- CUPCAKES ---------- */

    cupcake: {

      t: 'Cupcakes',

      f: () => `

        <h4>Tipo</h4>

        ${OPT('tipo', D.cupcakes.tipos.map(
          (t, i) => [
            i,
            `${t[0]} · ${R(t[1])} por unidade`
          ]
        ))}

        <label class="fld">

          Quantidade (mínimo ${D.cupcakes.min})

          <input
            type="number"
            name="qty"
            min="${D.cupcakes.min}"
            value="${D.cupcakes.min}">

        </label>

        <h4>Massa</h4>

        ${OPT('massa', P(D.cupcakes.massas))}

        <h4>Sabor</h4>

        ${OPT('sabor', P(D.cupcakes.sabores))}

        ${COMMON}

      `,

      d: (s, g) => [

        `Tipo: ${D.cupcakes.tipos[s.tipo][0]}`,

        `Quantidade: ${s.qty}`,

        `Massa: ${g('massa')}`,

        `Sabor: ${g('sabor')}`

      ]

    },


    /* ---------- MINI BROWNIES ---------- */

    brownie: {

      t: 'Mini brownies 3x3',

      f: () => `

        <h4>
          Tradicionais · ${R(D.brownies.tradicionais.preco)}
          por unidade
        </h4>

        ${OPT(
          'bs',
          D.brownies.tradicionais.sabores.map(
            x => ['tradicionais|' + x, x]
          )
        )}

        <h4>
          Especiais · ${R(D.brownies.especiais.preco)}
          por unidade
        </h4>

        <div class="chips">

          ${D.brownies.especiais.sabores.map(x => `

            <label class="chip">

              <input
                type="radio"
                name="bs"
                value="${esc('especiais|' + x)}">

              <span>${esc(x)}</span>

            </label>

          `).join('')}

        </div>

        <label class="fld">

          Quantidade
          (mínimo ${D.brownies.min} por sabor)

          <input
            type="number"
            name="qty"
            min="${D.brownies.min}"
            value="${D.brownies.min}">

        </label>

        <p class="note">
          Para mais de um sabor, adicione um item
          para cada sabor.
        </p>

        ${COMMON}

      `,

      d: (s, g) => [

        `Categoria: ${s.cat}`,

        `Sabor: ${g('bs').split('|')[1]}`,

        `Quantidade: ${s.qty}`

      ]

    },


    /* ---------- BENTÔ CAKE ---------- */

    bento: {

      t: 'Bentô Cake',

      multi: true,

      f: () => `

        <p class="note">
          ${D.bento.inclui.join(' · ')}
        </p>

        <h4>Massa</h4>

        ${OPT('massa', P(D.bento.massas))}

        <h4>Sabor</h4>

        ${OPT('sabor', P(D.bento.sabores))}

        <h4>Adicionais</h4>

        ${OPT(
          'adic',
          D.bento.adicionais.map(
            (a, i) => [
              i,
              `${a[0]} +${R(a[1])}`
            ]
          ),
          'checkbox'
        )}

        <p class="note">
          A combinação de adicionais será
          validada pela confeitaria.
        </p>

        ${COMMON}

        ${DECOR}

      `,

      d: (s, g) => [

        `Massa: ${g('massa')}`,

        `Sabor: ${g('sabor')}`,

        `Adicionais: ${
          s.adic.length
            ? s.adic.map(i => D.bento.adicionais[i][0]).join(', ')
            : 'nenhum'
        }`,

        ...(s.adic.includes(4)
          ? ['Foto polaroide: enviarei a foto pelo WhatsApp']
          : [])

      ]

    },


    /* ======================================
       KITS FESTA — PERSONALIZAÇÃO
    ====================================== */

    kit: {

      t: 'Kit Festa',

      multi: true,

      f: o => `

        <h4>Kit</h4>

        ${OPT('kit', D.kits.map(
          (k, i) => [
            i,
            `${k.nome} · até ${k.ate} pessoas`
          ]
        ))}

        <h4>Topo de bolo</h4>

        ${OPT('topo', [
          [0, 'Sem topo'],
          [1, 'Com topo']
        ])}

        <h4>Massa</h4>

        ${OPT('massa', P(D.bolos.massas))}

        ${TXT('sabor', 'Sabor do bolo')}

        ${TXT('sabBrig', 'Sabores dos brigadeiros')}

        ${TXT('sabCup', 'Sabor dos cupcakes')}

        ${COMMON}

        ${DECOR}

        <p class="note">
          Preços fixos dos kits.
        </p>

      `,

      d: (s, g) => [

        `${D.kits[s.kit].nome} (${D.kits[s.kit].itens.join(', ')})`,

        s.topo ? 'Com topo' : 'Sem topo',

        `Massa: ${g('massa')}`,

        `Sabor do bolo: ${g('sabor') || 'a definir'}`,

        `Brigadeiros: ${g('sabBrig') || 'a definir'}`,

        `Cupcakes: ${g('sabCup') || 'a definir'}`

      ]

    },


    /* ---------- CESTAS E PRESENTES ---------- */

    presente: {

      t: 'Presente — sob orçamento',

      f: () => `

        <h4>Categoria</h4>

        ${OPT('cat', P(D.presentes))}

        <div class="grid2">

          ${TXT('pessoa', 'Nome da pessoa presenteada')}

          ${TXT('ocasiao', 'Ocasião')}

          ${TXT('fav', 'Doces favoritos')}

          ${TXT('cores', 'Cores')}

          ${TXT('emb', 'Tipo de embalagem')}

          ${TXT('orc', 'Orçamento disponível')}

        </div>

        ${TXT('prefs', 'Preferências')}

        ${TXT('msg', 'Mensagem personalizada')}

        <p class="note">
          Sem valor fixo: o orçamento é feito
          pelo WhatsApp.
        </p>

      `,

      d: (s, g) => [

        `Categoria: ${g('cat')}`,

        `Presenteado(a): ${g('pessoa') || '-'}`,

        `Ocasião: ${g('ocasiao') || '-'}`,

        `Preferências: ${g('prefs') || '-'}`,

        `Doces favoritos: ${g('fav') || '-'}`,

        `Embalagem: ${g('emb') || '-'}`,

        `Mensagem: ${g('msg') || '-'}`,

        `Orçamento disponível: ${g('orc') || '-'}`

      ]

    }

  };


  /* ==========================================
     07. MODAL DE PERSONALIZAÇÃO
  ========================================== */

  const dlg = $('#dlg');
  const cfg = $('#cfg');

  function read(type) {

    const fd = new FormData(cfg);

    const g = k => fd.get(k) || '';

    const a = k => fd.getAll(k);

    const bs = g('bs').split('|');

    const s = {

      size: +g('size'),

      pacote: +g('pacote'),

      sabores: a('sabores'),

      tipo: +g('tipo'),

      qty: +g('qty'),

      cat: bs[0],

      adic: a('adic').map(Number),

      kit: +g('kit'),

      topo: g('topo') === '1'

    };

    return { s, g, a, fd };

  }


  function openCfg(type, pre) {

    const T0 = T[type];

    cfg.innerHTML = `

      <button
        type="button"
        class="x"
        id="cx"
        aria-label="Fechar">
        ✕
      </button>

      <h3>${T0.t}</h3>

      ${T0.f()}

      <div class="cfgf">

        <strong id="cprice"></strong>

        <button
          class="btn gold"
          id="cadd"
          type="button">

          Adicionar ao carrinho

        </button>

      </div>

      <p class="err" id="cerr"></p>

    `;

    if (pre != null) {

      const r = $(
        `input[name=kit][value="${pre}"]`,
        cfg
      );

      if (r) r.checked = true;

    }


    const upd = () => {

      const { s } = read(type);

      const r = calc(type, s);

      $('#cprice').textContent = r.error
        ? ''
        : (
          r.cents == null
            ? 'Sob orçamento'
            : R(r.cents)
        );

      const h = $('#hint');

      if (h) {

        const p = D[T0.pk].pacotes[s.pacote];

        h.textContent = `(escolha ${p[1]})`;

      }

    };


    cfg.oninput = cfg.onchange = upd;

    upd();

    $('#cx').onclick = () => dlg.close();


    /* ---------- ADICIONAR AO CARRINHO ---------- */

    $('#cadd').onclick = () => {

      const { s, g, a } = read(type);

      const r = calc(type, s);

      if (r.error) {

        $('#cerr').textContent = r.error;

        return;

      }

      let lines = T0.d(s, g, a);

      [
        ['tema', 'Tema'],
        ['cores', 'Cores'],
        ['nome', 'Nome'],
        ['idade', 'Idade'],
        ['frase', 'Frase'],
        ['decor', 'Decoração']

      ].forEach(([k, l]) => {

        if (g(k) && type !== 'presente') {

          lines.push(`${l}: ${g(k)}`);

        }

      });

      if (type === 'presente' && g('cores')) {

        lines.push(`Cores: ${g('cores')}`);

      }


      // Salva também a fotografia do Kit Festa escolhido.

      bag.push({

        id: Date.now() + Math.random(),

        type,

        ...(type === 'kit'
          ? { photo: `kit-${s.kit + 1}` }
          : {}),

        title: T0.t,

        lines,

        cents: r.cents,

        qty: 1,

        multi: !!T0.multi

      });

      saveBag();

      dlg.close();

      renderBag();

      renderWiz();

      bump();

      openBag();

    };

    if (!dlg.open) dlg.showModal();

  }


  const bump = () => {

    const b = $('#bagBtn');

    b.classList.remove('pop');

    void b.offsetWidth;

    b.classList.add('pop');

  };


  function openPicker() {

    cfg.innerHTML = `

      <button type="button" class="x" id="cx">
        ✕
      </button>

      <h3>O que você quer adicionar?</h3>

      <div class="chips">

        ${Object.keys(T).map(k => `

          <button
            type="button"
            class="btn"
            data-pick="${k}">

            ${T[k].t}

          </button>

        `).join('')}

      </div>

    `;

    $('#cx').onclick = () => dlg.close();

    $$('[data-pick]', cfg).forEach(b => {

      b.onclick = () => openCfg(b.dataset.pick);

    });

    dlg.showModal();

  }


  /* ==========================================
     08. CARRINHO LATERAL
  ========================================== */

  const drawer = $('#drawer');

  const veil = $('#veil');


  const openBag = () => {

    drawer.classList.add('on');

    veil.classList.add('on');

    drawer.setAttribute('aria-hidden', 'false');

  };


  const closeBag = () => {

    drawer.classList.remove('on');

    veil.classList.remove('on');

    drawer.setAttribute('aria-hidden', 'true');

  };


  function renderBag() {

    $('#bagList').innerHTML = bag.length

      ? bag.map((i, n) => `

        <div class="li cart-line">

          <div class="cart-thumb">

            ${ph(
              i.type === 'kit'
                ? (
                  i.photo ||
                  `kit-${D.kits.findIndex(
                    k => (i.lines[0] || '').startsWith(k.nome + ' (')
                  ) + 1}`
                )
                : i.type === 'presente'
                  ? 'presentes'
                  : i.type,
              i.type
            )}

          </div>

          <div class="cart-info">

            <b>${esc(i.title)}</b>

            ${i.lines.map(l => `
              <small>${esc(l)}</small>
            `).join('')}

            ${i.multi ? `

              <div class="qty">

                <button
                  data-q="${n}"
                  data-d="-1"
                  aria-label="Diminuir">

                  −

                </button>

                ${i.qty}

                <button
                  data-q="${n}"
                  data-d="1"
                  aria-label="Aumentar">

                  +

                </button>

              </div>

            ` : ''}

            <button class="rm" data-rm="${n}">
              Remover
            </button>

          </div>

          <b>

            ${lineCents(i) == null
              ? 'Sob orçamento'
              : R(lineCents(i))}

          </b>

        </div>

      `).join('')

      : `
        <p class="note" style="padding:20px 0">
          Seu carrinho está vazio.
          Escolha uma delícia na loja.
        </p>
      `;


    const t = totals();

    $('#bagFoot').innerHTML = `

      <div class="tot">

        Subtotal conhecido: ${R(t.k)}

      </div>

      <p class="note">

        ${t.pend ? 'Há itens sob orçamento. ' : ''}

        Decoração, frete e valor final serão
        confirmados pelo WhatsApp.

      </p>

      <div class="ctas">

        <button class="btn" id="bCont">

          Continuar comprando

        </button>

        <button
          class="btn gold"
          id="bFin"
          ${bag.length ? '' : 'disabled'}>

          Finalizar encomenda

        </button>

      </div>

    `;


    /* ---------- ALTERAR QUANTIDADE ---------- */

    $$('[data-q]').forEach(b => {

      b.onclick = () => {

        const i = bag[b.dataset.q];

        i.qty = Math.max(
          1,
          i.qty + +b.dataset.d
        );

        saveBag();

        renderBag();

        renderWiz();

      };

    });


    /* ---------- REMOVER PRODUTO ---------- */

    $$('[data-rm]').forEach(b => {

      b.onclick = () => {

        bag.splice(b.dataset.rm, 1);

        saveBag();

        renderBag();

        renderWiz();

      };

    });


    $('#bCont').onclick = closeBag;

    $('#bFin').onclick = () => {

      closeBag();

      W.step = 2;

      saveW();

      renderWiz();

      $('#monte').scrollIntoView();

    };

  }


  /* ==========================================
     09. FORMULÁRIO DE ENCOMENDAS
  ========================================== */

  const STEPS = [

    'Ocasião',

    'Produtos',

    'Personalização',

    'Referências',

    'Data',

    'Seus dados',

    'Resumo'

  ];

  let W = LS('pm_wiz') || {

    step: 0,

    f: {}

  };

  const saveW = () => LS('pm_wiz', W);

  const body = $('#wizBody');

  const errEl = $('#wizErr');

  const blocked = () => C.blockedDates || [];


  function renderWiz() {

    $('#wizBar').style.width = (
      (W.step + 1) / STEPS.length * 100
    ) + '%';

    $('#wizSteps').innerHTML = STEPS.map(
      (s, i) => `
        <li class="${i === W.step ? 'on' : ''}">
          ${s}
        </li>
      `
    ).join('');

    $('#wBack').style.visibility =
      W.step ? 'visible' : 'hidden';

    $('#wNext').style.display =
      W.step === 6 ? 'none' : '';

    const f = W.f;

    const s = W.step;

    errEl.textContent = '';

    const t = totals();


    const views = [

      /* ---------- ETAPA 1: OCASIÃO ---------- */

      () => `

        <h3>Qual é a ocasião?</h3>

        ${OPT('ocasiao', P(D.ocasioes))}

      `,


      /* ---------- ETAPA 2: PRODUTOS ---------- */

      () => `

        <h3>Seus produtos</h3>

        ${bag.length

          ? bag.map(i => `

            <div class="li">

              <div>

                <b>${esc(i.title)}</b>

                ${i.lines.slice(0, 3).map(l => `
                  <small>${esc(l)}</small>
                `).join('')}

              </div>

              <b>

                ${lineCents(i) == null
                  ? 'Sob orçamento'
                  : R(lineCents(i))}

              </b>

            </div>

          `).join('')

          : '<p class="note">Nenhum produto ainda.</p>'

        }

        <div class="tot">

          Subtotal: ${R(t.k)}

        </div>

        <p>

          <button
            class="btn"
            type="button"
            id="addP"
            style="margin-top:12px">

            Adicionar produto

          </button>

        </p>

      `,


      /* ---------- ETAPA 3: PERSONALIZAÇÃO ---------- */

      () => `

        <h3>Personalização</h3>

        <p class="note">

          Os detalhes de cada produto foram
          preenchidos ao adicioná-lo.

          Use o campo abaixo para algo que vale
          para toda a encomenda.

        </p>

        ${TA('notas', 'Detalhes gerais (opcional)')}

      `,


      /* ---------- ETAPA 4: REFERÊNCIAS ---------- */

      () => `

        <h3>
          Vamos transformar sua inspiração em realidade?
        </h3>

        <label class="fld">

          Links de referência
          (Instagram, Pinterest, TikTok, Google Drive
          ou outros — um por linha)

          <textarea name="links"></textarea>

        </label>

        ${TA(
          'refdesc',
          'Descreva o que você imaginou'
        )}

        <p class="note">

          O WhatsApp não permite anexar imagens
          automaticamente.

          Depois de abrir a conversa, envie suas
          fotos de inspiração por lá — a mensagem
          já vai com todo o resto.

        </p>

      `,


      /* ---------- ETAPA 5: DATA ---------- */

      () => `

        <h3>Data da encomenda</h3>

        <label class="fld">

          Data desejada
          (mínimo ${D.regras.antecedenciaDias}
          dias de antecedência)

          <input
            type="date"
            name="data"
            min="${minDate()}">

        </label>

        <label class="fld">

          Horário preferencial

          <select name="hora">

            <option>Manhã</option>

            <option>Tarde</option>

            <option>Noite</option>

            <option>A combinar</option>

          </select>

        </label>

        <h4>Como receber?</h4>

        ${OPT('modo', [

          ['Retirada', 'Retirada'],

          [
            'Entrega por aplicativo',
            'Entrega por aplicativo'
          ]

        ])}

        <p class="note">

          A data desejada está sujeita à
          confirmação pelo WhatsApp.

          Entrega por aplicativo: pagamento
          e responsabilidade do cliente.

        </p>

      `,


      /* ---------- ETAPA 6: DADOS DO CLIENTE ---------- */

      () => `

        <h3>Seus dados</h3>

        <div class="grid2">

          ${TXT('nome', 'Nome completo')}

          ${TXT('whats', 'WhatsApp')}

          ${TXT('email', 'E-mail (opcional)')}

          ${TXT('bairro', 'Bairro')}

          ${TXT('cidade', 'Cidade')}

        </div>

        ${f.modo === 'Entrega por aplicativo'
          ? TXT('endereco', 'Endereço de entrega')
          : ''}

        ${TA('obs', 'Observações')}

        <label class="chip">

          <input
            type="checkbox"
            name="lgpd"
            value="1">

          <span>

            Concordo em usar estes dados para
            atender minha encomenda.

          </span>

        </label>

        <p class="note">

          Os dados ficam salvos neste aparelho
          até você enviar pelo WhatsApp.

        </p>

      `,


      /* ---------- ETAPA 7: RESUMO ---------- */

      () => `

        <h3>Resumo</h3>

        ${summary()}

        <div class="ctas">

          <button class="btn gold" id="send">

            Enviar pelo WhatsApp

          </button>

        </div>

      `

    ];


    body.innerHTML = views[s]();


    $$('[name]', body).forEach(el => {

      const v = f[el.name];

      if (el.type === 'radio') {

        el.checked = v
          ? el.value === v
          : el.defaultChecked && (
            f[el.name] = el.value,
            true
          );

      } else if (el.type === 'checkbox') {

        el.checked = !!v;

      } else if (v != null) {

        el.value = v;

      }

    });


    if (s === 6) {

      $('#send').onclick = send;

    }

    if (s === 1) {

      $('#addP').onclick = openPicker;

    }


    $$('[data-edit]', body).forEach(b => {

      b.onclick = () => {

        W.step = +b.dataset.edit;

        saveW();

        renderWiz();

      };

    });

  }


  body.addEventListener('input', e => {

    const el = e.target;

    if (!el.name) return;

    W.f[el.name] = el.type === 'checkbox'
      ? el.checked
      : el.value;

    saveW();

  });


  /* ==========================================
     10. RESUMO DA ENCOMENDA
  ========================================== */

  function summary() {

    const f = W.f;

    const t = totals();

    const links = (f.links || '')
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean);


    const row = (l, v, st) => `

      <div class="li">

        <span>${l}</span>

        <span>

          ${esc(v || '-')}

          <button class="rm" data-edit="${st}">
            editar
          </button>

        </span>

      </div>

    `;


    return row('Ocasião', f.ocasiao, 0)

      + bag.map(i => `

        <div class="li">

          <div>

            <b>

              ${esc(i.title)}

              ${i.multi && i.qty > 1
                ? ' × ' + i.qty
                : ''}

            </b>

            ${i.lines.map(l => `
              <small>${esc(l)}</small>
            `).join('')}

          </div>

          <b>

            ${lineCents(i) == null
              ? 'Sob orçamento'
              : R(lineCents(i))}

          </b>

        </div>

      `).join('')

      + row(
        'Referências',
        links.length
          ? links.length + ' link(s)'
          : f.refdesc,
        3
      )

      + row(
        'Data',
        `${f.data ? f.data.split('-').reverse().join('/') : ''} · ${f.hora || ''} · ${f.modo || ''}`,
        4
      )

      + row(
        'Cliente',
        `${f.nome || ''} · ${f.whats || ''}`,
        5
      )

      + `

        <div class="tot">

          Subtotal conhecido: ${R(t.k)}

        </div>

        <p class="note">

          Pendente de orçamento: decoração,
          itens sob orçamento e demais valores.

          Valor final somente após confirmação
          no WhatsApp.

          Confirmação com pagamento antecipado de

          ${D.regras.sinalPct}%
          (${R(sinal(t.k))})

          ou do total.

          Pix, cartão de crédito ou link Mercado Pago

          (cartão: +${D.regras.taxaMaquininhaPct}%,
          ${R(cardFee(t.k))} sobre o subtotal).

          Frete não incluso.

        </p>

      `;

  }


  /* ==========================================
     11. VALIDAÇÃO DO FORMULÁRIO
  ========================================== */

  function validate(s) {

    const f = W.f;

    if (s === 1 && !bag.length) {

      return 'Adicione ao menos um produto.';

    }

    if (s === 4) {

      if (!dateOk(f.data, blocked())) {

        return `Escolha uma data com pelo menos ${D.regras.antecedenciaDias} dias de antecedência e que não esteja bloqueada.`;

      }

    }

    if (s === 5) {

      if (!(f.nome || '').trim()) {

        return 'Informe seu nome completo.';

      }

      if ((f.whats || '').replace(/\D/g, '').length < 10) {

        return 'Informe um WhatsApp com DDD.';

      }

      if (
        f.modo === 'Entrega por aplicativo' &&
        !(f.endereco || '').trim()
      ) {

        return 'Informe o endereço de entrega.';

      }

      if (!f.lgpd) {

        return 'Confirme o uso dos dados para continuar.';

      }

    }

    return '';

  }


  $('#wNext').onclick = () => {

    const e = validate(W.step);

    errEl.textContent = e;

    if (e) return;

    W.step++;

    saveW();

    renderWiz();

    $('#monte').scrollIntoView();

  };


  $('#wBack').onclick = () => {

    W.step = Math.max(0, W.step - 1);

    saveW();

    renderWiz();

  };


  /* ==========================================
     12. ENVIO DA ENCOMENDA PELO WHATSAPP
  ========================================== */

  function send() {

    for (const s of [1, 4, 5]) {

      const e = validate(s);

      if (e) {

        errEl.textContent = e;

        W.step = s;

        saveW();

        renderWiz();

        errEl.textContent = e;

        return;

      }

    }


    const f = W.f;

    const t = totals();

    const code = 'PM-'

      + new Date().toISOString()
        .slice(2, 10)
        .replace(/-/g, '')

      + '-'

      + Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase();


    const links = (f.links || '')

      .split('\n')

      .map(x => x.trim())

      .filter(Boolean);


    const items = bag.map((i, n) =>

      `${n + 1}) ${i.title}${i.multi && i.qty > 1 ? ' × ' + i.qty : ''} — ${lineCents(i) == null ? 'sob orçamento' : R(lineCents(i))}\n   ${i.lines.join('\n   ')}`

    ).join('\n');


    const msg = `Olá, Pâmela! Tudo bem?

Montei uma encomenda pelo seu site e gostaria de confirmar a disponibilidade.

Código da solicitação: ${code}
Nome: ${f.nome}
WhatsApp: ${f.whats}
Ocasião: ${f.ocasiao || '-'}

Produtos:
${items}

Detalhes gerais: ${f.notas || '-'}
Data desejada: ${f.data.split('-').reverse().join('/')}
Horário preferencial: ${f.hora}
Recebimento: ${f.modo}${f.modo === 'Entrega por aplicativo' ? ' — ' + f.endereco : ''}
Bairro/Cidade: ${f.bairro || '-'} / ${f.cidade || '-'}
Referências: ${links.length ? links.join(' | ') : '-'}${f.refdesc ? '\nDescrição: ' + f.refdesc : ''}
Observações: ${f.obs || '-'}

Subtotal dos produtos: ${R(t.k)}
Decoração e outros valores pendentes: a combinar.

Gostaria de confirmar meu orçamento e a disponibilidade.`;


    const orders = LS('pm_orders') || [];

    orders.push({

      code,

      date: new Date().toISOString(),

      form: f,

      bag

    });

    LS('pm_orders', orders);


    window.open(

      `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`,

      '_blank',

      'noopener'

    );


    errEl.textContent = `Solicitação ${code} preparada. Envie a mensagem na conversa do WhatsApp para continuar. Seus itens permanecem no carrinho.`;

  }


  /* ==========================================
     13. CATEGORIAS DA LOJA
  ========================================== */

  const rows = a => `

    <ul>

      ${a.map(([l, v]) => `

        <li>

          <span>${l}</span>

          <b>${v}</b>

        </li>

      `).join('')}

    </ul>

  `;


  const cats = [

    ['all', 'Todos'],

    ['bolo', 'Bolos'],

    ['brigadeiro', 'Brigadeiros'],

    ['kit', 'Kits Festa'],

    ['presente', 'Cestas e presentes'],

    ['bento', 'Bentô Cake'],

    ['cupcake', 'Cupcakes'],

    ['bombom', 'Mini bombons'],

    ['brownie', 'Mini brownies']

  ];

  let activeCat = 'all';


  /* ==========================================
     14. VITRINE DE PRODUTOS

     AQUI FICAM AS FOTOS DE CADA CATEGORIA
  ========================================== */

  const M = [

    /* ---------- BOLOS ---------- */

    [

      'bolo',

      'bolo',

      'Bolos — Linha Comemorar',

      '7 tamanhos · personalize massa e sabor',

      D.bolos.sizes[0][2],

      rows(D.bolos.sizes.map(
        s => [
          `${s[0]} · ${s[1]}`,
          R(s[2])
        ]
      ))

      + '<p class="note">Decoração não inclusa.</p>',

      ''

    ],


    /* ---------- BRIGADEIROS ---------- */

    [

      'brigadeiro',

      'brigadeiro',

      'Brigadeiros gourmet',

      'Pacotes de 25, 50 ou 100 unidades',

      D.brigadeiros.pacotes[0][2],

      rows(D.brigadeiros.pacotes.map(
        p => [
          `${p[0]} un · ${p[1]} sabor(es)`,
          R(p[2])
        ]
      )),

      ''

    ],


    /* ======================================
       FOTOGRAFIAS DOS KITS FESTA

       Kit 01 = assets/fotos/kit-1.jpg
       Kit 02 = assets/fotos/kit-2.jpg
       Kit 03 = assets/fotos/kit-3.jpg
    ====================================== */

    ...D.kits.map((k, i) => [

      `kit-${i + 1}`,

      'kit',

      `${k.nome} — Kit Festa`,

      `Ideal para até ${k.ate} pessoas`,

      k.semTopo,

      `<ul>${k.itens.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`

      + rows([

        ['Sem topo', R(k.semTopo)],

        ['Com topo', R(k.comTopo)]

      ]),

      i

    ]),


    /* ---------- CESTAS E BOXES ---------- */

    [

      'presentes',

      'presente',

      'Cestas e boxes',

      'Presentes criados para cada ocasião',

      null,

      `<p>${D.presentes.join(' · ')}</p>`,

      ''

    ],


    /* ---------- BENTÔ CAKE ---------- */

    [

      'bento',

      'bento',

      'Bentô Cake',

      'Mini bolo de 10 cm · ~300 g',

      D.bento.preco,

      `<p>${D.bento.inclui.join(' · ')}</p>
      <p class="note">
        Adicionais a partir de ${R(600)}.
      </p>`,

      ''

    ],


    /* ---------- CUPCAKES ---------- */

    [

      'cupcake',

      'cupcake',

      'Cupcakes',

      'Mínimo de 10 unidades avulsas',

      D.cupcakes.tipos[0][1],

      rows(D.cupcakes.tipos.map(
        t => [
          t[0],
          R(t[1]) + '/un'
        ]
      )),

      ''

    ],


    /* ---------- MINI BOMBONS ---------- */

    [

      'bombom',

      'bombom',

      'Mini bombons',

      'Pacotes de 25, 50 ou 100 unidades',

      D.bombons.pacotes[0][2],

      rows(D.bombons.pacotes.map(
        p => [
          `${p[0]} un · ${p[1]} sabor(es)`,
          R(p[2])
        ]
      )),

      ''

    ],


    /* ---------- MINI BROWNIES ---------- */

    [

      'brownie',

      'brownie',

      'Mini brownies 3x3',

      'Mínimo de 25 unidades por sabor',

      D.brownies.tradicionais.preco,

      rows([

        [
          'Tradicionais',
          R(D.brownies.tradicionais.preco) + '/un'
        ],

        [
          'Especiais',
          R(D.brownies.especiais.preco) + '/un'
        ]

      ]),

      ''

    ]

  ];


  /* ==========================================
     15. FILTROS E BUSCA DE PRODUTOS
  ========================================== */

  const norm = s => s

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '')

    .toLowerCase();


  function filterShop(cat = activeCat, reset = false) {

    activeCat = cat;

    if (reset) $('#shopSearch').value = '';

    const term = norm(
      $('#shopSearch').value.trim()
    );


    $$('#categories button').forEach(b => {

      b.setAttribute(

        'aria-pressed',

        String(b.dataset.filter === cat)

      );

    });


    let count = 0;

    $$('#menu .mc').forEach((el, i) => {

      const m = M[i];

      const show = (

        cat === 'all' || cat === m[1]

      ) && norm(

        `${m[2]} ${m[3]} ${cats.find(c => c[0] === m[1])[1]} ${m[5].replace(/<[^>]*>/g, ' ')}`

      ).includes(term);

      el.hidden = !show;

      if (show) count++;

    });


    $('#shopTitle').textContent = cat === 'all'

      ? 'Todos os produtos'

      : cats.find(c => c[0] === cat)[1];


    $('#resultCount').textContent =

      `${count} ${count === 1 ? 'opção' : 'opções'}`;


    $('#shopEmpty').hidden = count !== 0;

  }


  /* ==========================================
     16. RENDERIZAÇÃO DA LOJA
  ========================================== */

  function renderMenu() {

    $('#categories').innerHTML = cats.map(
      ([k, t]) => `

        <button
          type="button"
          data-filter="${k}"
          aria-pressed="${k === 'all'}">

          <span class="cat-icon">

            ${icon(k)}

          </span>

          <span>${t}</span>

        </button>

      `
    ).join('');


    $('#menu').innerHTML = M.map(
      ([im, ty, ti, desc, price, details, pre]) => `

        <article class="mc" data-group="${ty}">

          <button
            class="ph product-image"
            data-open="${ty}"
            data-pre="${pre}"
            aria-label="Personalizar ${esc(ti)}">

            ${ph(im, ty)}

            <span class="product-tag">

              ${ty === 'presente'
                ? 'SOB MEDIDA'
                : 'ARTESANAL'}

            </span>

          </button>


          <div class="in">

            <p class="product-kind">

              ${cats.find(c => c[0] === ty)[1]}

            </p>

            <h3>${ti}</h3>

            <p class="product-desc">

              ${desc}

            </p>

            <div class="price">

              ${price == null

                ? 'Sob orçamento'

                : `

                  <small>

                    ${ty === 'bento'
                      ? 'Valor'
                      : 'A partir de'}

                  </small>

                  <strong>${R(price)}</strong>

                  ${['cupcake', 'brownie'].includes(ty)
                    ? '<span> / un.</span>'
                    : ''}

                `

              }

            </div>


            <details class="product-details">

              <summary>

                Ver opções e valores

              </summary>

              ${details}

            </details>


            <button
              class="btn gold"
              data-open="${ty}"
              data-pre="${pre}">

              ${ty === 'presente'
                ? 'Montar presente'
                : 'Personalizar e adicionar'}

              <span>＋</span>

            </button>

          </div>

        </article>

      `
    ).join('');


    /* ======================================
       17. CARROSSEL DO INSTAGRAM

       As imagens são definidas no config.js
    ====================================== */

    $('#mosaic').innerHTML = C.galeria.map(
      (g, i) => `

        <article class="feed-card">

          <button
            class="feed-image"
            data-lb="${i}"
            aria-label="Ampliar ${esc(g.titulo)}">

            ${ph(g.img)}

          </button>


          <div class="feed-caption">

            <span>♡</span>

            <strong>

              ${esc(g.titulo)}

            </strong>

            <a
              href="${esc(g.link)}"
              target="_blank"
              rel="noopener"
              aria-label="Abrir Instagram">

              ↗

            </a>

          </div>

        </article>

      `
    ).join('');


    filterShop();

  }


  /* ==========================================
     18. EVENTOS E BOTÕES DO SITE
  ========================================== */

  document.addEventListener('click', e => {

    const f = e.target.closest('[data-filter]');

    if (f) {

      filterShop(f.dataset.filter, true);

      if (f.tagName === 'A') {

        e.preventDefault();

        $('#cardapio').scrollIntoView();

      }

      return;

    }


    const o = e.target.closest('[data-open]');

    if (o) {

      return openCfg(

        o.dataset.open,

        o.dataset.pre === ''
          ? undefined
          : o.dataset.pre

      );

    }


    const l = e.target.closest('[data-lb]');

    if (l) {

      const g = C.galeria[l.dataset.lb];

      $('#lbIn').innerHTML = ph(g.img) + `

        <a
          class="btn gold"
          style="position:absolute;bottom:12px;left:12px;z-index:3"
          href="${esc(g.link)}"
          target="_blank"
          rel="noopener">

          Ver no Instagram

        </a>

      `;

      $('#lb').showModal();

    }

  });


  /* ---------- BUSCA ---------- */

  $('#shopSearch').addEventListener(

    'input',

    () => filterShop()

  );


  /* ---------- CARROSSEL ---------- */

  const feed = $('#mosaic');

  const slideFeed = dir => feed.scrollBy({

    left: dir * (
      feed.querySelector('.feed-card')?.offsetWidth + 16 || 300
    ),

    behavior: matchMedia('(prefers-reduced-motion:reduce)').matches

      ? 'instant'

      : 'smooth'

  });


  $('#feedPrev').onclick = () => slideFeed(-1);

  $('#feedNext').onclick = () => slideFeed(1);


  $('#lb').addEventListener('click', e => {

    if (e.target.id === 'lb') {

      e.target.close();

    }

  });


  /* ---------- BOTÕES DO CARRINHO ---------- */

  $('#bagBtn').onclick = openBag;

  $('#bagClose').onclick = closeBag;

  veil.onclick = closeBag;


  /* ---------- MENU MOBILE ---------- */

  $('#burger').onclick = e => {

    const o = $('#nav').classList.toggle('open');

    e.currentTarget.setAttribute(

      'aria-expanded',

      o

    );

  };


  $$('#nav a').forEach(a => {

    a.onclick = () => {

      $('#nav').classList.remove('open');

      $('#burger').setAttribute(

        'aria-expanded',

        'false'

      );

    };

  });


  /* ---------- CABEÇALHO AO ROLAR ---------- */

  addEventListener(

    'scroll',

    () => $('#hdr').classList.toggle(

      'sc',

      scrollY > 60

    ),

    { passive: true }

  );


  /* ---------- COMPARTILHAR A LOJA ---------- */

  $('#shareBtn').onclick = async () => {

    const u = {

      title: 'Pamela Mendonça | Confeitaria Afetiva',

      url: location.href

    };

    try {

      navigator.share

        ? await navigator.share(u)

        : (

          await navigator.clipboard.writeText(u.url),

          alert('Link copiado!')

        );

    } catch (e) {

    }

  };


  /* ==========================================
     19. WHATSAPP, INSTAGRAM E CONTATO
  ========================================== */

  const wa = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent('Olá, Pâmela! Vim pelo seu site.')}`;

  $('#waTop').href = wa;

  $('#fWa').href = wa;

  $('#fWa').textContent = C.telefone;

  $('#fIg').href = C.instagram;

  $('#igBtn').href = C.instagram;

  $('#fAddr').textContent = C.endereco;


  /* ==========================================
     20. CARREGAMENTO DE FOTOGRAFIAS
  ========================================== */

  $$('[data-foto]').forEach(el => {

    el.innerHTML = ph(el.dataset.foto);

  });


  /* ==========================================
     21. FAIXAS ANIMADAS — MARQUEE
  ========================================== */

  $$('[data-mq]').forEach(el => {

    const one = el.dataset.mq

      .split('|')

      .map(t => `

        <span>${t}</span>

        <i>✦</i>

        <span>♥</span>

        <i>✿</i>

      `).join('');

    el.innerHTML = one.repeat(4) + one.repeat(4);

  });


  /* ==========================================
     22. ANIMAÇÃO DO TÍTULO PRINCIPAL
  ========================================== */

  const h1 = $('.split');

  h1.innerHTML = h1.textContent

    .split(' ')

    .map((w, i) => `

      <span
        class="w"
        style="animation-delay:${i * 90}ms">

        ${w}

      </span>

    `).join(' ');


  const reduce = matchMedia(

    '(prefers-reduced-motion:reduce)'

  ).matches;


  /* ==========================================
     23. ANIMAÇÕES E EFEITOS 3D
  ========================================== */

  renderMenu();


  if (!reduce) {

    const io = new IntersectionObserver(

      es => es.forEach(x =>

        x.isIntersecting && (

          x.target.classList.add('in'),

          io.unobserve(x.target)

        )

      ),

      { threshold: .12 }

    );


    $$('.rv').forEach(el => io.observe(el));


    if (matchMedia('(hover:hover)').matches) {

      document.addEventListener('mousemove', e => {

        const t = e.target.closest &&

          e.target.closest('.tilt');


        $$('.tilt').forEach(x => {

          if (x !== t) {

            x.style.transform = '';

          }

        });


        if (t) {

          const r = t.getBoundingClientRect();

          t.style.transform =

            `perspective(800px)
            rotateY(${((e.clientX - r.left) / r.width - .5) * 8}deg)
            rotateX(${-((e.clientY - r.top) / r.height - .5) * 8}deg)`;

        }

      });

    }

  } else {

    $$('.rv').forEach(el => {

      el.classList.add('in');

    });

  }


  /* ==========================================
     24. INICIALIZAÇÃO DO SITE
  ========================================== */

  saveBag();

  renderBag();

  renderWiz();

})();
