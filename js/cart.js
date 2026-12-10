/* =========================================================
   QUALITY VET BOTUCATU — cart.js
   Carrinho de compras, finalização via WhatsApp,
   troco e comprovante visual do pedido
   ========================================================= */
(function (global) {
  'use strict';

  const CART_KEY = 'qv_cart_v1';
  let cart = [];

  function load() {
    try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { cart = []; }
    if (!Array.isArray(cart)) cart = [];
  }
  function persist() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} }

  function find(id) { return cart.find(function (i) { return i.id === id; }); }
  function count() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function subtotal() { return cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0); }

  function add(product) {
    if (!product || product.available === false) {
      QV.toast('Produto indisponível', 'Este produto não está disponível no momento.', 'warn');
      return false;
    }
    const item = find(product.id);
    if (item) item.qty += 1;
    else cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.promoPrice || product.price) || Number(product.price) || 0,
      listPrice: Number(product.price) || 0,
      image: product.image || '',
      qty: 1
    });
    persist(); render(); flashCart();
    QV.toast('Adicionado ao carrinho', product.name);
    return true;
  }

  function setQty(id, qty) {
    const item = find(id);
    if (!item) return;
    qty = Number(qty);
    if (qty <= 0) return remove(id);
    item.qty = Math.min(qty, 999);
    persist(); render();
  }

  function remove(id) {
    cart = cart.filter(function (i) { return i.id !== id; });
    persist(); render();
  }

  function clear() { cart = []; persist(); render(); }

  function flashCart() {
    const btn = QV.$('#cart-btn');
    if (!btn) return;
    btn.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }],
      { duration: 340, easing: 'ease-out' }
    );
  }

  /* ---------------- Renderização ---------------- */
  function renderHeaderCount() {
    const el = QV.$('#cart-count');
    if (!el) return;
    const n = count();
    el.textContent = n > 99 ? '99+' : n;
    el.hidden = n === 0;
  }

  function render() {
    renderHeaderCount();
    if (!QV.$('#modal-cart').hidden) renderCartModal();
  }

  function renderCartModal() {
    const box = QV.$('#cart-items');
    const foot = QV.$('#cart-footer');
    if (!box) return;

    if (!cart.length) {
      box.innerHTML = '<div class="cart-empty">' + QV.icon('cart') +
        '<h4>Seu carrinho está vazio</h4><p>Adicione produtos para montar o seu pedido.</p>' +
        '<button class="btn btn-outline" data-close>Continuar comprando</button></div>';
      foot.innerHTML = '';
      QV.hydrateIcons(box);
      return;
    }

    box.innerHTML = cart.map(function (i) {
      return '<div class="cart-item">' +
        (i.image
          ? '<img src="' + QV.esc(i.image) + '" alt="' + QV.esc(i.name) + '">'
          : '<div style="width:74px;height:74px;border-radius:14px;background:var(--green-soft)"></div>') +
        '<div>' +
          '<h4>' + QV.esc(i.name) + '</h4>' +
          '<span class="ci-price">' + QV.brl(i.price) + '</span>' +
          '<div class="qty-control">' +
            '<button type="button" data-qty-dec="' + i.id + '" aria-label="Diminuir">−</button>' +
            '<span>' + i.qty + '</span>' +
            '<button type="button" data-qty-inc="' + i.id + '" aria-label="Aumentar">+</button>' +
          '</div>' +
          '<button type="button" class="ci-remove" data-remove="' + i.id + '">Remover</button>' +
        '</div>' +
        '<div class="ci-line">' + QV.brl(i.price * i.qty) + '</div>' +
      '</div>';
    }).join('');

    foot.innerHTML =
      '<div class="cart-totals">' +
        '<div class="row"><span>Subtotal (' + count() + ' item(ns))</span><span>' + QV.brl(subtotal()) + '</span></div>' +
        '<div class="row"><span>Entrega</span><span>Combinada no WhatsApp</span></div>' +
        '<div class="row total"><span>Total</span><span>' + QV.brl(subtotal()) + '</span></div>' +
      '</div>' +
      '<div class="cart-actions">' +
        '<button class="btn btn-primary btn-lg btn-block" id="go-checkout">Finalizar Pedido</button>' +
        '<button class="btn btn-ghost btn-block" data-close>Continuar comprando</button>' +
      '</div>';
  }

  function openCart() {
    renderCartModal();
    QV.openModal('modal-cart');
  }

  /* ---------------- Checkout ---------------- */
  function renderSummary() {
    const box = QV.$('#checkout-summary');
    if (!box) return;
    box.innerHTML =
      cart.map(function (i) {
        return '<div class="os-row"><span>' + i.qty + '× ' + QV.esc(i.name) + '</span><span>' + QV.brl(i.price * i.qty) + '</span></div>';
      }).join('') +
      '<div class="os-row total"><span>Total</span><span>' + QV.brl(subtotal()) + '</span></div>';
  }

  function openCheckout() {
    if (!cart.length) { QV.toast('Carrinho vazio', 'Adicione ao menos um produto.', 'warn'); return; }
    renderSummary();
    QV.closeModal('modal-cart');
    QV.openModal('modal-checkout');
    updateChange();
  }

  function updateChange() {
    const form = QV.$('#checkout-form');
    if (!form) return;
    const payment = (form.querySelector('input[name=payment]:checked') || {}).value || 'Dinheiro';
    const isMoney = payment === 'Dinheiro';
    const isPix = payment === 'PIX';
    QV.$('#co-change-field').hidden = !isMoney;

    // Bloco de instruções do PIX
    const pixField = QV.$('#co-pix-field');
    if (pixField) {
      pixField.hidden = !isPix;
      if (isPix) {
        const key = Store.get().config.business.pixKey || '';
        QV.$('#co-pix-info').innerHTML = key
          ? '<span>Realize o pagamento na chave abaixo e envie o comprovante pelo WhatsApp. O pedido será confirmado pela nossa equipe.</span>' +
            '<span class="pix-key">' + QV.esc(key) + '</span>' +
            '<span class="pix-actions"><button type="button" class="btn btn-outline btn-sm" data-copy-pix="' + QV.esc(key) + '">Copiar chave PIX</button></span>'
          : '<span>Após finalizar, enviaremos a <strong>chave PIX (ou QR Code)</strong> no WhatsApp junto com o seu pedido. Confirme o pagamento na mesma conversa.</span>';
      }
    }

    const info = QV.$('#co-change-info');
    const input = QV.$('#co-change-for');
    if (!isMoney) { info.textContent = ''; info.hidden = true; input.value = ''; return; }

    const total = subtotal();
    const given = parseFloat(input.value);
    if (input.value === '' || isNaN(given)) {
      info.hidden = false;
      info.className = 'change-info';
      info.textContent = 'Total do pedido: ' + QV.brl(total) + '. Informe o valor entregue para calcular o troco.';
      return;
    }
    const change = given - total;
    info.hidden = false;
    if (change < 0) {
      info.className = 'change-info negative';
      info.textContent = 'Valor insuficiente: faltam ' + QV.brl(Math.abs(change)) + ' para completar o pedido. O troco não pode ser negativo.';
    } else {
      info.className = 'change-info';
      info.textContent = 'Troco a devolver: ' + QV.brl(change);
    }
  }

  function submitOrder(e) {
    e.preventDefault();
    const form = e.target;
    const err = QV.$('#co-error');
    err.hidden = true;

    // NB: form.name devolve o atributo name do <form>, por isso usamos elements[]
    const name = form.elements.namedItem('name').value.trim();
    const phone = form.phone.value.trim();
    const fulfillment = form.fulfillment.value;
    const address = form.address.value.trim();
    const payment = (form.querySelector('input[name=payment]:checked') || {}).value || 'Dinheiro';
    const notes = form.notes.value.trim();
    const changeForRaw = form.changeFor.value;

    if (name.length < 3) return showError('Informe seu nome completo.');
    if (QV.onlyDigits(phone).length < 10) return showError('Informe um telefone válido com DDD.');
    if (fulfillment === 'delivery' && address.length < 8) return showError('Informe o endereço completo para entrega.');

    const total = subtotal();
    let changeFor = null, change = null;
    if (payment === 'Dinheiro' && changeForRaw !== '') {
      changeFor = parseFloat(changeForRaw);
      if (isNaN(changeFor)) return showError('Informe um valor válido para o troco.');
      change = changeFor - total;
      if (change < 0) {
        return showError('O valor informado para troco é menor que o total do pedido (' + QV.brl(total) + '). Ajuste o valor.');
      }
    }

    const order = {
      id: QV.uid('ord'),
      number: Agenda.newOrderNumber(),
      createdAt: Date.now(),
      customer: { name: name, phone: phone, address: fulfillment === 'delivery' ? address : '', fulfillment: fulfillment, notes: notes },
      items: cart.map(function (i) { return { id: i.id, name: i.name, price: i.price, qty: i.qty }; }),
      payment: payment,
      changeFor: changeFor,
      change: change,
      total: total,
      status: 'novo'
    };

    Store.update(function (s) { s.orders.unshift(order); });
    if (global.Admin && Admin.refreshBadge) Admin.refreshBadge();

    QV.closeModal('modal-checkout');
    showReceipt(order);
    clear();

    const link = QV.waLink(Store.get().config.business.whatsapp, orderMessage(order));
    setTimeout(function () { window.open(link, '_blank', 'noopener'); }, 450);

    form.reset();
    QV.$('#co-address-field').hidden = true;
    updateChange();
  }

  function showError(msg) {
    const err = QV.$('#co-error');
    err.textContent = msg;
    err.hidden = false;
    err.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function copyPix(text) {
    function done() { QV.toast('Copiado', 'Chave PIX copiada para a área de transferência.'); }
    function fallback() {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done();
        else QV.toast('Não foi possível copiar', 'Selecione e copie a chave manualmente.', 'warn');
      } catch (e) {
        QV.toast('Não foi possível copiar', 'Selecione e copie a chave manualmente.', 'warn');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ---------------- Mensagem de pedido no WhatsApp ---------------- */
  function orderMessage(o) {
    const b = Store.get().config.business;
    const lines = [];
    lines.push('*NOVO PEDIDO — ' + (b.shortName || 'Quality Vet Botucatu').toUpperCase() + '*');
    lines.push('Pedido: *' + o.number + '*');
    lines.push('Data: ' + QV.fmtDate(new Date(o.createdAt).toISOString().slice(0, 10)) + ' às ' + QV.fmtTime(o.createdAt));
    lines.push('');
    lines.push('*Cliente:* ' + o.customer.name);
    lines.push('*Telefone:* ' + o.customer.phone);
    lines.push('*Recebimento:* ' + (o.customer.fulfillment === 'delivery' ? 'Entrega — ' + o.customer.address : 'Retirada no consultório'));
    lines.push('');
    lines.push('*Itens:*');
    o.items.forEach(function (i) {
      lines.push('• ' + i.qty + 'x ' + i.name + ' — ' + QV.brl(i.price * i.qty));
    });
    lines.push('');
    lines.push('*Pagamento:* ' + o.payment);
    if (o.payment === 'PIX') {
      lines.push(b.pixKey ? '*Chave PIX:* ' + b.pixKey : '*PIX:* aguardando a chave/QR Code da equipe');
      lines.push('_Cliente será orientado a enviar o comprovante após o pagamento._');
    }
    if (o.payment === 'Dinheiro' && o.changeFor !== null) {
      lines.push('*Troco para:* ' + QV.brl(o.changeFor));
      lines.push('*Troco:* ' + QV.brl(o.change));
    }
    lines.push('*TOTAL:* ' + QV.brl(o.total));
    if (o.customer.notes) { lines.push(''); lines.push('*Observações:* ' + o.customer.notes); }
    lines.push('');
    lines.push('_Pedido realizado pelo site — aguardando confirmação da equipe._');
    return lines.join('\n');
  }

  /* ---------------- Comprovante ---------------- */
  function showReceipt(o) {
    const b = Store.get().config.business;
    const logo = Store.get().config.logo.src;
    const when = QV.fmtDateTime(o.createdAt);

    const html =
      '<div class="receipt-head">' +
        '<img src="' + QV.esc(logo) + '" alt="Logotipo Quality Vet Botucatu">' +
        '<div class="rh-text"><strong>' + QV.esc(b.shortName) + '</strong>' +
          QV.esc(b.address) + '<br>' + QV.esc(b.phone) + '</div>' +
      '</div>' +
      '<div class="receipt-body">' +
        '<div class="receipt-meta">' +
          '<div><small>Número do pedido</small><strong>' + QV.esc(o.number) + '</strong></div>' +
          '<div><small>Data e horário</small><strong>' + when + '</strong></div>' +
          '<div><small>Cliente</small><strong>' + QV.esc(o.customer.name) + '</strong></div>' +
          '<div><small>Telefone</small><strong>' + QV.esc(o.customer.phone) + '</strong></div>' +
          '<div><small>Recebimento</small><strong>' + (o.customer.fulfillment === 'delivery' ? 'Entrega' : 'Retirada no consultório') + '</strong></div>' +
          '<div><small>Pagamento</small><strong>' + QV.esc(o.payment) + '</strong></div>' +
        '</div>' +
        '<table class="receipt-table">' +
          '<thead><tr><th>Item</th><th class="num">Qtd</th><th class="num">Unitário</th><th class="num">Total</th></tr></thead>' +
          '<tbody>' +
            o.items.map(function (i) {
              return '<tr><td>' + QV.esc(i.name) + '</td><td class="num">' + i.qty + '</td><td class="num">' + QV.brl(i.price) + '</td><td class="num">' + QV.brl(i.price * i.qty) + '</td></tr>';
            }).join('') +
          '</tbody>' +
        '</table>' +
        '<div class="receipt-total"><span>TOTAL</span><span>' + QV.brl(o.total) + '</span></div>' +
        '<div class="receipt-notes">' +
          (o.customer.fulfillment === 'delivery' ? '<div><strong>Endereço de entrega:</strong> ' + QV.esc(o.customer.address) + '</div>' : '') +
          (o.payment === 'Dinheiro' && o.changeFor !== null
            ? '<div><strong>Troco para:</strong> ' + QV.brl(o.changeFor) + ' &nbsp;•&nbsp; <strong>Troco:</strong> ' + QV.brl(o.change) + '</div>' : '') +
          (o.payment === 'PIX'
            ? '<div class="receipt-pix"><strong>Pagamento via PIX</strong>' +
                (b.pixKey
                  ? '<span class="pix-key">' + QV.esc(b.pixKey) + '</span>' +
                    '<span class="no-print"><button type="button" class="btn btn-outline btn-sm" data-copy-pix="' + QV.esc(b.pixKey) + '">Copiar chave PIX</button></span>'
                  : '<div>A chave PIX (ou QR Code) será enviada pela equipe no WhatsApp.</div>') +
                '<div>Envie o comprovante pelo WhatsApp para confirmar o pedido.</div></div>' : '') +
          (o.customer.notes ? '<div><strong>Observações:</strong> ' + QV.esc(o.customer.notes) + '</div>' : '') +
        '</div>' +
      '</div>';

    QV.$('#receipt-content').innerHTML = html;
    QV.openModal('modal-receipt');
  }

  /* ---------------- Eventos ---------------- */
  function init() {
    load();
    renderHeaderCount();

    QV.$('#cart-btn').addEventListener('click', openCart);

    // Interações dentro do carrinho
    QV.$('#modal-cart').addEventListener('click', function (e) {
      const dec = e.target.closest('[data-qty-dec]');
      const inc = e.target.closest('[data-qty-inc]');
      const rm = e.target.closest('[data-remove]');
      const go = e.target.closest('#go-checkout');
      if (dec) setQty(dec.dataset.qtyDec, (find(dec.dataset.qtyDec) || {}).qty - 1);
      if (inc) setQty(inc.dataset.qtyInc, (find(inc.dataset.qtyInc) || {}).qty + 1);
      if (rm) remove(rm.dataset.remove);
      if (go) openCheckout();
    });

    // Checkout
    const form = QV.$('#checkout-form');
    form.addEventListener('submit', submitOrder);
    form.querySelector('#co-fulfillment').addEventListener('change', function () {
      const isDelivery = this.value === 'delivery';
      QV.$('#co-address-field').hidden = !isDelivery;
      const addr = form.address;
      addr.required = isDelivery;
      if (!isDelivery) addr.value = '';
    });
    form.querySelectorAll('input[name=payment]').forEach(function (r) {
      r.addEventListener('change', updateChange);
    });
    QV.$('#co-change-for').addEventListener('input', QV.debounce(updateChange, 180));
    QV.$('#co-back').addEventListener('click', function () {
      QV.closeModal('modal-checkout');
      openCart();
    });

    // Comprovante
    QV.$('#receipt-print').addEventListener('click', function () { window.print(); });

    // Copiar chave PIX (checkout e comprovante)
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-copy-pix]');
      if (!btn) return;
      copyPix(btn.dataset.copyPix);
    });

    // Máscara de telefone
    [QV.$('#checkout-form').phone].forEach(function (el) {
      el.addEventListener('input', function () { el.value = QV.maskPhone(el.value); });
    });

    // Produtos dinâmicos (delegação na grade)
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-add-cart]');
      if (btn) {
        const id = btn.dataset.addCart;
        const p = (Store.get().products || []).find(function (x) { return x.id === id; });
        if (p) add(p);
      }
    });
  }

  global.Cart = {
    init, load, add, setQty, remove, clear, count, subtotal,
    openCart, openCheckout, showReceipt, orderMessage
  };

})(window);
