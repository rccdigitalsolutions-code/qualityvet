/* =========================================================
   QUALITY VET BOTUCATU — agenda.js
   Motor de agendamento: horários disponíveis, bloqueios,
   conflitos, regras de antecedência e protocolos
   ========================================================= */
(function (global) {
  'use strict';

  const DAY_NAMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

  function cfg() { return Store.get().config; }
  function ag() { return Store.get().agenda; }

  /* ---------- Horário de funcionamento do dia ---------- */
  function hoursFor(dateISO) {
    const d = parseISO(dateISO);
    if (!d) return null;
    const item = (cfg().business.hours || [])[d.getDay()];
    if (!item || item.closed || !item.open || !item.close) return null;
    return { open: item.open, close: item.close, day: item.day };
  }

  function parseISO(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const p = iso.split('-');
    const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d) ? null : d;
  }

  /* ---------- Bloqueios ---------- */
  function blocksFor(dateISO) {
    return (ag().blocks || []).filter(function (b) { return b.date === dateISO; });
  }

  function isDayClosed(dateISO) {
    if (!hoursFor(dateISO)) return true;
    return blocksFor(dateISO).some(function (b) { return !b.startTime && !b.endTime; });
  }

  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && bStart < aEnd;
  }

  /* ---------- Ocupação por agendamentos confirmados ---------- */
  function appointmentsOn(dateISO) {
    return (Store.get().appointments || []).filter(function (a) {
      return a.date === dateISO && a.status !== 'cancelled';
    });
  }

  function confirmedAt(dateISO, minutes, professionalId, ignoreId) {
    const dur = Number(ag().slotDuration) || 30;
    return appointmentsOn(dateISO).filter(function (a) {
      if (a.status !== 'confirmed') return false;
      if (ignoreId && a.id === ignoreId) return false;
      const start = QV.hhmmToMinutes(a.time);
      const end = start + (Number(a.duration) || dur);
      if (!overlaps(minutes, minutes + dur, start, end)) return false;
      if (!professionalId) return false;
      if (!a.professionalId) return false;
      return a.professionalId === professionalId;
    });
  }

  /** Existe conflito de horário para o profissional? */
  function hasConflict(dateISO, time, professionalId, ignoreId) {
    if (!professionalId) return false;
    return confirmedAt(dateISO, QV.hhmmToMinutes(time), professionalId, ignoreId).length > 0;
  }

  /* ---------- Regras de data/hora ---------- */
  function dateRules(dateISO, time) {
    const rules = ag();
    const now = new Date();
    const today = QV.toISODate(now);

    if (dateISO < today) return { ok: false, reason: 'Data no passado' };
    if (dateISO > QV.toISODate(new Date(now.getTime() + (Number(rules.maxAdvanceDays) || 60) * 86400000))) {
      return { ok: false, reason: 'Muito longe no tempo' };
    }
    if (!hoursFor(dateISO)) return { ok: false, reason: 'Dia fechado' };
    if (isDayClosed(dateISO)) return { ok: false, reason: 'Período bloqueado' };

    if (time) {
      const startMin = QV.hhmmToMinutes(time);
      const dur = Number(rules.slotDuration) || 30;
      const endMin = startMin + dur;

      // Horário de almoço
      if (rules.lunch && rules.lunch.enabled && rules.lunch.start && rules.lunch.end) {
        if (overlaps(startMin, endMin, QV.hhmmToMinutes(rules.lunch.start), QV.hhmmToMinutes(rules.lunch.end))) {
          return { ok: false, reason: 'Horário de almoço' };
        }
      }

      // Bloqueios manuais
      const blocked = blocksFor(dateISO).some(function (b) {
        if (!b.startTime || !b.endTime) return false;
        if (b.professionalId && professionalId && b.professionalId !== professionalId) return false;
        return overlaps(startMin, endMin, QV.hhmmToMinutes(b.startTime), QV.hhmmToMinutes(b.endTime));
      });
      if (blocked) return { ok: false, reason: 'Horário bloqueado' };

      // Antecedência mínima
      if (dateISO === today) {
        const minTime = now.getTime() + (Number(rules.minLeadHours) || 0) * 3600000;
        const slotDate = parseISO(dateISO);
        slotDate.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
        if (slotDate.getTime() < minTime) return { ok: false, reason: 'Antecedência mínima' };
      }
    }
    return { ok: true };
  }

  /* ---------- Geração de horários ---------- */
  /**
   * Retorna os horários do dia.
   * @param {string} dateISO
   * @param {string} [professionalId] - se informado, ocupa horários confirmados desse profissional
   * @param {object} [opts] - { includeUnavailable:true } lista todos com motivo
   */
  function slots(dateISO, professionalId, opts) {
    opts = opts || {};
    const hrs = hoursFor(dateISO);
    const out = [];
    if (!hrs) return out;

    const dur = Number(ag().slotDuration) || 30;
    const start = QV.hhmmToMinutes(hrs.open);
    const end = QV.hhmmToMinutes(hrs.close);
    const rulesOk = dateRules(dateISO, null);

    // Profissionais ativos (para ocultar horários totalmente ocupados)
    const pros = (Store.get().professionals || []).filter(function (p) { return p.active !== false; });

    for (let m = start; m + dur <= end; m += dur) {
      const time = QV.minutesToHHMM(m);
      let available = true;
      let reason = '';

      if (!rulesOk.ok) { available = false; reason = rulesOk.reason; }
      else {
        const r = dateRules(dateISO, time);
        if (!r.ok) { available = false; reason = r.reason; }
        else if (professionalId && confirmedAt(dateISO, m, professionalId).length) {
          available = false; reason = 'Ocupado';
        } else if (!professionalId && pros.length) {
          const allBusy = pros.every(function (p) { return confirmedAt(dateISO, m, p.id).length > 0; });
          if (allBusy) { available = false; reason = 'Ocupado'; }
        }
      }
      if (available || opts.includeUnavailable) out.push({ time: time, minutes: m, available: available, reason: reason });
    }
    return out;
  }

  /** Apenas horários livres */
  function freeSlots(dateISO, professionalId) {
    return slots(dateISO, professionalId).filter(function (s) { return s.available; });
  }

  /** Validação completa de uma solicitação */
  function validate(dateISO, time, professionalId) {
    if (!dateISO || !/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return { ok: false, error: 'Informe uma data válida.' };
    if (!time) return { ok: false, error: 'Escolha um horário disponível.' };

    const rules = dateRules(dateISO, time);
    if (!rules.ok) {
      const map = {
        'Data no passado': 'Datas no passado não podem ser agendadas.',
        'Muito longe no tempo': 'Escolha uma data dentro do período permitido pelo consultório.',
        'Dia fechado': 'O consultório não atende neste dia. Confira os horários de funcionamento.',
        'Período bloqueado': 'Este dia está bloqueado. Escolha outra data.',
        'Horário de almoço': 'Este horário está no intervalo de almoço.',
        'Horário bloqueado': 'Este horário está bloqueado. Escolha outro.',
        'Antecedência mínima': 'Agende com pelo menos a antecedência mínima informada pela clínica.'
      };
      return { ok: false, error: map[rules.reason] || 'Horário indisponível.' };
    }

    if (professionalId && hasConflict(dateISO, time, professionalId)) {
      return { ok: false, error: 'Este horário já está ocupado para o profissional escolhido. Selecione outro.' };
    }
    return { ok: true };
  }

  /* ---------- Próximo horário disponível ---------- */
  function nextAvailable(professionalId, maxDays) {
    const today = QV.todayISO();
    const limit = maxDays || 30;
    for (let i = 0; i < limit; i++) {
      const d = new Date(Date.now() + i * 86400000);
      const iso = QV.toISODate(d);
      const free = freeSlots(iso, professionalId);
      if (free.length) return { date: iso, time: free[0].time };
    }
    return null;
  }

  /* ---------- Protocolo ---------- */
  function newProtocol() {
    const appts = Store.get().appointments || [];
    const today = QV.todayISO();
    const seq = appts.filter(function (a) {
      return a.createdAt && QV.toISODate(new Date(a.createdAt)) === today;
    }).length + 1;
    const d = parseISO(today);
    return 'QV-' + String(d.getFullYear()).slice(2) + QV.pad(d.getMonth() + 1) + QV.pad(d.getDate()) + '-' + QV.pad(seq);
  }

  function newOrderNumber() {
    const orders = Store.get().orders || [];
    const nums = orders
      .map(function (o) { return parseInt(String(o.number || '').replace(/\D/g, ''), 10); })
      .filter(function (n) { return !isNaN(n); });
    const next = (nums.length ? Math.max.apply(null, nums) : 0) + 1;
    return 'PV-' + String(next).padStart(4, '0');
  }

  /* ---------- Histórico ---------- */
  function log(action, details) {
    const agd = ag();
    agd.history = agd.history || [];
    agd.history.unshift({
      id: QV.uid('h'), at: Date.now(), action: action, details: details || ''
    });
    agd.history = agd.history.slice(0, 300);
    Store.save();
  }

  /* ---------- Métricas ---------- */
  function stats() {
    const all = Store.get().appointments || [];
    const today = QV.todayISO();
    return {
      total: all.length,
      pending: all.filter(function (a) { return a.status === 'pending'; }).length,
      today: all.filter(function (a) { return a.date === today && a.status !== 'cancelled'; }).length,
      confirmed: all.filter(function (a) { return a.status === 'confirmed'; }).length,
      completed: all.filter(function (a) { return a.status === 'completed'; }).length,
      cancelled: all.filter(function (a) { return a.status === 'cancelled'; }).length
    };
  }

  global.Agenda = {
    DAY_NAMES, hoursFor, isDayClosed, blocksFor, slots, freeSlots,
    hasConflict, validate, dateRules, nextAvailable,
    newProtocol, newOrderNumber, log, stats, appointmentsOn
  };

})(window);
