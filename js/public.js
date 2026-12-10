/* =========================================================
   QUALITY VET BOTUCATU — public.js
   Renderização da página pública: hero, serviços, equipe,
   loja, avaliações, blog, rodapé e agendamento
   ========================================================= */
(function (global) {
  'use strict';

  const $ = function (s) { return document.querySelector(s); };
  const $$ = function (s, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(s));
  };

  /* =========================================================
     CABEÇALHO / NAVEGAÇÃO
     ========================================================= */
  function setupNav() {
    const header = $('#site-header');
    const burger = $('#hamburger');
    const nav = $('#main-nav');
    const overlay = $('#nav-overlay');

    function setOpen(open) {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      overlay.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    overlay.addEventListener('click', function () { setOpen(false); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    const onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Destaque do link ativo durante a rolagem
    const links = Array.prototype.slice.call(nav.querySelectorAll('.nav-link'));
    const sections = links.map(function (l) { return document.querySelector(l.getAttribute('href')); }).filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            links.forEach(function (l) {
              l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id);
            });
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (s) { io.observe(s); });
    }
  }

  /* =========================================================
     CONTEÚDO EDITÁVEL PELO ADMIN
     ========================================================= */
  function renderHero() {
    const h = Store.get().config.hero;
    $('#hero-eyebrow').textContent = h.eyebrow;
    $('#hero-title').textContent = h.title;
    $('#hero-subtitle').textContent = h.subtitle;
    $('#hero-float-title').textContent = h.floatTitle;
    $('#hero-float-text').textContent = h.floatText;
    setImg($('#hero-image'), h.image, h.title);

    const box = $('.hero-badges');
    box.innerHTML = (h.badges || []).map(function (b) {
      return '<li><span class="badge-ico" data-icon="' + QV.esc(b.icon || 'check') + '"></span>' +
        '<div><strong>' + QV.esc(b.title) + '</strong><small>' + QV.esc(b.text) + '</small></div></li>';
    }).join('');
    QV.hydrateIcons(box);
  }

  function renderClinic() {
    const c = Store.get().config.clinic;
    $('#clinic-title').textContent = c.title;
    $('#clinic-text').textContent = c.text;
    setImg($('#clinic-image'), c.image, c.title);
    const ul = $('#clinic-highlights');
    ul.innerHTML = (c.highlights || []).map(function (t) { return '<li>' + QV.esc(t) + '</li>'; }).join('');
  }

  function renderBanners() {
    const b = Store.get().config.banners;
    $('#atd-title').textContent = b.atendimento.title;
    $('#atd-text').textContent = b.atendimento.text;
    $('#atd-btn').textContent = b.atendimento.button;
    setImg($('#atd-image'), b.atendimento.image, b.atendimento.title);

    $('#dicas-title').textContent = b.dicas.title;
    $('#dicas-text').textContent = b.dicas.text;
    $('#dicas-btn1').textContent = b.dicas.button1;
    $('#dicas-btn2').textContent = b.dicas.button2;
    setImg($('#dicas-image'), b.dicas.image, b.dicas.title);
  }

  function setImg(img, src, alt) {
    if (!img) return;
    img.src = src || '';
    if (alt) img.alt = alt;
  }

  /* =========================================================
     SERVIÇOS
     ========================================================= */
  function renderServices() {
    const grid = $('#services-grid');
    const list = (Store.get().services || []).filter(function (s) { return s.active !== false; });
    const wa = Store.get().config.business.whatsapp;

    grid.innerHTML = list.map(function (s) {
      const msg = 'Olá, Quality Vet! Gostaria de mais informações sobre o serviço: ' + s.name + '.';
      return '<article class="card service-card">' +
        '<div class="service-ico" data-icon="' + QV.esc(s.icon || 'stethoscope') + '"></div>' +
        '<h3>' + QV.esc(s.name) + '</h3>' +
        '<p>' + QV.esc(s.description) + '</p>' +
        '<a class="btn btn-outline" href="' + QV.waLink(wa, msg) + '" target="_blank" rel="noopener">Solicitar informações</a>' +
      '</article>';
    }).join('') || '<div class="empty-state"><h3>Serviços em atualização</h3><p>Fale conosco pelo WhatsApp para conhecer os serviços disponíveis.</p></div>';
    QV.hydrateIcons(grid);
  }

  /* =========================================================
     EQUIPE
     ========================================================= */
  function renderTeam() {
    const grid = $('#team-grid');
    const inst = $('#team-institutional');
    const list = (Store.get().professionals || []).filter(function (p) { return p.active !== false; });

    if (!list.length) { grid.hidden = true; inst.hidden = false; return; }
    grid.hidden = false; inst.hidden = true;

    const wa = Store.get().config.business.whatsapp;
    grid.innerHTML = list.map(function (p) {
      const photo = p.photo
        ? '<img class="team-photo" src="' + QV.esc(p.photo) + '" alt="Foto do profissional ' + QV.esc(p.name) + ' - Quality Vet Botucatu" loading="lazy">'
        : '<div class="team-photo-placeholder" aria-hidden="true">' + QV.esc(QV.initials(p.name)) + '</div>';
      const msg = 'Olá, Quality Vet! Gostaria de agendar uma consulta com ' + p.name + '.';
      return '<article class="card team-card">' + photo +
        '<div class="team-body">' +
          '<h3>' + QV.esc(p.name) + '</h3>' +
          (p.specialty ? '<span class="team-role">' + QV.esc(p.specialty) + '</span>' : '') +
          (p.crmv ? '<span class="team-crmv">' + QV.esc(p.crmv) + '</span>' : '') +
          '<p>' + QV.esc(p.bio || '') + '</p>' +
          '<a class="btn btn-primary btn-sm" href="' + QV.waLink(wa, msg) + '" target="_blank" rel="noopener">Agendar consulta</a>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* =========================================================
     LOJA
     ========================================================= */
  let activeCategory = 'all';

  function renderCategoryChips() {
    const box = $('#category-chips');
    const cats = Store.get().categories || [];
    box.innerHTML =
      '<button class="chip' + (activeCategory === 'all' ? ' active' : '') + '" data-cat="all">Todos</button>' +
      cats.map(function (c) {
        return '<button class="chip' + (activeCategory === c.id ? ' active' : '') + '" data-cat="' + QV.esc(c.id) + '">' + QV.esc(c.name) + '</button>';
      }).join('');
  }

  /* -------- Listagem: visão por categorias + paginação -------- */
  let prodPage = 1;
  let prodPages = 1;
  let currentProductId = null;
  let fullView = false;        // false = 1ª página resumida | true = visualização completa
  const PER_PAGE = 12;         // produtos por página na listagem (categoria/busca)
  const PREVIEW_PER_CAT = 1;   // produtos por categoria na 1ª página (visão resumida)

  function filteredProducts() {
    const state = Store.get();
    const term = ($('#product-search').value || '').trim().toLowerCase();
    const sort = $('#product-sort').value;

    let list = (state.products || []).slice();
    if (activeCategory !== 'all') {
      list = list.filter(function (p) { return (p.categories || []).indexOf(activeCategory) >= 0; });
    }
    if (term) list = list.filter(function (p) { return p.name.toLowerCase().indexOf(term) >= 0; });

    list.sort(function (a, b) {
      if (sort === 'price-asc') return effPrice(a) - effPrice(b);
      if (sort === 'price-desc') return effPrice(b) - effPrice(a);
      if (sort === 'name') return a.name.localeCompare(b.name, 'pt-BR');
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return { list: list, term: term, state: state };
  }

  function productCardHTML(p, state) {
    const catName = categoryName(p, state);
    const promo = p.promoPrice != null && Number(p.promoPrice) > 0 && Number(p.promoPrice) < Number(p.price);
    const out = p.available === false;
    const href = '#produto/' + encodeURIComponent(p.id);
    return '<article class="card product-card">' +
      '<div class="product-media">' +
        (promo ? '<span class="product-tag">Promoção</span>' : '') +
        (out ? '<span class="product-tag out">Esgotado</span>' : '') +
        '<a href="' + href + '" tabindex="-1" aria-hidden="true">' +
          '<img src="' + QV.esc(p.image || 'assets/img/prod-racao-caes.jpg') + '" alt="' + QV.esc(p.name) + ' - Quality Vet Botucatu" loading="lazy">' +
        '</a>' +
      '</div>' +
      '<div class="product-body">' +
        '<span class="product-cat">' + QV.esc(catName) + '</span>' +
        '<h3><a href="' + href + '">' + QV.esc(p.name) + '</a></h3>' +
        '<p>' + QV.esc(p.description || '') + '</p>' +
        '<div class="price-row">' +
          '<span class="price' + (promo ? ' price-promo' : '') + '">' + QV.brl(promo ? p.promoPrice : p.price) + '</span>' +
          (promo ? '<span class="price-old">' + QV.brl(p.price) + '</span>' : '') +
        '</div>' +
        '<div class="price-row" style="margin-bottom:.7rem">' +
          '<span class="stock ' + (out ? 'out' : 'in') + '">' + (out ? 'Indisponível' : 'Disponível') + '</span>' +
        '</div>' +
        '<a class="product-more" href="' + href + '">Ver detalhes do produto</a>' +
        '<button class="btn btn-primary btn-block" data-add-cart="' + QV.esc(p.id) + '"' + (out ? ' disabled' : '') + '>' +
          (out ? 'Indisponível' : 'Adicionar ao Carrinho') + '</button>' +
      '</div>' +
    '</article>';
  }

  /* -------- Agrupamento por categoria -------- */
  function buildGroups(list, state) {
    const groups = [];
    (state.categories || []).forEach(function (c) {
      const items = list.filter(function (p) {
        return (p.categories || (p.categoryId ? [p.categoryId] : [])).indexOf(c.id) >= 0;
      });
      if (items.length) groups.push({ id: c.id, name: c.name, items: items });
    });
    const orphans = list.filter(function (p) {
      const ids = p.categories || (p.categoryId ? [p.categoryId] : []);
      return !ids.length || !(state.categories || []).some(function (c) { return ids.indexOf(c.id) >= 0; });
    });
    if (orphans.length) groups.push({ id: '', name: 'Diversos', items: orphans });
    return groups;
  }

  /* Renderiza um bloco de categoria (cabeçalho + cards) */
  function groupHTML(g, state, previewCount, showMore) {
    const items = previewCount ? g.items.slice(0, previewCount) : g.items;
    return '<div class="cat-group">' +
      '<div class="cat-group-head">' +
        '<h3>' + QV.esc(g.name) + ' <span class="cat-group-qty">(' + g.items.length + ')</span></h3>' +
        (showMore && g.id
          ? '<button class="cat-group-more" data-cat="' + QV.esc(g.id) + '">Ver todos os ' + g.items.length + ' →</button>'
          : '') +
      '</div>' +
      '<div class="cards-grid products-grid">' +
        items.map(function (p) { return productCardHTML(p, state); }).join('') +
      '</div>' +
    '</div>';
  }

  /* Botão: visão resumida (1 por categoria) ↔ visualização completa */
  function renderShopToggle(mode, total) {
    const box = $('#shop-view-toggle');
    if (!box) return;
    if (mode === 'full') {
      box.hidden = false;
      box.innerHTML = '<button class="btn btn-outline btn-lg" data-shop-view="summary">' +
        QV.icon('left') + ' Voltar à visão resumida</button>';
    } else if (mode === 'preview') {
      box.hidden = false;
      box.innerHTML = '<button class="btn btn-primary btn-lg" data-shop-view="full">' +
        QV.icon('eye') + ' Ver visualização completa (' + total + ' produtos)</button>';
    } else {
      box.hidden = true;
      box.innerHTML = '';
    }
    QV.hydrateIcons(box);
  }

  function renderPager(pages) {
    const pager = $('#products-pager');
    if (!pager) return;
    prodPages = pages;
    if (pages <= 1) { pager.hidden = true; pager.innerHTML = ''; return; }

    const nums = [];
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - prodPage) <= 1) nums.push(i);
      else if (nums[nums.length - 1] !== '…') nums.push('…');
    }

    pager.innerHTML =
      '<button class="pager-btn" data-page="prev"' + (prodPage === 1 ? ' disabled' : '') + ' aria-label="Página anterior">‹</button>' +
      nums.map(function (n) {
        if (n === '…') return '<span class="pager-gap">…</span>';
        return '<button class="pager-btn' + (n === prodPage ? ' active' : '') + '" data-page="' + n + '"' +
          (n === prodPage ? ' aria-current="page"' : '') + '>' + n + '</button>';
      }).join('') +
      '<button class="pager-btn" data-page="next"' + (prodPage === pages ? ' disabled' : '') + ' aria-label="Próxima página">›</button>';
    pager.hidden = false;
  }

  function renderProducts() {
    const grid = $('#products-grid');
    const empty = $('#products-empty');
    const countEl = $('#products-count');
    const f = filteredProducts();
    const list = f.list, state = f.state;
    const groupedMode = activeCategory === 'all' && !f.term;
    grid.classList.remove('is-summary');

    countEl.textContent = list.length ? list.length + ' produto(s) encontrado(s)' : '';
    empty.hidden = list.length > 0;
    renderPager(0);

    if (!list.length) {
      grid.innerHTML = '';
      renderShopToggle(null);
      return;
    }

    /* -------- Visão "Todos": organizada por categoria -------- */
    if (groupedMode) {
      const groups = buildGroups(list, state);

      // 1ª PÁGINA: apenas 1 produto por categoria (visão resumida)
      if (!fullView) {
        grid.classList.add('is-summary');
        countEl.textContent = list.length + ' produto(s) em ' + groups.length +
          ' categoria(s) — visão resumida';
        grid.innerHTML = groups.map(function (g) {
          return groupHTML(g, state, PREVIEW_PER_CAT, true);
        }).join('');
        renderShopToggle('preview', list.length);
        QV.hydrateIcons(grid);
        return;
      }

      // VISUALIZAÇÃO COMPLETA: todos os produtos, organizados por categoria
      countEl.textContent = 'Visualização completa: ' + list.length +
        ' produto(s) em ' + groups.length + ' categoria(s)';
      grid.innerHTML = groups.map(function (g) {
        return groupHTML(g, state, 0, false);
      }).join('');
      renderShopToggle('full');
      QV.hydrateIcons(grid);
      return;
    }

    // Listagem filtrada (categoria escolhida ou busca): paginação
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (prodPage > pages) prodPage = pages;
    const start = (prodPage - 1) * PER_PAGE;
    const slice = list.slice(start, start + PER_PAGE);

    grid.innerHTML = '<div class="cat-group"><div class="cards-grid products-grid">' +
      slice.map(function (p) { return productCardHTML(p, state); }).join('') + '</div></div>';
    countEl.textContent = 'Mostrando ' + (start + 1) + '–' + (start + slice.length) + ' de ' + list.length + ' produto(s)';
    renderShopToggle(null);
    renderPager(pages);
    QV.hydrateIcons(grid);
  }

  function scrollToShop() {
    const sec = $('#produtos');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* =========================================================
     PÁGINA INDIVIDUAL DO PRODUTO (#produto/id)
     ========================================================= */
  function renderProductDetail(id) {
    const state = Store.get();
    const b = state.config.business;
    const section = $('#produto-detalhe');
    const p = (state.products || []).find(function (x) { return x.id === id; });
    currentProductId = id;

    if (!p) {
      section.innerHTML = '<div class="container"><div class="empty-state">' +
        '<span data-icon="bag"></span><h3>Produto não encontrado</h3>' +
        '<p>Este produto pode ter sido removido ou o link está incorreto.</p>' +
        '<button class="btn btn-outline" data-go-products>Voltar para os produtos</button>' +
        '</div></div>';
      document.title = 'Produto não encontrado | ' + b.shortName;
      QV.hydrateIcons(section);
      return;
    }

    const promo = p.promoPrice != null && Number(p.promoPrice) > 0 && Number(p.promoPrice) < Number(p.price);
    const out = p.available === false;
    const catName = categoryName(p, state);
    const desc = (p.description || '').trim() || 'Entre em contato conosco pelo WhatsApp para mais detalhes sobre este produto.';

    section.innerHTML = '<div class="container">' +
      '<nav class="pd-breadcrumb" aria-label="Navegação estrutural">' +
        '<a href="#inicio">Início</a><span>›</span>' +
        '<a href="#produtos">Produtos</a><span>›</span>' +
        (activeCategory !== 'all' && catName ? '<a href="#produtos">' + QV.esc(catName) + '</a><span>›</span>' : '') +
        '<span>' + QV.esc(p.name) + '</span>' +
      '</nav>' +
      '<div class="pd-grid">' +
        '<div class="pd-media">' +
          (promo ? '<span class="pd-tag">Promoção</span>' : '') +
          (out ? '<span class="pd-tag out">Esgotado</span>' : '') +
          '<img src="' + QV.esc(p.image || 'assets/img/prod-racao-caes.jpg') + '" alt="' + QV.esc(p.name) + ' - Quality Vet Botucatu">' +
        '</div>' +
        '<div class="pd-info">' +
          '<span class="pd-cat">' + QV.esc(catName) + '</span>' +
          '<h1>' + QV.esc(p.name) + '</h1>' +
          '<div class="pd-price-row">' +
            '<span class="pd-price' + (promo ? ' promo' : '') + '">' + QV.brl(promo ? p.promoPrice : p.price) + '</span>' +
            (promo ? '<span class="pd-price-old">' + QV.brl(p.price) + '</span>' : '') +
          '</div>' +
          '<div class="pd-stock ' + (out ? 'out' : 'in') + '">' + (out ? 'Indisponível no momento' : 'Disponível para pedido') + '</div>' +
          '<div class="pd-desc">' + QV.esc(desc) + '</div>' +
          '<div class="pd-actions">' +
            '<button class="btn btn-primary btn-lg" data-add-cart="' + QV.esc(p.id) + '"' + (out ? ' disabled' : '') + '>' +
              (out ? 'Indisponível' : 'Adicionar ao Carrinho') + '</button>' +
            '<a class="btn btn-whatsapp btn-lg" href="' + QV.waLink(b.whatsapp, 'Olá! Tenho interesse no produto *' + p.name + '* (' + QV.brl(promo ? p.promoPrice : p.price) + '). Pode me passar mais informações?') +
              '" target="_blank" rel="noopener">Tirar dúvidas no WhatsApp</a>' +
          '</div>' +
          '<div class="pd-meta">' +
            '<div><strong>Categoria:</strong> ' + QV.esc(catName) + '</div>' +
            '<div><strong>Referência:</strong> ' + QV.esc(String(p.id).toUpperCase()) + '</div>' +
            '<div><strong>Entrega/retirada:</strong> combinada pelo WhatsApp</div>' +
          '</div>' +
          '<button class="pd-back" data-go-products>← Voltar para todos os produtos</button>' +
        '</div>' +
      '</div>' +
    '</div>';

    document.title = p.name + ' | ' + b.shortName;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', p.name + ' — ' + catName + ' na ' + b.shortName + '. ' + desc.slice(0, 150));
    QV.hydrateIcons(section);
  }

  function routeProduct(scroll) {
    const section = $('#produto-detalhe');
    if (!section) return false;
    const m = (location.hash || '').match(/^#produto\/(.+)$/);
    const mainSections = $$('#main > section');

    if (m) {
      renderProductDetail(decodeURIComponent(m[1]));
      section.hidden = false;
      mainSections.forEach(function (s) { if (s !== section) s.hidden = true; });
      if (scroll !== false) window.scrollTo(0, 0);
      return true;
    }

    if (!section.hidden) {
      mainSections.forEach(function (s) { if (s !== section) s.hidden = false; });
      section.hidden = true;
      const b = Store.get().config.business;
      document.title = b.shortName + ' | ' + b.tagline + ' em Botucatu/SP';
      const meta = document.querySelector('meta[name="description"]');
      if (meta && meta.dataset.orig) meta.setAttribute('content', meta.dataset.orig);
    }
    return false;
  }

  function onHashChange() {
    const isProduct = routeProduct(true);
    if (!isProduct) {
      const h = location.hash;
      if (h && h.length > 1 && h.indexOf('#produto/') !== 0) {
        let target = null;
        try { target = document.querySelector(h); } catch (e) { target = null; }
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function effPrice(p) {
    return p.promoPrice != null && Number(p.promoPrice) > 0 ? Number(p.promoPrice) : Number(p.price) || 0;
  }

  function categoryName(p, state) {
    const ids = p.categories || (p.categoryId ? [p.categoryId] : []);
    const names = (state.categories || []).filter(function (c) { return ids.indexOf(c.id) >= 0; }).map(function (c) { return c.name; });
    return names.join(' · ') || 'Produtos';
  }

  /* =========================================================
     AVALIAÇÕES
     ========================================================= */
  function renderReviews() {
    const state = Store.get();
    const list = (state.reviews || []).filter(function (r) { return r.active !== false; });
    const grid = $('#reviews-grid');
    const empty = $('#reviews-empty');
    const summary = $('#rating-summary');
    const url = state.config.business.googleReviewUrl || '#';

    ['google-reviews-btn', 'google-reviews-btn-2'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.href = url || '#';
      if (el) el.hidden = !url;
    });

    if (!list.length) {
      summary.hidden = true;
      grid.innerHTML = '';
      empty.hidden = false;
      QV.hydrateIcons(empty);
      return;
    }

    empty.hidden = true;
    summary.hidden = false;
    const avg = list.reduce(function (s, r) { return s + (Number(r.rating) || 0); }, 0) / list.length;
    $('#rs-average').textContent = avg.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    $('#rs-stars').innerHTML = QV.starsHTML(avg);
    $('#rs-count').textContent = list.length + ' avaliação(ões)';

    grid.innerHTML = list.map(function (r) {
      const avatar = r.photo
        ? '<span class="review-avatar"><img src="' + QV.esc(r.photo) + '" alt="Foto de ' + QV.esc(r.name) + '"></span>'
        : '<span class="review-avatar">' + QV.esc(QV.initials(r.name)) + '</span>';
      return '<article class="card review-card">' +
        '<div class="review-top">' + avatar +
          '<div><strong>' + QV.esc(r.name) + '</strong>' +
          '<span class="stars">' + QV.starsHTML(r.rating) + '</span></div>' +
        '</div>' +
        '<p>' + QV.esc(r.comment) + '</p>' +
        '<div class="review-google">' + QV.icon('google') + ' Avaliação no Google</div>' +
      '</article>';
    }).join('');
  }

  /* =========================================================
     BLOG
     ========================================================= */
  function renderBlog() {
    const grid = $('#blog-grid');
    const empty = $('#blog-empty');
    const list = (Store.get().articles || [])
      .filter(function (a) { return a.active !== false; })
      .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

    if (!list.length) { grid.innerHTML = ''; empty.hidden = false; QV.hydrateIcons(empty); return; }
    empty.hidden = true;

    grid.innerHTML = list.map(function (a) {
      return '<article class="card blog-card">' +
        '<div class="blog-media">' +
          '<span class="blog-cat">' + QV.esc(a.category) + '</span>' +
          '<img src="' + QV.esc(a.image || 'assets/img/blog-sinais.jpg') + '" alt="' + QV.esc(a.title) + '" loading="lazy">' +
        '</div>' +
        '<div class="blog-body">' +
          '<span class="blog-date">' + QV.icon('calendar') + ' ' + QV.fmtDate(a.date) + '</span>' +
          '<h3>' + QV.esc(a.title) + '</h3>' +
          '<p>' + QV.esc(a.excerpt || '') + '</p>' +
          '<button class="btn btn-outline btn-sm" data-article="' + QV.esc(a.id) + '">Ler Mais</button>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function openArticle(id) {
    const a = (Store.get().articles || []).find(function (x) { return x.id === id; });
    if (!a) return;
    $('#article-title').textContent = a.title;
    const paras = String(a.content || '').split(/\n{2,}/).map(function (p) {
      return '<p>' + QV.esc(p).replace(/\n/g, '<br>') + '</p>';
    }).join('');
    $('#article-content').innerHTML =
      (a.image ? '<img src="' + QV.esc(a.image) + '" alt="' + QV.esc(a.title) + '">' : '') +
      '<div class="article-meta">' +
        '<span>' + QV.icon('calendar') + ' ' + QV.fmtDate(a.date) + '</span>' +
        '<span>' + QV.icon('file') + ' ' + QV.esc(a.category) + '</span>' +
      '</div>' + paras;
    QV.openModal('modal-article');
  }

  /* =========================================================
     RODAPÉ
     ========================================================= */
  function renderFooter() {
    const b = Store.get().config.business;
    const logo = Store.get().config.logo.src;

    const social = [];
    if (b.facebook) social.push('<a href="https://' + QV.esc(b.facebook.replace(/^https?:\/\//, '')) + '" target="_blank" rel="noopener" aria-label="Facebook">' + QV.icon('facebook') + '</a>');
    if (b.instagram) social.push('<a href="' + QV.esc(/^https?:/.test(b.instagram) ? b.instagram : 'https://instagram.com/' + b.instagram.replace('@', '')) + '" target="_blank" rel="noopener" aria-label="Instagram">' + QV.icon('instagram') + '</a>');

    const hours = (b.hours || []).map(function (h) {
      return '<li><span class="day">' + QV.esc(h.day) + '</span>' +
        (h.closed ? '<span class="time closed">Fechado</span>'
                  : '<span class="time">' + QV.esc(h.open) + ' – ' + QV.esc(h.close) + '</span>') + '</li>';
    }).join('');

    $('#footer-content').innerHTML =
      '<div class="footer-brand">' +
        '<img src="' + QV.esc(logo) + '" alt="Logotipo Quality Vet Botucatu">' +
        '<p>' + QV.esc(b.name) + '</p>' +
        '<div class="footer-social">' + social.join('') + '</div>' +
      '</div>' +

      '<div class="footer-col">' +
        '<h4>Navegação</h4>' +
        '<ul class="footer-links">' +
          '<li><a href="#inicio">Início</a></li>' +
          '<li><a href="#clinica">A Clínica</a></li>' +
          '<li><a href="#servicos">Serviços</a></li>' +
          '<li><a href="#produtos">Produtos</a></li>' +
          '<li><a href="#equipe">Nossa Equipe</a></li>' +
          '<li><a href="#blog">Blog</a></li>' +
          '<li><a href="#agendamento">Agendar Consulta</a></li>' +
          '<li><a href="#admin">Área Administrativa</a></li>' +
        '</ul>' +
      '</div>' +

      '<div class="footer-col">' +
        '<h4>Contato</h4>' +
        '<ul>' +
          '<li>' + QV.icon('pin') + '<span>' + QV.esc(b.address) + '</span></li>' +
          '<li>' + QV.icon('phone') + '<a href="tel:+55' + QV.onlyDigits(b.phone) + '">' + QV.esc(b.phone) + '</a></li>' +
          '<li>' + QV.icon('whatsapp') + '<a href="' + QV.waLink(b.whatsapp, 'Olá, Quality Vet!') + '" target="_blank" rel="noopener">WhatsApp direto</a></li>' +
          (b.email ? '<li>' + QV.icon('mail') + '<a href="mailto:' + QV.esc(b.email) + '">' + QV.esc(b.email) + '</a></li>' : '') +
          '<li>' + QV.icon('arrow') + '<a href="' + QV.esc(b.mapsUrl) + '" target="_blank" rel="noopener">Ver no Google Maps</a></li>' +
        '</ul>' +
      '</div>' +

      '<div class="footer-col">' +
        '<h4>Horários de atendimento</h4>' +
        '<ul class="hours-list">' + hours + '</ul>' +
        '<p style="margin-top:.9rem">' + QV.icon('info') + ' <span>Consultas mediante agendamento. Confirme seu horário pelo WhatsApp.</span></p>' +
      '</div>';

    $('#footer-year').textContent = new Date().getFullYear();
  }

  /* =========================================================
     AGENDAMENTO
     ========================================================= */
  function fillAppointmentServices() {
    const srvSelect = $('#appt-service');
    if (!srvSelect) return;
    const list = (Store.get().services || []).filter(function (s) { return s.active !== false; });
    srvSelect.innerHTML = '<option value="">Selecione</option>' +
      list.map(function (s) { return '<option value="' + QV.esc(s.id) + '">' + QV.esc(s.name) + '</option>'; }).join('');
  }

  function fillAppointmentProfessionals() {
    const proSelect = $('#appt-professional');
    if (!proSelect) return;
    const list = (Store.get().professionals || []).filter(function (p) { return p.active !== false; });
    proSelect.innerHTML = '<option value="">A definir com a equipe</option>' +
      list.map(function (p) { return '<option value="' + QV.esc(p.id) + '">' + QV.esc(p.name) + '</option>'; }).join('');
    proSelect.disabled = !list.length;
  }

  function setAppointmentDateLimits() {
    const dateInput = $('#appt-date');
    if (!dateInput) return;
    const agd = Store.get().agenda;
    dateInput.min = QV.todayISO();
    dateInput.max = QV.toISODate(new Date(Date.now() + (Number(agd.maxAdvanceDays) || 60) * 86400000));
  }

  function fillAppointmentTimes() {
    const dateInput = $('#appt-date');
    const timeSelect = $('#appt-time');
    const proSelect = $('#appt-professional');
    if (!dateInput || !timeSelect) return;
    const date = dateInput.value;
    const pro = proSelect ? proSelect.value : '';

    if (!date) {
      timeSelect.innerHTML = '<option value="">Selecione a data</option>';
      timeSelect.disabled = true;
      return;
    }
    if (Agenda.isDayClosed(date)) {
      timeSelect.innerHTML = '<option value="">Dia sem atendimento</option>';
      timeSelect.disabled = true;
      return;
    }
    const free = Agenda.freeSlots(date, pro || null);
    if (!free.length) {
      timeSelect.innerHTML = '<option value="">Nenhum horário livre nesta data</option>';
      timeSelect.disabled = true;
      return;
    }
    timeSelect.disabled = false;
    timeSelect.innerHTML = '<option value="">Selecione o horário</option>' +
      free.map(function (s) { return '<option value="' + s.time + '">' + s.time + '</option>'; }).join('');
  }

  /** Recarrega serviços, profissionais, limites de data e horários */
  function refreshAppointment() {
    const srv = $('#appt-service');
    const pro = $('#appt-professional');
    const keepSrv = srv ? srv.value : '';
    const keepPro = pro ? pro.value : '';

    fillAppointmentServices();
    fillAppointmentProfessionals();

    if (keepSrv && srv && Array.prototype.some.call(srv.options, function (o) { return o.value === keepSrv; })) {
      srv.value = keepSrv;
    }
    if (keepPro && pro && Array.prototype.some.call(pro.options, function (o) { return o.value === keepPro; })) {
      pro.value = keepPro;
    }
    setAppointmentDateLimits();
    fillAppointmentTimes();
  }

  function setupAppointment() {
    const form = $('#appointment-form');
    const dateInput = $('#appt-date');
    const proSelect = $('#appt-professional');

    refreshAppointment();

    dateInput.addEventListener('change', fillAppointmentTimes);
    proSelect.addEventListener('change', fillAppointmentTimes);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      $$('.invalid', form).forEach(function (el) { el.classList.remove('invalid'); });

      const data = {
        tutor: form.tutor.value.trim(),
        phone: form.phone.value.trim(),
        pet: form.pet.value.trim(),
        species: form.species.value,
        breed: form.breed.value.trim(),
        age: form.age.value.trim(),
        serviceId: form.service.value,
        professionalId: form.professional.value,
        date: form.date.value,
        time: form.time.value,
        notes: form.notes.value.trim()
      };

      const missing = [];
      if (data.tutor.length < 3) missing.push(['tutor', 'nome do tutor']);
      if (QV.onlyDigits(data.phone).length < 10) missing.push(['phone', 'telefone']);
      if (!data.pet) missing.push(['pet', 'nome do pet']);
      if (!data.species) missing.push(['species', 'espécie']);
      if (!data.serviceId) missing.push(['service', 'serviço']);
      if (!data.date) missing.push(['date', 'data']);
      if (!data.time) missing.push(['time', 'horário']);

      if (missing.length) {
        missing.forEach(function (m) {
          const el = form.querySelector('[name="' + m[0] + '"]');
          if (el) el.classList.add('invalid');
        });
        QV.toast('Revise o formulário', 'Preencha os campos obrigatórios: ' +
          missing.map(function (m) { return m[1]; }).join(', ') + '.', 'error');
        return;
      }

      const check = Agenda.validate(data.date, data.time, data.professionalId);
      if (!check.ok) { QV.toast('Horário indisponível', check.error, 'error'); fillAppointmentTimes(); return; }

      const srv = (Store.get().services || []).find(function (s) { return s.id === data.serviceId; });
      const pro = (Store.get().professionals || []).find(function (p) { return p.id === data.professionalId; });

      const appt = {
        id: QV.uid('apt'),
        protocol: Agenda.newProtocol(),
        createdAt: Date.now(),
        tutor: data.tutor,
        phone: data.phone,
        pet: data.pet,
        species: data.species,
        breed: data.breed,
        age: data.age,
        serviceId: data.serviceId,
        serviceName: srv ? srv.name : '',
        professionalId: data.professionalId || '',
        professionalName: pro ? pro.name : '',
        date: data.date,
        time: data.time,
        notes: data.notes,
        status: 'pending',
        source: 'site'
      };

      Store.update(function (s) { s.appointments.unshift(appt); });
      Agenda.log('Nova solicitação', appt.protocol + ' — ' + appt.tutor + ' (' + appt.pet + ')');
      if (global.Admin && Admin.refreshBadge) Admin.refreshBadge();

      // Modal de sucesso
      $('#appt-protocol').textContent = appt.protocol;
      $('#appt-status').textContent = 'Aguardando confirmação';
      $('#appt-status').className = 'status-pill status-pending';
      $('#appt-success-text').textContent =
        'Recebemos a solicitação de consulta para ' + appt.pet + ' em ' + QV.fmtDate(appt.date) + ' às ' + appt.time + '.';

      const msg = [
        'Olá, Quality Vet! Acabei de solicitar um agendamento pelo site.',
        '',
        '*Protocolo:* ' + appt.protocol,
        '*Tutor:* ' + appt.tutor,
        '*Telefone:* ' + appt.phone,
        '*Pet:* ' + appt.pet + (appt.species ? ' (' + appt.species + ')' : '') + (appt.breed ? ' – ' + appt.breed : '') + (appt.age ? ' – ' + appt.age : ''),
        '*Serviço:* ' + appt.serviceName,
        '*Profissional:* ' + (appt.professionalName || 'A definir'),
        '*Data:* ' + QV.fmtDate(appt.date) + ' às ' + appt.time,
        appt.notes ? '*Observações:* ' + appt.notes : '',
        '',
        'Aguardo a confirmação do horário. Obrigado!'
      ].filter(Boolean).join('\n');

      $('#appt-whatsapp').href = QV.waLink(Store.get().config.business.whatsapp, msg);
      QV.openModal('modal-appointment');
      form.reset();
      refreshAppointment();
    });

    // Máscara de telefone
    form.phone.addEventListener('input', function () { form.phone.value = QV.maskPhone(form.phone.value); });
  }

  /* =========================================================
     LINKS LEGAIS / GLOBAIS
     ========================================================= */
  function setupLegal() {
    const now = new Date().toLocaleDateString('pt-BR');
    $('#priv-date').textContent = now;
    $('#term-date').textContent = now;

    document.addEventListener('click', function (e) {
      const priv = e.target.closest('.link-priv');
      const term = e.target.closest('.link-term');
      const art = e.target.closest('[data-article]');
      const admin = e.target.closest('#admin-link, .footer-admin, a[href="#admin"]');
      if (priv) { e.preventDefault(); QV.openModal('modal-privacidade'); }
      if (term) { e.preventDefault(); QV.openModal('modal-termos'); }
      if (art) openArticle(art.dataset.article);
      if (admin) { e.preventDefault(); global.Admin && Admin.open(); }
    });
  }

  function applyBrand() {
    const c = Store.get().config;
    ['#header-logo', '#login-logo', '#admin-logo'].forEach(function (sel) {
      const el = $(sel);
      if (el) { el.src = c.logo.src; el.alt = c.logo.alt || 'Logotipo Quality Vet Botucatu'; }
    });

    const wa = QV.waLink(c.business.whatsapp, 'Olá, Quality Vet! Vim pelo site e gostaria de atendimento.');
    const hw = $('#header-whatsapp'); if (hw) hw.href = wa;
    const wf = $('#whatsapp-float'); if (wf) wf.href = wa;
    document.title = c.business.shortName + ' | ' + c.business.tagline + ' em Botucatu/SP';
    const meta = document.querySelector('meta[name="description"]');
    if (meta && !meta.dataset.orig) meta.dataset.orig = meta.getAttribute('content');
  }

  function renderAll() {
    applyBrand();
    renderHero();
    renderClinic();
    renderServices();
    renderBanners();
    renderTeam();
    renderCategoryChips();
    renderProducts();
    if (!$('#produto-detalhe').hidden && currentProductId) renderProductDetail(currentProductId);
    renderReviews();
    renderBlog();
    renderFooter();
    refreshAppointment();
    QV.hydrateIcons(document);
  }

  function init() {
    Store.load();
    setupNav();
    setupAppointment();
    setupLegal();

    // Filtros da loja
    $('#category-chips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-cat]');
      if (!chip) return;
      activeCategory = chip.dataset.cat;
      fullView = false;
      prodPage = 1;
      renderCategoryChips();
      renderProducts();
    });
    $('#product-search').addEventListener('input', QV.debounce(function () {
      prodPage = 1;
      renderProducts();
    }, 220));
    $('#product-sort').addEventListener('change', function () {
      prodPage = 1;
      renderProducts();
    });

    // Visualização completa ↔ visão resumida (1 produto por categoria)
    $('#shop-view-toggle').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-shop-view]');
      if (!btn) return;
      fullView = btn.dataset.shopView === 'full';
      prodPage = 1;
      renderProducts();
      scrollToShop();
    });

    // "Ver todos" de cada categoria (visão agrupada)
    $('#products-grid').addEventListener('click', function (e) {
      const more = e.target.closest('.cat-group-more');
      if (!more) return;
      activeCategory = more.dataset.cat;
      prodPage = 1;
      renderCategoryChips();
      renderProducts();
      scrollToShop();
    });

    // Paginação
    $('#products-pager').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      let page = prodPage;
      if (btn.dataset.page === 'prev') page -= 1;
      else if (btn.dataset.page === 'next') page += 1;
      else page = Number(btn.dataset.page);
      if (page < 1) page = 1;
      if (page > prodPages) page = prodPages;
      prodPage = page;
      renderProducts();
      scrollToShop();
    });

    // Página do produto (hash #produto/id) e voltar
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-go-products]')) {
        e.preventDefault();
        location.hash = '#produtos';
      }
    });

    document.addEventListener('qv:state', function () {
      renderAll();
    });

    renderAll();
    Cart.init();
    QV.hydrateIcons(document);
    onHashChange();
  }

  global.PublicSite = { init, renderAll, renderProducts, routeProduct };

})(window);
