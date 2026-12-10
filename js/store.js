/* =========================================================
   QUALITY VET BOTUCATU — store.js
   Estado padrão, persistência local (localStorage) e
   exportação/importação de Backup JSON
   ========================================================= */
(function (global) {
  'use strict';

  const KEY = 'qv_state_v1';
  const APP = 'quality-vet-botucatu';
  const VERSION = 1;

  /* ---------------- Estado padrão ---------------- */
  function defaultState() {
    return {
      app: APP,
      version: VERSION,
      config: {
        business: {
          name: 'QUALITY VET BOTUCATU – CONSULTÓRIO E PRODUTOS VETERINÁRIOS',
          shortName: 'Quality Vet Botucatu',
          tagline: 'Consultório e Produtos Veterinários',
          address: 'Rua Dr. Cardoso de Almeida, 789 – Centro – Botucatu/SP – CEP 18600-005',
          phone: '(14) 99878-1807',
          whatsapp: '5514998781807',
          email: '',
          facebook: 'facebook.com/qualityvetbtu',
          instagram: '',
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rua+Dr.+Cardoso+de+Almeida,+789+-+Centro+-+Botucatu+-+SP',
          googleReviewUrl: 'https://www.google.com/search?q=Quality+Vet+Botucatu+avalia%C3%A7%C3%B5es',
          pixKey: '',
          hours: [
            { day: 'Domingo', open: '', close: '', closed: true },
            { day: 'Segunda-feira', open: '08:00', close: '18:00', closed: false },
            { day: 'Terça-feira', open: '08:00', close: '18:00', closed: false },
            { day: 'Quarta-feira', open: '08:00', close: '18:00', closed: false },
            { day: 'Quinta-feira', open: '08:00', close: '18:00', closed: false },
            { day: 'Sexta-feira', open: '08:00', close: '18:00', closed: false },
            { day: 'Sábado', open: '08:00', close: '12:00', closed: false }
          ]
        },
        logo: { src: 'assets/logo.svg', alt: 'Logotipo Quality Vet Botucatu' },
        palette: {
          green: '#08783B', greenDark: '#07552D', greenLight: '#15945A',
          greenSoft: '#EAF5EE', white: '#FFFFFF', bg: '#F8FAF8',
          grayText: '#68746D', text: '#172B22', border: '#E5ECE7', gold: '#D5A65B'
        },
        hero: {
          eyebrow: 'Consultório e Produtos Veterinários',
          title: 'Porque seu pet merece o melhor cuidado!',
          subtitle: 'Na Quality Vet, seu melhor amigo recebe atenção, carinho e cuidados veterinários com dedicação e profissionalismo.',
          image: 'assets/img/hero-dog-cat.jpg',
          floatTitle: 'Cuidado completo',
          floatText: 'Saúde, bem-estar e produtos para seu pet',
          badges: [
            { icon: 'stethoscope', title: 'Atendimento veterinário', text: 'Consultas com cuidado e atenção' },
            { icon: 'heart', title: 'Cuidado e carinho', text: 'Seu pet tratado como família' },
            { icon: 'bag', title: 'Produtos para seu pet', text: 'Rações, acessórios e mais' }
          ]
        },
        clinic: {
          title: 'Um espaço acolhedor para cuidar de quem você ama',
          text: 'A Quality Vet Botucatu reúne consultório e produtos veterinários em um só lugar, no Centro de Botucatu. Aqui você encontra atendimento veterinário dedicado, orientação para a rotina do seu pet e uma seleção de produtos para a saúde e o bem-estar de cães e gatos.',
          image: 'assets/img/clinic.jpg',
          highlights: [
            'Atendimento veterinário com tempo de escuta e atenção individual',
            'Orientação clara sobre vacinação, alimentação e rotina do seu pet',
            'Produtos selecionados para cães e gatos no mesmo local',
            'Agendamento simples pelo site, com confirmação pelo WhatsApp'
          ]
        },
        banners: {
          atendimento: {
            title: 'Seu pet merece atenção especial!',
            text: 'Conte com a Quality Vet para cuidar da saúde e do bem-estar de quem faz parte da sua família.',
            button: 'Agende uma Consulta',
            image: 'assets/img/banner-vet.jpg'
          },
          dicas: {
            title: 'Dicas para a Saúde do Seu Pet',
            text: 'Informação e carinho fazem toda a diferença na qualidade de vida do seu melhor amigo.',
            button1: 'Conheça Nossas Dicas',
            button2: 'Fale com um Veterinário',
            image: 'assets/img/tips-cat.jpg'
          }
        }
      },

      /* ---- Serviços veterinários ---- */
      services: [
        { id: 'srv_consultas', name: 'Consultas Veterinárias', icon: 'stethoscope', image: '', active: true,
          description: 'Avaliação clínica completa do seu pet, com atenção aos sintomas, ao histórico e orientações claras para o tratamento e a rotina.' },
        { id: 'srv_vacinacao', name: 'Vacinação', icon: 'syringe', image: '', active: true,
          description: 'Orientação sobre os protocolos de vacinação para cães e gatos, reforços e a carteirinha do seu melhor amigo.' },
        { id: 'srv_preventiva', name: 'Avaliação Preventiva', icon: 'clipboard', image: '', active: true,
          description: 'Consultas de rotina que ajudam a identificar sinais de alerta mais cedo e a manter a saúde do seu pet em dia.' },
        { id: 'srv_nutricao', name: 'Orientação Nutricional', icon: 'nutrition', image: '', active: true,
          description: 'Orientação sobre alimentação, porções e escolha da ração ideal para a fase e as necessidades do seu pet.' },
        { id: 'srv_acompanhamento', name: 'Acompanhamento Veterinário', icon: 'heart', image: '', active: true,
          description: 'Acompanhamento próximo de tratamentos, recuperações e mudanças na rotina do seu melhor amigo.' },
        { id: 'srv_produtos', name: 'Produtos Veterinários', icon: 'bag', image: '', active: true,
          description: 'Rações, petiscos, medicamentos veterinários, higiene, acessórios e brinquedos selecionados para cães e gatos.' }
      ],

      /* ---- Profissionais (sem dados fictícios) ---- */
      professionals: [],

      /* ---- Loja ---- */
      categories: [
        { id: 'cat_racoes', name: 'Rações' },
        { id: 'cat_petiscos', name: 'Petiscos' },
        { id: 'cat_meds', name: 'Medicamentos veterinários' },
        { id: 'cat_higiene', name: 'Higiene e Beleza' },
        { id: 'cat_acessorios', name: 'Acessórios' },
        { id: 'cat_brinquedos', name: 'Brinquedos' },
        { id: 'cat_caes', name: 'Produtos para Cães' },
        { id: 'cat_gatos', name: 'Produtos para Gatos' }
      ],
      products: [
        { id: 'prod_1', name: 'Ração Premium para Cães Adultos', description: 'Fórmula completa com proteínas de alta qualidade para a saúde e a vitalidade do seu cão.', categories: ['cat_racoes', 'cat_caes'], price: 189.9, promoPrice: 169.9, image: 'assets/img/prod-racao-caes.jpg', available: true, createdAt: 1733000000000 },
        { id: 'prod_2', name: 'Ração Super Premium para Gatos', description: 'Nutrição equilibrada para gatos adultos, com nutrientes para pele, pelagem e vias urinárias.', categories: ['cat_racoes', 'cat_gatos'], price: 179.9, promoPrice: null, image: 'assets/img/prod-racao-gatos.jpg', available: true, createdAt: 1733000001000 },
        { id: 'prod_3', name: 'Petiscos Naturais para Cães', description: 'Biscoitos crocantes e saborosos, ideais para recompensar e complementar a alimentação.', categories: ['cat_petiscos', 'cat_caes'], price: 34.9, promoPrice: 29.9, image: 'assets/img/prod-petisco.jpg', available: true, createdAt: 1733000002000 },
        { id: 'prod_4', name: 'Antipulgas e Carrapatos', description: 'Controle de ectoparasitas para cães e gatos. Uso conforme orientação veterinária.', categories: ['cat_meds'], price: 89.9, promoPrice: null, image: 'assets/img/prod-medicamento.jpg', available: true, createdAt: 1733000003000 },
        { id: 'prod_5', name: 'Shampoo Hipoalergênico para Pets', description: 'Limpeza suave para peles sensíveis, com secagem rápida e perfume agradável.', categories: ['cat_higiene'], price: 32.9, promoPrice: null, image: 'assets/img/prod-higiene.jpg', available: true, createdAt: 1733000004000 },
        { id: 'prod_6', name: 'Coleira Ajustável com Identificação', description: 'Coleira confortável e resistente, com espaço para a placa de identificação do seu pet.', categories: ['cat_acessorios', 'cat_caes'], price: 44.9, promoPrice: null, image: 'assets/img/prod-acessorio.jpg', available: true, createdAt: 1733000005000 },
        { id: 'prod_7', name: 'Guia Retrátil Confort', description: 'Passeios mais seguros e práticos, com trava automática e alça ergonômica.', categories: ['cat_acessorios', 'cat_caes'], price: 59.9, promoPrice: 54.9, image: 'assets/img/prod-guia.jpg', available: true, createdAt: 1733000006000 },
        { id: 'prod_8', name: 'Brinquedo de Pelúcia Resistente', description: 'Diversão garantida com material resistente e costuras reforçadas para o brinquedo predileto.', categories: ['cat_brinquedos', 'cat_caes'], price: 39.9, promoPrice: null, image: 'assets/img/prod-brinquedo.jpg', available: true, createdAt: 1733000007000 },
        { id: 'prod_9', name: 'Brinquedo Interativo para Gatos', description: 'Estimula o instinto de caça e mantém seu gato ativo e divertido por horas.', categories: ['cat_brinquedos', 'cat_gatos'], price: 29.9, promoPrice: null, image: 'assets/img/prod-brinquedo-gato.jpg', available: true, createdAt: 1733000008000 }
      ],

      /* ---- Avaliações reais (preenchidas pelo administrador) ---- */
      reviews: [],

      /* ---- Blog ---- */
      articles: [
        {
          id: 'art_1', title: '5 sinais de alerta que indicam que seu pet precisa de atenção veterinária',
          category: 'Saúde', date: '2026-11-12', image: 'assets/img/blog-sinais.jpg', active: true,
          excerpt: 'Perda de apetite, letargia, tosse ou mudanças de comportamento podem ser os primeiros sinais de que algo não vai bem.',
          content: 'Cada tutor conhece o comportamento do seu pet melhor do que ninguém. Por isso, pequenas mudanças no dia a dia costumam ser os primeiros sinais de que algo pode não estar bem.\n\nFique atento a: perda de apetite ou de sede por mais de 24 horas; recusa em brincar e apatia fora do comum; tosse, espirros ou respiração acelerada; vômitos ou diarreia persistentes; mudanças ao urinar ou ao defecar; inchaço, manchas ou coçar excessivo na pele.\n\nNão é necessário esperar todos os sintomas: ao notar qualquer mudança persistente, o ideal é procurar atendimento veterinário. A avaliação precoce costuma tornar os cuidados muito mais simples.\n\nEste conteúdo tem caráter informativo e não substitui uma consulta veterinária.'
        },
        {
          id: 'art_2', title: 'Cuidados essenciais com a saúde de cães em todas as fases da vida',
          category: 'Cães', date: '2026-10-28', image: 'assets/img/blog-caes.jpg', active: true,
          excerpt: 'Do filhote ao idoso, cada fase exige atenção com alimentação, vacinação, atividade física e acompanhamento veterinário.',
          content: 'Os cães passam por fases muito diferentes ao longo da vida, e cada uma delas pede um cuidado específico.\n\nNo período de filhote, a prioridade é a vacinação, a socialização e uma alimentação adequada ao crescimento. Na fase adulta, manter o peso saudável, a rotina de exercícios e as consultas de avaliação preventiva ajuda a evitar problemas futuros.\n\nJá nos cães mais velhos, vale redobrar a atenção com articulações, dentes, visão e exames de rotina orientados pelo veterinário. Mudanças de comportamento nessa fase merecem atenção especial.\n\nEm todas as fases: água fresca, alimentação equilibrada, carinho e acompanhamento veterinário fazem toda a diferença na qualidade de vida.\n\nEste conteúdo tem caráter informativo e não substitui uma consulta veterinária.'
        },
        {
          id: 'art_3', title: 'Rotina de cuidados para gatos felizes e saudáveis',
          category: 'Gatos', date: '2026-10-10', image: 'assets/img/blog-gatos.jpg', active: true,
          excerpt: 'Ambiente enriquecido, caixa de areia bem cuidada e alimentação adequada são a base do bem-estar felino.',
          content: 'Gatos são animais muito sensíveis ao ambiente. Uma rotina previsível e um espaço bem cuidado ajudam muito na qualidade de vida.\n\nMantenha a caixa de areia sempre limpa, em local silencioso e longe da comida e da água. Gatos costumam recusar a caixa suja, o que pode gerar problemas comportamentais.\n\nAlimentação: ração de qualidade e água fresca em bebedouros limpos ajudam na saúde urinária, muito importante para felinos.\n\nBrinquedos, arranhadores e locais altos para observar o ambiente mantêm seu gato ativo e estimulado. E não se esqueça: mudanças como urinar fora da caixa, perda de apetite ou escondidismo merecem avaliação veterinária.\n\nEste conteúdo tem caráter informativo e não substitui uma consulta veterinária.'
        },
        {
          id: 'art_4', title: 'Vacinação: por que manter a carteirinha do seu pet em dia',
          category: 'Vacinação', date: '2026-09-22', image: 'assets/img/blog-vacinacao.jpg', active: true,
          excerpt: 'As vacinas protegem contra doenças graves e evitáveis. Entenda a importância dos protocolos e reforços.',
          content: 'A vacinação é uma das formas mais eficientes de proteger seu pet contra doenças graves, muitas vezes com tratamento longo e custo elevado.\n\nPara cães, os protocolos mais comuns protegem contra cinomose, hepatite infecciosa, parvovirose, leptospirose e raiva, além de outras doenças conforme a indicação do veterinário. Para gatos, a proteção inclui rinotraqueíte, calicivirose, panleucopenia e, em alguns casos, leucemia felina.\n\nOs reforços e a carteirinha em dia facilitam também a entrada em hotéis, toalete, viagens e passeios.\n\nO melhor momento para montar o calendário é na consulta: o veterinário define o protocolo ideal conforme a idade, o estilo de vida e a saúde do seu pet.\n\nEste conteúdo tem caráter informativo e não substitui uma consulta veterinária.'
        },
        {
          id: 'art_5', title: 'Nutrição: como escolher a ração ideal para o seu pet',
          category: 'Nutrição', date: '2026-09-05', image: 'assets/img/blog-nutricao.jpg', active: true,
          excerpt: 'Idade, porte, nível de atividade e condições de saúde: veja o que observar na hora de escolher a alimentação.',
          content: 'A alimentação é a base da saúde do seu pet, e a escolha da ração deve considerar mais do que o preço ou o rótulo.\n\nLeia a composição: proteínas de qualidade devem aparecer entre os primeiros ingredientes. Verifique se a ração é adequada para a fase (filhote, adulto ou sênior), o porte (pequeno, médio ou grande) e a espécie.\n\nNível de atividade, tendência ao ganho de peso, problemas de pele e condições clínicas também influenciam na escolha. Em casos específicos, existe ração com indicação veterinária.\n\nMude de ração gradualmente, misturando as rações por alguns dias, para evitar desconfortos digestivos. E sempre que possível, conte com orientação profissional na escolha.\n\nEste conteúdo tem caráter informativo e não substitui uma consulta veterinária.'
        }
      ],

      /* ---- Agenda veterinária ---- */
      agenda: {
        slotDuration: 30,
        lunch: { enabled: true, start: '12:00', end: '13:00' },
        minLeadHours: 2,
        maxAdvanceDays: 60,
        blocks: [],
        history: []
      },

      /* ---- Registros operacionais ---- */
      appointments: [],
      orders: []
    };
  }

  /* ---------------- Persistência ---------------- */
  let state = null;
  let saveTimer = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { state = defaultState(); save(true); return state; }
      const parsed = JSON.parse(raw);
      state = mergeState(defaultState(), parsed);
    } catch (e) {
      console.warn('Falha ao carregar dados locais:', e);
      state = defaultState();
    }
    return state;
  }

  /** Mescla o estado salvo sobre o padrão (adiciona chaves novas sem perder dados) */
  function mergeState(base, saved) {
    if (!saved || typeof saved !== 'object') return base;
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    Object.keys(saved).forEach(function (k) {
      const b = base ? base[k] : undefined;
      const s = saved[k];
      if (b && s && typeof b === 'object' && typeof s === 'object' && !Array.isArray(b) && !Array.isArray(s)) {
        out[k] = mergeState(b, s);
      } else {
        out[k] = s;
      }
    });
    return out;
  }

  function save(immediate) {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    const write = function () {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch (e) {
        console.error(e);
        if (global.QV) {
          global.QV.toast('Não foi possível salvar',
            'O armazenamento do navegador está cheio. Remova imagens grandes ou exporte um backup.', 'error');
        }
      }
    };
    if (immediate) write();
    else saveTimer = setTimeout(write, 350);
  }

  function get() { return state || load(); }

  function set(newState) { state = newState; save(true); }

  function update(fn) {
    fn(state);
    save();
    document.dispatchEvent(new CustomEvent('qv:state'));
  }

  function reset() {
    state = defaultState();
    save(true);
    document.dispatchEvent(new CustomEvent('qv:state'));
  }

  /* ---------------- Backup JSON ---------------- */
  const SECTIONS = [
    { key: 'config', label: 'Configurações, paleta, logotipo e banners' },
    { key: 'services', label: 'Serviços veterinários' },
    { key: 'professionals', label: 'Profissionais / equipe' },
    { key: 'categories', label: 'Categorias de produtos' },
    { key: 'products', label: 'Produtos da loja' },
    { key: 'reviews', label: 'Avaliações (Google)' },
    { key: 'articles', label: 'Artigos do blog' },
    { key: 'appointments', label: 'Agendamentos de consultas' },
    { key: 'orders', label: 'Pedidos da loja' },
    { key: 'agenda', label: 'Regras da agenda (horários, bloqueios, histórico)' }
  ];

  function exportBackup() {
    const data = get();
    const payload = { app: APP, version: VERSION, exportedAt: new Date().toISOString(), sections: {} };
    SECTIONS.forEach(function (s) { payload.sections[s.key] = data[s.key]; });
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    QV.download('backup-qualityvet-botucatu-' + stamp + '.json', JSON.stringify(payload, null, 2));
    QV.toast('Backup exportado', 'Arquivo .json gerado com todas as seções do site.');
  }

  /** Valida a estrutura de um backup e retorna resumo */
  function validateBackup(obj) {
    if (!obj || typeof obj !== 'object') return { ok: false, error: 'Arquivo inválido: o conteúdo não é um objeto JSON.' };
    const src = obj.sections && typeof obj.sections === 'object' ? obj.sections : obj;
    const known = SECTIONS.filter(function (s) { return src[s.key] !== undefined; });
    if (!known.length) return { ok: false, error: 'Arquivo não reconhecido: nenhuma seção do site foi encontrada.' };
    const summary = {};
    known.forEach(function (s) {
      const v = src[s.key];
      if (Array.isArray(v)) summary[s.key] = v.length;
      else if (v && typeof v === 'object') {
        summary[s.key] = v.products ? (v.products || []).length
          : Object.keys(v).length;
      } else summary[s.key] = 0;
    });
    return {
      ok: true,
      source: src,
      meta: { app: obj.app || '', version: obj.version || '', exportedAt: obj.exportedAt || '' },
      sections: known,
      summary: summary
    };
  }

  function describeSummary(key, value) {
    const s = SECTIONS.find(function (x) { return x.key === key; });
    const label = s ? s.key : key;
    let n = value;
    if (Array.isArray(value)) n = value.length + ' registro(s)';
    else if (value && typeof value === 'object') {
      if (Array.isArray(value.products)) n = (value.products || []).length + ' produto(s) e ' + (value.categories || []).length + ' categoria(s)';
      else n = Object.keys(value).length + ' campo(s) de configuração';
    } else n = String(value);
    return label + ': ' + n;
  }

  function applyBackup(sections, mode, chosenKeys) {
    const data = get();
    const keys = mode === 'all' ? SECTIONS.map(function (s) { return s.key; }) : chosenKeys;
    keys.forEach(function (k) {
      if (sections[k] !== undefined) data[k] = sections[k];
    });
    // Garante coerência mínima após restauração
    if (!data.agenda) data.agenda = defaultState().agenda;
    if (!data.config) data.config = defaultState().config;
    state = mergeState(defaultState(), data);
    save(true);
    document.dispatchEvent(new CustomEvent('qv:state'));
    return keys.length;
  }

  function readFile(file) {
    return new Promise(function (resolve, reject) {
      const fr = new FileReader();
      fr.onload = function () {
        try { resolve(JSON.parse(fr.result)); }
        catch (e) { reject(new Error('O arquivo não contém um JSON válido.')); }
      };
      fr.onerror = function () { reject(new Error('Não foi possível ler o arquivo.')); };
      fr.readAsText(file);
    });
  }

  global.QV = Object.assign(global.QV || {}, {});
  global.Store = {
    KEY, APP, VERSION, SECTIONS,
    load, get, set, update, reset, save,
    defaultState,
    exportBackup, validateBackup, applyBackup, readFile, describeSummary
  };

})(window);
