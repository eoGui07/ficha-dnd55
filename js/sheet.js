window.Sheet = (() => {
  let currentCharId = null;
  let currentTab = 'main';
  let dualMainId = '';
  let dualOffId = '';
  let dualThrown = false;

  function getChar() {
    return currentCharId ? StorageAPI.getById(currentCharId) : null;
  }

  function saveChar(char) {
    StorageAPI.save(char);
    updateHeader(char);
    renderCurrentTab();
  }

  function updateHeader(char) {
    const sub = char.subclass ? ` • ${char.subclass}` : '';
    document.getElementById('sheet-char-name').textContent = char.name || 'Personagem';
    document.getElementById('sheet-char-meta').textContent = `Nível ${char.level || 1} • ${char.className || ''}${sub}`;
  }

  function open(charId) {
    currentCharId = charId;
    currentTab = 'main';
    dualMainId = '';
    dualOffId = '';
    dualThrown = false;
    const char = getChar();
    if (!char) return;
    updateHeader(char);
    setTab('main');
  }

  function setTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.bottom-nav .nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.sheet-tab').forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${tab}`);
    });
    renderCurrentTab();
  }

  function renderCurrentTab() {
    const char = getChar();
    if (!char) return;
    const el = document.getElementById(`tab-${currentTab}`);
    if (!el) return;

    if (currentTab === 'main') renderMain(el, char);
    else if (currentTab === 'combat') renderCombat(el, char);
    else if (currentTab === 'inventory') Inventory.render(el, char, () => saveChar(char));
    else if (currentTab === 'dice') Dice.renderDiceTab(el);
    else if (currentTab === 'bio') renderBio(el, char);
  }

  // ==================== ABA 1: FICHA PRINCIPAL ====================

  function renderMain(el, char) {
    const hp = char.hp || { current: 10, max: 10, temp: 0 };
    const hpPct = hp.max > 0 ? Math.max(0, Math.min(100, Math.round((hp.current / hp.max) * 100))) : 0;
    const acObj = CharRules.getAC(char);
    const pb = CharRules.getProfBonus(char);
    const initBonus = CharRules.getInitiativeBonus(char);
    const pp = CharRules.getPassivePerception(char);
    const hdLeft = Math.max(0, (char.level || 1) - (char.hitDiceUsed || 0));
    const ds = char.deathSaves || { successes: 0, failures: 0 };

    el.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3>❤️ Pontos de Vida</h3>
            <span class="subtitle">Dados de Vida: ${hdLeft}/${char.level || 1} (d${char.hitDie || 8})</span>
          </div>
          <button type="button" id="btn-hp-edit" class="btn btn-secondary btn-sm">Ajustar</button>
        </div>

        <div style="display:flex; align-items:baseline; justify-content:space-between; margin:10px 0 6px;">
          <div style="font-size:32px; font-weight:800; color:${hp.current <= 0 ? '#ff7b7b' : 'var(--green, #3ecf8e)'};">
            ${hp.current} <span style="font-size:16px; color:var(--text-muted);">/ ${hp.max}</span>
          </div>
          ${hp.temp > 0 ? `<span class="tag gold">+${hp.temp} Temp</span>` : ''}
        </div>

        <div style="height:8px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden; margin-bottom:10px;">
          <div style="height:100%; width:${hpPct}%; background:${hpPct <= 25 ? '#e5484d' : 'var(--green, #3ecf8e)'}; transition:width 0.25s;"></div>
        </div>

        <div class="row" style="gap:6px; margin-bottom:8px;">
          <button type="button" class="btn btn-danger btn-sm hp-delta" data-d="-5">-5</button>
          <button type="button" class="btn btn-danger btn-sm hp-delta" data-d="-1">-1</button>
          <button type="button" class="btn btn-primary btn-sm hp-delta" data-d="1">+1</button>
          <button type="button" class="btn btn-primary btn-sm hp-delta" data-d="5">+5</button>
        </div>

        <div class="row" style="gap:6px;">
          <button type="button" id="btn-short-rest" class="btn btn-secondary btn-sm">⛺ Descanso Curto</button>
          <button type="button" id="btn-long-rest" class="btn btn-secondary btn-sm">🌙 Descanso Longo</button>
          <button type="button" id="btn-insp-toggle" class="btn btn-sm ${char.heroicInspiration ? 'btn-gold' : 'btn-secondary'}">
            ${char.heroicInspiration ? '★ Inspirado' : '☆ Inspiração'}
          </button>
        </div>

        ${hp.current <= 0 ? `
          <div style="margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.1);">
            <div class="card-header" style="margin-bottom:6px;">
              <strong style="color:#ff7b7b;">💀 Salvaguardas contra Morte</strong>
              <button type="button" id="btn-roll-death" class="btn btn-danger btn-sm">Rolar d20</button>
            </div>
            <div class="row">
              <button type="button" id="btn-ds-succ" class="btn btn-secondary btn-sm">Sucessos: ${ds.successes}/3</button>
              <button type="button" id="btn-ds-fail" class="btn btn-secondary btn-sm">Falhas: ${ds.failures}/3</button>
            </div>
          </div>
        ` : ''}
      </div>

      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:12px;">
        <button type="button" id="box-ac" class="card" style="margin:0; text-align:center; padding:10px 6px; cursor:pointer;">
          <div class="subtitle">CA</div>
          <div style="font-size:24px; font-weight:800; color:var(--gold);">${acObj.total}</div>
        </button>
        <button type="button" id="box-init" class="card" style="margin:0; text-align:center; padding:10px 6px; cursor:pointer;">
          <div class="subtitle">Iniciativa</div>
          <div style="font-size:24px; font-weight:800;">${DND55.formatMod(initBonus)}</div>
        </button>
        <div class="card" style="margin:0; text-align:center; padding:10px 6px;">
          <div class="subtitle">Desloc.</div>
          <div style="font-size:22px; font-weight:800;">${char.speed || 9}m</div>
        </div>
        <div class="card" style="margin:0; text-align:center; padding:8px 6px;">
          <div class="subtitle">Proficiência</div>
          <div style="font-size:18px; font-weight:700; color:var(--gold);">+${pb}</div>
        </div>
        <div class="card" style="margin:0; text-align:center; padding:8px 6px;">
          <div class="subtitle">Perc. Passiva</div>
          <div style="font-size:18px; font-weight:700;">${pp}</div>
        </div>
        <div class="card" style="margin:0; text-align:center; padding:8px 6px;">
          <div class="subtitle">Visão Escuro</div>
          <div style="font-size:18px; font-weight:700;">${char.darkvision ? `${char.darkvision}m` : '—'}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header" style="margin-bottom:10px;">
          <h3>📊 Atributos & Salvaguardas</h3>
          <button type="button" id="btn-edit-abilities" class="btn btn-secondary btn-sm">Editar</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;">
          ${DND55.ABILITIES.map(ab => {
            const score = char.abilities?.[ab.id] ?? 10;
            const mod = CharRules.getAbilityMod(char, ab.id);
            const save = CharRules.getSaveBonus(char, ab.id);
            const isSaveProf = (char.saveProfs || []).includes(ab.id);
            return `
              <div style="padding:10px; border-radius:10px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08);">
                <div class="roll-ability" data-ab="${ab.id}" style="cursor:pointer; display:flex; justify-content:space-between; align-items:center;">
                  <div>
                    <div style="font-size:12px; color:var(--text-muted);">${ab.name}</div>
                    <strong style="font-size:20px;">${DND55.formatMod(mod)}</strong>
                    <span class="subtitle"> (${score})</span>
                  </div>
                  <span class="tag">Teste</span>
                </div>
                <button type="button" class="btn btn-sm ${isSaveProf ? 'btn-gold' : 'btn-secondary'} btn-block roll-save" data-ab="${ab.id}" style="margin-top:8px;">
                  ${isSaveProf ? '● ' : '○ '}TR ${ab.short} ${DND55.formatMod(save)}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <h3>🎯 Perícias</h3>
          <button type="button" id="btn-edit-skills" class="btn btn-secondary btn-sm">Editar Prof.</button>
        </div>
        ${DND55.SKILLS.map(sk => {
          const bonus = CharRules.getSkillBonus(char, sk.id);
          const isExp = (char.skillExpertise || []).includes(sk.id);
          const isProf = (char.skillProfs || []).includes(sk.id);
          const icon = isExp ? '★' : isProf ? '●' : '○';
          const abShort = DND55.getAbilityById(sk.ability).short;
          return `
            <div class="list-row roll-skill" data-sk="${sk.id}" style="cursor:pointer;">
              <div>
                <span style="color:${isExp ? 'var(--gold)' : isProf ? 'var(--green, #3ecf8e)' : 'var(--text-muted)'}; margin-right:6px;">${icon}</span>
                <strong>${sk.name}</strong>
                <span class="subtitle"> (${abShort})</span>
              </div>
              <div class="bonus-pill" style="${isExp ? 'border-color:var(--gold); color:var(--gold);' : ''}">${DND55.formatMod(bonus)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Eventos PV
    el.querySelectorAll('.hp-delta').forEach(btn => {
      btn.onclick = () => {
        const delta = Number(btn.dataset.d);
        if (delta < 0) {
          let dmg = Math.abs(delta);
          if ((char.hp.temp || 0) > 0) {
            const absorbed = Math.min(char.hp.temp, dmg);
            char.hp.temp -= absorbed;
            dmg -= absorbed;
          }
          char.hp.current = Math.max(0, (char.hp.current || 0) - dmg);
        } else {
          char.hp.current = Math.min(char.hp.max, (char.hp.current || 0) + delta);
          if (char.hp.current > 0) char.deathSaves = { successes: 0, failures: 0 };
        }
        saveChar(char);
      };
    });

    document.getElementById('btn-hp-edit').onclick = () => openHpModal(char);

    document.getElementById('btn-short-rest').onclick = () => {
      const avail = Math.max(0, (char.level || 1) - (char.hitDiceUsed || 0));
      if (avail <= 0) {
        AppUtils.toast('Sem Dados de Vida disponíveis.');
        return;
      }
      if (confirm(`Gastar 1 Dado de Vida (1d${char.hitDie || 8} + CON) no Descanso Curto?`)) {
        const conMod = CharRules.getAbilityMod(char, 'con');
        const roll = Math.floor(Math.random() * (char.hitDie || 8)) + 1;
        const heal = Math.max(1, roll + conMod);
        char.hitDiceUsed = (char.hitDiceUsed || 0) + 1;
        char.hp.current = Math.min(char.hp.max, (char.hp.current || 0) + heal);
        saveChar(char);
        AppUtils.toast(`Descanso Curto: recuperou ${heal} PV (d${char.hitDie || 8}=${roll} ${DND55.formatMod(conMod)})!`);
      }
    };

    document.getElementById('btn-long-rest').onclick = () => {
      if (!confirm('Concluir Descanso Longo? (Restaura PV, espaços de magia e Dados de Vida)')) return;
      char.hp.current = char.hp.max;
      char.hp.temp = 0;
      char.deathSaves = { successes: 0, failures: 0 };
      char.hitDiceUsed = 0;
      if (Array.isArray(char.spellSlots)) char.spellSlots.forEach(s => { s.used = 0; });
      if (char.speciesId === 'humano') char.heroicInspiration = true;
      saveChar(char);
      AppUtils.toast('Descanso Longo concluído!');
    };

    document.getElementById('btn-insp-toggle').onclick = () => {
      char.heroicInspiration = !char.heroicInspiration;
      saveChar(char);
    };

    const rollDeathBtn = document.getElementById('btn-roll-death');
    if (rollDeathBtn) {
      rollDeathBtn.onclick = () => Dice.rollD20({ title: 'Salvaguarda contra Morte', modifier: 0, subtitle: '10+ sucesso • 9- falha • 20 volta com 1 PV' });
    }
    const dsSucc = document.getElementById('btn-ds-succ');
    if (dsSucc) {
      dsSucc.onclick = () => {
        char.deathSaves = char.deathSaves || { successes: 0, failures: 0 };
        char.deathSaves.successes = (char.deathSaves.successes + 1) % 4;
        saveChar(char);
      };
    }
    const dsFail = document.getElementById('btn-ds-fail');
    if (dsFail) {
      dsFail.onclick = () => {
        char.deathSaves = char.deathSaves || { successes: 0, failures: 0 };
        char.deathSaves.failures = (char.deathSaves.failures + 1) % 4;
        saveChar(char);
      };
    }

    document.getElementById('box-ac').onclick = () => openAcModal(char, acObj);
    document.getElementById('box-init').onclick = () => {
      const hasAssassinar = (char.features || []).some(f => /assassinar/i.test(f.name || ''));
      Dice.rollD20({
        title: 'Iniciativa',
        modifier: initBonus,
        subtitle: char.hasAlertFeat ? 'Inclui Bônus de Proficiência (Talento Alerta)' : 'Modificador de Destreza',
        initialMode: hasAssassinar ? 'adv' : 'normal',
        note: hasAssassinar ? 'Assassinar: Vantagem automática na Iniciativa!' : ''
      });
    };

    document.getElementById('btn-edit-abilities').onclick = () => openAbilitiesModal(char);
    document.getElementById('btn-edit-skills').onclick = () => openSkillsModal(char);

    el.querySelectorAll('.roll-ability').forEach(row => {
      row.onclick = () => {
        const ab = DND55.getAbilityById(row.dataset.ab);
        Dice.rollD20({ title: `Teste de ${ab.name}`, modifier: CharRules.getAbilityMod(char, ab.id) });
      };
    });

    el.querySelectorAll('.roll-save').forEach(btn => {
      btn.onclick = () => {
        const ab = DND55.getAbilityById(btn.dataset.ab);
        Dice.rollD20({ title: `Salvaguarda de ${ab.name}`, modifier: CharRules.getSaveBonus(char, ab.id) });
      };
    });

    el.querySelectorAll('.roll-skill').forEach(row => {
      row.onclick = () => {
        const sk = DND55.getSkillById(row.dataset.sk);
        Dice.rollD20({ title: sk.name, modifier: CharRules.getSkillBonus(char, sk.id), subtitle: `Atributo: ${DND55.getAbilityById(sk.ability).name}` });
      };
    });
  }

  // ==================== ABA 2: COMBATE & MAGIAS ====================

  function renderCombat(el, char) {
    const slotOrder = w => (w.equipSlot === 'main' ? 0 : w.equipSlot === 'offhand' ? 1 : 2);
    const equippedWeapons = (char.items || [])
      .filter(i => i.type === 'weapon' && i.equipped && CharRules.getItemLocation(i) === 'carried')
      .sort((a, b) => slotOrder(a) - slotOrder(b) || String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'));

    const spellStats = CharRules.getSpellStats(char);
    const activeSlots = (char.spellSlots || []).filter(s => s.max > 0);
    const isRogue = char.classId === 'ladino' || /ladino/i.test(char.className || '');
    const sneakDice = `${Math.ceil((char.level || 1) / 2)}d6`;

    // Defaults inteligentes para Ataque Duplo (priorizando Mão Principal / Secundária da Mochila)
    if (equippedWeapons.length > 0) {
      const mainSlotW = equippedWeapons.find(w => w.equipSlot === 'main');
      const offSlotW = equippedWeapons.find(w => w.equipSlot === 'offhand');
      const lightWeapons = equippedWeapons.filter(w => CharRules.getWeaponStats(char, w).isLight);
      const pool = lightWeapons.length ? lightWeapons : equippedWeapons;

      if (!equippedWeapons.some(w => w.id === dualMainId)) {
        dualMainId = (mainSlotW || pool[0]).id;
      }
      if (!equippedWeapons.some(w => w.id === dualOffId)) {
        const mainW = equippedWeapons.find(w => w.id === dualMainId);
        if (offSlotW) dualOffId = offSlotW.id;
        else if (mainW && (Number(mainW.qty) || 1) >= 2) dualOffId = mainW.id;
        else if (pool.length >= 2) dualOffId = pool[1].id;
        else dualOffId = pool[0].id;
      }
    }

    // Defaults inteligentes para Ataque Duplo
    if (equippedWeapons.length > 0) {
      const lightWeapons = equippedWeapons.filter(w => CharRules.getWeaponStats(char, w).isLight);
      const pool = lightWeapons.length ? lightWeapons : equippedWeapons;
      if (!equippedWeapons.some(w => w.id === dualMainId)) {
        dualMainId = pool[0].id;
      }
      if (!equippedWeapons.some(w => w.id === dualOffId)) {
        const mainW = equippedWeapons.find(w => w.id === dualMainId);
        if (mainW && (Number(mainW.qty) || 1) >= 2) dualOffId = mainW.id;
        else if (pool.length >= 2) dualOffId = pool[1].id;
        else dualOffId = pool[0].id;
      }
    }

    const mainDualW = equippedWeapons.find(w => w.id === dualMainId);
    const offDualW = equippedWeapons.find(w => w.id === dualOffId);
    const mainDualStats = mainDualW ? CharRules.getWeaponStats(char, mainDualW) : null;
    const offDualStats = offDualW ? CharRules.getWeaponStats(char, offDualW) : null;

    el.innerHTML = `
      <div class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <h3>⚔️ Armas Equipadas</h3>
          <button type="button" id="btn-combat-add-wpn" class="btn btn-secondary btn-sm">+ Arma</button>
        </div>

        ${equippedWeapons.length === 0 ? `
          <p class="subtitle">Nenhuma arma equipada. Equipe ou crie armas na aba <strong>Itens</strong>.</p>
          <button type="button" id="btn-unarmed" class="btn btn-secondary btn-sm" style="margin-top:8px;">👊 Ataque Desarmado</button>
        ` : equippedWeapons.map(w => {
          const st = CharRules.getWeaponStats(char, w);
          return `
            <div style="padding:10px 12px; border-radius:10px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); margin-bottom:8px;">
              <div class="card-header">
                <div>
                  <strong>${AppUtils.esc(window.ItemCatalog ? ItemCatalog.getItemIcon(w) : '⚔️')} ${AppUtils.esc(w.name)}</strong> ${(Number(w.qty) || 1) > 1 ? `<span class="tag">×${w.qty}</span>` : ''}
                  <div class="subtitle">${st.abilityShort} • ${AppUtils.esc(st.damageFormula)} ${AppUtils.esc(st.damageType)}</div>
                </div>
                ${st.mastery.id !== 'nenhuma' ? `<span class="tag gold">${AppUtils.esc(st.mastery.name)}</span>` : ''}
              </div>
              ${st.mastery.id !== 'nenhuma' ? `<p class="subtitle" style="margin-top:4px; font-size:12px;">${AppUtils.esc(st.mastery.desc)}</p>` : ''}
              ${w.properties ? `<p class="subtitle" style="font-size:12px; margin-top:2px;">${AppUtils.esc(w.properties)}</p>` : ''}

              <div class="row-wrap" style="margin-top:8px; gap:6px;">
                <button type="button" class="btn btn-primary btn-sm wpn-atk" data-id="${w.id}" style="flex:1;">
                  ⚔️ Atacar (${DND55.formatMod(st.attackBonus)})
                </button>
                <button type="button" class="btn btn-secondary btn-sm wpn-dmg" data-id="${w.id}" style="flex:1;">
                  🩸 Dano (${AppUtils.esc(st.damageFormula)})
                </button>
                ${st.isThrown ? `
                  <button type="button" class="btn btn-gold btn-sm wpn-throw" data-id="${w.id}">
                    🎯 Arremessar
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      ${equippedWeapons.length > 0 ? `
        <div class="card" style="border-color:var(--gold);">
          <div class="card-header" style="margin-bottom:8px;">
            <h3>⚔️ Ataque Duplo (Duas Armas)</h3>
            <span class="tag gold">2 Mãos</span>
          </div>
          <div class="row">
            <div class="form-group">
              <label>Mão Principal</label>
              <select id="dual-main-sel">
                ${equippedWeapons.map(w => `<option value="${w.id}" ${w.id === dualMainId ? 'selected' : ''}>${AppUtils.esc(w.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>2ª Mão</label>
              <select id="dual-off-sel">
                ${equippedWeapons.map(w => `<option value="${w.id}" ${w.id === dualOffId ? 'selected' : ''}>${AppUtils.esc(w.name)}</option>`).join('')}
              </select>
            </div>
          </div>

          <label class="check-item" style="margin-bottom:6px;">
            <input type="checkbox" id="cb-twf-style" ${char.twoWeaponStyle ? 'checked' : ''}>
            <div>
              <strong>Estilo: Combate com Duas Armas</strong>
              <div class="subtitle">Desmarcado = 2ª mão NÃO soma mod. de atributo no dano.</div>
            </div>
          </label>

          <label class="check-item" style="margin-bottom:10px;">
            <input type="checkbox" id="cb-dual-thrown" ${dualThrown ? 'checked' : ''}>
            <span>🎯 Arremessar as duas armas</span>
          </label>

          ${mainDualStats && offDualStats ? `
            <div class="subtitle" style="margin-bottom:10px;">
              1º: <strong>${AppUtils.esc(mainDualStats.attackFormula)}</strong> | Dano <strong>${AppUtils.esc(mainDualStats.damageFormula)}</strong><br>
              2º: <strong>${AppUtils.esc(offDualStats.attackFormula)}</strong> | Dano <strong>${AppUtils.esc(offDualStats.offhandDamageFormula)}</strong>
            </div>
          ` : ''}

          <button type="button" id="btn-roll-dual" class="btn btn-gold btn-block">
            ${dualThrown ? '🎯 Rolar Ataque Duplo (Arremesso)' : '⚔️ Rolar Ataque Duplo'}
          </button>
        </div>
      ` : ''}

      ${isRogue ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h3>🗡️ Ataque Furtivo (${sneakDice})</h3>
              <p class="subtitle">1x/turno com Vantagem ou aliado a 1,5m</p>
            </div>
            <div class="row" style="gap:6px; width:auto;">
              <button type="button" id="btn-sneak-normal" class="btn btn-primary btn-sm">${sneakDice}</button>
              <button type="button" id="btn-sneak-crit" class="btn btn-gold btn-sm">💥 Crít</button>
            </div>
          </div>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-header">
          <h3>✨ Conjuração & Magias</h3>
          <button type="button" id="btn-cfg-spells" class="btn btn-secondary btn-sm">Configurar</button>
        </div>

        ${spellStats ? `
          <div class="row" style="margin:10px 0; gap:8px;">
            <div style="flex:1; text-align:center; padding:8px; border-radius:8px; background:rgba(255,255,255,0.03);">
              <div class="subtitle">CD Magia (${spellStats.abilityShort})</div>
              <strong style="font-size:20px; color:var(--gold);">${spellStats.dc}</strong>
            </div>
            <button type="button" id="btn-spell-atk" style="flex:1; text-align:center; padding:8px; border-radius:8px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.12); color:inherit; cursor:pointer;">
              <div class="subtitle">Ataque Mágico</div>
              <strong style="font-size:20px;">${DND55.formatMod(spellStats.attackBonus)}</strong>
            </button>
          </div>

          ${activeSlots.length ? `
            <div style="margin:10px 0;">
              ${activeSlots.map(s => {
                const left = Math.max(0, s.max - (s.used || 0));
                return `
                  <div class="list-row">
                    <strong>${s.level}º Círculo</strong>
                    <div style="display:flex; align-items:center; gap:6px;">
                      <button type="button" class="btn btn-sm btn-secondary slot-use" data-lvl="${s.level}">Gastar</button>
                      <span class="tag gold">${left} / ${s.max}</span>
                      <button type="button" class="btn btn-sm btn-secondary slot-rec" data-lvl="${s.level}">+</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}

          <div class="form-group" style="margin-top:8px;">
            <label>Truques & Magias Preparadas</label>
            <textarea id="spells-notes-box" rows="4" placeholder="Anote seus truques e magias...">${AppUtils.esc(char.spellsNotes || '')}</textarea>
          </div>
        ` : '<p class="subtitle" style="margin-top:8px;">Toque em <strong>Configurar</strong> se o personagem lançar magias (ou possuir Iniciado em Magia).</p>'}
      </div>

      <div class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <h3>⭐ Habilidades & Traços</h3>
          <button type="button" id="btn-add-feature" class="btn btn-secondary btn-sm">+ Adicionar</button>
        </div>

        ${(char.features || []).length === 0 ? '<p class="subtitle">Nenhuma habilidade registrada.</p>' : (char.features || []).map(f => {
          const descText = CharRules.resolveFeatureDesc(char, f);
          return `
            <div style="padding:10px 0; border-bottom:1px solid rgba(255,255,255,0.08);">
              <div class="card-header" style="align-items:flex-start;">
                <div>
                  <strong>${AppUtils.esc(f.name)}</strong>
                  ${f.source ? `<span class="tag" style="margin-left:4px;">${AppUtils.esc(f.source)}</span>` : ''}
                </div>
                <div style="display:flex; gap:4px;">
                  <button type="button" class="btn btn-ghost btn-sm feat-edit" data-id="${f.id}">Editar</button>
                  <button type="button" class="btn btn-ghost btn-sm feat-del" data-id="${f.id}">✕</button>
                </div>
              </div>
              ${descText ? `<p class="subtitle" style="margin-top:4px; line-height:1.45;">${AppUtils.esc(descText)}</p>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Eventos de Armas
    document.getElementById('btn-combat-add-wpn').onclick = () => Inventory.openItemModal(char, null, () => saveChar(char));

    const unarmed = document.getElementById('btn-unarmed');
    if (unarmed) {
      unarmed.onclick = () => {
        const strMod = CharRules.getAbilityMod(char, 'str');
        const pb = CharRules.getProfBonus(char);
        Dice.rollD20({
          title: 'Ataque Desarmado',
          modifier: strMod + pb,
          isAttack: true,
          damageConfig: { title: 'Dano Desarmado', diceFormula: '1', bonus: strMod, damageType: 'Contundente' }
        });
      };
    }

    el.querySelectorAll('.wpn-atk').forEach(btn => {
      btn.onclick = () => {
        const w = equippedWeapons.find(x => x.id === btn.dataset.id);
        if (!w) return;
        const st = CharRules.getWeaponStats(char, w);
        Dice.rollD20({
          title: `Ataque — ${w.name}`,
          modifier: st.attackBonus,
          subtitle: `${st.abilityShort} ${DND55.formatMod(st.abMod)} + Prof ${DND55.formatMod(st.prof)}${st.magic ? ` + Mág ${DND55.formatMod(st.magic)}` : ''}`,
          isAttack: true,
          note: st.mastery.id !== 'nenhuma' ? `Maestria (${st.mastery.name}): ${st.mastery.desc}` : '',
          damageConfig: {
            title: `Dano — ${w.name}`,
            diceFormula: st.damageDice,
            bonus: st.damageBonus,
            damageType: st.damageType
          }
        });
      };
    });

    el.querySelectorAll('.wpn-dmg').forEach(btn => {
      btn.onclick = () => {
        const w = equippedWeapons.find(x => x.id === btn.dataset.id);
        if (!w) return;
        const st = CharRules.getWeaponStats(char, w);
        Dice.rollDamage({
          title: `Dano — ${w.name}`,
          diceFormula: st.damageDice,
          bonus: st.damageBonus,
          damageType: st.damageType
        });
      };
    });

    el.querySelectorAll('.wpn-throw').forEach(btn => {
      btn.onclick = () => {
        const w = equippedWeapons.find(x => x.id === btn.dataset.id);
        if (!w) return;
        const st = CharRules.getWeaponStats(char, w);
        Dice.rollD20({
          title: `Arremesso — ${w.name}`,
          modifier: st.attackBonus,
          subtitle: `Mesma rolagem do ataque corpo a corpo (${st.abilityShort})`,
          isAttack: true,
          note: 'Alcance normal até 6m; longo (6m–18m) com Desvantagem.',
          damageConfig: {
            title: `Dano de Arremesso — ${w.name}`,
            diceFormula: st.damageDice,
            bonus: st.damageBonus,
            damageType: st.damageType
          }
        });
      };
    });

    // Eventos Ataque Duplo
    const dmSel = document.getElementById('dual-main-sel');
    const doSel = document.getElementById('dual-off-sel');
    const twfCb = document.getElementById('cb-twf-style');
    const dtCb = document.getElementById('cb-dual-thrown');
    const dualBtn = document.getElementById('btn-roll-dual');

    if (dmSel) dmSel.onchange = () => { dualMainId = dmSel.value; renderCombat(el, char); };
    if (doSel) doSel.onchange = () => { dualOffId = doSel.value; renderCombat(el, char); };
    if (twfCb) twfCb.onchange = () => { char.twoWeaponStyle = twfCb.checked; saveChar(char); };
    if (dtCb) dtCb.onchange = () => { dualThrown = dtCb.checked; renderCombat(el, char); };
    if (dualBtn && mainDualW && offDualW) {
      dualBtn.onclick = () => Dice.rollDualAttack({ char, mainWeapon: mainDualW, offWeapon: offDualW, isThrown: dualThrown });
    }

    // Ataque Furtivo
    const snNorm = document.getElementById('btn-sneak-normal');
    const snCrit = document.getElementById('btn-sneak-crit');
    if (snNorm) snNorm.onclick = () => Dice.rollDamage({ title: 'Ataque Furtivo', diceFormula: sneakDice, bonus: 0, damageType: 'Mesmo tipo da arma', isCrit: false });
    if (snCrit) snCrit.onclick = () => Dice.rollDamage({ title: 'Ataque Furtivo (Crítico)', diceFormula: sneakDice, bonus: 0, damageType: 'Mesmo tipo da arma', isCrit: true });

    // Conjuração
    document.getElementById('btn-cfg-spells').onclick = () => openSpellConfigModal(char);
    const spAtk = document.getElementById('btn-spell-atk');
    if (spAtk && spellStats) {
      spAtk.onclick = () => Dice.rollD20({ title: 'Ataque Mágico', modifier: spellStats.attackBonus, isAttack: true, subtitle: `${spellStats.abilityName} + Proficiência` });
    }
    el.querySelectorAll('.slot-use').forEach(btn => {
      btn.onclick = () => {
        const s = char.spellSlots.find(x => x.level === Number(btn.dataset.lvl));
        if (s && s.used < s.max) { s.used += 1; saveChar(char); }
      };
    });
    el.querySelectorAll('.slot-rec').forEach(btn => {
      btn.onclick = () => {
        const s = char.spellSlots.find(x => x.level === Number(btn.dataset.lvl));
        if (s && s.used > 0) { s.used -= 1; saveChar(char); }
      };
    });
    const spNotes = document.getElementById('spells-notes-box');
    if (spNotes) {
      spNotes.onblur = () => { char.spellsNotes = spNotes.value; StorageAPI.save(char); };
    }

    // Habilidades & Traços
    document.getElementById('btn-add-feature').onclick = () => openFeatureModal(char, null);
    el.querySelectorAll('.feat-edit').forEach(btn => {
      btn.onclick = () => {
        const f = (char.features || []).find(x => x.id === btn.dataset.id);
        if (f) openFeatureModal(char, f);
      };
    });
    el.querySelectorAll('.feat-del').forEach(btn => {
      btn.onclick = () => {
        const f = (char.features || []).find(x => x.id === btn.dataset.id);
        if (f && confirm(`Remover "${f.name}"?`)) {
          char.features = char.features.filter(x => x.id !== f.id);
          saveChar(char);
        }
      };
    });
  }

  // ==================== ABA 5: PERFIL & PROGRESSÃO ====================

  function renderBio(el, char) {
    const curXp = Number(char.xp) || 0;
    const nextXp = DND55.getNextLevelXp(char.level || 1);
    const xpPct = nextXp > 0 ? Math.min(100, Math.round((curXp / nextXp) * 100)) : 100;

    el.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3>⭐ Nível ${char.level || 1} & Experiência</h3>
            <p class="subtitle">${curXp.toLocaleString('pt-BR')} / ${nextXp.toLocaleString('pt-BR')} XP</p>
          </div>
          <span class="tag gold">Prof +${CharRules.getProfBonus(char)}</span>
        </div>
        <div style="height:8px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden; margin:8px 0 10px;">
          <div style="height:100%; width:${xpPct}%; background:var(--gold);"></div>
        </div>
        <div class="row" style="gap:8px;">
          <button type="button" id="btn-add-xp" class="btn btn-secondary btn-sm">+ Adicionar XP</button>
          <button type="button" id="btn-level-up" class="btn btn-gold btn-sm">⬆️ Subir de Nível</button>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px;">📜 Identidade & Proficiências</h3>
        <div class="form-group"><label>Nome</label><input id="bio-name" class="input" value="${AppUtils.esc(char.name || '')}"></div>
        <div class="row">
          <div class="form-group"><label>Classe</label><input id="bio-class" class="input" value="${AppUtils.esc(char.className || '')}"></div>
          <div class="form-group"><label>Subclasse</label><input id="bio-sub" class="input" value="${AppUtils.esc(char.subclass || '')}" placeholder="Ex: Assassino"></div>
        </div>
        <div class="row">
          <div class="form-group"><label>Espécie</label><input id="bio-sp" class="input" value="${AppUtils.esc(char.speciesName || '')}"></div>
          <div class="form-group"><label>Antecedente</label><input id="bio-bg" class="input" value="${AppUtils.esc(char.backgroundName || '')}"></div>
        </div>
        <div class="row">
          <div class="form-group"><label>Desloc. (m)</label><input id="bio-speed" type="number" step="0.5" class="input" value="${char.speed || 9}"></div>
          <div class="form-group"><label>Escuro (m)</label><input id="bio-dv" type="number" step="3" class="input" value="${char.darkvision || 0}"></div>
          <div class="form-group"><label>Tamanho</label><input id="bio-size" class="input" value="${AppUtils.esc(char.size || 'Médio')}"></div>
        </div>
        <div class="form-group"><label>Armaduras</label><input id="bio-arm" class="input" value="${AppUtils.esc(char.armorProfs || '')}"></div>
        <div class="form-group"><label>Armas</label><input id="bio-wpn" class="input" value="${AppUtils.esc(char.weaponProfs || '')}"></div>
        <div class="form-group"><label>Ferramentas</label><input id="bio-tools" class="input" value="${AppUtils.esc(char.toolProfs || '')}"></div>
        <div class="form-group"><label>Idiomas</label><input id="bio-lang" class="input" value="${AppUtils.esc(char.languages || '')}"></div>
        <div class="form-group"><label>Anotações / História / Montaria</label><textarea id="bio-notes" rows="4">${AppUtils.esc(char.notes || '')}</textarea></div>
        <button type="button" id="btn-save-bio" class="btn btn-primary btn-block">Salvar Alterações</button>
      </div>

      <div class="card">
        <button type="button" id="btn-bio-export" class="btn btn-secondary btn-block">💾 Fazer Backup da Ficha (JSON)</button>
      </div>
    `;

    document.getElementById('btn-add-xp').onclick = () => openXpModal(char);
    document.getElementById('btn-level-up').onclick = () => openLevelUpModal(char);
    document.getElementById('btn-bio-export').onclick = () => {
      StorageAPI.exportChar(char.id);
      AppUtils.toast('Backup JSON baixado!');
    };

    document.getElementById('btn-save-bio').onclick = () => {
      char.name = document.getElementById('bio-name').value.trim() || char.name;
      char.className = document.getElementById('bio-class').value.trim();
      char.subclass = document.getElementById('bio-sub').value.trim();
      char.speciesName = document.getElementById('bio-sp').value.trim();
      char.backgroundName = document.getElementById('bio-bg').value.trim();
      char.speed = Number(document.getElementById('bio-speed').value) || 9;
      char.darkvision = Number(document.getElementById('bio-dv').value) || 0;
      char.size = document.getElementById('bio-size').value.trim();
      char.armorProfs = document.getElementById('bio-arm').value.trim();
      char.weaponProfs = document.getElementById('bio-wpn').value.trim();
      char.toolProfs = document.getElementById('bio-tools').value.trim();
      char.languages = document.getElementById('bio-lang').value.trim();
      char.notes = document.getElementById('bio-notes').value;
      saveChar(char);
      AppUtils.toast('Perfil salvo!');
    };
  }

  // ==================== MODAIS AUXILIARES ====================

  function openHpModal(char) {
    const html = `
      <div class="row">
        <div class="form-group"><label>PV Atual</label><input id="m-hp-cur" type="number" class="input" value="${char.hp.current}"></div>
        <div class="form-group"><label>PV Máximo</label><input id="m-hp-max" type="number" class="input" value="${char.hp.max}"></div>
      </div>
      <div class="form-group"><label>PV Temporário</label><input id="m-hp-temp" type="number" min="0" class="input" value="${char.hp.temp || 0}"></div>
      <button type="button" id="btn-save-hp" class="btn btn-primary btn-block">Salvar PV</button>
    `;
    App.openModal('Ajustar Pontos de Vida', html, () => {
      document.getElementById('btn-save-hp').onclick = () => {
        char.hp.max = Math.max(1, Number(document.getElementById('m-hp-max').value) || 1);
        char.hp.current = Math.max(0, Math.min(char.hp.max, Number(document.getElementById('m-hp-cur').value) || 0));
        char.hp.temp = Math.max(0, Number(document.getElementById('m-hp-temp').value) || 0);
        App.closeModal();
        saveChar(char);
      };
    });
  }

  function openAcModal(char, acObj) {
    const html = `
      <p class="subtitle" style="margin-bottom:10px;">Cálculo atual: <strong>${AppUtils.esc(acObj.formula)} = ${acObj.total}</strong></p>
      <div class="form-group">
        <label>Bônus Extra na CA (ajuste manual)</label>
        <input id="m-ac-custom" type="number" class="input" value="${Number(char.customAcBonus) || 0}">
      </div>
      <div class="form-group">
        <label>Bônus Extra na Iniciativa</label>
        <input id="m-init-custom" type="number" class="input" value="${Number(char.customInitBonus) || 0}">
      </div>
      <button type="button" id="btn-save-ac" class="btn btn-primary btn-block">Salvar</button>
    `;
    App.openModal('Classe de Armadura & Iniciativa', html, () => {
      document.getElementById('btn-save-ac').onclick = () => {
        char.customAcBonus = Number(document.getElementById('m-ac-custom').value) || 0;
        char.customInitBonus = Number(document.getElementById('m-init-custom').value) || 0;
        App.closeModal();
        saveChar(char);
      };
    });
  }

  function openAbilitiesModal(char) {
    const html = `
      ${DND55.ABILITIES.map(ab => `
        <div class="list-row">
          <strong>${ab.name}</strong>
          <div style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:12px;"><input type="checkbox" class="m-save-cb" value="${ab.id}" ${(char.saveProfs || []).includes(ab.id) ? 'checked' : ''}> TR</label>
            <input type="number" min="1" max="30" class="input m-ab-val" data-ab="${ab.id}" value="${char.abilities?.[ab.id] ?? 10}" style="width:70px; text-align:center;">
          </div>
        </div>
      `).join('')}
      <button type="button" id="btn-save-abs" class="btn btn-primary btn-block" style="margin-top:12px;">Salvar Atributos</button>
    `;
    App.openModal('Editar Atributos & TRs', html, () => {
      document.getElementById('btn-save-abs').onclick = () => {
        document.querySelectorAll('.m-ab-val').forEach(inp => {
          const v = parseInt(inp.value, 10);
          char.abilities[inp.dataset.ab] = isNaN(v) ? 10 : Math.max(1, Math.min(30, v));
        });
        char.saveProfs = Array.from(document.querySelectorAll('.m-save-cb:checked')).map(c => c.value);
        App.closeModal();
        saveChar(char);
      };
    });
  }

  function openSkillsModal(char) {
    const html = `
      <p class="subtitle" style="margin-bottom:8px;">Marque <strong>Prof</strong> (1×) ou <strong>Esp</strong> (2× Especialista).</p>
      ${DND55.SKILLS.map(sk => `
        <div class="list-row">
          <strong>${sk.name}</strong>
          <div style="display:flex; gap:10px; font-size:13px;">
            <label><input type="checkbox" class="m-sk-prof" value="${sk.id}" ${(char.skillProfs || []).includes(sk.id) ? 'checked' : ''}> Prof</label>
            <label><input type="checkbox" class="m-sk-exp" value="${sk.id}" ${(char.skillExpertise || []).includes(sk.id) ? 'checked' : ''}> Esp</label>
          </div>
        </div>
      `).join('')}
      <button type="button" id="btn-save-sk" class="btn btn-primary btn-block" style="margin-top:12px;">Salvar Perícias</button>
    `;
    App.openModal('Editar Proficiências', html, () => {
      document.getElementById('btn-save-sk').onclick = () => {
        const exp = Array.from(document.querySelectorAll('.m-sk-exp:checked')).map(c => c.value);
        const prof = Array.from(new Set([...Array.from(document.querySelectorAll('.m-sk-prof:checked')).map(c => c.value), ...exp]));
        char.skillProfs = prof;
        char.skillExpertise = exp;
        App.closeModal();
        saveChar(char);
      };
    });
  }

  function openSpellConfigModal(char) {
    if (!Array.isArray(char.spellSlots) || char.spellSlots.length < 9) {
      char.spellSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(lvl => ({ level: lvl, max: 0, used: 0 }));
    }
    const html = `
      <div class="form-group">
        <label>Atributo de Conjuração</label>
        <select id="m-sp-ab">
          <option value="">Não conjura</option>
          <option value="int" ${char.spellAbility === 'int' ? 'selected' : ''}>Inteligência (INT)</option>
          <option value="wis" ${char.spellAbility === 'wis' ? 'selected' : ''}>Sabedoria (SAB)</option>
          <option value="cha" ${char.spellAbility === 'cha' ? 'selected' : ''}>Carisma (CAR)</option>
        </select>
      </div>
      <label style="display:block; margin-bottom:6px; font-weight:600;">Espaços Máximos por Círculo</label>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:12px;">
        ${char.spellSlots.map(s => `
          <div class="form-group" style="margin:0;">
            <label>${s.level}º Círc.</label>
            <input type="number" min="0" max="9" class="input m-slot-max" data-lvl="${s.level}" value="${s.max || 0}">
          </div>
        `).join('')}
      </div>
      <button type="button" id="btn-save-sp" class="btn btn-primary btn-block">Salvar Conjuração</button>
    `;
    App.openModal('Configurar Conjuração', html, () => {
      document.getElementById('btn-save-sp').onclick = () => {
        char.spellAbility = document.getElementById('m-sp-ab').value || null;
        document.querySelectorAll('.m-slot-max').forEach(inp => {
          const s = char.spellSlots.find(x => x.level === Number(inp.dataset.lvl));
          if (s) {
            s.max = Math.max(0, Number(inp.value) || 0);
            s.used = Math.min(s.used || 0, s.max);
          }
        });
        App.closeModal();
        saveChar(char);
      };
    });
  }

  function openFeatureModal(char, existing) {
    const isEdit = Boolean(existing);
    const resolvedDesc = isEdit ? CharRules.resolveFeatureDesc(char, existing) : '';
    const html = `
      <div class="form-group"><label>Nome *</label><input id="m-f-name" class="input" value="${AppUtils.esc(isEdit ? existing.name : '')}" placeholder="Ex: Assassinar"></div>
      <div class="form-group"><label>Origem (opcional)</label><input id="m-f-src" class="input" value="${AppUtils.esc(isEdit ? existing.source : '')}" placeholder="Ex: Assassino Nv.3, Talento Nv.4"></div>
      <div class="form-group"><label>Descrição</label><textarea id="m-f-desc" rows="4" placeholder="O que essa habilidade faz...">${AppUtils.esc(resolvedDesc)}</textarea></div>
      <button type="button" id="btn-save-f" class="btn btn-primary btn-block">Salvar</button>
    `;
    App.openModal(isEdit ? 'Editar Habilidade' : 'Nova Habilidade / Traço', html, () => {
      document.getElementById('btn-save-f').onclick = () => {
        const name = document.getElementById('m-f-name').value.trim();
        if (!name) { AppUtils.toast('Informe o nome.'); return; }
        const source = document.getElementById('m-f-src').value.trim();
        const desc = document.getElementById('m-f-desc').value.trim();
        if (isEdit) {
          existing.name = name;
          existing.source = source;
          existing.desc = desc;
        } else {
          char.features = char.features || [];
          char.features.push({ id: AppUtils.uid('feat'), name, source, desc });
        }
        App.closeModal();
        saveChar(char);
      };
    });
  }

  function openXpModal(char) {
    const html = `
      <div class="form-group"><label>Somar XP ganho</label><input id="m-xp-add" type="number" class="input" placeholder="Ex: 500"></div>
      <div class="form-group"><label>Ou definir XP total manualmente</label><input id="m-xp-set" type="number" class="input" value="${char.xp || 0}"></div>
      <button type="button" id="btn-save-xp" class="btn btn-primary btn-block">Atualizar XP</button>
    `;
    App.openModal('Experiência (XP)', html, () => {
      document.getElementById('btn-save-xp').onclick = () => {
        const addVal = Number(document.getElementById('m-xp-add').value);
        const setVal = Number(document.getElementById('m-xp-set').value);
        if (addVal) char.xp = Math.max(0, (Number(char.xp) || 0) + addVal);
        else char.xp = Math.max(0, setVal || 0);
        App.closeModal();
        saveChar(char);
      };
    });
  }

function openLevelUpModal(char) {
    if (window.LevelUp && typeof window.LevelUp.open === 'function') {
      window.LevelUp.open(char, () => saveChar(char));
      return;
    }

    // Fallback caso o módulo LevelUp não esteja carregado
    if ((char.level || 1) >= 20) { AppUtils.toast('Personagem já está no nível máximo (20).'); return; }
    const nextLvl = (char.level || 1) + 1;
    const hitDie = char.hitDie || 8;
    const conMod = CharRules.getAbilityMod(char, 'con');
    const bonusPerLvl = (char.hasToughFeat ? 2 : 0) + (char.hasDwarfToughness ? 1 : 0);
    const avgGain = Math.max(1, Math.floor(hitDie / 2) + 1 + conMod + bonusPerLvl);

    const html = `
      <p style="margin-bottom:10px;">Subir para o <strong>Nível ${nextLvl}</strong> (Proficiência +${DND55.getProfBonus(nextLvl)}).</p>
      <div class="form-group">
        <label>Ganho de PV Máximo (média sugerida: +${avgGain})</label>
        <input id="m-lu-hp" type="number" min="1" class="input" value="${avgGain}">
      </div>
      <button type="button" id="btn-roll-lu-hp" class="btn btn-secondary btn-sm btn-block" style="margin-bottom:12px;">🎲 Rolar 1d${hitDie} ${DND55.formatMod(conMod + bonusPerLvl)}</button>
      <button type="button" id="btn-confirm-lu" class="btn btn-gold btn-block">Confirmar Nível ${nextLvl} ⬆️</button>
    `;

    App.openModal(`Subir para Nível ${nextLvl}`, html, () => {
      document.getElementById('btn-roll-lu-hp').onclick = () => {
        const r = Math.floor(Math.random() * hitDie) + 1;
        const gain = Math.max(1, r + conMod + bonusPerLvl);
        document.getElementById('m-lu-hp').value = gain;
        AppUtils.toast(`Rolou ${r} no d${hitDie} → +${gain} PV!`);
      };

      document.getElementById('btn-confirm-lu').onclick = () => {
        const gain = Math.max(1, Number(document.getElementById('m-lu-hp').value) || avgGain);
        char.level = nextLvl;
        char.hp.max += gain;
        char.hp.current += gain;

        const cls = DND55.getClassById(char.classId);
        if (cls?.featuresByLevel?.[nextLvl]) {
          cls.featuresByLevel[nextLvl].forEach(fName => {
            char.features.push({
              id: AppUtils.uid('feat'),
              name: fName,
              source: `${cls.name} Nv.${nextLvl}`,
              desc: DND55.getFeatureDescription ? DND55.getFeatureDescription(fName, char) : ''
            });
          });
        }
        App.closeModal();
        saveChar(char);
        AppUtils.toast(`${char.name} subiu para o Nível ${nextLvl}! (+${gain} PV)`);
      };
    });
  }

  return { open, setTab, renderCurrentTab };
})();
