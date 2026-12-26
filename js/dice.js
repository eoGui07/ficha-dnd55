window.Dice = (() => {
  function randInt(max) {
    return Math.floor(Math.random() * max) + 1;
  }

  // Interpreta fórmulas como "1d8 + 1d6 + 4", "2d4 + 2", "1d6 - 1"
  function parseFormula(formula) {
    const clean = String(formula || '1d4').replace(/\s+/g, '');
    const tokens = clean.match(/[+-]?[^+-]+/g) || ['1d4'];
    const parts = [];

    tokens.forEach(tok => {
      const diceMatch = tok.match(/^([+-]?)(\d*)d(\d+)$/i);
      if (diceMatch) {
        const sign = diceMatch[1] === '-' ? -1 : 1;
        const count = Math.max(1, Math.min(100, parseInt(diceMatch[2], 10) || 1));
        const sides = Math.max(2, Math.min(1000, parseInt(diceMatch[3], 10) || 6));
        parts.push({ type: 'dice', sign, count, sides });
      } else if (/^[+-]?\d+$/.test(tok)) {
        const val = parseInt(tok, 10);
        if (val !== 0) parts.push({ type: 'mod', value: val });
      }
    });

    if (parts.length === 0) {
      parts.push({ type: 'dice', sign: 1, count: 1, sides: 6 });
    }
    return parts;
  }

  function formatParts(parts, crit = false) {
    return parts.map((p, idx) => {
      if (p.type === 'dice') {
        const count = (crit && p.sign > 0) ? p.count * 2 : p.count;
        const prefix = idx === 0 ? (p.sign < 0 ? '-' : '') : (p.sign < 0 ? ' - ' : ' + ');
        return `${prefix}${count}d${p.sides}`;
      } else {
        const abs = Math.abs(p.value);
        const prefix = idx === 0 ? (p.value < 0 ? '-' : '') : (p.value < 0 ? ' - ' : ' + ');
        return `${prefix}${abs}`;
      }
    }).join('');
  }

  function evaluateFormula(formula, crit = false) {
    const parts = parseFormula(formula);
    let total = 0;
    const chunks = [];

    parts.forEach((p, idx) => {
      if (p.type === 'dice') {
        const count = (crit && p.sign > 0) ? p.count * 2 : p.count;
        const rolls = [];
        for (let i = 0; i < count; i++) rolls.push(randInt(p.sides));
        const sum = rolls.reduce((a, b) => a + b, 0);
        total += p.sign * sum;
        const prefix = idx === 0 ? (p.sign < 0 ? '-' : '') : (p.sign < 0 ? ' - ' : ' + ');
        chunks.push(`${prefix}[${rolls.join(', ')}]`);
      } else {
        total += p.value;
        const prefix = idx === 0 ? (p.value < 0 ? '-' : '') : (p.value < 0 ? ' - ' : ' + ');
        chunks.push(`${prefix}${Math.abs(p.value)}`);
      }
    });

    return {
      total,
      breakdown: chunks.join(''),
      displayFormula: formatParts(parts, crit),
      normalFormula: formatParts(parts, false),
      critFormula: formatParts(parts, true)
    };
  }

  // ==================== MODAL DE ROLAGEM D20 ====================

  function rollD20({ title = 'Teste d20', bonus = 0, detail = '', mode = 'normal', forceMode = null }) {
    const diceMode = forceMode || StorageAPI.getDiceMode();
    const b = Number(bonus) || 0;
    const bonusStr = b === 0 ? '' : ` ${DND55.formatMod(b)}`;

    let html = '';

    if (diceMode === 'physical') {
      const diceLabel = mode === 'adv'
        ? '2d20 (pegue o MAIOR)'
        : mode === 'dis'
          ? '2d20 (pegue o MENOR)'
          : '1d20';

      html = `
        <div class="roll-big-result">
          <div class="subtitle" style="margin-bottom:4px;">MODO DADO FÍSICO — ROLE NA MESA:</div>
          <div class="roll-formula-box">${diceLabel}${bonusStr}</div>
          ${detail ? `<div class="roll-detail">${AppUtils.esc(detail)}</div>` : ''}
        </div>

        <div class="card" style="padding:10px 12px;">
          <label style="display:block; font-size:12px; color:var(--text-muted); margin-bottom:6px;">
            Soma rápida (opcional): quanto caiu no d20 físico?
          </label>
          <div class="row">
            <input id="phys-d20-input" type="number" min="1" max="20" class="input" placeholder="1 a 20">
            <div id="phys-d20-total" class="bonus-pill" style="min-width:90px; padding:10px;">Total: —</div>
          </div>
        </div>
      `;
    } else {
      const r1 = randInt(20);
      const r2 = mode !== 'normal' ? randInt(20) : null;
      const chosen = mode === 'adv' ? Math.max(r1, r2) : mode === 'dis' ? Math.min(r1, r2) : r1;
      const total = chosen + b;
      const isCrit = chosen === 20;
      const isFumble = chosen === 1;

      const rollText = r2 !== null
        ? `[${r1}, ${r2}] → <strong>${chosen}</strong>${bonusStr}`
        : `[<strong>${chosen}</strong>]${bonusStr}`;

      StorageAPI.addRollHistory({
        title,
        formula: `${mode === 'adv' ? '2d20↑' : mode === 'dis' ? '2d20↓' : '1d20'}${bonusStr}`,
        result: total,
        detail: r2 !== null ? `Dados: ${r1}, ${r2} (usou ${chosen})` : `d20: ${chosen}`
      });

      html = `
        <div class="roll-big-result">
          <div class="roll-big-number ${isCrit ? 'crit' : isFumble ? 'fumble' : ''}">${total}</div>
          <div style="font-size:15px; margin-top:4px;">${rollText}</div>
          ${isCrit ? `<div class="tag green" style="margin-top:8px;">✨ 20 NATURAL!</div>` : ''}
          ${isFumble ? `<div class="tag red" style="margin-top:8px;">💀 1 NATURAL!</div>` : ''}
          ${detail ? `<div class="roll-detail">${AppUtils.esc(detail)}</div>` : ''}
        </div>
      `;
    }

    html += `
      <div class="row" style="gap:6px; margin-bottom:10px;">
        <button class="btn btn-sm ${mode === 'normal' ? 'btn-gold' : 'btn-secondary'}" id="r-mode-normal">Normal</button>
        <button class="btn btn-sm ${mode === 'adv' ? 'btn-green' : 'btn-secondary'}" id="r-mode-adv">Vantagem</button>
        <button class="btn btn-sm ${mode === 'dis' ? 'btn-danger' : 'btn-secondary'}" id="r-mode-dis">Desvantagem</button>
      </div>

      <div class="row" style="gap:8px;">
        ${diceMode === 'digital' ? `
          <button class="btn btn-primary" id="r-reroll">🎲 Rolar de Novo</button>
          <button class="btn btn-secondary" id="r-switch-mode">📋 Ver Fórmula</button>
        ` : `
          <button class="btn btn-primary" id="r-switch-mode">🎲 Rolar no App</button>
        `}
      </div>
    `;

    App.openRollModal(title, html, () => {
      const physInp = document.getElementById('phys-d20-input');
      const physOut = document.getElementById('phys-d20-total');
      if (physInp && physOut) {
        physInp.oninput = () => {
          const val = parseInt(physInp.value, 10);
          physOut.textContent = isNaN(val) ? 'Total: —' : `Total: ${val + b}`;
        };
      }

      document.getElementById('r-mode-normal').onclick = () => rollD20({ title, bonus, detail, mode: 'normal', forceMode: diceMode });
      document.getElementById('r-mode-adv').onclick = () => rollD20({ title, bonus, detail, mode: 'adv', forceMode: diceMode });
      document.getElementById('r-mode-dis').onclick = () => rollD20({ title, bonus, detail, mode: 'dis', forceMode: diceMode });

      const rerollBtn = document.getElementById('r-reroll');
      if (rerollBtn) rerollBtn.onclick = () => rollD20({ title, bonus, detail, mode, forceMode: 'digital' });

      document.getElementById('r-switch-mode').onclick = () => {
        rollD20({ title, bonus, detail, mode, forceMode: diceMode === 'digital' ? 'physical' : 'digital' });
      };
    });
  }

  // ==================== MODAL DE ROLAGEM DE FÓRMULA (DANO / CURA / LIVRE) ====================

  function rollExpression({ title = 'Rolagem', formula = '1d6', detail = '', allowCrit = false, crit = false, forceMode = null }) {
    const diceMode = forceMode || StorageAPI.getDiceMode();
    const res = evaluateFormula(formula, crit);

    let html = '';

    if (diceMode === 'physical') {
      html = `
        <div class="roll-big-result">
          <div class="subtitle" style="margin-bottom:4px;">MODO DADO FÍSICO — ROLE NA MESA:</div>
          <div class="roll-formula-box">${AppUtils.esc(res.displayFormula)}</div>
          ${crit ? `<div class="tag green" style="margin-top:6px;">💥 CRÍTICO (Dados Dobrados)</div>` : ''}
          ${detail ? `<div class="roll-detail">${AppUtils.esc(detail)}</div>` : ''}
        </div>
      `;
    } else {
      StorageAPI.addRollHistory({
        title: crit ? `${title} (Crítico)` : title,
        formula: res.displayFormula,
        result: res.total,
        detail: res.breakdown
      });

      html = `
        <div class="roll-big-result">
          <div class="roll-big-number ${crit ? 'crit' : ''}">${res.total}</div>
          <div style="font-size:15px; margin-top:4px;">${AppUtils.esc(res.displayFormula)}</div>
          <div class="roll-detail">${AppUtils.esc(res.breakdown)}</div>
          ${crit ? `<div class="tag green" style="margin-top:8px;">💥 DANO CRÍTICO (Dados Dobrados)</div>` : ''}
          ${detail ? `<div class="roll-detail">${AppUtils.esc(detail)}</div>` : ''}
        </div>
      `;
    }

    html += `
      ${allowCrit ? `
        <button class="btn btn-sm btn-block ${crit ? 'btn-green' : 'btn-gold'}" id="rx-crit" style="margin-bottom:10px;">
          ${crit ? '✓ Crítico Ativo (Voltar ao Normal)' : '💥 Aplicar Crítico (Dobrar Dados)'}
        </button>
      ` : ''}

      <div class="row" style="gap:8px;">
        ${diceMode === 'digital' ? `
          <button class="btn btn-primary" id="rx-reroll">🎲 Rolar de Novo</button>
          <button class="btn btn-secondary" id="rx-switch">📋 Ver Fórmula</button>
        ` : `
          <button class="btn btn-primary" id="rx-switch">🎲 Rolar no App</button>
        `}
      </div>
    `;

    App.openRollModal(title, html, () => {
      const critBtn = document.getElementById('rx-crit');
      if (critBtn) {
        critBtn.onclick = () => rollExpression({ title, formula, detail, allowCrit, crit: !crit, forceMode: diceMode });
      }
      const rerollBtn = document.getElementById('rx-reroll');
      if (rerollBtn) {
        rerollBtn.onclick = () => rollExpression({ title, formula, detail, allowCrit, crit, forceMode: 'digital' });
      }
      document.getElementById('rx-switch').onclick = () => {
        rollExpression({ title, formula, detail, allowCrit, crit, forceMode: diceMode === 'digital' ? 'physical' : 'digital' });
      };
    });
  }

  // ==================== ABA 4: ROLADOR LIVRE & HISTÓRICO ====================

  function renderTab(el) {
    const mode = StorageAPI.getDiceMode();
    const history = StorageAPI.getRollHistory();

    el.innerHTML = `
      <div class="card" style="border-color:${mode === 'physical' ? 'var(--blue)' : 'var(--gold)'};">
        <div class="card-header" style="margin-bottom:6px;">
          <div>
            <h3>Modo Atual: ${mode === 'physical' ? '📋 Dado Físico' : '🎲 Rolagem Digital'}</h3>
            <p class="subtitle">
              ${mode === 'physical'
                ? 'Ao tocar em perícias ou ataques na ficha, o app mostra a fórmula exata para você rolar na mesa.'
                : 'Ao tocar em perícias ou ataques na ficha, o app rola automaticamente e soma seus bônus.'}
            </p>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm btn-block" id="dice-tab-toggle-mode">
          Trocar para ${mode === 'physical' ? '🎲 Rolagem Digital' : '📋 Modo Dado Físico'}
        </button>
      </div>

      <div class="section-title">Rolagem Rápida</div>
      <div class="dice-grid">
        ${[4, 6, 8, 10, 12, 20, 100].map(d => `<button class="die-btn quick-die" data-sides="${d}">d${d}</button>`).join('')}
        <button class="die-btn" id="quick-d20-adv" style="color:var(--gold); font-size:13px;">2d20<br>Vant.</button>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px;">Fórmula Personalizada</h3>
        <div class="row" style="margin-bottom:10px;">
          <div class="form-group" style="margin:0;">
            <label>Qtd</label>
            <input id="custom-qty" type="number" min="1" max="50" class="input" value="1">
          </div>
          <div class="form-group" style="margin:0;">
            <label>Dado</label>
            <select id="custom-die">
              ${[4, 6, 8, 10, 12, 20, 100].map(d => `<option value="${d}" ${d === 20 ? 'selected' : ''}>d${d}</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="margin:0;">
            <label>Bônus</label>
            <input id="custom-mod" type="number" class="input" value="0">
          </div>
        </div>
        <button class="btn btn-primary btn-block" id="btn-roll-builder" style="margin-bottom:12px;">🎲 Rolar Combinação</button>

        <div class="form-group" style="margin-bottom:0;">
          <label>Ou digite qualquer fórmula (ex: 2d6 + 1d4 + 3)</label>
          <div class="row">
            <input id="custom-free-formula" class="input" placeholder="Ex: 3d6 + 4">
            <button class="btn btn-gold" id="btn-roll-free" style="flex:0 0 90px;">Rolar</button>
          </div>
        </div>
      </div>

      <div class="card-header" style="margin-top:16px;">
        <div class="section-title" style="margin:0;">Histórico de Rolagens</div>
        ${history.length ? `<button class="btn btn-ghost btn-sm" id="btn-clear-history">Limpar</button>` : ''}
      </div>

      ${history.length === 0 ? `
        <div class="card"><p class="subtitle">Nenhuma rolagem digital registrada ainda.</p></div>
      ` : history.map(h => `
        <div class="list-row">
          <div>
            <strong>${AppUtils.esc(h.title)}</strong>
            <div class="subtitle">${AppUtils.esc(h.formula)} • ${AppUtils.esc(h.detail || '')} (${h.time || ''})</div>
          </div>
          <span class="bonus-pill">${h.result}</span>
        </div>
      `).join('')}
    `;

    document.getElementById('dice-tab-toggle-mode').onclick = () => {
      App.toggleDiceMode();
    };

    el.querySelectorAll('.quick-die').forEach(btn => {
      btn.onclick = () => {
        const s = Number(btn.dataset.sides);
        if (s === 20) {
          rollD20({ title: 'Rolagem Livre (d20)', bonus: 0, forceMode: 'digital' });
        } else {
          rollExpression({ title: `Rolagem Livre (d${s})`, formula: `1d${s}`, forceMode: 'digital' });
        }
        renderTab(el);
      };
    });

    document.getElementById('quick-d20-adv').onclick = () => {
      rollD20({ title: 'Rolagem Livre (Vantagem)', bonus: 0, mode: 'adv', forceMode: 'digital' });
      renderTab(el);
    };

    document.getElementById('btn-roll-builder').onclick = () => {
      const q = Math.max(1, Number(document.getElementById('custom-qty').value) || 1);
      const d = Number(document.getElementById('custom-die').value) || 20;
      const m = Number(document.getElementById('custom-mod').value) || 0;
      const formula = m === 0 ? `${q}d${d}` : `${q}d${d} ${DND55.formatMod(m)}`;
      rollExpression({ title: `Rolagem (${formula})`, formula, forceMode: 'digital' });
      renderTab(el);
    };

    document.getElementById('btn-roll-free').onclick = () => {
      const f = document.getElementById('custom-free-formula').value.trim();
      if (!f) return AppUtils.toast('Digite uma fórmula, como 2d6 + 3.');
      rollExpression({ title: `Fórmula (${f})`, formula: f, forceMode: 'digital' });
      renderTab(el);
    };

    const clearBtn = document.getElementById('btn-clear-history');
    if (clearBtn) {
      clearBtn.onclick = () => {
        StorageAPI.clearRollHistory();
        renderTab(el);
      };
    }
  }

  return {
    rollD20,
    rollExpression,
    renderTab
  };
})();
