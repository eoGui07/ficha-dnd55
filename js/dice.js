window.Dice = (() => {
  function parseFormula(formula) {
    const clean = String(formula || '1d4').replace(/\s+/g, '');
    const tokens = clean.match(/[+-]?[^+-]+/g) || ['1d4'];
    const diceTerms = [];
    let flatBonus = 0;

    tokens.forEach(tok => {
      const sign = tok.startsWith('-') ? -1 : 1;
      const body = tok.replace(/^[+-]/, '');
      const m = body.match(/^(\d*)d(\d+)$/i);
      if (m) {
        const count = Math.max(1, parseInt(m[1] || '1', 10));
        const sides = Math.max(2, parseInt(m[2], 10));
        diceTerms.push({ sign, count, sides });
      } else {
        const num = parseInt(body, 10);
        if (!isNaN(num)) flatBonus += sign * num;
      }
    });

    return { diceTerms, flatBonus };
  }

  function formatDamageFormula(diceFormula, extraBonus = 0, isCrit = false) {
    const { diceTerms, flatBonus } = parseFormula(diceFormula);
    const totalBonus = flatBonus + (Number(extraBonus) || 0);
    const parts = [];

    diceTerms.forEach((t, idx) => {
      const qty = isCrit ? t.count * 2 : t.count;
      const termStr = `${qty}d${t.sides}`;
      if (idx === 0) parts.push(t.sign < 0 ? `-${termStr}` : termStr);
      else parts.push(t.sign < 0 ? `- ${termStr}` : `+ ${termStr}`);
    });

    if (totalBonus !== 0 || parts.length === 0) {
      if (parts.length === 0) parts.push(String(totalBonus));
      else parts.push(totalBonus > 0 ? `+ ${totalBonus}` : `- ${Math.abs(totalBonus)}`);
    }

    return parts.join(' ');
  }

  function executeDamageRoll(diceFormula, extraBonus = 0, isCrit = false) {
    const { diceTerms, flatBonus } = parseFormula(diceFormula);
    const totalBonus = flatBonus + (Number(extraBonus) || 0);
    let sum = totalBonus;
    const groups = [];

    diceTerms.forEach(t => {
      const qty = isCrit ? t.count * 2 : t.count;
      const rolls = [];
      for (let i = 0; i < qty; i++) {
        const r = Math.floor(Math.random() * t.sides) + 1;
        rolls.push(r);
        sum += t.sign * r;
      }
      groups.push({
        label: `${t.sign < 0 ? '-' : ''}${qty}d${t.sides}`,
        rolls
      });
    });

    return {
      total: sum,
      groups,
      bonus: totalBonus,
      formula: formatDamageFormula(diceFormula, extraBonus, isCrit)
    };
  }

  function rollSingleD20(modifier = 0, advMode = 'normal') {
    const r1 = Math.floor(Math.random() * 20) + 1;
    const r2 = advMode === 'normal' ? null : Math.floor(Math.random() * 20) + 1;
    let chosen = r1;
    if (advMode === 'adv') chosen = Math.max(r1, r2);
    if (advMode === 'dis') chosen = Math.min(r1, r2);
    const mod = Number(modifier) || 0;
    return { r1, r2, chosen, mod, total: chosen + mod, advMode };
  }

  // ==================== MODAL: ROLAGEM DE D20 ====================

  function rollD20(opts) {
    const {
      title = 'Teste de d20',
      modifier = 0,
      subtitle = '',
      isAttack = false,
      damageConfig = null,
      note = '',
      initialMode = 'normal'
    } = opts || {};

    let advMode = initialMode;
    let currentRoll = null;

    function renderModal() {
      const isPhysical = StorageAPI.getDiceMode() === 'physical';
      const mod = Number(modifier) || 0;
      const modStr = DND55.formatMod(mod);
      const baseFormula = mod === 0 ? '1d20' : `1d20 ${modStr}`;

      const advButtons = `
        <div class="row" style="margin-bottom:12px;">
          <button type="button" class="btn btn-sm ${advMode === 'dis' ? 'btn-danger' : 'btn-secondary'} d20-mode" data-m="dis">Desvantagem</button>
          <button type="button" class="btn btn-sm ${advMode === 'normal' ? 'btn-gold' : 'btn-secondary'} d20-mode" data-m="normal">Normal</button>
          <button type="button" class="btn btn-sm ${advMode === 'adv' ? 'btn-primary' : 'btn-secondary'} d20-mode" data-m="adv">Vantagem</button>
        </div>
      `;

      let contentHtml = '';

      if (isPhysical) {
        const diceLabel = advMode === 'adv'
          ? '2d20 (pegue o MAIOR)'
          : advMode === 'dis'
            ? '2d20 (pegue o MENOR)'
            : '1d20';
        const physFormula = mod === 0 ? diceLabel : `${diceLabel} ${modStr}`;

        contentHtml = `
          ${subtitle ? `<p class="subtitle" style="margin-bottom:8px;">${AppUtils.esc(subtitle)}</p>` : ''}
          ${advButtons}
          <div class="card" style="text-align:center; padding:18px; border-color:var(--gold);">
            <p class="subtitle" style="margin-bottom:6px;">Role no seu dado físico:</p>
            <div style="font-size:26px; font-weight:800; color:var(--gold);">${AppUtils.esc(physFormula)}</div>
            <p class="subtitle" style="margin-top:8px;">Bônus total: <strong>${modStr}</strong></p>
            ${note ? `<p class="subtitle" style="margin-top:8px; color:var(--gold);">${AppUtils.esc(note)}</p>` : ''}
          </div>
          ${isAttack && damageConfig ? `
            <div style="display:flex; flex-direction:column; gap:8px; margin-top:12px;">
              <button type="button" id="btn-goto-dmg" class="btn btn-primary btn-block">
                🩸 Acertei → Ver Dano (${AppUtils.esc(formatDamageFormula(damageConfig.diceFormula, damageConfig.bonus, false))})
              </button>
              <button type="button" id="btn-goto-crit" class="btn btn-gold btn-block">
                💥 Tirei 20 (Crítico)! → Dano Crítico (${AppUtils.esc(formatDamageFormula(damageConfig.diceFormula, damageConfig.bonus, true))})
              </button>
            </div>
          ` : ''}
        `;
      } else {
        if (!currentRoll) {
          currentRoll = rollSingleD20(mod, advMode);
          StorageAPI.addRollHistory({
            title,
            formula: `${baseFormula}${advMode === 'adv' ? ' (Vant)' : advMode === 'dis' ? ' (Desv)' : ''}`,
            detail: currentRoll.r2 !== null ? `d20 [${currentRoll.r1}, ${currentRoll.r2}] → ${currentRoll.chosen} ${modStr}` : `d20 [${currentRoll.chosen}] ${modStr}`,
            total: currentRoll.total,
            crit: isAttack && currentRoll.chosen === 20
          });
        }

        const isNat20 = currentRoll.chosen === 20;
        const isNat1 = currentRoll.chosen === 1;
        const isCritHit = isAttack && isNat20;
        const isFumble = isAttack && isNat1;

        const accentColor = isNat20 ? 'var(--gold)' : isNat1 ? 'var(--danger, #e5484d)' : 'var(--text, #fff)';
        const detailText = currentRoll.r2 !== null
          ? `Dados: [${currentRoll.r1}, ${currentRoll.r2}] → usou <strong>${currentRoll.chosen}</strong> ${mod !== 0 ? modStr : ''}`
          : `Dado: <strong>${currentRoll.chosen}</strong> ${mod !== 0 ? modStr : ''}`;

        let badgeHtml = '';
        if (isCritHit) {
          badgeHtml = `<div style="margin-top:8px; padding:6px 10px; border-radius:8px; background:rgba(212,175,55,0.18); border:1px solid var(--gold); color:var(--gold); font-weight:700;">💥 ACERTO CRÍTICO! (20 Natural — dados de dano dobrados)</div>`;
        } else if (isFumble) {
          badgeHtml = `<div style="margin-top:8px; padding:6px 10px; border-radius:8px; background:rgba(229,72,77,0.18); border:1px solid #e5484d; color:#ff7b7b; font-weight:700;">💀 Erro Crítico (1 Natural)</div>`;
        } else if (isNat20) {
          badgeHtml = `<div style="margin-top:6px;"><span class="tag gold">✨ 20 Natural</span></div>`;
        } else if (isNat1) {
          badgeHtml = `<div style="margin-top:6px;"><span class="tag red">1 Natural</span></div>`;
        }

        contentHtml = `
          ${subtitle ? `<p class="subtitle" style="margin-bottom:8px;">${AppUtils.esc(subtitle)}</p>` : ''}
          ${advButtons}
          <div class="card" style="text-align:center; padding:18px; ${isCritHit ? 'border-color:var(--gold);' : ''}">
            <div style="font-size:46px; font-weight:800; line-height:1.1; color:${accentColor};">${currentRoll.total}</div>
            <p class="subtitle" style="margin-top:8px;">${detailText}</p>
            ${badgeHtml}
            ${note ? `<p class="subtitle" style="margin-top:8px; color:var(--gold);">${AppUtils.esc(note)}</p>` : ''}
          </div>

          ${isAttack && damageConfig ? `
            <div style="display:flex; flex-direction:column; gap:8px; margin-top:10px;">
              ${isCritHit ? `
                <button type="button" id="btn-goto-crit" class="btn btn-gold btn-block">
                  💥 Rolar Dano Crítico (${AppUtils.esc(formatDamageFormula(damageConfig.diceFormula, damageConfig.bonus, true))})
                </button>
              ` : `
                <button type="button" id="btn-goto-dmg" class="btn btn-primary btn-block">
                  🩸 Rolar Dano (${AppUtils.esc(formatDamageFormula(damageConfig.diceFormula, damageConfig.bonus, false))})
                </button>
                <button type="button" id="btn-goto-crit" class="btn btn-secondary btn-sm btn-block">
                  💥 Rolar como Crítico (${AppUtils.esc(formatDamageFormula(damageConfig.diceFormula, damageConfig.bonus, true))})
                </button>
              `}
            </div>
          ` : ''}

          <button type="button" id="btn-reroll-d20" class="btn btn-secondary btn-block" style="margin-top:10px;">🔄 Rolar Novamente</button>
        `;
      }

      App.openRollModal(title, contentHtml, () => {
        document.querySelectorAll('.d20-mode').forEach(btn => {
          btn.onclick = () => {
            advMode = btn.dataset.m;
            currentRoll = null;
            renderModal();
          };
        });

        const reroll = document.getElementById('btn-reroll-d20');
        if (reroll) {
          reroll.onclick = () => {
            currentRoll = null;
            renderModal();
          };
        }

        const dmgBtn = document.getElementById('btn-goto-dmg');
        if (dmgBtn && damageConfig) {
          dmgBtn.onclick = () => rollDamage({ ...damageConfig, isCrit: false });
        }

        const critBtn = document.getElementById('btn-goto-crit');
        if (critBtn && damageConfig) {
          critBtn.onclick = () => rollDamage({ ...damageConfig, isCrit: true });
        }
      });
    }

    renderModal();
  }

  // ==================== MODAL: ROLAGEM DE DANO ====================

  function rollDamage(opts) {
    const {
      title = 'Dano',
      diceFormula = '1d4',
      bonus = 0,
      damageType = '',
      isCrit: initialCrit = false,
      subtitle = '',
      note = ''
    } = opts || {};

    let isCrit = Boolean(initialCrit);
    let currentRoll = null;

    function renderModal() {
      const isPhysical = StorageAPI.getDiceMode() === 'physical';
      const formulaStr = formatDamageFormula(diceFormula, bonus, isCrit);

      const critToggle = `
        <label class="check-item" style="margin-bottom:12px; ${isCrit ? 'border-color:var(--gold);' : ''}">
          <input type="checkbox" id="cb-dmg-crit" ${isCrit ? 'checked' : ''}>
          <div>
            <strong>💥 Acerto Crítico (dobra todos os dados)</strong>
            <div class="subtitle">Modificadores fixos não são dobrados.</div>
          </div>
        </label>
      `;

      let contentHtml = '';
      if (isPhysical) {
        contentHtml = `
          ${subtitle ? `<p class="subtitle" style="margin-bottom:8px;">${AppUtils.esc(subtitle)}</p>` : ''}
          ${critToggle}
          <div class="card" style="text-align:center; padding:18px; ${isCrit ? 'border-color:var(--gold);' : ''}">
            <p class="subtitle" style="margin-bottom:6px;">Role no seu dado físico:</p>
            <div style="font-size:26px; font-weight:800; color:var(--gold);">${AppUtils.esc(formulaStr)}</div>
            ${damageType ? `<p style="margin-top:6px;"><span class="tag">${AppUtils.esc(damageType)}</span></p>` : ''}
            ${note ? `<p class="subtitle" style="margin-top:8px;">${AppUtils.esc(note)}</p>` : ''}
          </div>
        `;
      } else {
        if (!currentRoll) {
          currentRoll = executeDamageRoll(diceFormula, bonus, isCrit);
          StorageAPI.addRollHistory({
            title: isCrit ? `${title} (CRÍTICO)` : title,
            formula: currentRoll.formula,
            detail: currentRoll.groups.map(g => `${g.label} [${g.rolls.join(', ')}]`).join(' + ') + (currentRoll.bonus ? ` ${DND55.formatMod(currentRoll.bonus)}` : ''),
            total: currentRoll.total,
            crit: isCrit
          });
        }

        const breakdown = currentRoll.groups
          .map(g => `${g.label} [${g.rolls.join(', ')}]`)
          .join(' + ') + (currentRoll.bonus !== 0 ? ` ${DND55.formatMod(currentRoll.bonus)}` : '');

        contentHtml = `
          ${subtitle ? `<p class="subtitle" style="margin-bottom:8px;">${AppUtils.esc(subtitle)}</p>` : ''}
          ${critToggle}
          <div class="card" style="text-align:center; padding:18px; ${isCrit ? 'border-color:var(--gold);' : ''}">
            ${isCrit ? '<div style="color:var(--gold); font-weight:700; margin-bottom:4px;">💥 DANO CRÍTICO</div>' : ''}
            <div style="font-size:46px; font-weight:800; line-height:1.1; color:${isCrit ? 'var(--gold)' : 'var(--text, #fff)'};">${currentRoll.total}</div>
            ${damageType ? `<p style="margin-top:6px;"><span class="tag">${AppUtils.esc(damageType)}</span></p>` : ''}
            <p class="subtitle" style="margin-top:8px;">${AppUtils.esc(breakdown)}</p>
            ${note ? `<p class="subtitle" style="margin-top:6px;">${AppUtils.esc(note)}</p>` : ''}
          </div>
          <button type="button" id="btn-reroll-dmg" class="btn btn-secondary btn-block" style="margin-top:10px;">🔄 Rolar Dano Novamente</button>
        `;
      }

      App.openRollModal(title, contentHtml, () => {
        const cb = document.getElementById('cb-dmg-crit');
        if (cb) {
          cb.onchange = () => {
            isCrit = cb.checked;
            currentRoll = null;
            renderModal();
          };
        }
        const reroll = document.getElementById('btn-reroll-dmg');
        if (reroll) {
          reroll.onclick = () => {
            currentRoll = null;
            renderModal();
          };
        }
      });
    }

    renderModal();
  }

  // ==================== MODAL: ATAQUE DUPLO (2 ARMAS) ====================

  function rollDualAttack({ char, mainWeapon, offWeapon, isThrown = false }) {
    const mainStats = CharRules.getWeaponStats(char, mainWeapon);
    const offStats = CharRules.getWeaponStats(char, offWeapon);
    const hasNick = mainWeapon.mastery === 'rapidez' || offWeapon.mastery === 'rapidez';

    let adv1 = 'normal';
    let adv2 = 'normal';
    let roll1 = null;
    let roll2 = null;
    let physCrit1 = false;
    let physCrit2 = false;
    let combinedDmgResult = null;

    function renderDual() {
      const isPhysical = StorageAPI.getDiceMode() === 'physical';
      const title = isThrown ? '🎯 Ataque Duplo (Arremesso)' : '⚔️ Ataque Duplo (2 Armas)';

      const rulesNote = `
        <div class="card" style="padding:10px 12px; margin-bottom:10px; font-size:12px;">
          ${isThrown ? `<p style="color:var(--gold); margin-bottom:4px;">🎯 <strong>Arremesso:</strong> mesma rolagem do corpo a corpo. Alcance normal até 6m; longo (6m–18m) com Desvantagem.</p>` : ''}
          ${hasNick ? `<p style="color:var(--green, #3ecf8e); margin-bottom:4px;">⚡ <strong>Maestria Rapidez (Nick):</strong> o 2º ataque entra na própria Ação de Ataque (não gasta Ação Bônus).</p>` : ''}
          <p class="subtitle">
            ${offStats.hasTwfStyle
              ? '✓ Estilo Combate com Duas Armas ativo: 2ª mão soma o modificador de atributo no dano.'
              : '2ª mão sem modificador positivo de atributo no dano (regra padrão sem o Estilo Combate com Duas Armas).'}
          </p>
        </div>
      `;

      let html = rulesNote;

      if (isPhysical) {
        const dmg1F = formatDamageFormula(mainStats.damageDice, mainStats.damageBonus, physCrit1);
        const dmg2F = formatDamageFormula(offStats.damageDice, offStats.offhandDamageBonus, physCrit2);

        html += `
          <div class="card" style="margin-bottom:10px; ${physCrit1 ? 'border-color:var(--gold);' : ''}">
            <div class="card-header">
              <strong>1º Ataque — ${AppUtils.esc(mainWeapon.name)} (Principal)</strong>
              <span class="tag gold">${AppUtils.esc(mainStats.attackFormula)}</span>
            </div>
            <p style="margin-top:6px;">Dano: <strong style="color:var(--gold);">${AppUtils.esc(dmg1F)}</strong> <span class="subtitle">(${AppUtils.esc(mainStats.damageType)})</span></p>
            <label class="check-item" style="margin-top:8px; padding:6px 10px;">
              <input type="checkbox" id="phys-c1" ${physCrit1 ? 'checked' : ''}>
              <span>💥 1º ataque foi Crítico (20)</span>
            </label>
          </div>

          <div class="card" style="margin-bottom:10px; ${physCrit2 ? 'border-color:var(--gold);' : ''}">
            <div class="card-header">
              <strong>2º Ataque — ${AppUtils.esc(offWeapon.name)} (2ª Mão)</strong>
              <span class="tag gold">${AppUtils.esc(offStats.attackFormula)}</span>
            </div>
            <p style="margin-top:6px;">Dano: <strong style="color:var(--gold);">${AppUtils.esc(dmg2F)}</strong> <span class="subtitle">(${AppUtils.esc(offStats.damageType)})</span></p>
            <label class="check-item" style="margin-top:8px; padding:6px 10px;">
              <input type="checkbox" id="phys-c2" ${physCrit2 ? 'checked' : ''}>
              <span>💥 2º ataque foi Crítico (20)</span>
            </label>
          </div>
        `;
      } else {
        if (!roll1) {
          roll1 = rollSingleD20(mainStats.attackBonus, adv1);
          StorageAPI.addRollHistory({
            title: `1º Atq: ${mainWeapon.name}`,
            formula: mainStats.attackFormula,
            detail: roll1.r2 !== null ? `d20 [${roll1.r1}, ${roll1.r2}] → ${roll1.chosen} ${DND55.formatMod(roll1.mod)}` : `d20 [${roll1.chosen}] ${DND55.formatMod(roll1.mod)}`,
            total: roll1.total,
            crit: roll1.chosen === 20
          });
        }
        if (!roll2) {
          roll2 = rollSingleD20(offStats.attackBonus, adv2);
          StorageAPI.addRollHistory({
            title: `2º Atq: ${offWeapon.name} (2ª Mão)`,
            formula: offStats.attackFormula,
            detail: roll2.r2 !== null ? `d20 [${roll2.r1}, ${roll2.r2}] → ${roll2.chosen} ${DND55.formatMod(roll2.mod)}` : `d20 [${roll2.chosen}] ${DND55.formatMod(roll2.mod)}`,
            total: roll2.total,
            crit: roll2.chosen === 20
          });
        }

        const c1 = roll1.chosen === 20;
        const f1 = roll1.chosen === 1;
        const c2 = roll2.chosen === 20;
        const f2 = roll2.chosen === 1;

        const dmg1Formula = formatDamageFormula(mainStats.damageDice, mainStats.damageBonus, c1);
        const dmg2Formula = formatDamageFormula(offStats.damageDice, offStats.offhandDamageBonus, c2);

        const renderAtkCard = (num, w, st, r, adv, isC, isF, dmgF, slotLabel) => `
          <div class="card" style="margin-bottom:10px; ${isC ? 'border-color:var(--gold);' : ''}">
            <div class="card-header">
              <div>
                <strong>${num}º Ataque — ${AppUtils.esc(w.name)}</strong>
                <div class="subtitle">${slotLabel} • ${AppUtils.esc(st.attackFormula)}</div>
              </div>
              <div style="font-size:28px; font-weight:800; color:${isC ? 'var(--gold)' : isF ? '#ff7b7b' : 'var(--text, #fff)'};">${r.total}</div>
            </div>
            <div class="subtitle" style="margin:4px 0 8px;">
              ${r.r2 !== null ? `d20 [${r.r1}, ${r.r2}] → ${r.chosen}` : `d20 [${r.chosen}]`} ${DND55.formatMod(r.mod)}
              ${isC ? ' <span class="tag gold">💥 CRÍTICO!</span>' : isF ? ' <span class="tag red">💀 Erro Crítico</span>' : ''}
            </div>
            <div class="row" style="margin-bottom:8px;">
              <button type="button" class="btn btn-sm ${adv === 'dis' ? 'btn-danger' : 'btn-secondary'} dual-adv" data-n="${num}" data-m="dis">Desv</button>
              <button type="button" class="btn btn-sm ${adv === 'normal' ? 'btn-gold' : 'btn-secondary'} dual-adv" data-n="${num}" data-m="normal">Normal</button>
              <button type="button" class="btn btn-sm ${adv === 'adv' ? 'btn-primary' : 'btn-secondary'} dual-adv" data-n="${num}" data-m="adv">Vant</button>
            </div>
            <button type="button" class="btn btn-sm btn-block ${isC ? 'btn-gold' : 'btn-primary'} dual-dmg-one" data-n="${num}">
              ${isC ? '💥 Rolar Dano Crítico' : '🩸 Rolar Dano'} (${AppUtils.esc(dmgF)})
            </button>
          </div>
        `;

        html += renderAtkCard(1, mainWeapon, mainStats, roll1, adv1, c1, f1, dmg1Formula, 'Mão Principal');
        html += renderAtkCard(2, offWeapon, offStats, roll2, adv2, c2, f2, dmg2Formula, '2ª Mão');

        html += `
          <button type="button" id="btn-dual-dmg-both" class="btn btn-gold btn-block" style="margin-bottom:8px;">
            🔥 Rolar Dano Combinado (ambos acertaram)
          </button>
        `;

        if (combinedDmgResult) {
          html += `
            <div class="card" style="border-color:var(--gold); text-align:center; margin-bottom:8px;">
              <div class="subtitle">Dano Total Combinado</div>
              <div style="font-size:36px; font-weight:800; color:var(--gold);">${combinedDmgResult.total}</div>
              <p class="subtitle" style="margin-top:4px;">
                1º: <strong>${combinedDmgResult.d1.total}</strong> (${AppUtils.esc(combinedDmgResult.d1.formula)}${c1 ? ' CRÍT' : ''})
                + 2º: <strong>${combinedDmgResult.d2.total}</strong> (${AppUtils.esc(combinedDmgResult.d2.formula)}${c2 ? ' CRÍT' : ''})
              </p>
            </div>
          `;
        }

        html += `<button type="button" id="btn-dual-reroll" class="btn btn-secondary btn-block">🔄 Rolar Ataque Duplo Novamente</button>`;
      }

      App.openRollModal(title, html, () => {
        const pc1 = document.getElementById('phys-c1');
        const pc2 = document.getElementById('phys-c2');
        if (pc1) pc1.onchange = () => { physCrit1 = pc1.checked; renderDual(); };
        if (pc2) pc2.onchange = () => { physCrit2 = pc2.checked; renderDual(); };

        document.querySelectorAll('.dual-adv').forEach(btn => {
          btn.onclick = () => {
            if (btn.dataset.n === '1') { adv1 = btn.dataset.m; roll1 = null; }
            else { adv2 = btn.dataset.m; roll2 = null; }
            combinedDmgResult = null;
            renderDual();
          };
        });

        document.querySelectorAll('.dual-dmg-one').forEach(btn => {
          btn.onclick = () => {
            if (btn.dataset.n === '1') {
              rollDamage({
                title: `Dano — ${mainWeapon.name} (1º Ataque)`,
                diceFormula: mainStats.damageDice,
                bonus: mainStats.damageBonus,
                damageType: mainStats.damageType,
                isCrit: roll1.chosen === 20
              });
            } else {
              rollDamage({
                title: `Dano — ${offWeapon.name} (2ª Mão)`,
                diceFormula: offStats.damageDice,
                bonus: offStats.offhandDamageBonus,
                damageType: offStats.damageType,
                isCrit: roll2.chosen === 20,
                note: offStats.hasTwfStyle ? 'Estilo Combate c/ Duas Armas aplicado.' : 'Sem mod. de atributo na 2ª mão.'
              });
            }
          };
        });

        const bothBtn = document.getElementById('btn-dual-dmg-both');
        if (bothBtn) {
          bothBtn.onclick = () => {
            const d1 = executeDamageRoll(mainStats.damageDice, mainStats.damageBonus, roll1.chosen === 20);
            const d2 = executeDamageRoll(offStats.damageDice, offStats.offhandDamageBonus, roll2.chosen === 20);
            combinedDmgResult = { d1, d2, total: d1.total + d2.total };
            StorageAPI.addRollHistory({
              title: `Dano Duplo (${mainWeapon.name} + ${offWeapon.name})`,
              formula: `${d1.formula} | ${d2.formula}`,
              detail: `1º: ${d1.total} + 2º: ${d2.total}`,
              total: combinedDmgResult.total,
              crit: roll1.chosen === 20 || roll2.chosen === 20
            });
            renderDual();
          };
        }

        const reroll = document.getElementById('btn-dual-reroll');
        if (reroll) {
          reroll.onclick = () => {
            roll1 = null;
            roll2 = null;
            combinedDmgResult = null;
            renderDual();
          };
        }
      });
    }

    renderDual();
  }

  // ==================== ABA DADOS (ROLADOR LIVRE + HISTÓRICO) ====================

  function renderDiceTab(container) {
    const history = StorageAPI.getRollHistory();
    const isPhysical = StorageAPI.getDiceMode() === 'physical';

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>🎲 Rolador Rápido</h3>
          <span class="tag ${isPhysical ? '' : 'gold'}">${isPhysical ? 'Modo Físico' : 'Modo Digital'}</span>
        </div>
        <div class="row-wrap" style="margin:10px 0;">
          ${[4, 6, 8, 10, 12, 20, 100].map(s => `
            <button type="button" class="btn btn-secondary btn-sm quick-die" data-sides="${s}">d${s}</button>
          `).join('')}
        </div>
        <div class="row" style="gap:8px; margin-top:8px;">
          <input id="custom-dice-input" class="input" placeholder="Ex: 2d6 + 4 ou 1d4 + 1d6" style="flex:1;">
          <button type="button" id="btn-roll-custom" class="btn btn-primary">Rolar</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>📜 Histórico de Rolagens</h3>
          ${history.length ? '<button type="button" id="btn-clear-history" class="btn btn-ghost btn-sm">Limpar</button>' : ''}
        </div>
        ${history.length === 0
          ? '<p class="subtitle" style="margin-top:8px;">Nenhuma rolagem registrada ainda.</p>'
          : history.map(h => `
            <div class="list-row">
              <div>
                <strong>${AppUtils.esc(h.title)}</strong> ${h.crit ? '<span class="tag gold">CRÍT</span>' : ''}
                <div class="subtitle">${AppUtils.esc(h.detail || h.formula)} • ${AppUtils.esc(h.time || '')}</div>
              </div>
              <div class="bonus-pill" style="${h.crit ? 'border-color:var(--gold); color:var(--gold);' : ''}">${h.total}</div>
            </div>
          `).join('')}
      </div>
    `;

    container.querySelectorAll('.quick-die').forEach(btn => {
      btn.onclick = () => {
        const sides = Number(btn.dataset.sides);
        if (sides === 20) {
          rollD20({ title: 'Rolagem d20 Livre', modifier: 0 });
        } else {
          rollDamage({ title: `Rolagem 1d${sides}`, diceFormula: `1d${sides}`, bonus: 0 });
        }
      };
    });

    const rollCustomBtn = document.getElementById('btn-roll-custom');
    const customInput = document.getElementById('custom-dice-input');
    if (rollCustomBtn && customInput) {
      rollCustomBtn.onclick = () => {
        const val = customInput.value.trim();
        if (!val) return;
        rollDamage({ title: `Fórmula: ${val}`, diceFormula: val, bonus: 0 });
      };
    }

    const clearBtn = document.getElementById('btn-clear-history');
    if (clearBtn) {
      clearBtn.onclick = () => {
        StorageAPI.clearRollHistory();
        renderDiceTab(container);
      };
    }
  }

  return {
    parseFormula,
    formatDamageFormula,
    executeDamageRoll,
    rollD20,
    rollDamage,
    rollDualAttack,
    renderDiceTab
  };
})();
