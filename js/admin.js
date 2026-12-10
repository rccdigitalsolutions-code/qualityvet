/* =========================================================
   QUALITY VET BOTUCATU — admin.js
   Painel administrativo: login, dashboard, agenda, loja,
   serviços, equipe, avaliações, blog, imagens, config e backup
   ========================================================= */
(function (global) {
  'use strict';

  const $ = function (s, c) { return (c || document).querySelector(s); };
  const $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Credenciais fixas definidas no código (sem criptografia) */
  const ADMIN_USER = 'qualityvetadmin';
  const ADMIN_PASS = 'QualityVet@2026';
  const SESSION_KEY = 'qv_admin_session';

  let currentView = 'dashboard';
  let agendaView = 'day';        // day | week | month
  let agendaTab = 'calendar';    // calendar | config | blocks | history
  let agendaDate = QV.todayISO();
  let agendaProFilter = '';
  let productFilter = '';

  /* =========================================================
     ABERTURA / LOGIN / LOGOUT
     ========================================================= */
  function open() {
    const app = $('#admin-app');
    app.hidden = false;
    document.body.style.overflow = 'hidden';
    if (sessionStorage.getItem(SESSION_KEY) === '1') showShell();
    else showLogin();
  }

  function close() {
    $('#admin-app').hidden = true;
    document.body.style.overflow = '';
    $('#notif-panel').hidden = true;
  }

  function showLogin() {
    $('#admin-login').hidden = false;
    $('#admin-shell').hidden = true;
    setTimeout(function () { const i = $('#login-form input[name=user]'); if (i) i.focus(); }, 80);
  }

  function showShell() {
    $('#admin-login').hidden = true;
    $('#admin-shell').hidden = false;
    navigate('dashboard');
    refreshBadge();
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    showLogin();
    QV.toast('Sessão encerrada', 'Você saiu do painel administrativo.');
  }

  /* =========================================================
     NAVEGAÇÃO DO PAINEL
     ========================================================= */
  const TITLES = {
    dashboard: 'Dashboard', agenda: 'Agenda Veterinária', orders: 'Pedidos da Loja',
    products: 'Produtos e Categorias', services: 'Serviços Veterinários',
    team: 'Profissionais', reviews: 'Avaliações', blog: 'Blog / Conteúdo',
    images: 'Imagens e Banners', settings: 'Configurações', backup: 'Backup e Restauração'
  };

  function navigate(view) {
    currentView = view;
    $$('#admin-nav .an-item').forEach(function (b) { b.classList.toggle('active', b.dataset.view === view); });
    $('#admin-view-title').textContent = TITLES[view] || view;
    renderView();
    $('#admin-sidebar').classList.remove('open');
    $('#admin-content').scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function renderView() {
    const box = $('#admin-content');
    if (!box) return;
    const map = {
      dashboard: viewDashboard, agenda: viewAgenda, orders: viewOrders, products: viewProducts,
      services: viewServices, team: viewTeam, reviews: viewReviews, blog: viewBlog,
      images: viewImages, settings: viewSettings, backup: viewBackup
    };
    const fn = map[currentView] || viewDashboard;
    box.innerHTML = fn();
    QV.hydrateIcons(box);
    bindView();
  }

  function refresh() {
    renderView();
    refreshBadge();
    if (global.PublicSite) PublicSite.renderAll();
  }

  function refreshBadge() {
    const s = Store.get();
    const pend = (s.appointments || []).filter(function (a) { return a.status === 'pending'; }).length;
    const novos = (s.orders || []).filter(function (o) { return o.status === 'novo'; }).length;
    setBadge('#badge-agenda', pend);
    setBadge('#badge-orders', novos);
    setBadge('#notif-dot', pend + novos);
    renderNotifications();
  }

  function setBadge(sel, n) {
    const el = $(sel);
    if (!el) return;
    el.hidden = n === 0;
    el.textContent = n > 99 ? '99+' : n;
  }

  function renderNotifications() {
    const panel = $('#notif-panel');
    if (!panel) return;
    const s = Store.get();
    const items = [];
    (s.appointments || []).filter(function (a) { return a.status === 'pending'; }).slice(0, 6).forEach(function (a) {
      items.push({ ico: 'calendar', title: 'Solicitação ' + a.protocol, sub: a.tutor + ' — ' + a.pet + ' — ' + QV.fmtDate(a.date) + ' ' + a.time, go: function () { navigate('agenda'); } });
    });
    (s.orders || []).filter(function (o) { return o.status === 'novo'; }).slice(0, 6).forEach(function (o) {
      items.push({ ico: 'cart', title: 'Pedido ' + o.number, sub: o.customer.name + ' — ' + QV.brl(o.total), go: function () { navigate('orders'); } });
    });

    panel.innerHTML = '<div class="notif-head"><span>Notificações</span><span>' + items.length + '</span></div>' +
      (items.length
        ? '<div class="notif-list">' + items.map(function (i, idx) {
            return '<button class="notif-item" data-notif="' + idx + '" style="width:100%;text-align:left;border-left:0;border-right:0;border-top:0;background:#fff;cursor:pointer">' +
              '<span class="ni-ico" data-icon="' + i.ico + '"></span>' +
              '<span><strong>' + QV.esc(i.title) + '</strong><small>' + QV.esc(i.sub) + '</small></span></button>';
          }).join('') + '</div>'
        : '<div class="notif-empty">Nenhuma notificação no momento.</div>');
    QV.hydrateIcons(panel);
    panel._items = items;
  }

  /* =========================================================
     HELPERS DE UI
     ========================================================= */
  function panel(title, actions, body, flush) {
    return '<section class="panel">' +
      (title ? '<div class="panel-head"><h4>' + title + '</h4><div class="toolbar">' + (actions || '') + '</div></div>' : '') +
      '<div class="panel-body' + (flush ? ' flush' : '') + '">' + body + '</div>' +
    '</section>';
  }

  function table(headers, rows, emptyMsg, emptyTitle) {
    if (!rows) {
      return '<div class="empty-row"><strong>' + (emptyTitle || 'Nada por aqui') + '</strong>' + (emptyMsg || '') + '</div>';
    }
    return '<div class="table-wrap"><table class="data"><thead><tr>' +
      headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function emptyRows(msg) { return { __empty: msg }; }

  function statusPill(st) {
    const map = {
      pending: ['status-pending', 'Aguardando confirmação'],
      confirmed: ['status-confirmed', 'Confirmado'],
      completed: ['status-completed', 'Concluído'],
      cancelled: ['status-cancelled', 'Cancelado'],
      novo: ['status-pending', 'Novo'],
      preparing: ['status-confirmed', 'Em separação'],
      delivered: ['status-completed', 'Entregue'],
      done: ['status-completed', 'Finalizado'],
      cancelado: ['status-cancelled', 'Cancelado']
    };
    const it = map[st] || ['status-pending', st];
    return '<span class="status-pill ' + it[0] + '">' + it[1] + '</span>';
  }

  /* ---------- Modal de formulário genérico ---------- */
  let formSubmitHandler = null;

  function openForm(opts) {
    const wrap = $('#admin-modal-fields');
    $('#admin-modal-title').textContent = opts.title;
    $('#admin-modal-error').hidden = true;
    const btn = $('#admin-modal-form button[type=submit]');
    btn.textContent = opts.submitLabel || 'Salvar';

    wrap.innerHTML = opts.fields.map(function (f) { return fieldHTML(f, opts.values || {}); }).join('');
    QV.hydrateIcons(wrap);
    bindImageFields(wrap);

    if (formSubmitHandler) $('#admin-modal-form').removeEventListener('submit', formSubmitHandler);
    formSubmitHandler = function (e) {
      e.preventDefault();
      const values = readFields(wrap, opts.fields);
      const missing = opts.fields.filter(function (f) {
        if (!f.required) return false;
        const v = values[f.name];
        return v === '' || v === null || v === undefined || (Array.isArray(v) && !v.length);
      });
      if (missing.length) {
        showFormError('Preencha os campos obrigatórios: ' + missing.map(function (f) { return f.label; }).join(', ') + '.');
        return;
      }
      if (opts.validate) {
        const err = opts.validate(values);
        if (err) { showFormError(err); return; }
      }
      Promise.resolve(opts.onSubmit(values)).then(function () {
        QV.closeModal('admin-modal');
      }).catch(function (e2) { showFormError(e2.message || 'Erro ao salvar.'); });
    };
    $('#admin-modal-form').addEventListener('submit', formSubmitHandler);
    QV.openModal('admin-modal');
  }

  function showFormError(msg) {
    const el = $('#admin-modal-error');
    el.textContent = msg;
    el.hidden = false;
    el.scrollIntoView({ block: 'nearest' });
  }

  function fieldHTML(f, v) {
    const val = v[f.name] !== undefined ? v[f.name] : (f.value !== undefined ? f.value : '');
    const label = '<span>' + QV.esc(f.label) + (f.required ? ' *' : '') + (f.hint ? ' <small class="muted">' + QV.esc(f.hint) + '</small>' : '') + '</span>';
    let control = '';

    switch (f.type) {
      case 'textarea':
        control = '<textarea name="' + f.name + '" rows="' + (f.rows || 4) + '" placeholder="' + QV.esc(f.placeholder || '') + '">' + QV.esc(val) + '</textarea>';
        break;
      case 'number':
        control = '<input type="number" name="' + f.name + '" value="' + QV.esc(val) + '" step="' + (f.step || '1') + '" min="' + (f.min !== undefined ? f.min : '') + '" placeholder="' + QV.esc(f.placeholder || '') + '">';
        break;
      case 'select':
        control = '<select name="' + f.name + '">' +
          (f.placeholder ? '<option value="">' + QV.esc(f.placeholder) + '</option>' : '') +
          (f.options || []).map(function (o) {
            const value = typeof o === 'object' ? o.value : o;
            const label2 = typeof o === 'object' ? o.label : o;
            return '<option value="' + QV.esc(value) + '"' + (String(val) === String(value) ? ' selected' : '') + '>' + QV.esc(label2) + '</option>';
          }).join('') + '</select>';
        break;
      case 'checks':
        const arr = Array.isArray(val) ? val : [];
        control = '<div class="check-list-import">' + (f.options || []).map(function (o) {
          const value = typeof o === 'object' ? o.value : o;
          const label3 = typeof o === 'object' ? o.label : o;
          return '<label><input type="checkbox" name="' + f.name + '" value="' + QV.esc(value) + '"' +
            (arr.indexOf(value) >= 0 ? ' checked' : '') + '> ' + QV.esc(label3) + '</label>';
        }).join('') + '</div>';
        break;
      case 'checkbox':
        control = '<label class="radio-card" style="margin-top:2px"><input type="checkbox" name="' + f.name + '"' + (val ? ' checked' : '') + '><span><strong>' + QV.esc(f.checkboxLabel || 'Ativo') + '</strong></span></label>';
        break;
      case 'image':
        control = imageFieldHTML(f.name, val || '');
        break;
      case 'date':
        control = '<input type="date" name="' + f.name + '" value="' + QV.esc(val) + '">';
        break;
      case 'time':
        control = '<input type="time" name="' + f.name + '" value="' + QV.esc(val) + '">';
        break;
      default:
        control = '<input type="text" name="' + f.name + '" value="' + QV.esc(val) + '" placeholder="' + QV.esc(f.placeholder || '') + '"' + (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : '') + '>';
    }
    const full = (f.type === 'textarea' || f.type === 'checks' || f.type === 'image') ? ' field-full' : '';
    return '<label class="field' + full + '">' + label + control + '</label>';
  }

  function imageFieldHTML(name, value) {
    const has = !!value;
    return '<div class="image-field" data-img-field="' + name + '">' +
      '<div class="if-preview">' +
        (has ? '<img src="' + QV.esc(value) + '" alt="Pré-visualização">' : '<span>Nenhuma imagem selecionada</span>') +
      '</div>' +
      '<div class="if-tabs">' +
        '<button type="button" class="if-tab active" data-if-tab="file">1. Enviar arquivo</button>' +
        '<button type="button" class="if-tab" data-if-tab="url">2. Usar URL</button>' +
      '</div>' +
      '<div class="if-pane" data-if-pane="file">' +
        '<input type="file" accept="image/jpeg,image/png,image/webp,image/*">' +
        '<span class="if-hint">JPG, JPEG, PNG ou WEBP — convertido automaticamente para Base64 e salvo no navegador.</span>' +
      '</div>' +
      '<div class="if-pane" data-if-pane="url" hidden>' +
        '<input type="text" inputmode="url" autocomplete="off" placeholder="https://exemplo.com/imagem.jpg ou assets/img/foto.jpg" value="' + QV.esc(value) + '">' +
        '<span class="if-hint">Cole o endereço de uma imagem já hospedada na internet ou o caminho de um arquivo dentro do site (ex.: assets/img/foto.jpg).</span>' +
      '</div>' +
      '<input type="hidden" data-img-value value="' + QV.esc(value) + '">' +
    '</div>';
  }

  function bindImageFields(root) {
    $$('[data-img-field]', root).forEach(function (box) {
      const name = box.dataset.imgField;
      const hidden = $('[data-img-value]', box);
      const preview = $('.if-preview', box);
      const fileInput = $('input[type=file]', box);
      const urlInput = $('[data-if-pane="url"] input', box);

      function setPreview(src) {
        preview.innerHTML = src ? '<img src="' + QV.esc(src) + '" alt="Pré-visualização">' : '<span>Nenhuma imagem selecionada</span>';
      }

      $$('[data-if-tab]', box).forEach(function (tab) {
        tab.addEventListener('click', function () {
          $$('[data-if-tab]', box).forEach(function (t) { t.classList.toggle('active', t === tab); });
          $$('[data-if-pane]', box).forEach(function (p) { p.hidden = p.dataset.ifPane !== tab.dataset.ifTab; });
        });
      });

      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        QV.compressImage(file, 1400, 0.82).then(function (b64) {
          hidden.value = b64;
          setPreview(b64);
          $$('[data-if-tab]', box).forEach(function (t) { t.classList.toggle('active', t.dataset.ifTab === 'file'); });
          $$('[data-if-pane]', box).forEach(function (p) { p.hidden = p.dataset.ifPane !== 'file'; });
          QV.toast('Imagem carregada', 'Pré-visualização atualizada.');
        }).catch(function (err) { QV.toast('Erro na imagem', err.message, 'error'); });
      });

      urlInput.addEventListener('input', QV.debounce(function () {
        const v = urlInput.value.trim();
        hidden.value = v;
        setPreview(v);
        $$('[data-if-tab]', box).forEach(function (t) { t.classList.toggle('active', t.dataset.ifTab === 'url'); });
        $$('[data-if-pane]', box).forEach(function (p) { p.hidden = p.dataset.ifPane !== 'url'; });
      }, 350));
    });
  }

  function readFields(root, fields) {
    const out = {};
    fields.forEach(function (f) {
      if (f.type === 'image') {
        const box = $('[data-img-field="' + f.name + '"]', root);
        out[f.name] = box ? $('[data-img-value]', box).value : '';
      } else if (f.type === 'checks') {
        out[f.name] = $$('input[name="' + f.name + '"]:checked', root).map(function (i) { return i.value; });
      } else if (f.type === 'checkbox') {
        const el = $('input[name="' + f.name + '"]', root);
        out[f.name] = el ? el.checked : false;
      } else if (f.type === 'number') {
        const el = $('input[name="' + f.name + '"]', root);
        out[f.name] = el && el.value !== '' ? Number(el.value) : null;
      } else {
        const el = $('[name="' + f.name + '"]', root);
        out[f.name] = el ? el.value : '';
      }
    });
    return out;
  }

  /* ---------- Modal de informação / detalhes ---------- */
  function infoModal(title, bodyHtml, actionsHtml) {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML =
      '<div class="modal-backdrop" data-close></div>' +
      '<div class="modal-panel modal-md" role="dialog" aria-modal="true">' +
        '<div class="modal-head"><h3>' + title + '</h3><button class="icon-btn" data-close aria-label="Fechar">' + QV.icon('close') + '</button></div>' +
        '<div class="modal-body">' + bodyHtml +
          (actionsHtml ? '<div class="modal-actions">' + actionsHtml + '</div>' : '') +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]') || e.target.classList.contains('modal-backdrop')) {
        setTimeout(function () { m.remove(); }, 60);
      }
    });
    QV.openModal(m);
    return m;
  }

  /* =========================================================
     VIEW: DASHBOARD
     ========================================================= */
  function viewDashboard() {
    const s = Store.get();
    const st = Agenda.stats();
    const orders = s.orders || [];
    const revenue = orders.filter(function (o) { return o.status !== 'cancelado'; })
      .reduce(function (t, o) { return t + (Number(o.total) || 0); }, 0);
    const pendOrders = orders.filter(function (o) { return o.status === 'novo'; }).length;
    const products = (s.products || []).filter(function (p) { return p.available !== false; }).length;

    const pendAppts = (s.appointments || []).filter(function (a) { return a.status === 'pending'; }).slice(0, 8);
    const todayList = (s.appointments || []).filter(function (a) { return a.date === QV.todayISO() && a.status !== 'cancelled'; })
      .sort(function (a, b) { return a.time.localeCompare(b.time); });
    const recentOrders = orders.slice(0, 6);

    const stats = [
      { ico: 'calendar', n: st.pending, l: 'Solicitações pendentes', cls: 'gold' },
      { ico: 'clock', n: st.today, l: 'Consultas hoje', cls: '' },
      { ico: 'cart', n: pendOrders, l: 'Pedidos novos', cls: 'red' },
      { ico: 'box', n: products, l: 'Produtos disponíveis', cls: 'info' },
      { ico: 'check', n: st.confirmed, l: 'Consultas confirmadas', cls: '' },
      { ico: 'money', n: QV.brl(revenue), l: 'Total em pedidos', cls: 'gold' }
    ];

    return '<div class="admin-section">' +
      '<h3>Olá, administrador 👋</h3>' +
      '<p class="sec-desc">Aqui está o resumo da Quality Vet Botucatu. Use o menu lateral para gerenciar cada área.</p>' +

      '<div class="stat-grid">' + stats.map(function (x) {
        return '<div class="stat-card ' + x.cls + '"><div class="sc-ico" data-icon="' + x.ico + '"></div>' +
          '<strong>' + x.n + '</strong><span>' + x.l + '</span></div>';
      }).join('') + '</div>' +

      panel('Novas solicitações de consulta',
        '<button class="btn btn-primary btn-sm" data-action="new-appointment">' + QV.icon('plus') + ' Novo agendamento</button>',
        pendAppts.length
          ? table(['Protocolo', 'Tutor', 'Pet', 'Data', 'Serviço', 'Ações'],
              pendAppts.map(function (a) {
                return '<tr><td><span class="cell-title">' + QV.esc(a.protocol) + '</span></td>' +
                  '<td>' + QV.esc(a.tutor) + '<div class="cell-sub">' + QV.esc(a.phone) + '</div></td>' +
                  '<td>' + QV.esc(a.pet) + '<div class="cell-sub">' + QV.esc(a.species || '') + '</div></td>' +
                  '<td>' + QV.fmtDate(a.date) + '<div class="cell-sub">' + QV.esc(a.time) + '</div></td>' +
                  '<td>' + QV.esc(a.serviceName || '—') + '</td>' +
                  '<td><div class="actions"><button data-appt-open="' + a.id + '">' + QV.icon('eye') + ' Ver</button></div></td></tr>';
              }).join(''))
          : table([], null, 'Quando alguém solicitar uma consulta pelo site, ela aparece aqui.')) +

      panel('Agenda de hoje',
        '<button class="btn btn-outline btn-sm" data-goto="agenda">Abrir agenda</button>',
        todayList.length
          ? table(['Horário', 'Pet / Tutor', 'Profissional', 'Status', 'Ações'],
              todayList.map(function (a) {
                return '<tr><td><span class="cell-title">' + QV.esc(a.time) + '</span></td>' +
                  '<td>' + QV.esc(a.pet) + '<div class="cell-sub">' + QV.esc(a.tutor) + '</div></td>' +
                  '<td>' + QV.esc(a.professionalName || 'A definir') + '</td>' +
                  '<td>' + statusPill(a.status) + '</td>' +
                  '<td><div class="actions"><button data-appt-open="' + a.id + '">' + QV.icon('eye') + ' Detalhes</button></div></td></tr>';
              }).join(''))
          : table([], null, 'Nenhuma consulta marcada para hoje.')) +

      panel('Últimos pedidos da loja',
        '<button class="btn btn-outline btn-sm" data-goto="orders">Ver todos</button>',
        recentOrders.length
          ? table(['Pedido', 'Cliente', 'Itens', 'Total', 'Pagamento', 'Status'],
              recentOrders.map(function (o) {
                return '<tr><td><span class="cell-title">' + QV.esc(o.number) + '</span><div class="cell-sub">' + QV.fmtDateTime(o.createdAt) + '</div></td>' +
                  '<td>' + QV.esc(o.customer.name) + '</td>' +
                  '<td>' + o.items.length + '</td>' +
                  '<td><span class="cell-title">' + QV.brl(o.total) + '</span></td>' +
                  '<td>' + QV.esc(o.payment) + '</td>' +
                  '<td>' + statusPill(o.status) + '</td></tr>';
              }).join(''))
          : table([], null, 'Os pedidos realizados na loja aparecerão aqui.')) +

      panel('Ações rápidas', '', '<div class="toolbar">' +
        '<button class="btn btn-primary btn-sm" data-action="new-product">' + QV.icon('plus') + ' Novo produto</button>' +
        '<button class="btn btn-outline btn-sm" data-action="new-review">' + QV.icon('star') + ' Nova avaliação</button>' +
        '<button class="btn btn-outline btn-sm" data-action="new-article">' + QV.icon('file') + ' Novo artigo</button>' +
        '<button class="btn btn-outline btn-sm" data-action="export-backup">' + QV.icon('download') + ' Exportar backup</button>' +
        '<button class="btn btn-outline btn-sm" data-goto="images">' + QV.icon('image') + ' Trocar banner/logotipo</button>' +
      '</div>') +
    '</div>';
  }

  /* =========================================================
     VIEW: AGENDA
     ========================================================= */
  function viewAgenda() {
    const tabs = [
      ['calendar', 'Visualização'], ['config', 'Configuração'],
      ['blocks', 'Bloqueios'], ['history', 'Histórico']
    ];
    let body = '';
    if (agendaTab === 'calendar') body = agendaCalendar();
    else if (agendaTab === 'config') body = agendaConfig();
    else if (agendaTab === 'blocks') body = agendaBlocks();
    else body = agendaHistory();

    return '<div class="admin-section">' +
      '<div class="agenda-toolbar">' +
        '<div class="seg">' + tabs.map(function (t) {
          return '<button data-agenda-tab="' + t[0] + '"' + (agendaTab === t[0] ? ' class="active"' : '') + '>' + t[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="spacer" style="flex:1"></div>' +
        '<button class="btn btn-primary btn-sm" data-action="new-appointment">' + QV.icon('plus') + ' Novo agendamento</button>' +
      '</div>' +
      body +
    '</div>';
  }

  function agendaCalendar() {
    const pros = (Store.get().professionals || []).filter(function (p) { return p.active !== false; });
    const proOpts = '<option value="">Todos os profissionais</option>' + pros.map(function (p) {
      return '<option value="' + QV.esc(p.id) + '"' + (agendaProFilter === p.id ? ' selected' : '') + '>' + QV.esc(p.name) + '</option>';
    }).join('');

    const toolbar =
      '<div class="agenda-toolbar">' +
        '<div class="seg">' +
          '<button data-agenda-view="day"' + (agendaView === 'day' ? ' class="active"' : '') + '>Dia</button>' +
          '<button data-agenda-view="week"' + (agendaView === 'week' ? ' class="active"' : '') + '>Semana</button>' +
          '<button data-agenda-view="month"' + (agendaView === 'month' ? ' class="active"' : '') + '>Mês</button>' +
        '</div>' +
        '<div class="date-nav">' +
          '<button data-agenda-nav="-1" aria-label="Anterior">‹</button>' +
          '<span class="date-label">' + agendaLabel() + '</span>' +
          '<button data-agenda-nav="1" aria-label="Próximo">›</button>' +
        '</div>' +
        '<button class="btn btn-ghost btn-sm" data-agenda-nav="today">Hoje</button>' +
        '<select class="select-sm" data-agenda-pro>' + proOpts + '</select>' +
      '</div>';

    let view = '';
    if (agendaView === 'day') view = agendaDay();
    else if (agendaView === 'week') view = agendaWeek();
    else view = agendaMonth();

    return panel('Agenda — ' + QV.fmtDateLong(agendaDate), toolbar, view, true).replace(
      '<div class="panel-body flush">', '<div class="panel-body">'
    );
  }

  function agendaLabel() {
    if (agendaView === 'month') {
      const d = new Date(agendaDate.slice(0, 4), Number(agendaDate.slice(5, 7)) - 1, 1);
      return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    }
    if (agendaView === 'week') {
      const start = weekStart(agendaDate);
      const end = new Date(start.getTime() + 6 * 86400000);
      return QV.fmtDate(QV.toISODate(start)) + ' – ' + QV.fmtDate(QV.toISODate(end));
    }
    return QV.fmtDateLong(agendaDate);
  }

  function weekStart(iso) {
    const p = iso.split('-');
    const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    const day = (d.getDay() + 6) % 7; // segunda = 0
    d.setDate(d.getDate() - day);
    return d;
  }

  function apptsFiltered(dateISO) {
    return (Store.get().appointments || []).filter(function (a) {
      if (a.date !== dateISO) return false;
      if (agendaProFilter && a.professionalId && a.professionalId !== agendaProFilter) return false;
      return true;
    }).sort(function (a, b) { return a.time.localeCompare(b.time); });
  }

  function agendaDay() {
    const pros = (Store.get().professionals || []).filter(function (p) { return p.active !== false; });
    const list = apptsFiltered(agendaDate);
    const slots = Agenda.slots(agendaDate, agendaProFilter || null, { includeUnavailable: true });

    if (!slots.length) {
      return '<div class="empty-row"><strong>Sem horários para este dia</strong>O consultório não atende neste dia ou o período está bloqueado. Confira a aba Configuração.</div>';
    }

    const cols = agendaProFilter
      ? pros.filter(function (p) { return p.id === agendaProFilter; })
      : pros;

    return '<div class="day-view" style="padding:16px">' + slots.map(function (s) {
      const at = list.filter(function (a) { return a.time === s.time; });
      let cards;
      if (cols.length) {
        cards = cols.map(function (p) {
          const mine = at.filter(function (a) { return a.professionalId === p.id || (!a.professionalId && !pros.length); });
          if (!mine.length) {
            return '<div style="flex:1;min-width:190px"><div class="slot-empty" style="padding-left:8px">' +
              QV.esc(p.name.split(' ')[0]) + ': ' + (s.available ? 'livre' : QV.esc(s.reason)) + '</div></div>';
          }
          return '<div style="flex:1;min-width:190px">' + mine.map(apptChip).join('') + '</div>';
        }).join('');
      } else {
        cards = at.length
          ? at.map(apptChip).join('')
          : '<span class="slot-empty">' + (s.available ? 'Horário livre' : 'Indisponível — ' + QV.esc(s.reason)) + '</span>';
      }
      return '<div class="day-slot"><div class="slot-time">' + s.time + '</div><div class="slot-cards">' + cards + '</div></div>';
    }).join('') + '</div>';
  }

  function apptChip(a) {
    return '<button class="appt-chip ' + QV.esc(a.status) + '" data-appt-open="' + a.id + '">' +
      '<strong>' + QV.esc(a.pet) + ' · ' + QV.esc(a.tutor) + '</strong>' +
      '<small>' + QV.esc(a.serviceName || 'Consulta') + '</small>' +
      (a.professionalName ? '<span class="prof">' + QV.esc(a.professionalName) + '</span>' : '') +
    '</button>';
  }

  function agendaWeek() {
    const start = weekStart(agendaDate);
    const days = [];
    for (let i = 0; i < 7; i++) days.push(QV.toISODate(new Date(start.getTime() + i * 86400000)));
    const today = QV.todayISO();

    return '<div style="padding:16px"><div class="week-view">' + days.map(function (iso) {
      const list = apptsFiltered(iso);
      const d = new Date(iso.slice(0, 4), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
      const head = '<div class="wd-head"><small>' + Agenda.DAY_NAMES[d.getDay()].slice(0, 3) + '</small><strong>' + d.getDate() + '</strong></div>';
      const body = list.length
        ? list.slice(0, 5).map(apptChip).join('') +
          (list.length > 5 ? '<div class="wd-more">+ ' + (list.length - 5) + ' agendamentos</div>' : '')
        : '<div class="slot-empty" style="text-align:center;padding-top:14px">—</div>';
      return '<div class="week-day' + (iso === today ? ' today' : '') + '" data-day-open="' + iso + '" role="button" tabindex="0">' +
        head + '<div class="wd-body">' + body + '</div></div>';
    }).join('') + '</div></div>';
  }

  function agendaMonth() {
    const ref = new Date(agendaDate.slice(0, 4), Number(agendaDate.slice(5, 7)) - 1, 1);
    const first = new Date(ref.getFullYear(), ref.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const today = QV.todayISO();
    const cells = [];

    for (let i = 0; i < offset; i++) cells.push('<div class="month-cell other"></div>');

    const daysInMonth = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = QV.toISODate(new Date(ref.getFullYear(), ref.getMonth(), d));
      const list = apptsFiltered(iso);
      const dots = list.slice(0, 3).map(function (a) {
        const cls = a.status === 'pending' ? ' pending' : (a.status === 'cancelled' ? ' cancelled' : '');
        return '<span class="m-dot' + cls + '">' + QV.esc(a.time) + ' ' + QV.esc(a.pet) + '</span>';
      }).join('');
      const more = list.length > 3 ? '<div class="m-more">+ ' + (list.length - 3) + '</div>' : '';
      cells.push('<div class="month-cell' + (iso === today ? ' today' : '') + '" data-day-open="' + iso + '" role="button" tabindex="0">' +
        '<span class="m-day">' + d + '</span>' + dots + more + '</div>');
    }
    while (cells.length % 7 !== 0) cells.push('<div class="month-cell other"></div>');

    const heads = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(function (h) { return '<div>' + h + '</div>'; }).join('');
    return '<div style="padding:16px"><div class="month-view"><div class="month-head">' + heads + '</div>' +
      '<div class="month-grid">' + cells.join('') + '</div></div></div>';
  }

  function agendaConfig() {
    const s = Store.get();
    const a = s.agenda;
    const hours = s.config.business.hours;

    return panel('Regras da agenda', '',
      '<div class="cfg-grid">' +
        '<div class="field"><span>Duração padrão da consulta (minutos)</span>' +
          '<input type="number" id="cfg-duration" value="' + QV.esc(a.slotDuration) + '" min="5" step="5"></div>' +
        '<div class="field"><span>Antecedência mínima (horas)</span>' +
          '<input type="number" id="cfg-lead" value="' + QV.esc(a.minLeadHours) + '" min="0" step="1"></div>' +
        '<div class="field"><span>Agendar com até (dias de antecedência)</span>' +
          '<input type="number" id="cfg-advance" value="' + QV.esc(a.maxAdvanceDays) + '" min="1" step="1"></div>' +
        '<div class="field"><span>Intervalo de almoço</span>' +
          '<div style="display:flex;gap:8px;align-items:center">' +
            '<input type="checkbox" id="cfg-lunch-on"' + (a.lunch && a.lunch.enabled ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--green)">' +
            '<input type="time" id="cfg-lunch-start" value="' + QV.esc((a.lunch || {}).start || '12:00') + '">' +
            '<span>até</span>' +
            '<input type="time" id="cfg-lunch-end" value="' + QV.esc((a.lunch || {}).end || '13:00') + '">' +
          '</div></div>' +
      '</div>' +
      '<div class="modal-actions"><button class="btn btn-primary" data-action="save-agenda-config">Salvar configuração</button></div>') +

    panel('Dias e horários de atendimento', '',
      '<div class="table-wrap"><table class="hours-table"><thead><tr><th>Dia</th><th>Abre</th><th>Fecha</th><th>Fechado</th></tr></thead><tbody>' +
      hours.map(function (h, i) {
        return '<tr><td><strong>' + QV.esc(h.day) + '</strong></td>' +
          '<td><input type="time" data-hours-open="' + i + '" value="' + QV.esc(h.open) + '"' + (h.closed ? ' disabled' : '') + '></td>' +
          '<td><input type="time" data-hours-close="' + i + '" value="' + QV.esc(h.close) + '"' + (h.closed ? ' disabled' : '') + '></td>' +
          '<td><input type="checkbox" data-hours-closed="' + i + '"' + (h.closed ? ' checked' : '') + '></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="modal-actions"><button class="btn btn-primary" data-action="save-hours">Salvar horários</button></div>') +

    panel('Profissionais da agenda',
      '<button class="btn btn-outline btn-sm" data-goto="team">' + QV.icon('users') + ' Gerenciar profissionais</button>',
      (s.professionals || []).length
        ? table(['Profissional', 'Especialidade', 'Agenda'],
            s.professionals.map(function (p) {
              return '<tr><td><span class="cell-title">' + QV.esc(p.name) + '</span></td><td>' + QV.esc(p.specialty || '—') + '</td>' +
                '<td>' + (p.active !== false ? '<span class="status-pill status-confirmed">Ativo</span>' : '<span class="status-pill status-cancelled">Inativo</span>') + '</td></tr>';
            }).join(''))
        : '<div class="empty-row"><strong>Nenhum profissional cadastrado</strong>Cadastre os veterinários para oferecer escolha de profissional e evitar conflitos de horário.</div>');
  }

  function agendaBlocks() {
    const blocks = (Store.get().agenda.blocks || []);
    const body =
      '<div class="cfg-grid" style="margin-bottom:18px">' +
        '<div class="field"><span>Data</span><input type="date" id="blk-date" value="' + QV.todayISO() + '"></div>' +
        '<div class="field"><span>Das</span><input type="time" id="blk-start" value="08:00"></div>' +
        '<div class="field"><span>Até</span><input type="time" id="blk-end" value="18:00"></div>' +
        '<div class="field"><span>Motivo</span><input type="text" id="blk-reason" placeholder="Ex.: feriado, manutenção"></div>' +
      '</div>' +
      '<div class="modal-actions" style="margin-top:0"><button class="btn btn-primary" data-action="add-block">' + QV.icon('plus') + ' Bloquear período</button></div>' +
      '<p class="sec-desc" style="margin-top:14px">Para bloquear o dia inteiro, deixe “Das” e “Até” vazios ao salvar (use os campos acima com os mesmos valores e marque a opção abaixo).</p>' +
      '<label class="radio-card" style="max-width:340px"><input type="checkbox" id="blk-wholeday"><span><strong>Bloquear o dia inteiro</strong><small>Ocultar todos os horários desta data</small></span></label>' +

      panel('Períodos bloqueados', '',
        blocks.length
          ? table(['Data', 'Período', 'Motivo', 'Ações'],
              blocks.map(function (b) {
                return '<tr><td><span class="cell-title">' + QV.fmtDate(b.date) + '</span></td>' +
                  '<td>' + (b.startTime && b.endTime ? QV.esc(b.startTime) + ' – ' + QV.esc(b.endTime) : 'Dia inteiro') + '</td>' +
                  '<td>' + QV.esc(b.reason || '—') + '</td>' +
                  '<td><div class="actions"><button class="danger" data-block-del="' + b.id + '">' + QV.icon('trash') + ' Remover</button></div></td></tr>';
              }).join(''))
          : '<div class="empty-row"><strong>Nenhum bloqueio ativo</strong>Use os campos acima para bloquear feriados, férias ou períodos sem atendimento.</div>');

    return body;
  }

  function agendaHistory() {
    const hist = (Store.get().agenda.history || []);
    return panel('Histórico de ações', '', hist.length
      ? '<div class="history-list">' + hist.map(function (h) {
          return '<div class="history-item"><span class="hi-ico" data-icon="refresh"></span>' +
            '<div><strong>' + QV.esc(h.action) + '</strong><span>' + QV.esc(h.details) + '</span>' +
            '<small>' + QV.fmtDateTime(h.at) + '</small></div></div>';
        }).join('') + '</div>'
      : '<div class="empty-row"><strong>Sem histórico ainda</strong>As ações realizadas na agenda ficam registradas aqui.</div>');
  }

  /* ---------- Detalhe do agendamento ---------- */
  function openAppointment(id) {
    const a = (Store.get().appointments || []).find(function (x) { return x.id === id; });
    if (!a) return;
    const msg = 'Olá, ' + a.tutor + '! Aqui é da Quality Vet Botucatu, sobre a consulta do pet ' + a.pet +
      ' (protocolo ' + a.protocol + ') em ' + QV.fmtDate(a.date) + ' às ' + a.time + '.';

    const body =
      '<div class="receipt-meta" style="grid-template-columns:1fr 1fr">' +
        '<div><small>Protocolo</small><strong>' + QV.esc(a.protocol) + '</strong></div>' +
        '<div><small>Status</small><strong>' + statusPill(a.status) + '</strong></div>' +
        '<div><small>Data e horário</small><strong>' + QV.fmtDate(a.date) + ' às ' + QV.esc(a.time) + '</strong></div>' +
        '<div><small>Solicitado em</small><strong>' + QV.fmtDateTime(a.createdAt) + '</strong></div>' +
      '</div>' +
      '<div class="order-summary">' +
        '<div class="os-row"><span>Tutor</span><strong>' + QV.esc(a.tutor) + '</strong></div>' +
        '<div class="os-row"><span>Telefone</span><strong>' + QV.esc(a.phone) + '</strong></div>' +
        '<div class="os-row"><span>Pet</span><strong>' + QV.esc(a.pet) + '</strong></div>' +
        '<div class="os-row"><span>Espécie / Raça / Idade</span><strong>' + QV.esc([a.species, a.breed, a.age].filter(Boolean).join(' · ') || '—') + '</strong></div>' +
        '<div class="os-row"><span>Serviço</span><strong>' + QV.esc(a.serviceName || '—') + '</strong></div>' +
        '<div class="os-row"><span>Profissional</span><strong>' + QV.esc(a.professionalName || 'A definir') + '</strong></div>' +
        (a.notes ? '<div class="os-row"><span>Observações</span><strong>' + QV.esc(a.notes) + '</strong></div>' : '') +
      '</div>';

    let actions = '';
    if (a.status === 'pending') {
      actions += '<button class="btn btn-primary" data-appt-status="' + a.id + '|confirmed">Confirmar agendamento</button>';
    }
    if (a.status === 'confirmed') {
      actions += '<button class="btn btn-primary" data-appt-status="' + a.id + '|completed">Marcar como concluído</button>';
    }
    if (a.status !== 'cancelled' && a.status !== 'completed') {
      actions += '<button class="btn btn-danger" data-appt-status="' + a.id + '|cancelled">Cancelar</button>';
    }
    actions += '<button class="btn btn-outline" data-appt-edit="' + a.id + '">' + QV.icon('edit') + ' Editar</button>';
    actions += '<a class="btn btn-whatsapp" href="' + QV.waLink(Store.get().config.business.whatsapp, msg) + '" target="_blank" rel="noopener">Falar com o tutor</a>';

    infoModal('Agendamento ' + QV.esc(a.protocol), body, actions);
  }

  function setAppointmentStatus(id, status) {
    const a = (Store.get().appointments || []).find(function (x) { return x.id === id; });
    if (!a) return;

    if (status === 'confirmed') {
      const conflict = Agenda.hasConflict(a.date, a.time, a.professionalId, a.id);
      if (conflict) {
        QV.toast('Conflito de horário', 'Já existe uma consulta confirmada para este profissional neste horário.', 'error');
        return;
      }
    }

    QV.confirmAction(
      status === 'confirmed' ? 'Confirmar agendamento?' : status === 'completed' ? 'Marcar como concluído?' : 'Cancelar agendamento?',
      status === 'cancelled'
        ? 'O horário voltará a ficar disponível para novos solicitações.'
        : 'O status do protocolo ' + a.protocol + ' será alterado.'
    ).then(function (ok) {
      if (!ok) return;
      Store.update(function (s) {
        const item = s.appointments.find(function (x) { return x.id === id; });
        item.status = status;
        if (status === 'confirmed' && !item.confirmedAt) item.confirmedAt = Date.now();
      });
      Agenda.log('Status alterado', a.protocol + ' → ' + statusPillText(status));
      QV.toast('Atualizado', 'Agendamento ' + a.protocol + ' agora está: ' + statusPillText(status) + '.');
      QV.closeAllModals();
      refresh();
    });
  }

  function statusPillText(st) {
    return { pending: 'Aguardando confirmação', confirmed: 'Confirmado', completed: 'Concluído', cancelled: 'Cancelado' }[st] || st;
  }

  function editAppointment(id) {
    const a = (Store.get().appointments || []).find(function (x) { return x.id === id; });
    if (!a) return;
    const pros = (Store.get().professionals || []).filter(function (p) { return p.active !== false; });
    const srvs = (Store.get().services || []);

    openForm({
      title: 'Editar agendamento — ' + a.protocol,
      values: a,
      fields: [
        { name: 'tutor', label: 'Nome do tutor', required: true },
        { name: 'phone', label: 'Telefone / WhatsApp', required: true },
        { name: 'pet', label: 'Nome do pet', required: true },
        { name: 'species', label: 'Espécie', type: 'select', options: ['Cachorro', 'Gato', 'Outro'] },
        { name: 'breed', label: 'Raça' },
        { name: 'age', label: 'Idade' },
        { name: 'serviceId', label: 'Serviço', type: 'select', options: srvs.map(function (s) { return { value: s.id, label: s.name }; }), placeholder: 'Selecione' },
        { name: 'professionalId', label: 'Profissional', type: 'select', options: pros.map(function (p) { return { value: p.id, label: p.name }; }), placeholder: 'A definir' },
        { name: 'date', label: 'Data', type: 'date', required: true },
        { name: 'time', label: 'Horário', type: 'time', required: true },
        { name: 'status', label: 'Status', type: 'select', required: true, options: [
          { value: 'pending', label: 'Aguardando confirmação' }, { value: 'confirmed', label: 'Confirmado' },
          { value: 'completed', label: 'Concluído' }, { value: 'cancelled', label: 'Cancelado' }] },
        { name: 'notes', label: 'Observações', type: 'textarea' }
      ],
      validate: function (v) {
        // Na edição só impedimos conflito real de agenda (permite ajustar
        // agendamentos antigos já realizados sem bloquear pela data/hora)
        if (v.status === 'confirmed' && v.professionalId &&
            Agenda.hasConflict(v.date, v.time, v.professionalId, id)) {
          return 'Já existe uma consulta confirmada para este profissional neste horário.';
        }
        return null;
      },
      onSubmit: function (v) {
        Store.update(function (s) {
          const item = s.appointments.find(function (x) { return x.id === id; });
          const pro = (s.professionals || []).find(function (p) { return p.id === v.professionalId; });
          const srv = (s.services || []).find(function (x) { return x.id === v.serviceId; });
          Object.assign(item, v, {
            professionalName: pro ? pro.name : '',
            serviceName: srv ? srv.name : ''
          });
        });
        Agenda.log('Agendamento editado', a.protocol + ' — ' + v.date + ' ' + v.time);
        QV.toast('Salvo', 'Agendamento atualizado.');
        refresh();
      }
    });
  }

  function newAppointment() {
    const pros = (Store.get().professionals || []).filter(function (p) { return p.active !== false; });
    const srvs = (Store.get().services || []);
    openForm({
      title: 'Novo agendamento manual',
      submitLabel: 'Criar agendamento',
      fields: [
        { name: 'tutor', label: 'Nome do tutor', required: true },
        { name: 'phone', label: 'Telefone / WhatsApp', required: true },
        { name: 'pet', label: 'Nome do pet', required: true },
        { name: 'species', label: 'Espécie', type: 'select', options: ['Cachorro', 'Gato', 'Outro'] },
        { name: 'breed', label: 'Raça' },
        { name: 'age', label: 'Idade' },
        { name: 'serviceId', label: 'Serviço', type: 'select', required: true, options: srvs.map(function (s) { return { value: s.id, label: s.name }; }), placeholder: 'Selecione' },
        { name: 'professionalId', label: 'Profissional', type: 'select', options: pros.map(function (p) { return { value: p.id, label: p.name }; }), placeholder: 'A definir' },
        { name: 'date', label: 'Data', type: 'date', required: true },
        { name: 'time', label: 'Horário', type: 'time', required: true },
        { name: 'status', label: 'Status inicial', type: 'select', value: 'confirmed', options: [
          { value: 'confirmed', label: 'Confirmado' }, { value: 'pending', label: 'Aguardando confirmação' }] },
        { name: 'notes', label: 'Observações', type: 'textarea' }
      ],
      validate: function (v) {
        if (!v.date || !v.time) return 'Informe data e horário.';
        if (v.professionalId && Agenda.hasConflict(v.date, v.time, v.professionalId)) {
          return 'Já existe uma consulta confirmada para este profissional neste horário.';
        }
        return null;
      },
      onSubmit: function (v) {
        const pro = (Store.get().professionals || []).find(function (p) { return p.id === v.professionalId; });
        const srv = (Store.get().services || []).find(function (s) { return s.id === v.serviceId; });
        const appt = Object.assign({}, v, {
          id: QV.uid('apt'), protocol: Agenda.newProtocol(), createdAt: Date.now(),
          professionalName: pro ? pro.name : '', serviceName: srv ? srv.name : '', source: 'painel'
        });
        Store.update(function (s) { s.appointments.unshift(appt); });
        Agenda.log('Agendamento criado no painel', appt.protocol + ' — ' + appt.tutor);
        QV.toast('Criado', 'Agendamento ' + appt.protocol + ' registrado.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: PEDIDOS
     ========================================================= */
  function viewOrders() {
    const orders = Store.get().orders || [];
    const revenue = orders.filter(function (o) { return o.status !== 'cancelado'; })
      .reduce(function (t, o) { return t + (Number(o.total) || 0); }, 0);

    const rows = orders.map(function (o) {
      return '<tr>' +
        '<td><span class="cell-title">' + QV.esc(o.number) + '</span><div class="cell-sub">' + QV.fmtDateTime(o.createdAt) + '</div></td>' +
        '<td>' + QV.esc(o.customer.name) + '<div class="cell-sub">' + QV.esc(o.customer.phone) + '</div></td>' +
        '<td>' + o.items.map(function (i) { return i.qty + '× ' + QV.esc(i.name); }).join('<br>') + '</td>' +
        '<td><span class="cell-title">' + QV.brl(o.total) + '</span><div class="cell-sub">' + QV.esc(o.payment) +
          (o.change !== null && o.change !== undefined ? '<br>Troco: ' + QV.brl(o.change) : '') + '</div></td>' +
        '<td><select class="select-sm" data-order-status="' + o.id + '">' +
          ['novo', 'preparing', 'delivered', 'done', 'cancelado'].map(function (st) {
            const lbl = { novo: 'Novo', preparing: 'Em separação', delivered: 'Entregue', done: 'Finalizado', cancelado: 'Cancelado' }[st];
            return '<option value="' + st + '"' + (o.status === st ? ' selected' : '') + '>' + lbl + '</option>';
          }).join('') + '</select></td>' +
        '<td><div class="actions">' +
          '<button data-order-open="' + o.id + '">' + QV.icon('eye') + ' Detalhes</button>' +
          '<button data-order-wa="' + o.id + '">' + QV.icon('whatsapp') + '</button>' +
          '<button class="danger" data-order-del="' + o.id + '">' + QV.icon('trash') + '</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');

    return '<div class="admin-section">' +
      '<div class="stat-grid">' +
        '<div class="stat-card"><div class="sc-ico" data-icon="cart"></div><strong>' + orders.length + '</strong><span>Pedidos totais</span></div>' +
        '<div class="stat-card red"><div class="sc-ico" data-icon="bell"></div><strong>' + orders.filter(function (o) { return o.status === 'novo'; }).length + '</strong><span>Pedidos novos</span></div>' +
        '<div class="stat-card gold"><div class="sc-ico" data-icon="money"></div><strong>' + QV.brl(revenue) + '</strong><span>Total registrado</span></div>' +
      '</div>' +
      panel('Pedidos da loja', '<span class="cell-sub">Os pedidos chegam pelo WhatsApp e ficam registrados aqui.</span>',
        orders.length ? table(['Pedido', 'Cliente', 'Itens', 'Total / Pagamento', 'Status', 'Ações'], rows)
          : table([], null, 'Os pedidos finalizados no site aparecerão nesta lista.'), true) +
    '</div>';
  }

  function openOrder(id) {
    const o = (Store.get().orders || []).find(function (x) { return x.id === id; });
    if (!o) return;
    const body =
      '<div class="receipt-meta" style="grid-template-columns:1fr 1fr">' +
        '<div><small>Número</small><strong>' + QV.esc(o.number) + '</strong></div>' +
        '<div><small>Data</small><strong>' + QV.fmtDateTime(o.createdAt) + '</strong></div>' +
        '<div><small>Status</small><strong>' + statusPill(o.status) + '</strong></div>' +
        '<div><small>Pagamento</small><strong>' + QV.esc(o.payment) + '</strong></div>' +
      '</div>' +
      '<div class="order-summary">' +
        '<div class="os-row"><span>Cliente</span><strong>' + QV.esc(o.customer.name) + '</strong></div>' +
        '<div class="os-row"><span>Telefone</span><strong>' + QV.esc(o.customer.phone) + '</strong></div>' +
        '<div class="os-row"><span>Recebimento</span><strong>' + (o.customer.fulfillment === 'delivery' ? 'Entrega' : 'Retirada') + '</strong></div>' +
        (o.customer.address ? '<div class="os-row"><span>Endereço</span><strong>' + QV.esc(o.customer.address) + '</strong></div>' : '') +
        (o.payment === 'Dinheiro' && o.changeFor ? '<div class="os-row"><span>Troco para / Troco</span><strong>' + QV.brl(o.changeFor) + ' / ' + QV.brl(o.change) + '</strong></div>' : '') +
        (o.customer.notes ? '<div class="os-row"><span>Observações</span><strong>' + QV.esc(o.customer.notes) + '</strong></div>' : '') +
      '</div>' +
      '<table class="receipt-table"><thead><tr><th>Item</th><th class="num">Qtd</th><th class="num">Total</th></tr></thead><tbody>' +
        o.items.map(function (i) {
          return '<tr><td>' + QV.esc(i.name) + '</td><td class="num">' + i.qty + '</td><td class="num">' + QV.brl(i.price * i.qty) + '</td></tr>';
        }).join('') +
      '</tbody></table>' +
      '<div class="receipt-total"><span>TOTAL</span><span>' + QV.brl(o.total) + '</span></div>';

    const msg = Cart.orderMessage(o);
    infoModal('Pedido ' + QV.esc(o.number), body,
      '<a class="btn btn-whatsapp" href="' + QV.waLink(Store.get().config.business.whatsapp, msg) + '" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>' +
      '<button class="btn btn-outline" data-order-del="' + o.id + '">Excluir pedido</button>');
  }

  /* =========================================================
     VIEW: PRODUTOS E CATEGORIAS
     ========================================================= */
  function viewProducts() {
    const s = Store.get();
    const cats = s.categories || [];
    const term = productFilter.toLowerCase();
    const list = (s.products || []).filter(function (p) { return !term || p.name.toLowerCase().indexOf(term) >= 0; });

    const rows = list.map(function (p) {
      const ids = p.categories || [];
      const names = cats.filter(function (c) { return ids.indexOf(c.id) >= 0; }).map(function (c) { return c.name; });
      return '<tr>' +
        '<td>' + (p.image ? '<img class="cell-img" src="' + QV.esc(p.image) + '" alt="' + QV.esc(p.name) + '">'
          : '<div class="thumb-empty">' + QV.icon('image') + '</div>') + '</td>' +
        '<td><span class="cell-title">' + QV.esc(p.name) + '</span><div class="cell-sub">' + QV.esc(names.join(' · ') || 'Sem categoria') + '</div></td>' +
        '<td><span class="cell-title">' + QV.brl(p.promoPrice || p.price) + '</span>' +
          (p.promoPrice ? '<div class="cell-sub">De ' + QV.brl(p.price) + '</div>' : '') + '</td>' +
        '<td>' + (p.available === false ? '<span class="status-pill status-cancelled">Esgotado</span>' : '<span class="status-pill status-confirmed">Disponível</span>') + '</td>' +
        '<td><div class="actions">' +
          '<button data-prod-edit="' + p.id + '">' + QV.icon('edit') + ' Editar</button>' +
          '<button class="danger" data-prod-del="' + p.id + '">' + QV.icon('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');

    const catRows = cats.map(function (c) {
      const n = (s.products || []).filter(function (p) { return (p.categories || []).indexOf(c.id) >= 0; }).length;
      return '<tr><td><span class="cell-title">' + QV.esc(c.name) + '</span></td><td>' + n + ' produto(s)</td>' +
        '<td><div class="actions">' +
          '<button data-cat-edit="' + c.id + '">' + QV.icon('edit') + '</button>' +
          '<button class="danger" data-cat-del="' + c.id + '">' + QV.icon('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');

    return '<div class="admin-section">' +
      panel('Produtos',
        '<input class="search-box" type="search" id="prod-admin-search" placeholder="Buscar produto..." style="padding:.5rem .9rem" value="' + QV.esc(productFilter) + '">' +
        '<button class="btn btn-primary btn-sm" data-action="new-product">' + QV.icon('plus') + ' Novo produto</button>',
        list.length ? table(['Imagem', 'Produto', 'Preço', 'Disponibilidade', 'Ações'], rows)
          : table([], null, 'Cadastre produtos com foto, preço e categoria para começar a vender.'), true) +

      panel('Categorias',
        '<button class="btn btn-outline btn-sm" data-action="new-category">' + QV.icon('plus') + ' Nova categoria</button>',
        cats.length ? table(['Categoria', 'Produtos', 'Ações'], catRows)
          : table([], null, 'Crie as categorias da loja: Rações, Petiscos, Higiene...'), true) +
    '</div>';
  }

  function productForm(id) {
    const s = Store.get();
    const p = id ? s.products.find(function (x) { return x.id === id; }) : null;
    openForm({
      title: p ? 'Editar produto' : 'Novo produto',
      values: p || { available: true, categories: [] },
      fields: [
        { name: 'name', label: 'Nome do produto', required: true, placeholder: 'Ex.: Ração Premium para Cães' },
        { name: 'description', label: 'Descrição', type: 'textarea', rows: 3 },
        { name: 'categories', label: 'Categorias', type: 'checks', options: s.categories.map(function (c) { return { value: c.id, label: c.name }; }), required: true },
        { name: 'price', label: 'Preço (R$)', type: 'number', step: '0.01', min: 0, required: true },
        { name: 'promoPrice', label: 'Preço promocional (R$)', type: 'number', step: '0.01', min: 0, hint: 'opcional' },
        { name: 'available', label: 'Disponibilidade', type: 'checkbox', checkboxLabel: 'Produto disponível para venda' },
        { name: 'image', label: 'Fotografia do produto', type: 'image' }
      ],
      onSubmit: function (v) {
        Store.update(function (st) {
          if (p) {
            Object.assign(p, v, { price: Number(v.price), promoPrice: v.promoPrice != null && v.promoPrice !== '' ? Number(v.promoPrice) : null });
          } else {
            st.products.unshift(Object.assign({
              id: QV.uid('prod'), createdAt: Date.now(),
              price: Number(v.price),
              promoPrice: v.promoPrice != null && v.promoPrice !== '' ? Number(v.promoPrice) : null
            }, v));
          }
        });
        QV.toast('Salvo', p ? 'Produto atualizado.' : 'Produto cadastrado.');
        refresh();
      }
    });
  }

  function categoryForm(id) {
    const s = Store.get();
    const c = id ? s.categories.find(function (x) { return x.id === id; }) : null;
    openForm({
      title: c ? 'Editar categoria' : 'Nova categoria',
      values: c || {},
      fields: [{ name: 'name', label: 'Nome da categoria', required: true, placeholder: 'Ex.: Rações' }],
      onSubmit: function (v) {
        Store.update(function (st) {
          if (c) c.name = v.name;
          else st.categories.push({ id: QV.uid('cat'), name: v.name });
        });
        QV.toast('Salvo', 'Categoria atualizada.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: SERVIÇOS
     ========================================================= */
  function viewServices() {
    const list = Store.get().services || [];
    const rows = list.map(function (s) {
      return '<tr>' +
        '<td><div class="thumb-empty">' + QV.icon(s.icon || 'stethoscope') + '</div></td>' +
        '<td><span class="cell-title">' + QV.esc(s.name) + '</span><div class="cell-sub">' + QV.esc(s.description || '') + '</div></td>' +
        '<td>' + (s.active !== false ? '<span class="status-pill status-confirmed">Ativo</span>' : '<span class="status-pill status-cancelled">Oculto</span>') + '</td>' +
        '<td><div class="actions">' +
          '<button data-srv-edit="' + s.id + '">' + QV.icon('edit') + ' Editar</button>' +
          '<button class="danger" data-srv-del="' + s.id + '">' + QV.icon('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');

    return '<div class="admin-section">' +
      '<p class="sec-desc">Os serviços exibidos na página “Serviços”. Não anuncie cirurgias, exames, internação ou 24h sem confirmação da empresa.</p>' +
      panel('Serviços veterinários',
        '<button class="btn btn-primary btn-sm" data-action="new-service">' + QV.icon('plus') + ' Novo serviço</button>',
        list.length ? table(['Ícone', 'Serviço', 'Status', 'Ações'], rows)
          : table([], null, 'Cadastre os serviços oferecidos pela Quality Vet.'), true) +
    '</div>';
  }

  function serviceForm(id) {
    const s = Store.get();
    const item = id ? s.services.find(function (x) { return x.id === id; }) : null;
    const icons = ['stethoscope', 'syringe', 'clipboard', 'nutrition', 'heart', 'bag', 'shield', 'paw', 'star', 'clock'];
    openForm({
      title: item ? 'Editar serviço' : 'Novo serviço',
      values: item || { active: true, icon: 'stethoscope' },
      fields: [
        { name: 'name', label: 'Nome do serviço', required: true },
        { name: 'description', label: 'Descrição', type: 'textarea', rows: 3, required: true },
        { name: 'icon', label: 'Ícone', type: 'select', options: icons },
        { name: 'active', label: 'Exibição', type: 'checkbox', checkboxLabel: 'Exibir na página pública' },
        { name: 'image', label: 'Imagem ilustrativa (opcional)', type: 'image' }
      ],
      onSubmit: function (v) {
        Store.update(function (st) {
          if (item) Object.assign(item, v);
          else st.services.push(Object.assign({ id: QV.uid('srv') }, v));
        });
        QV.toast('Salvo', 'Serviço atualizado.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: PROFISSIONAIS
     ========================================================= */
  function viewTeam() {
    const list = Store.get().professionals || [];
    const rows = list.map(function (p) {
      return '<tr>' +
        '<td>' + (p.photo ? '<img class="cell-img" src="' + QV.esc(p.photo) + '" alt="' + QV.esc(p.name) + '">'
          : '<div class="thumb-empty">' + QV.icon('user') + '</div>') + '</td>' +
        '<td><span class="cell-title">' + QV.esc(p.name) + '</span><div class="cell-sub">' + QV.esc(p.specialty || '') + '</div></td>' +
        '<td>' + QV.esc(p.crmv || '—') + '</td>' +
        '<td>' + (p.active !== false ? '<span class="status-pill status-confirmed">Ativo</span>' : '<span class="status-pill status-cancelled">Inativo</span>') + '</td>' +
        '<td><div class="actions">' +
          '<button data-pro-edit="' + p.id + '">' + QV.icon('edit') + ' Editar</button>' +
          '<button class="danger" data-pro-del="' + p.id + '">' + QV.icon('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');

    return '<div class="admin-section">' +
      '<p class="sec-desc">Cadastre aqui os dados reais da equipe (nome, CRMV e especialidade). Enquanto não houver cadastro, o site exibe a apresentação institucional da equipe — nenhum nome fictício é exibido.</p>' +
      panel('Profissionais',
        '<button class="btn btn-primary btn-sm" data-action="new-professional">' + QV.icon('plus') + ' Novo profissional</button>',
        list.length ? table(['Foto', 'Nome', 'CRMV', 'Status', 'Ações'], rows)
          : table([], null, 'Nenhum profissional cadastrado até o momento.'), true) +
    '</div>';
  }

  function professionalForm(id) {
    const s = Store.get();
    const p = id ? s.professionals.find(function (x) { return x.id === id; }) : null;
    openForm({
      title: p ? 'Editar profissional' : 'Novo profissional',
      values: p || { active: true },
      fields: [
        { name: 'name', label: 'Nome completo', required: true },
        { name: 'specialty', label: 'Especialidade', placeholder: 'Ex.: Clínica de pequenos animais' },
        { name: 'crmv', label: 'CRMV (registro)', placeholder: 'Ex.: CRMV-SP 00000' },
        { name: 'bio', label: 'Apresentação', type: 'textarea', rows: 3 },
        { name: 'active', label: 'Exibição', type: 'checkbox', checkboxLabel: 'Exibir no site e liberar na agenda' },
        { name: 'photo', label: 'Fotografia', type: 'image' }
      ],
      onSubmit: function (v) {
        Store.update(function (st) {
          if (p) Object.assign(p, v);
          else st.professionals.push(Object.assign({ id: QV.uid('pro') }, v));
        });
        QV.toast('Salvo', 'Profissional atualizado.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: AVALIAÇÕES
     ========================================================= */
  function viewReviews() {
    const list = Store.get().reviews || [];
    const rows = list.map(function (r) {
      return '<tr>' +
        '<td><span class="cell-title">' + QV.esc(r.name) + '</span><div class="cell-sub">' + QV.fmtDate(r.date) + '</div></td>' +
        '<td><span class="stars">' + QV.starsHTML(r.rating) + '</span></td>' +
        '<td style="max-width:340px">' + QV.esc(r.comment) + '</td>' +
        '<td>' + (r.active !== false ? '<span class="status-pill status-confirmed">Publicada</span>' : '<span class="status-pill status-cancelled">Oculta</span>') + '</td>' +
        '<td><div class="actions">' +
          '<button data-rev-edit="' + r.id + '">' + QV.icon('edit') + ' Editar</button>' +
          '<button class="danger" data-rev-del="' + r.id + '">' + QV.icon('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');

    return '<div class="admin-section">' +
      '<p class="sec-desc">Publique apenas <strong>avaliações reais</strong> obtidas no Google, com autorização do tutor. Nenhuma avaliação fictícia deve ser cadastrada.</p>' +
      panel('Avaliações do Google',
        '<button class="btn btn-primary btn-sm" data-action="new-review">' + QV.icon('plus') + ' Nova avaliação</button>',
        list.length ? table(['Tutor', 'Nota', 'Comentário', 'Status', 'Ações'], rows)
          : table([], null, 'Nenhuma avaliação cadastrada ainda.'), true) +
    '</div>';
  }

  function reviewForm(id) {
    const r = id ? (Store.get().reviews || []).find(function (x) { return x.id === id; }) : null;
    openForm({
      title: r ? 'Editar avaliação' : 'Nova avaliação',
      values: r || { rating: 5, active: true, date: QV.todayISO() },
      fields: [
        { name: 'name', label: 'Nome do tutor', required: true },
        { name: 'rating', label: 'Nota (1 a 5)', type: 'select', required: true, options: [5, 4, 3, 2, 1].map(function (n) { return { value: n, label: n + ' estrela(s)' }; }) },
        { name: 'date', label: 'Data da avaliação', type: 'date' },
        { name: 'comment', label: 'Comentário', type: 'textarea', rows: 4, required: true },
        { name: 'active', label: 'Publicação', type: 'checkbox', checkboxLabel: 'Publicar no site' },
        { name: 'photo', label: 'Foto do tutor (somente com autorização)', type: 'image' }
      ],
      onSubmit: function (v) {
        Store.update(function (s) {
          const item = { rating: Number(v.rating) };
          if (r) Object.assign(r, v, item);
          else s.reviews.push(Object.assign({ id: QV.uid('rev') }, v, item));
        });
        QV.toast('Salvo', 'Avaliação atualizada.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: BLOG
     ========================================================= */
  function viewBlog() {
    const list = (Store.get().articles || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    const rows = list.map(function (a) {
      return '<tr>' +
        '<td>' + (a.image ? '<img class="cell-img" src="' + QV.esc(a.image) + '" alt="' + QV.esc(a.title) + '">'
          : '<div class="thumb-empty">' + QV.icon('file') + '</div>') + '</td>' +
        '<td><span class="cell-title">' + QV.esc(a.title) + '</span><div class="cell-sub">' + QV.esc(a.category) + ' · ' + QV.fmtDate(a.date) + '</div></td>' +
        '<td>' + (a.active !== false ? '<span class="status-pill status-confirmed">Publicado</span>' : '<span class="status-pill status-cancelled">Rascunho</span>') + '</td>' +
        '<td><div class="actions">' +
          '<button data-art-edit="' + a.id + '">' + QV.icon('edit') + ' Editar</button>' +
          '<button class="danger" data-art-del="' + a.id + '">' + QV.icon('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');

    return '<div class="admin-section">' +
      panel('Artigos do blog',
        '<button class="btn btn-primary btn-sm" data-action="new-article">' + QV.icon('plus') + ' Novo artigo</button>',
        list.length ? table(['Imagem', 'Artigo', 'Status', 'Ações'], rows)
          : table([], null, 'Escreva conteúdos sobre saúde, vacinação e nutrição dos pets.'), true) +
    '</div>';
  }

  function articleForm(id) {
    const a = id ? (Store.get().articles || []).find(function (x) { return x.id === id; }) : null;
    openForm({
      title: a ? 'Editar artigo' : 'Novo artigo',
      values: a || { active: true, date: QV.todayISO(), category: 'Saúde' },
      fields: [
        { name: 'title', label: 'Título', required: true },
        { name: 'category', label: 'Categoria', required: true, placeholder: 'Ex.: Saúde, Vacinação, Nutrição' },
        { name: 'date', label: 'Data de publicação', type: 'date', required: true },
        { name: 'excerpt', label: 'Resumo (aparece no cartão)', type: 'textarea', rows: 2, required: true },
        { name: 'content', label: 'Conteúdo completo', type: 'textarea', rows: 10, required: true, hint: 'use linhas em branco entre parágrafos' },
        { name: 'active', label: 'Publicação', type: 'checkbox', checkboxLabel: 'Publicar no site' },
        { name: 'image', label: 'Imagem de capa', type: 'image' }
      ],
      onSubmit: function (v) {
        Store.update(function (s) {
          if (a) Object.assign(a, v);
          else s.articles.push(Object.assign({ id: QV.uid('art') }, v));
        });
        QV.toast('Salvo', 'Artigo atualizado.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: IMAGENS E BANNERS
     ========================================================= */
  function viewImages() {
    const c = Store.get().config;
    const items = [
      { key: 'logo', title: 'Logotipo oficial', desc: 'Cabeçalho, rodapé, login e comprovante', value: c.logo.src, field: 'logo' },
      { key: 'hero', title: 'Banner principal (Hero)', desc: 'Foto da página inicial', value: c.hero.image, field: 'hero' },
      { key: 'clinic', title: 'Imagem “A Clínica”', desc: 'Seção institucional', value: c.clinic.image, field: 'clinic' },
      { key: 'atd', title: 'Banner “Atendimento Veterinário”', desc: 'Faixa verde com foto', value: c.banners.atendimento.image, field: 'atd' },
      { key: 'dicas', title: 'Banner “Dicas Pet”', desc: 'Faixa verde de dicas', value: c.banners.dicas.image, field: 'dicas' }
    ];

    return '<div class="admin-section">' +
      '<p class="sec-desc">Duas opções disponíveis em todas as imagens: <strong>1) enviar arquivo</strong> (JPG, JPEG, PNG ou WEBP convertido para Base64) ou <strong>2) usar uma URL</strong> de imagem já hospedada. Ambas exibem pré-visualização.</p>' +
      '<div class="img-grid">' + items.map(function (it) {
        return '<div class="img-card">' +
          '<div class="ic-preview">' + (it.value ? '<img src="' + QV.esc(it.value) + '" alt="' + QV.esc(it.title) + '">' : '<span>Sem imagem</span>') + '</div>' +
          '<div class="ic-body"><h5>' + QV.esc(it.title) + '</h5><p>' + QV.esc(it.desc) + '</p>' +
          '<button class="btn btn-outline btn-sm btn-block" data-img-edit="' + it.field + '">' + QV.icon('image') + ' Alterar imagem</button></div>' +
        '</div>';
      }).join('') + '</div>' +

      panel('Imagens dos produtos e do blog',
        '<span class="cell-sub">Fotos de produtos e capas de artigos são alteradas nas respectivas seções.</span>',
        '<div class="toolbar">' +
          '<button class="btn btn-outline btn-sm" data-goto="products">' + QV.icon('bag') + ' Gerenciar produtos</button>' +
          '<button class="btn btn-outline btn-sm" data-goto="blog">' + QV.icon('file') + ' Gerenciar artigos</button>' +
          '<button class="btn btn-outline btn-sm" data-goto="team">' + QV.icon('users') + ' Gerenciar equipe</button>' +
        '</div>');
  }

  function imageForm(kind) {
    const c = Store.get().config;
    const map = {
      logo: { title: 'Logotipo oficial', value: c.logo.src, alt: true },
      hero: { title: 'Banner principal (Hero)', value: c.hero.image },
      clinic: { title: 'Imagem “A Clínica”', value: c.clinic.image },
      atd: { title: 'Banner “Atendimento Veterinário”', value: c.banners.atendimento.image },
      dicas: { title: 'Banner “Dicas Pet”', value: c.banners.dicas.image }
    };
    const it = map[kind];
    openForm({
      title: 'Alterar imagem — ' + it.title,
      values: { image: it.value },
      fields: [{ name: 'image', label: 'Nova imagem', type: 'image', required: true }],
      onSubmit: function (v) {
        Store.update(function (s) {
          if (kind === 'logo') { s.config.logo.src = v.image; }
          if (kind === 'hero') s.config.hero.image = v.image;
          if (kind === 'clinic') s.config.clinic.image = v.image;
          if (kind === 'atd') s.config.banners.atendimento.image = v.image;
          if (kind === 'dicas') s.config.banners.dicas.image = v.image;
        });
        QV.toast('Imagem atualizada', 'A nova imagem já está no site.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: CONFIGURAÇÕES
     ========================================================= */
  function viewSettings() {
    const c = Store.get().config;
    const b = c.business;
    const pal = c.palette;

    const swatches = Object.keys(pal).map(function (k) {
      const names = { green: 'Verde principal', greenDark: 'Verde escuro', greenLight: 'Verde complementar', greenSoft: 'Verde suave', white: 'Branco', bg: 'Fundo geral', grayText: 'Cinza textos', text: 'Texto principal', border: 'Bordas', gold: 'Destaques' };
      return '<div style="display:flex;gap:10px;align-items:center;font-size:.86rem">' +
        '<span style="width:34px;height:34px;border-radius:9px;border:1px solid var(--border);background:' + pal[k] + '"></span>' +
        '<span><strong>' + (names[k] || k) + '</strong><br><span class="cell-sub">' + pal[k] + '</span></span></div>';
    }).join('');

    return '<div class="admin-section">' +
      panel('Dados da empresa',
        '<button class="btn btn-primary btn-sm" data-action="edit-business">' + QV.icon('edit') + ' Editar</button>',
        '<div class="order-summary">' +
          '<div class="os-row"><span>Razão social</span><strong>' + QV.esc(b.name) + '</strong></div>' +
          '<div class="os-row"><span>Endereço</span><strong>' + QV.esc(b.address) + '</strong></div>' +
          '<div class="os-row"><span>Telefone</span><strong>' + QV.esc(b.phone) + '</strong></div>' +
          '<div class="os-row"><span>WhatsApp</span><strong>' + QV.esc(b.whatsapp) + '</strong></div>' +
          '<div class="os-row"><span>Facebook</span><strong>' + QV.esc(b.facebook || '—') + '</strong></div>' +
          '<div class="os-row"><span>Instagram</span><strong>' + QV.esc(b.instagram || 'não configurado') + '</strong></div>' +
          '<div class="os-row"><span>Avaliações Google</span><strong>' + QV.esc(b.googleReviewUrl || '—') + '</strong></div>' +
          '<div class="os-row"><span>Chave PIX</span><strong>' + QV.esc(b.pixKey || 'não configurada') + '</strong></div>' +
        '</div>') +

      panel('Textos e banners',
        '<div class="toolbar">' +
          '<button class="btn btn-outline btn-sm" data-action="edit-hero">' + QV.icon('edit') + ' Banner principal</button>' +
          '<button class="btn btn-outline btn-sm" data-action="edit-clinic">' + QV.icon('edit') + ' A Clínica</button>' +
          '<button class="btn btn-outline btn-sm" data-action="edit-banner-atd">' + QV.icon('edit') + ' Banner atendimento</button>' +
          '<button class="btn btn-outline btn-sm" data-action="edit-banner-dicas">' + QV.icon('edit') + ' Banner dicas</button>' +
        '</div>', '<p class="sec-desc" style="margin:0">Altere títulos, textos, botões e destaques das principais seções do site.</p>') +

      panel('Paleta de cores oficial (apenas leitura)',
        '<span class="cell-sub">Variáveis CSS do design system</span>',
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px">' + swatches + '</div>') +
    '</div>';
  }

  function businessForm() {
    const b = Store.get().config.business;
    openForm({
      title: 'Dados da empresa',
      values: b,
      fields: [
        { name: 'name', label: 'Razão social / nome exibido', required: true },
        { name: 'shortName', label: 'Nome curto', required: true },
        { name: 'tagline', label: 'Linha de apoio' },
        { name: 'address', label: 'Endereço', required: true },
        { name: 'phone', label: 'Telefone exibido', required: true },
        { name: 'whatsapp', label: 'WhatsApp (só números com DDI)', required: true, hint: 'Ex.: 5514998781807' },
        { name: 'email', label: 'E-mail' },
        { name: 'facebook', label: 'Facebook' },
        { name: 'instagram', label: 'Instagram', hint: 'deixe vazio para ocultar o ícone' },
        { name: 'mapsUrl', label: 'Link do Google Maps' },
        { name: 'googleReviewUrl', label: 'Link das avaliações no Google' },
        { name: 'pixKey', label: 'Chave PIX', hint: 'e-mail, telefone, CPF/CNPJ ou chave aleatória — aparece no checkout e no comprovante' }
      ],
      validate: function (v) {
        if (QV.onlyDigits(v.whatsapp).length < 12) return 'Informe o WhatsApp com DDI e DDD (Ex.: 5514998781807).';
        return null;
      },
      onSubmit: function (v) {
        Store.update(function (s) { Object.assign(s.config.business, v); });
        QV.toast('Salvo', 'Dados da empresa atualizados.');
        refresh();
      }
    });
  }

  function heroForm() {
    const h = Store.get().config.hero;
    openForm({
      title: 'Banner principal (Hero)',
      values: h,
      fields: [
        { name: 'eyebrow', label: 'Chamada pequena (topo)' },
        { name: 'title', label: 'Título principal', required: true },
        { name: 'subtitle', label: 'Subtítulo', type: 'textarea', rows: 3, required: true },
        { name: 'floatTitle', label: 'Cartão flutuante — título' },
        { name: 'floatText', label: 'Cartão flutuante — texto' },
        { name: 'badges', label: 'Indicadores (um por linha: ícone | título | texto)', type: 'textarea', rows: 3,
          hint: 'stethoscope | Atendimento veterinário | Consultas com cuidado e atenção' }
      ],
      onSubmit: function (v) {
        const badges = String(v.badges || '').split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
          const p = l.split('|').map(function (x) { return x.trim(); });
          return { icon: p[0] || 'check', title: p[1] || '', text: p[2] || '' };
        });
        Store.update(function (s) {
          Object.assign(s.config.hero, {
            eyebrow: v.eyebrow, title: v.title, subtitle: v.subtitle,
            floatTitle: v.floatTitle, floatText: v.floatText, badges: badges
          });
        });
        QV.toast('Salvo', 'Banner principal atualizado.');
        refresh();
      }
    });
  }

  function clinicForm() {
    const c = Store.get().config.clinic;
    openForm({
      title: 'Seção “A Clínica”',
      values: { title: c.title, text: c.text, highlights: (c.highlights || []).join('\n') },
      fields: [
        { name: 'title', label: 'Título', required: true },
        { name: 'text', label: 'Texto', type: 'textarea', rows: 5, required: true },
        { name: 'highlights', label: 'Destaques (um por linha)', type: 'textarea', rows: 4 }
      ],
      onSubmit: function (v) {
        Store.update(function (s) {
          s.config.clinic.title = v.title;
          s.config.clinic.text = v.text;
          s.config.clinic.highlights = String(v.highlights || '').split('\n').filter(function (x) { return x.trim(); });
        });
        QV.toast('Salvo', 'Seção A Clínica atualizada.');
        refresh();
      }
    });
  }

  function bannerForm(which) {
    const b = Store.get().config.banners[which];
    const isAtd = which === 'atendimento';
    openForm({
      title: isAtd ? 'Banner “Atendimento Veterinário”' : 'Banner “Dicas Pet”',
      values: b,
      fields: [
        { name: 'title', label: 'Título', required: true },
        { name: 'text', label: 'Texto', type: 'textarea', rows: 3, required: true },
        isAtd
          ? { name: 'button', label: 'Texto do botão', required: true }
          : { name: 'button1', label: 'Texto do botão 1', required: true },
        !isAtd ? { name: 'button2', label: 'Texto do botão 2', required: true } : null
      ].filter(Boolean),
      onSubmit: function (v) {
        Store.update(function (s) { Object.assign(s.config.banners[which], v); });
        QV.toast('Salvo', 'Banner atualizado.');
        refresh();
      }
    });
  }

  /* =========================================================
     VIEW: BACKUP E RESTAURAÇÃO
     ========================================================= */
  let pendingImport = null;

  function viewBackup() {
    const s = Store.get();
    const counts = Store.SECTIONS.map(function (sec) {
      const v = s[sec.key];
      const n = Array.isArray(v) ? v.length + ' registro(s)'
        : (v && typeof v === 'object' ? Object.keys(v).length + ' itens de configuração' : '—');
      return '<li><strong>' + sec.label + '</strong>: ' + n + '</li>';
    }).join('');

    let importArea = '<p class="sec-desc" style="margin:0">Selecione um arquivo .json exportado anteriormente. O site valida a estrutura, mostra o resumo e pede confirmação antes de substituir os dados.</p>';

    if (pendingImport) {
      const chk = pendingImport.sections.map(function (sec) {
        return '<label><input type="checkbox" data-import-sec="' + sec.key + '" checked> ' + sec.label +
          ' <span class="cell-sub">(' + (pendingImport.summary[sec.key] !== undefined ? pendingImport.summary[sec.key] : '—') + ')</span></label>';
      }).join('');
      importArea =
        '<div class="import-summary">' +
          '<strong>Arquivo válido:</strong> ' + QV.esc(pendingImport.fileName) +
          (pendingImport.meta.exportedAt ? '<br>Exportado em: ' + QV.fmtDateTime(pendingImport.meta.exportedAt) : '') +
          '<ul>' + pendingImport.sections.map(function (sec) { return '<li>' + QV.esc(sec.label) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="check-list-import">' + chk + '</div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn-primary" data-action="import-all">Substituir TUDO pelo backup</button>' +
          '<button class="btn btn-outline" data-action="import-selected">Restaurar apenas as seções marcadas</button>' +
          '<button class="btn btn-ghost" data-action="import-cancel">Cancelar</button>' +
        '</div>';
    }

    return '<div class="admin-section">' +
      '<p class="sec-desc">O backup reúne <strong>tudo</strong> o que o site usa: configurações, paleta de cores, logotipo, banners, imagens em Base64, produtos, categorias, serviços, profissionais, avaliações, artigos, pedidos, agendamentos e regras da agenda. Use-o para levar o site de um dispositivo para outro.</p>' +

      '<div class="backup-actions">' +
        '<div class="backup-card">' +
          '<h4>Exportar backup</h4>' +
          '<p>Gera um arquivo <strong>.json</strong> com todas as seções acima, incluindo imagens enviadas ao navegador.</p>' +
          '<button class="btn btn-primary" data-action="export-backup">' + QV.icon('download') + ' EXPORTAR BACKUP JSON</button>' +
        '</div>' +
        '<div class="backup-card">' +
          '<h4>Importar backup</h4>' +
          '<p>Restaura os dados de outro computador/celível. O arquivo é validado antes de qualquer alteração.</p>' +
          '<label class="btn btn-outline" style="cursor:pointer">' + QV.icon('upload') + ' IMPORTAR BACKUP JSON' +
            '<input type="file" id="backup-file" accept="application/json,.json" hidden></label>' +
        '</div>' +
      '</div>' +

      '<div style="height:20px"></div>' +
      panel('Resumo dos dados atuais', '', '<ul style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px;font-size:.88rem">' + counts + '</ul>') +

      panel('Importação', '', importArea) +

      panel('Zona de risco',
        '<span class="cell-sub">Use apenas se quiser voltar ao estado inicial do site</span>',
        '<button class="btn btn-danger btn-sm" data-action="reset-site">' + QV.icon('refresh') + ' Restaurar dados padrão do site</button>') +
    '</div>';
  }

  function handleBackupFile(file) {
    if (!file) return;
    Store.readFile(file).then(function (json) {
      const res = Store.validateBackup(json);
      if (!res.ok) { QV.toast('Arquivo inválido', res.error, 'error'); return; }
      res.fileName = file.name;
      pendingImport = res;
      renderView();
      QV.toast('Backup reconhecido', 'Revise as seções e escolha como restaurar.');
    }).catch(function (err) {
      QV.toast('Erro ao ler arquivo', err.message, 'error');
    });
  }

  function doImport(mode) {
    if (!pendingImport) return;
    const selected = $$('[data-import-sec]').filter(function (i) { return i.checked; }).map(function (i) { return i.dataset.importSec; });

    if (mode === 'selected' && !selected.length) {
      QV.toast('Nenhuma seção marcada', 'Marque ao menos uma seção para restaurar.', 'warn');
      return;
    }

    QV.confirmAction(
      mode === 'all' ? 'Substituir todos os dados?' : 'Restaurar seções selecionadas?',
      mode === 'all'
        ? 'Todos os dados atuais serão substituídos pelos do arquivo. Recomendamos exportar um backup antes.'
        : 'As seções marcadas serão substituídas pelas do arquivo; as demais permanecem como estão.',
      'Restaurar'
    ).then(function (ok) {
      if (!ok) return;
      const n = Store.applyBackup(pendingImport.source, mode === 'all' ? 'all' : 'sections', selected);
      pendingImport = null;
      refresh();
      QV.toast('Restauração concluída', n + ' seção(ões) atualizada(s). O site já reflete os novos dados.');
    });
  }

  /* =========================================================
     BINDINGS POR VIEW
     ========================================================= */
  function bindView() {
    const box = $('#admin-content');

    // Navegação rápida
    $$('[data-goto]', box).forEach(function (b) {
      b.addEventListener('click', function () { navigate(b.dataset.goto); });
    });

    // Ações genéricas
    $$('[data-action]', box).forEach(function (b) {
      b.addEventListener('click', function () { handleAction(b.dataset.action); });
    });

    // Agenda
    $$('[data-agenda-tab]', box).forEach(function (b) {
      b.addEventListener('click', function () { agendaTab = b.dataset.agendaTab; renderView(); });
    });
    $$('[data-agenda-view]', box).forEach(function (b) {
      b.addEventListener('click', function () { agendaView = b.dataset.agendaView; renderView(); });
    });
    $$('[data-agenda-nav]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        const dir = b.dataset.agendaNav;
        if (dir === 'today') agendaDate = QV.todayISO();
        else {
          const step = agendaView === 'month' ? 30 : agendaView === 'week' ? 7 : 1;
          const d = new Date(agendaDate.slice(0, 4), Number(agendaDate.slice(5, 7)) - 1, Number(agendaDate.slice(8, 10)));
          d.setDate(d.getDate() + Number(dir) * step);
          agendaDate = QV.toISODate(d);
        }
        renderView();
      });
    });
    const proSel = $('[data-agenda-pro]', box);
    if (proSel) proSel.addEventListener('change', function () { agendaProFilter = this.value; renderView(); });

    $$('[data-day-open]', box).forEach(function (c) {
      c.addEventListener('click', function (e) {
        if (e.target.closest('[data-appt-open]')) return;
        agendaDate = c.dataset.dayOpen; agendaView = 'day'; agendaTab = 'calendar'; renderView();
      });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); }
      });
    });

    $$('[data-appt-open]', box).forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openAppointment(b.dataset.apptOpen); });
    });

    // Busca de produtos
    const ps = $('#prod-admin-search', box);
    if (ps) ps.addEventListener('input', QV.debounce(function () {
      productFilter = ps.value;
      renderView();
      const el = $('#prod-admin-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }, 300));

    // Alterações de status (pedidos)
    $$('[data-order-status]', box).forEach(function (sel) {
      sel.addEventListener('change', function () {
        const id = sel.dataset.orderStatus;
        Store.update(function (s) {
          const o = s.orders.find(function (x) { return x.id === id; });
          if (o) o.status = sel.value;
        });
        Agenda.log('Pedido atualizado', id + ' → ' + sel.value);
        QV.toast('Status atualizado', 'Pedido marcado como ' + sel.options[sel.selectedIndex].text + '.');
        refresh();
      });
    });

    // Botões de linha
    bindRowButtons(box);

    // Importação de backup
    const bf = $('#backup-file', box);
    if (bf) bf.addEventListener('change', function () { handleBackupFile(bf.files[0]); bf.value = ''; });
  }

  function bindRowButtons(box) {
    const map = [
      ['data-prod-edit', productForm], ['data-cat-edit', categoryForm],
      ['data-srv-edit', serviceForm], ['data-pro-edit', professionalForm],
      ['data-rev-edit', reviewForm], ['data-art-edit', articleForm],
      ['data-order-open', openOrder]
    ];
    map.forEach(function (pair) {
      $$('[' + pair[0] + ']', box).forEach(function (b) {
        b.addEventListener('click', function () { pair[1](b.getAttribute(pair[0])); });
      });
    });

    // Exclusões
    const dels = [
      ['data-prod-del', 'products', 'produto'],
      ['data-cat-del', 'categories', 'categoria'],
      ['data-srv-del', 'services', 'serviço'],
      ['data-pro-del', 'professionals', 'profissional'],
      ['data-rev-del', 'reviews', 'avaliação'],
      ['data-art-del', 'articles', 'artigo'],
      ['data-block-del', null, 'bloqueio']
    ];
    dels.forEach(function (d) {
      $$('[' + d[0] + ']', box).forEach(function (b) {
        b.addEventListener('click', function () {
          const id = b.getAttribute(d[0]);
          QV.confirmAction('Excluir ' + d[2] + '?', 'Esta ação não pode ser desfeita.', 'Excluir').then(function (ok) {
            if (!ok) return;
            Store.update(function (s) {
              if (d[1]) s[d[1]] = s[d[1]].filter(function (x) { return x.id !== id; });
              else s.agenda.blocks = s.agenda.blocks.filter(function (x) { return x.id !== id; });
            });
            QV.toast('Excluído', d[2].charAt(0).toUpperCase() + d[2].slice(1) + ' removido.');
            QV.closeAllModals();
            refresh();
          });
        });
      });
    });

    // WhatsApp de pedidos
    $$('[data-order-wa]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        const o = (Store.get().orders || []).find(function (x) { return x.id === b.dataset.orderWa; });
        if (o) window.open(QV.waLink(Store.get().config.business.whatsapp, Cart.orderMessage(o)), '_blank', 'noopener');
      });
    });

    // Alterar imagem
    $$('[data-img-edit]', box).forEach(function (b) {
      b.addEventListener('click', function () { imageForm(b.dataset.imgEdit); });
    });
  }

  /* ---------- Ações dos botões ---------- */
  function handleAction(action) {
    switch (action) {
      case 'new-appointment': newAppointment(); break;
      case 'new-product': productForm(null); break;
      case 'new-category': categoryForm(null); break;
      case 'new-service': serviceForm(null); break;
      case 'new-professional': professionalForm(null); break;
      case 'new-review': reviewForm(null); break;
      case 'new-article': articleForm(null); break;
      case 'export-backup': Store.exportBackup(); break;
      case 'import-all': doImport('all'); break;
      case 'import-selected': doImport('selected'); break;
      case 'import-cancel': pendingImport = null; renderView(); break;
      case 'edit-business': businessForm(); break;
      case 'edit-hero': heroForm(); break;
      case 'edit-clinic': clinicForm(); break;
      case 'edit-banner-atd': bannerForm('atendimento'); break;
      case 'edit-banner-dicas': bannerForm('dicas'); break;
      case 'save-agenda-config': saveAgendaConfig(); break;
      case 'save-hours': saveHours(); break;
      case 'add-block': addBlock(); break;
      case 'reset-site': resetSite(); break;
    }
  }

  function saveAgendaConfig() {
    const dur = Number($('#cfg-duration').value) || 30;
    const lead = Number($('#cfg-lead').value) || 0;
    const adv = Number($('#cfg-advance').value) || 60;
    const lunchOn = $('#cfg-lunch-on').checked;
    const ls = $('#cfg-lunch-start').value;
    const le = $('#cfg-lunch-end').value;

    if (lunchOn && ls && le && QV.hhmmToMinutes(le) <= QV.hhmmToMinutes(ls)) {
      QV.toast('Intervalo inválido', 'O fim do almoço deve ser depois do início.', 'error');
      return;
    }

    Store.update(function (s) {
      s.agenda.slotDuration = Math.max(5, dur);
      s.agenda.minLeadHours = Math.max(0, lead);
      s.agenda.maxAdvanceDays = Math.max(1, adv);
      s.agenda.lunch = { enabled: lunchOn, start: ls, end: le };
    });
    Agenda.log('Configuração da agenda', 'Duração ' + dur + 'min · antecedência ' + lead + 'h · até ' + adv + ' dias');
    QV.toast('Salvo', 'Regras da agenda atualizadas.');
    refresh();
  }

  function saveHours() {
    const hours = Store.get().config.business.hours;
    let changed = 0;
    hours.forEach(function (h, i) {
      const open = $('[data-hours-open="' + i + '"]');
      const close = $('[data-hours-close="' + i + '"]');
      const closed = $('[data-hours-closed="' + i + '"]');
      if (!open || !close || !closed) return;
      h.closed = closed.checked;
      h.open = h.closed ? '' : open.value;
      h.close = h.closed ? '' : close.value;
      changed++;
    });
    Store.update(function (s) { s.config.business.hours = hours; });
    Agenda.log('Horários de atendimento', changed + ' dia(s) atualizado(s)');
    QV.toast('Salvo', 'Horários de funcionamento atualizados.');
    refresh();
  }

  function addBlock() {
    const date = $('#blk-date').value;
    const start = $('#blk-start').value;
    const end = $('#blk-end').value;
    const reason = $('#blk-reason').value.trim() || 'Bloqueio manual';
    const whole = $('#blk-wholeday').checked;

    if (!date) { QV.toast('Data obrigatória', 'Escolha a data do bloqueio.', 'error'); return; }
    if (!whole && (!start || !end)) { QV.toast('Horários obrigatórios', 'Informe início e fim ou marque o dia inteiro.', 'error'); return; }
    if (!whole && QV.hhmmToMinutes(end) <= QV.hhmmToMinutes(start)) {
      QV.toast('Período inválido', 'O fim deve ser depois do início.', 'error'); return;
    }

    Store.update(function (s) {
      s.agenda.blocks.push({
        id: QV.uid('blk'), date: date,
        startTime: whole ? '' : start, endTime: whole ? '' : end,
        reason: reason, createdAt: Date.now()
      });
    });
    Agenda.log('Horário bloqueado', QV.fmtDate(date) + (whole ? ' (dia inteiro)' : ' ' + start + '–' + end) + ' — ' + reason);
    QV.toast('Bloqueio criado', 'Os horários ficarão ocultos no site.');
    refresh();
  }

  function resetSite() {
    QV.confirmAction('Restaurar dados padrão?',
      'TUDO o que foi cadastrado (produtos, artigos, agenda, pedidos, imagens enviadas) será apagado e o site voltará ao estado inicial. Exporte um backup antes.',
      'Restaurar tudo').then(function (ok) {
      if (!ok) return;
      Store.reset();
      pendingImport = null;
      refresh();
      QV.toast('Site restaurado', 'Os dados padrão foram carregados.');
    });
  }

  /* =========================================================
     EVENTOS GLOBAIS DO PAINEL
     ========================================================= */
  function bindGlobal() {
    $('#login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const u = e.target.user.value.trim();
      const p = e.target.pass.value;
      const err = $('#login-error');
      if (u === ADMIN_USER && p === ADMIN_PASS) {
        err.hidden = true;
        sessionStorage.setItem(SESSION_KEY, '1');
        e.target.reset();
        showShell();
        QV.toast('Bem-vindo', 'Você entrou no painel administrativo.');
      } else {
        err.hidden = false;
        e.target.user.classList.add('invalid');
        e.target.pass.classList.add('invalid');
      }
    });

    $('#login-back').addEventListener('click', close);
    $('#admin-logout').addEventListener('click', logout);
    $('#admin-view-site').addEventListener('click', function (e) { e.preventDefault(); close(); });
    $('#sidebar-toggle').addEventListener('click', function () {
      $('#admin-sidebar').classList.toggle('open');
    });

    $('#admin-nav').addEventListener('click', function (e) {
      const b = e.target.closest('[data-view]');
      if (b) navigate(b.dataset.view);
    });

    $('#notif-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      const p = $('#notif-panel');
      p.hidden = !p.hidden;
      if (!p.hidden) renderNotifications();
    });
    $('#notif-panel').addEventListener('click', function (e) {
      const item = e.target.closest('[data-notif]');
      if (item && this._items) {
        const it = this._items[Number(item.dataset.notif)];
        if (it && it.go) it.go();
        this.hidden = true;
      }
      e.stopPropagation();
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.notif-wrap')) $('#notif-panel').hidden = true;
    });

    // Delegação: status de agendamento e edição (modais dinâmicos)
    document.addEventListener('click', function (e) {
      const st = e.target.closest('[data-appt-status]');
      if (st) {
        const parts = st.dataset.apptStatus.split('|');
        setAppointmentStatus(parts[0], parts[1]);
        return;
      }
      const ed = e.target.closest('[data-appt-edit]');
      if (ed) { QV.closeAllModals(); editAppointment(ed.dataset.apptEdit); return; }

      const od = e.target.closest('[data-order-del]');
      if (od) {
        const id = od.dataset.orderDel;
        QV.confirmAction('Excluir pedido?', 'Esta ação não pode ser desfeita.', 'Excluir').then(function (ok) {
          if (!ok) return;
          Store.update(function (s) { s.orders = s.orders.filter(function (x) { return x.id !== id; }); });
          QV.closeAllModals();
          refresh();
          QV.toast('Excluído', 'Pedido removido.');
        });
      }
    });

    // Mudança de estado vinda de qualquer lugar
    document.addEventListener('qv:state', function () {
      if (!$('#admin-shell').hidden) renderView();
      refreshBadge();
    });

    // ESC fecha o painel
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#admin-app').hidden && !document.querySelector('.modal:not([hidden])')) {
        close();
      }
    });
  }

  /* =========================================================
     INICIALIZAÇÃO
     ========================================================= */
  function init() {
    bindGlobal();
    refreshBadge();
  }

  global.Admin = { open, close, init, refreshBadge, navigate };

})(window);
