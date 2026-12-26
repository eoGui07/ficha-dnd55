window.Sheet = (() => {
  let currentCharId = null;
  let activeTab = 'main';
  let editingSkills = false;

  function getChar() {
    return currentCharId ? StorageAPI.getById(currentCharId) : null;
  }

  function saveChar(char) {
    StorageAPI.save(char);
    updateHeader(char);
  }

  function open(charId) {
    currentCharId = charId;
    activeTab = 'main';
    editingSkills = false;
    const char = getChar();
    if (!char) return;
    updateHeader(char);
    setTab('main');
  }

  function updateHeader(char) {
    const nameEl = document.getElementById('sheet-char-name');
    const metaEl = document.getElementById('sheet-char-meta');
    if (nameEl) nameEl.textContent = char.name || 'Sem Nome';
    if (metaEl) {
      const sub = char.subclass ? ` (${char.subclass})` : '';
      metaEl.textContent = `Nível ${char.level} • ${char.speciesName} • ${char.className}${sub}`;
    }
  }

  function setTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.sheet-tab').forEach(el => {
      el.classList.toggle('active', el.id === `tab-${tabName}`);
    });
    document.querySelectorAll('.bottom-nav .nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    renderCurrentTab();
  }

  function renderCurrentTab() {
    const char = getChar();
    if (!char) return;
    updateHeader(char);

    const container = document.getElementById(`tab-${activeTab}`);
    if (!container) return;

    if (activeTab === 'main') {
      renderMainTab(container, char);
    } else if (activeTab === 'combat') {
      renderCombatTab(container, char);
    } else if (activeTab === 'inventory') {
      if (window.Inventory && Inventory.renderTab) {
        Inventory.renderTab(container, char, () => renderCurrentTab());
      } else {
        container.innerHTML = `<div class="empty-state"><p class="empty-title">Inventário pendente</p><p class="empty-desc">Adicione o arquivo js/inventory.js na Etapa 6.</p></div>`;
      }
    } else if (activeTab === 'dice') {
      if (window.Dice && Dice.renderTab) {
        Dice.renderTab(container);
      } else {
        container.innerHTML = `<div class="empty-state"><p class="empty-title">Rolador pendente</p><p class="empty-desc">Adicione o arquivo js/dice.js na Etapa 7.</p></div>`;
      }
    } else if (activeTab === 'bio') {
      renderBioTab(container, char);
    }
  }

  // ==================== ABA 1: FICHA PRINCIPAL ====================

  function renderMainTab(el, char) {
    const acInfo = CharRules.getAC(char);
    const initBonus = CharRules.getInitiativeBonus(char);
    const pb = CharRules.getProfBonus(char);
    const passivePerc = CharRules.getPassivePerception(char);
    const hpPct = Math.max(0, Math.min(100, Math.round((char.hp.current / Math.max(1, char.hp.max)) * 100)));
    const hdLeft = Math.max(0, (char.level || 1) - (char.hitDiceUsed || 0));

    el.innerHTML = `
      <div class="stat-strip">
        <div class="stat-box clickable" id="box-ac">
          <div class="stat-label">CA</div>
          <div class="stat-value">${acInfo.total}</div>
          <div class="stat-sub">Detalhes</div>
        </div>
        <div class="stat-box clickable" id="box-init">
          <div class="stat-label">Iniciativa</div>
          <div class="stat-value">${DND55.formatMod(initBonus)}</div>
          <div class="stat-sub">Rolar</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Desloc.</div>
          <div class="stat-value">${char.speed || 9}m</div>
          <div class="stat-sub">${AppUtils.esc(char.size || 'Médio')}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Prof.</div>
          <div class="stat-value">+${pb}</div>
          <div class="stat-sub">DV d${char.hitDie}</div>
        </div>
      </div>

      <!-- PONTOS DE VIDA -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3>Pontos de Vida</h3>
            <span class="subtitle">
              Dados de Vida: <strong>${hdLeft}/${char.level} (d${char.hitDie})</strong>
              ${char.hp.temp > 0 ? ` • <span style="color:#93c5fd;">+${char.hp.temp} Temp</span>` : ''}
            </span>
          </div>
          <div style="text-align:right;">
            <span style="font-size:22px; font-weight:800; color:${char.hp.current === 0 ? 'var(--danger)' : 'var(--text)'};">${char.hp.current}</span>
            <span class="subtitle" style="font-size:14px;"> / ${char.hp.max}</span>
          </div>
        </div>

        <div class="hp-bar-track">
          <div class="hp-bar-fill" style="width:${hpPct}%;"></div>
        </div>

        <div class="row" style="gap:6px; margin-bottom:10px;">
          <button class="btn btn-danger btn-sm hp-delta" data-delta="-5">-5</button>
          <button class="btn btn-danger btn-sm hp-delta" data-delta="-1">-1</button>
          <button class="btn btn-secondary btn-sm" id="btn-hp-modal">Ajustar</button>
          <button class="btn btn-green btn-sm hp-delta" data-delta="1">+1</button>
          <button class="btn btn-green btn-sm hp-delta" data-delta="5">+5</button>
        </div>

        <div class="row" style="gap:6px;">
          <button class="btn btn-secondary btn-sm" id="btn-short-rest">⛺ Descanso Curto</button>
          <button class="btn btn-secondary btn-sm" id="btn-long-rest">🌙 Descanso Longo</button>
          <button class="btn btn-sm ${char.heroicInspiration ? 'btn-gold' : 'btn-ghost'}" id="btn-inspiration">
            ${char.heroicInspiration ? '★ Inspiração' : '☆ Inspiração'}
          </button>
        </div>
      </div>

      ${char.hp.current <= 0 ? renderDeathSavesCard(char) : ''}

      <!-- ATRIBUTOS E TR -->
      <div class="card-header" style="margin-top:14px;">
        <div class="section-title" style="margin:0;">Atributos & Resistências</div>
        <button class="btn btn-ghost btn-sm" id="btn-edit-abilities">Editar</button>
      </div>
      <div class="ability-grid">
        ${DND55.ABILITIES.map(a => {
          const score = char.abilities[a.id] ?? 10;
          const mod = CharRules.getAbilityMod(char, a.id);
          const save = CharRules.getSaveBonus(char, a.id);
          const isProf = (char.saveProfs || []).includes(a.id);
          return `
            <div class="ability-card">
              <div class="ability-name">${a.short}</div>
              <div class="ability-mod roll-ability" data-ab="${a.id}">${DND55.formatMod(mod)}</div>
              <div class="ability-score">Valor ${score}</div>
              <button class="ability-save-btn ${isProf ? 'proficient' : ''}" data-save="${a.id}">
                ${isProf ? '●' : '○'} TR ${DND55.formatMod(save)}
              </button>
            </div>
          `;
        }).join('')}
      </div>

      <!-- PERÍCIAS -->
      <div class="card-header" style="margin-top:14px;">
        <div>
          <div class="section-title" style="margin:0;">Perícias</div>
          <span class="subtitle">Percepção Passiva: <strong style="color:var(--gold)">${passivePerc}</strong></span>
        </div>
        <button class="btn btn-sm ${editingSkills ? 'btn-gold' : 'btn-ghost'}" id="btn-toggle-edit-skills">
          ${editingSkills ? 'Concluir' : 'Editar Prof.'}
        </button>
      </div>

      ${editingSkills ? `<p class="subtitle" style="margin-bottom:8px;">Toque em cada perícia para alternar: Sem prof. → Proficiente (●) → Especialista (◉).</p>` : ''}

      <div>
        ${DND55.SKILLS.map(sk => {
          const bonus = CharRules.getSkillBonus(char, sk.id);
          const isExp = (char.skillExpertise || []).includes(sk.id);
          const isProf = (char.skillProfs || []).includes(sk.id);
          const dotClass = isExp ? 'exp' : (isProf ? 'prof' : '');
          const abShort = DND55.getAbilityById(sk.ability).short;
          return `
            <div class="list-row clickable skill-row" data-skill="${sk.id}">
              <div style="display:flex; align-items:center; gap:10px;">
                <span class="prof-dot ${dotClass}"></span>
                <div>
                  <strong>${sk.name}</strong>
                  <span class="subtitle"> (${abShort})</span>
                  ${isExp ? '<span class="tag gold" style="margin-left:4px;">2x</span>' : ''}
                </div>
              </div>
              <span class="bonus-pill">${DND55.formatMod(bonus)}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Listeners da aba Ficha
    document.getElementById('box-ac').onclick = () => openAcModal(char);
    document.getElementById('box-init').onclick = () => {
      Dice.rollD20({
        title: 'Iniciativa',
        bonus: initBonus,
        detail: `DES (${DND55.formatMod(CharRules.getAbilityMod(char, 'dex'))})${char.hasAlertFeat ? ` + Alerta (+${pb})` : ''}`
      });
    };

    el.querySelectorAll('.hp-delta').forEach(btn => {
      btn.onclick = () => applyHpDelta(char, Number(btn.dataset.delta));
    });

    document.getElementById('btn-hp-modal').onclick = () => openHpModal(char);
    document.getElementById('btn-short-rest').onclick = () => openShortRestModal(char);
    document.getElementById('btn-long-rest').onclick = () => doLongRest(char);
    document.getElementById('btn-inspiration').onclick = () => {
      char.heroicInspiration = !char.heroicInspiration;
      saveChar(char);
      renderCurrentTab();
    };

    // Death saves listeners
    if (char.hp.current <= 0) {
      const dsRoll = document.getElementById('btn-roll-death-save');
      if (dsRoll) {
        dsRoll.onclick = () => {
          Dice.rollD20({
            title: 'Teste contra a Morte',
            bonus: 0,
            detail: '10+ = Sucesso | 9- = Falha | 20 = Recupera 1 PV | 1 = 2 Falhas'
          });
        };
      }
      el.querySelectorAll('.ds-toggle').forEach(btn => {
        btn.onclick = () => {
          const type = btn.dataset.type;
          const idx = Number(btn.dataset.idx);
          char.deathSaves = char.deathSaves || { successes: 0, failures: 0 };
          char.deathSaves[type] = char.deathSaves[type] === idx ? idx - 1 : idx;
          saveChar(char);
          renderCurrentTab();
        };
      });
    }

    document.getElementById('btn-edit-abilities').onclick = () => openEditAbilitiesModal(char);

    el.querySelectorAll('.roll-ability').forEach(btn => {
      btn.onclick = () => {
        const ab = DND55.getAbilityById(btn.dataset.ab);
        const mod = CharRules.getAbilityMod(char, ab.id);
        Dice.rollD20({
          title: `Teste de ${ab.name}`,
          bonus: mod,
          detail: `${ab.name} ${char.abilities[ab.id]} (${DND55.formatMod(mod)})`
        });
      };
    });

    el.querySelectorAll('[data-save]').forEach(btn => {
      btn.onclick = () => {
        const ab = DND55.getAbilityById(btn.dataset.save);
        const mod = CharRules.getAbilityMod(char, ab.id);
        const isProf = (char.saveProfs || []).includes(ab.id);
        const total = CharRules.getSaveBonus(char, ab.id);
        Dice.rollD20({
          title: `TR de ${ab.name}`,
          bonus: total,
          detail: `${ab.short} (${DND55.formatMod(mod)})${isProf ? ` + Prof (+${pb})` : ''}`
        });
      };
    });

    document.getElementById('btn-toggle-edit-skills').onclick = () => {
      editingSkills = !editingSkills;
      renderCurrentTab();
    };

    el.querySelectorAll('.skill-row').forEach(row => {
      row.onclick = () => {
        const skId = row.dataset.skill;
        if (editingSkills) {
          cycleSkillProf(char, skId);
        } else {
          const sk = DND55.getSkillById(skId);
          const bonus = CharRules.getSkillBonus(char, skId);
          const isExp = (char.skillExpertise || []).includes(skId);
          const isProf = (char.skillProfs || []).includes(skId);
          const tag = isExp ? 'Especialista (2x Prof)' : (isProf ? 'Proficiente' : 'Sem proficiência');
          Dice.rollD20({
            title: sk.name,
            bonus,
            detail: `${DND55.getAbilityById(sk.ability).short} • ${tag}`
          });
        }
      };
    });
  }

  function renderDeathSavesCard(char) {
    const ds = char.deathSaves || { successes: 0, failures: 0 };
    return `
      <div class="card" style="border-color:var(--danger);">
        <div class="card-header">
          <h3 style="color:#fca5a5;">💀 Testes contra a Morte</h3>
          <button class="btn btn-danger btn-sm" id="btn-roll-death-save">Rolar d20</button>
        </div>
        <div class="row" style="justify-content:space-between;">
          <div>
            <span class="subtitle">Sucessos:</span>
            <div class="row-wrap" style="margin-top:4px;">
              ${[1, 2, 3].map(i => `<button class="btn btn-sm ds-toggle ${ds.successes >= i ? 'btn-green' : 'btn-secondary'}" data-type="successes" data-idx="${i}">✓</button>`).join('')}
            </div>
          </div>
          <div>
            <span class="subtitle">Falhas:</span>
            <div class="row-wrap" style="margin-top:4px;">
              ${[1, 2, 3].map(i => `<button class="btn btn-sm ds-toggle ${ds.failures >= i ? 'btn-danger' : 'btn-secondary'}" data-type="failures" data-idx="${i}">✕</button>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function applyHpDelta(char, delta) {
    if (delta < 0) {
      let dmg = Math.abs(delta);
      if (char.hp.temp > 0) {
        const absorbed = Math.min(char.hp.temp, dmg);
        char.hp.temp -= absorbed;
        dmg -= absorbed;
      }
      char.hp.current = Math.max(0, char.hp.current - dmg);
    } else {
      char.hp.current = Math.min(char.hp.max, char.hp.current + delta);
      if (char.hp.current > 0) {
        char.deathSaves = { successes: 0, failures: 0 };
      }
    }
    saveChar(char);
    renderCurrentTab();
  }

  function cycleSkillProf(char, skId) {
    char.skillProfs = char.skillProfs || [];
    char.skillExpertise = char.skillExpertise || [];
    const isProf = char.skillProfs.includes(skId);
    const isExp = char.skillExpertise.includes(skId);

    if (!isProf && !isExp) {
      char.skillProfs.push(skId);
    } else if (isProf && !isExp) {
      char.skillExpertise.push(skId);
    } else {
      char.skillProfs = char.skillProfs.filter(x => x !== skId);
      char.skillExpertise = char.skillExpertise.filter(x => x !== skId);
    }
    saveChar(char);
    renderCurrentTab();
  }

  // ==================== ABA 2: COMBATE, MAGIAS & HABILIDADES ====================

  function renderCombatTab(el, char) {
    const equippedWeapons = (char.items || []).filter(i => i.type === 'weapon' && i.equipped);
    const strMod = CharRules.getAbilityMod(char, 'str');
    const dexMod = CharRules.getAbilityMod(char, 'dex');
    const pb = CharRules.getProfBonus(char);
    const isMonk = char.classId === 'monge';
    const isRogue = char.classId === 'ladino';
    const spellStats = CharRules.getSpellStats(char);

    // Ataque desarmado automático
    const unarmedMod = isMonk ? Math.max(strMod, dexMod) : strMod;
    const unarmedAtk = unarmedMod + pb;
    let unarmedDmgFormula = `${Math.max(1, 1 + strMod)}`;
    let unarmedDice = null;
    if (isMonk) {
      const mDie = char.level >= 17 ? '1d12' : char.level >= 11 ? '1d10' : char.level >= 5 ? '1d8' : '1d6';
      unarmedDice = mDie;
      unarmedDmgFormula = `${mDie} ${DND55.formatMod(unarmedMod)}`;
    }

    const sneakDice = isRogue ? `${Math.ceil((char.level || 1) / 2)}d6` : null;

    el.innerHTML = `
      <div class="card-header">
        <div class="section-title" style="margin:0;">Armas Equipadas & Ataques</div>
        <button class="btn btn-gold btn-sm" id="btn-combat-add-weapon">+ Nova Arma</button>
      </div>

      ${equippedWeapons.length === 0 ? `
        <div class="card">
          <p class="subtitle">Nenhuma arma equipada no momento. Adicione ou equipe uma arma na aba <strong>Itens</strong> para calcular ataque e dano automaticamente.</p>
        </div>
      ` : equippedWeapons.map(item => {
        const ws = CharRules.getWeaponStats(char, item);
        return `
          <div class="card">
            <div class="card-header" style="margin-bottom:6px;">
              <div>
                <strong>${AppUtils.esc(item.name)}</strong>
                ${item.magicBonus ? `<span class="tag gold">${DND55.formatMod(item.magicBonus)}</span>` : ''}
                <div class="subtitle">${ws.abilityShort}${item.proficient !== false ? ' + Prof' : ''}${item.properties ? ` • ${AppUtils.esc(item.properties)}` : ''}</div>
              </div>
              ${ws.mastery.id !== 'nenhuma' ? `<span class="tag gold">${AppUtils.esc(ws.mastery.name)}</span>` : ''}
            </div>
            ${ws.mastery.id !== 'nenhuma' ? `<p class="subtitle" style="margin-bottom:8px;">⚡ ${AppUtils.esc(ws.mastery.desc)}</p>` : ''}
            <div class="row" style="gap:8px;">
              <button class="btn btn-primary btn-sm wpn-atk" data-id="${item.id}">
                🎯 Ataque (${DND55.formatMod(ws.attackBonus)})
              </button>
              <button class="btn btn-secondary btn-sm wpn-dmg" data-id="${item.id}">
                💥 ${AppUtils.esc(ws.damageFormula)} ${AppUtils.esc(ws.damageType)}
              </button>
            </div>
          </div>
        `;
      }).join('')}

      ${sneakDice ? `
        <div class="list-row clickable" id="btn-sneak-attack" style="border-color:var(--gold);">
          <div>
            <strong>🗡️ Ataque Furtivo (Ladino Nv.${char.level})</strong>
            <div class="subtitle">1x por turno com Vantagem ou aliado a 1,5m</div>
          </div>
          <span class="bonus-pill">+${sneakDice}</span>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-header" style="margin-bottom:6px;">
          <div>
            <strong>👊 Ataque Desarmado</strong>
            <div class="subtitle">${isMonk ? 'Artes Marciais (FOR ou DES)' : 'FOR + Prof • Empurrar / Agarrar'}</div>
          </div>
        </div>
        <div class="row" style="gap:8px;">
          <button class="btn btn-secondary btn-sm" id="btn-unarmed-atk">🎯 Ataque (${DND55.formatMod(unarmedAtk)})</button>
          <button class="btn btn-secondary btn-sm" id="btn-unarmed-dmg">💥 Dano (${unarmedDmgFormula})</button>
        </div>
      </div>

      <!-- CONJURAÇÃO -->
      <div class="card-header" style="margin-top:16px;">
        <div class="section-title" style="margin:0;">Conjuração & Espaços</div>
        <button class="btn btn-ghost btn-sm" id="btn-config-spells">Configurar</button>
      </div>

      ${spellStats ? renderSpellsCard(char, spellStats) : `
        <div class="card">
          <p class="subtitle">Sem atributo de conjuração ativo. Toque em <strong>Configurar</strong> se ganhar magias por subclasse, talento ou item.</p>
        </div>
      `}

      <!-- HABILIDADES E TRAÇOS -->
      <div class="card-header" style="margin-top:16px;">
        <div class="section-title" style="margin:0;">Habilidades & Traços</div>
        <button class="btn btn-gold btn-sm" id="btn-add-feature">+ Adicionar</button>
      </div>

      ${(char.features || []).length === 0 ? `
        <div class="card"><p class="subtitle">Nenhuma habilidade registrada.</p></div>
      ` : (char.features || []).map(f => `
        <div class="card" style="padding:11px 13px;">
          <div class="card-header" style="margin-bottom:${f.desc ? '6px' : '0'};">
            <div>
              <strong>${AppUtils.esc(f.name)}</strong>
              ${f.source ? `<span class="tag" style="margin-left:6px;">${AppUtils.esc(f.source)}</span>` : ''}
            </div>
            <button class="btn btn-ghost btn-sm edit-feat-btn" data-id="${f.id}">Editar</button>
          </div>
          ${f.desc ? `<p class="subtitle" style="white-space:pre-wrap;">${AppUtils.esc(f.desc)}</p>` : ''}
        </div>
      `).join('')}
    `;

    // Listeners de combate
    document.getElementById('btn-combat-add-weapon').onclick = () => {
      if (window.Inventory && Inventory.openItemModal) {
        Inventory.openItemModal(char, null, () => renderCurrentTab(), 'weapon');
      } else {
        AppUtils.toast('Adicione o arquivo js/inventory.js na Etapa 6.');
      }
    };

    el.querySelectorAll('.wpn-atk').forEach(btn => {
      btn.onclick = () => {
        const item = (char.items || []).find(i => i.id === btn.dataset.id);
        if (!item) return;
        const ws = CharRules.getWeaponStats(char, item);
        Dice.rollD20({
          title: `Ataque: ${item.name}`,
          bonus: ws.attackBonus,
          detail: `${ws.abilityShort} (${DND55.formatMod(ws.abMod)})${ws.prof ? ` + Prof (+${ws.prof})` : ''}${ws.magic ? ` + Mágico (${DND55.formatMod(ws.magic)})` : ''}`
        });
      };
    });

    el.querySelectorAll('.wpn-dmg').forEach(btn => {
      btn.onclick = () => {
        const item = (char.items || []).find(i => i.id === btn.dataset.id);
        if (!item) return;
        const ws = CharRules.getWeaponStats(char, item);
        Dice.rollExpression({
          title: `Dano: ${item.name} (${ws.damageType})`,
          formula: ws.damageFormula,
          detail: `${ws.damageDice} + ${ws.abilityShort} (${DND55.formatMod(ws.abMod)})${ws.magic ? ` + Mágico (${DND55.formatMod(ws.magic)})` : ''}`,
          allowCrit: true
        });
      };
    });

    const sneakBtn = document.getElementById('btn-sneak-attack');
    if (sneakBtn) {
      sneakBtn.onclick = () => {
        Dice.rollExpression({
          title: 'Dano: Ataque Furtivo',
          formula: sneakDice,
          detail: `Ladino Nível ${char.level} — Some ao dano da arma`,
          allowCrit: true
        });
      };
    }

    document.getElementById('btn-unarmed-atk').onclick = () => {
      Dice.rollD20({ title: 'Ataque Desarmado', bonus: unarmedAtk, detail: `Atributo + Prof (+${pb})` });
    };
    document.getElementById('btn-unarmed-dmg').onclick = () => {
      if (unarmedDice) {
        Dice.rollExpression({ title: 'Dano Desarmado (Artes Marciais)', formula: unarmedDmgFormula, detail: 'Contundente', allowCrit: true });
      } else {
        AppUtils.toast(`Dano Desarmado fixo: ${unarmedDmgFormula} Contundente.`);
      }
    };

    document.getElementById('btn-config-spells').onclick = () => openSpellConfigModal(char);

    if (spellStats) {
      const spAtkBtn = document.getElementById('btn-spell-atk');
      if (spAtkBtn) {
        spAtkBtn.onclick = () => {
          Dice.rollD20({
            title: 'Ataque Mágico',
            bonus: spellStats.attackBonus,
            detail: `${spellStats.abilityShort} (${DND55.formatMod(spellStats.mod)}) + Prof (+${pb})`
          });
        };
      }

      el.querySelectorAll('.slot-btn').forEach(btn => {
        btn.onclick = () => {
          const lvl = Number(btn.dataset.lvl);
          const idx = Number(btn.dataset.idx);
          const slot = char.spellSlots.find(s => s.level === lvl);
          if (!slot) return;
          slot.used = slot.used >= idx ? idx - 1 : idx;
          saveChar(char);
          renderCurrentTab();
        };
      });

      const spNotes = document.getElementById('spell-notes-area');
      if (spNotes) {
        spNotes.onblur = () => {
          char.spellsNotes = spNotes.value;
          saveChar(char);
        };
      }
    }

    document.getElementById('btn-add-feature').onclick = () => openFeatureModal(char, null);
    el.querySelectorAll('.edit-feat-btn').forEach(btn => {
      btn.onclick = () => openFeatureModal(char, btn.dataset.id);
    });
  }

  function renderSpellsCard(char, sp) {
    const activeSlots = (char.spellSlots || []).filter(s => s.max > 0);
    return `
      <div class="card">
        <div class="row" style="margin-bottom:12px;">
          <div class="stat-box">
            <div class="stat-label">Atributo</div>
            <div class="stat-value" style="font-size:17px;">${sp.abilityShort}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">CD Magia</div>
            <div class="stat-value">${sp.dc}</div>
          </div>
          <div class="stat-box clickable" id="btn-spell-atk">
            <div class="stat-label">Ataque</div>
            <div class="stat-value">${DND55.formatMod(sp.attackBonus)}</div>
            <div class="stat-sub">Rolar</div>
          </div>
        </div>

        ${activeSlots.length > 0 ? activeSlots.map(s => `
          <div class="list-row" style="margin-bottom:6px;">
            <strong>${s.level}º Círculo</strong>
            <div class="row-wrap" style="gap:5px;">
              ${Array.from({ length: s.max }, (_, idx) => {
                const used = (idx + 1) <= s.used;
                return `<button class="btn btn-sm slot-btn ${used ? 'btn-ghost' : 'btn-gold'}" data-lvl="${s.level}" data-idx="${idx + 1}" style="padding:4px 9px;">${used ? '✕' : '●'}</button>`;
              }).join('')}
            </div>
          </div>
        `).join('') : `<p class="subtitle" style="margin-bottom:8px;">Toque em <strong>Configurar</strong> para definir seus Espaços de Magia por círculo.</p>`}

        <div class="form-group" style="margin-top:10px; margin-bottom:0;">
          <label>Truques & Magias Preparadas</label>
          <textarea id="spell-notes-area" placeholder="Anote seus truques, magias preparadas e efeitos...">${AppUtils.esc(char.spellsNotes || '')}</textarea>
        </div>
      </div>
    `;
  }

  // ==================== ABA 5: PERFIL, XP & SUBIR DE NÍVEL ====================

  function renderBioTab(el, char) {
    const curXp = Number(char.xp) || 0;
    const nextXp = DND55.getNextLevelXp(char.level);
    const prevXp = DND55.XP_TABLE[Math.max(0, (char.level || 1) - 1)] || 0;
    const xpPct = char.level >= 20 ? 100 : Math.max(0, Math.min(100, Math.round(((curXp - prevXp) / Math.max(1, nextXp - prevXp)) * 100)));
    const readyToLevel = char.level < 20 && curXp >= nextXp;

    el.innerHTML = `
      <!-- XP E NÍVEL -->
      <div class="card" style="${readyToLevel ? 'border-color:var(--gold);' : ''}">
        <div class="card-header">
          <div>
            <h3>Nível ${char.level} ${readyToLevel ? '✨ Pronto para subir!' : ''}</h3>
            <span class="subtitle">XP: <strong>${curXp.toLocaleString('pt-BR')}</strong> ${char.level < 20 ? `/ ${nextXp.toLocaleString('pt-BR')}` : '(Nível Máximo)'}</span>
          </div>
          <span class="char-lvl-badge">Prof +${CharRules.getProfBonus(char)}</span>
        </div>
        <div class="xp-bar-track">
          <div class="xp-bar-fill" style="width:${xpPct}%;"></div>
        </div>
        <div class="row" style="margin-top:10px;">
          <button class="btn btn-secondary btn-sm" id="btn-add-xp">+ Adicionar XP</button>
          <button class="btn ${readyToLevel ? 'btn-gold' : 'btn-primary'} btn-sm" id="btn-level-up" ${char.level >= 20 ? 'disabled' : ''}>
            ⬆ Subir de Nível
          </button>
        </div>
      </div>

      <!-- IDENTIDADE -->
      <div class="card">
        <h3 style="margin-bottom:10px;">Dados do Personagem</h3>
        <div class="form-group">
          <label>Nome do Personagem</label>
          <input id="bio-name" class="input" value="${AppUtils.esc(char.name)}">
        </div>
        <div class="row">
          <div class="form-group">
            <label>Classe</label>
            <input id="bio-class" class="input" value="${AppUtils.esc(char.className)}">
          </div>
          <div class="form-group">
            <label>Subclasse</label>
            <input id="bio-subclass" class="input" value="${AppUtils.esc(char.subclass || '')}" placeholder="Ex: Assassino, Campeão...">
          </div>
        </div>
        <div class="row">
          <div class="form-group">
            <label>Espécie</label>
            <input id="bio-species" class="input" value="${AppUtils.esc(char.speciesName)}">
          </div>
          <div class="form-group">
            <label>Antecedente</label>
            <input id="bio-bg" class="input" value="${AppUtils.esc(char.backgroundName)}">
          </div>
        </div>
        <div class="row">
          <div class="form-group">
            <label>Deslocamento (m)</label>
            <input id="bio-speed" type="number" step="1.5" class="input" value="${char.speed || 9}">
          </div>
          <div class="form-group">
            <label>Visão no Escuro (m)</label>
            <input id="bio-dv" type="number" step="3" class="input" value="${char.darkvision || 0}">
          </div>
        </div>
        <div class="form-group">
          <label>Defesa Sem Armadura (Regra de CA)</label>
          <select id="bio-unarmored">
            <option value="" ${!char.unarmoredType ? 'selected' : ''}>Padrão (10 + DES)</option>
            <option value="barbarian" ${char.unarmoredType === 'barbarian' ? 'selected' : ''}>Bárbaro (10 + DES + CON)</option>
            <option value="monk" ${char.unarmoredType === 'monk' ? 'selected' : ''}>Monge (10 + DES + SAB)</option>
          </select>
        </div>
        <button class="btn btn-gold btn-sm btn-block" id="btn-save-bio">Salvar Alterações</button>
      </div>

      <!-- PROFICIÊNCIAS E ANOTAÇÕES -->
      <div class="card">
        <h3 style="margin-bottom:10px;">Proficiências & Anotações</h3>
        <div class="form-group">
          <label>Armaduras</label>
          <input id="bio-armors" class="input" value="${AppUtils.esc(char.armorProfs || '')}">
        </div>
        <div class="form-group">
          <label>Armas</label>
          <input id="bio-weapons" class="input" value="${AppUtils.esc(char.weaponProfs || '')}">
        </div>
        <div class="form-group">
          <label>Ferramentas & Idiomas</label>
          <input id="bio-tools" class="input" value="${AppUtils.esc(char.toolProfs || '')}" placeholder="Ferramentas">
        </div>
        <div class="form-group">
          <label>Idiomas</label>
          <input id="bio-langs" class="input" value="${AppUtils.esc(char.languages || 'Comum')}">
        </div>
        <div class="form-group">
          <label>Anotações da Campanha / História</label>
          <textarea id="bio-notes" placeholder="Missões, NPCs, aparência, anotações...">${AppUtils.esc(char.notes || '')}</textarea>
        </div>
        <button class="btn btn-secondary btn-sm btn-block" id="btn-save-notes">Salvar Proficiências & Notas</button>
      </div>

      <div class="card">
        <h3 style="margin-bottom:8px;">Backup da Ficha</h3>
        <p class="subtitle" style="margin-bottom:10px;">Exporte sua ficha em JSON para salvar no Google Drive ou mandar para outro aparelho.</p>
        <button class="btn btn-secondary btn-sm btn-block" id="btn-export-this">📤 Exportar Ficha (.json)</button>
      </div>
    `;

    document.getElementById('btn-add-xp').onclick = () => openAddXpModal(char);
    document.getElementById('btn-level-up').onclick = () => openLevelUpModal(char);

    document.getElementById('btn-save-bio').onclick = () => {
      char.name = document.getElementById('bio-name').value.trim() || char.name;
      char.className = document.getElementById('bio-class').value.trim() || char.className;
      char.subclass = document.getElementById('bio-subclass').value.trim();
      char.speciesName = document.getElementById('bio-species').value.trim() || char.speciesName;
      char.backgroundName = document.getElementById('bio-bg').value.trim() || char.backgroundName;
      char.speed = Number(document.getElementById('bio-speed').value) || 9;
      char.darkvision = Number(document.getElementById('bio-dv').value) || 0;
      char.unarmoredType = document.getElementById('bio-unarmored').value || null;
      saveChar(char);
      AppUtils.toast('Dados atualizados!');
      renderCurrentTab();
    };

    document.getElementById('btn-save-notes').onclick = () => {
      char.armorProfs = document.getElementById('bio-armors').value;
      char.weaponProfs = document.getElementById('bio-weapons').value;
      char.toolProfs = document.getElementById('bio-tools').value;
      char.languages = document.getElementById('bio-langs').value;
      char.notes = document.getElementById('bio-notes').value;
      saveChar(char);
      AppUtils.toast('Anotações salvas!');
    };

    document.getElementById('btn-export-this').onclick = () => {
      StorageAPI.exportChar(char.id);
      AppUtils.toast('Backup exportado!');
    };
  }

  // ==================== MODAIS DA FICHA ====================

  function openAcModal(char) {
    const ac = CharRules.getAC(char);
    App.openModal('Classe de Armadura (CA)', `
      <div class="roll-big-result">
        <div class="roll-big-number">${ac.total}</div>
        <div class="roll-detail">${AppUtils.esc(ac.formula)}</div>
      </div>
      <div class="form-group">
        <label>Bônus / Penalidade Extra na CA (ex: Magia Escudo, Estilo Defesa)</label>
        <input id="m-ac-extra" type="number" class="input" value="${char.customAcBonus || 0}">
      </div>
      <div class="form-group">
        <label>Bônus Extra na Iniciativa</label>
        <input id="m-init-extra" type="number" class="input" value="${char.customInitBonus || 0}">
      </div>
      <button id="m-ac-save" class="btn btn-primary btn-block">Salvar Ajustes</button>
    `, () => {
      document.getElementById('m-ac-save').onclick = () => {
        char.customAcBonus = Number(document.getElementById('m-ac-extra').value) || 0;
        char.customInitBonus = Number(document.getElementById('m-init-extra').value) || 0;
        saveChar(char);
        App.closeModal();
        renderCurrentTab();
      };
    });
  }

  function openHpModal(char) {
    App.openModal('Ajustar Pontos de Vida', `
      <div class="form-group">
        <label>Aplicar Dano ou Cura rápida</label>
        <input id="m-hp-amount" type="number" min="0" class="input" placeholder="Valor (ex: 12)">
      </div>
      <div class="row" style="margin-bottom:16px;">
        <button id="m-apply-dmg" class="btn btn-danger">Sofrer Dano</button>
        <button id="m-apply-heal" class="btn btn-green">Curar PV</button>
      </div>
      <hr style="border:none; border-top:1px solid var(--border); margin:12px 0;">
      <div class="row">
        <div class="form-group">
          <label>PV Atual</label>
          <input id="m-hp-cur" type="number" min="0" class="input" value="${char.hp.current}">
        </div>
        <div class="form-group">
          <label>PV Máximo</label>
          <input id="m-hp-max" type="number" min="1" class="input" value="${char.hp.max}">
        </div>
        <div class="form-group">
          <label>PV Temp</label>
          <input id="m-hp-temp" type="number" min="0" class="input" value="${char.hp.temp || 0}">
        </div>
      </div>
      <button id="m-hp-save" class="btn btn-primary btn-block">Salvar Valores</button>
    `, () => {
      document.getElementById('m-apply-dmg').onclick = () => {
        const val = Math.abs(Number(document.getElementById('m-hp-amount').value) || 0);
        if (val > 0) applyHpDelta(char, -val);
        App.closeModal();
      };
      document.getElementById('m-apply-heal').onclick = () => {
        const val = Math.abs(Number(document.getElementById('m-hp-amount').value) || 0);
        if (val > 0) applyHpDelta(char, val);
        App.closeModal();
      };
      document.getElementById('m-hp-save').onclick = () => {
        char.hp.max = Math.max(1, Number(document.getElementById('m-hp-max').value) || char.hp.max);
        char.hp.current = Math.max(0, Math.min(char.hp.max, Number(document.getElementById('m-hp-cur').value) || 0));
        char.hp.temp = Math.max(0, Number(document.getElementById('m-hp-temp').value) || 0);
        if (char.hp.current > 0) char.deathSaves = { successes: 0, failures: 0 };
        saveChar(char);
        App.closeModal();
        renderCurrentTab();
      };
    });
  }

  function openShortRestModal(char) {
    const hdLeft = Math.max(0, (char.level || 1) - (char.hitDiceUsed || 0));
    const conMod = CharRules.getAbilityMod(char, 'con');
    const formula = `1d${char.hitDie} ${DND55.formatMod(conMod)}`;

    App.openModal('Descanso Curto', `
      <p class="subtitle" style="margin-bottom:12px;">
        Você possui <strong>${hdLeft} de ${char.level}</strong> Dados de Vida (d${char.hitDie}) disponíveis.<br>
        Cura por dado: <strong style="color:var(--gold)">${formula}</strong> (mínimo 1).
      </p>
      <button id="m-sr-roll" class="btn btn-green btn-block" style="margin-bottom:10px;" ${hdLeft <= 0 ? 'disabled' : ''}>
        🎲 Gastar 1 Dado de Vida e Curar
      </button>
      <div class="form-group">
        <label>Ou informe o resultado se rolou no dado físico:</label>
        <div class="row">
          <input id="m-sr-manual" type="number" min="1" class="input" placeholder="Cura total">
          <button id="m-sr-apply" class="btn btn-secondary" ${hdLeft <= 0 ? 'disabled' : ''}>Aplicar</button>
        </div>
      </div>
    `, () => {
      document.getElementById('m-sr-roll').onclick = () => {
        const roll = Math.floor(Math.random() * char.hitDie) + 1;
        const heal = Math.max(1, roll + conMod);
        char.hitDiceUsed = (char.hitDiceUsed || 0) + 1;
        applyHpDelta(char, heal);
        AppUtils.toast(`Dado de Vida: ${roll} ${DND55.formatMod(conMod)} = +${heal} PV!`);
        App.closeModal();
      };
      document.getElementById('m-sr-apply').onclick = () => {
        const heal = Math.max(1, Number(document.getElementById('m-sr-manual').value) || 0);
        if (!heal) return;
        char.hitDiceUsed = (char.hitDiceUsed || 0) + 1;
        applyHpDelta(char, heal);
        AppUtils.toast(`Curado +${heal} PV no Descanso Curto!`);
        App.closeModal();
      };
    });
  }

  function doLongRest(char) {
    char.hp.current = char.hp.max;
    char.hp.temp = 0;
    char.deathSaves = { successes: 0, failures: 0 };
    // No D&D 5.5e (2024), Descanso Longo recupera TODOS os Dados de Vida!
    char.hitDiceUsed = 0;
    (char.spellSlots || []).forEach(s => { s.used = 0; });
    if (char.speciesId === 'humano') char.heroicInspiration = true;
    saveChar(char);
    AppUtils.toast('Descanso Longo concluído! PV, Dados de Vida e Espaços restaurados.');
    renderCurrentTab();
  }

  function openEditAbilitiesModal(char) {
    App.openModal('Editar Atributos & TR', `
      <p class="subtitle" style="margin-bottom:10px;">Altere valores de atributos e marque em quais Testes de Resistência você tem proficiência.</p>
      ${DND55.ABILITIES.map(a => {
        const prof = (char.saveProfs || []).includes(a.id);
        return `
          <div class="list-row">
            <strong>${a.name}</strong>
            <div style="display:flex; align-items:center; gap:10px;">
              <label style="font-size:12px; display:flex; align-items:center; gap:4px; color:var(--text-muted);">
                <input type="checkbox" class="m-save-cb" value="${a.id}" ${prof ? 'checked' : ''}> TR
              </label>
              <input type="number" min="1" max="30" class="input m-ab-val" data-ab="${a.id}" value="${char.abilities[a.id]}" style="width:72px; padding:6px; text-align:center;">
            </div>
          </div>
        `;
      }).join('')}
      <button id="m-ab-save" class="btn btn-primary btn-block" style="margin-top:12px;">Salvar Atributos</button>
    `, () => {
      document.getElementById('m-ab-save').onclick = () => {
        document.querySelectorAll('.m-ab-val').forEach(inp => {
          char.abilities[inp.dataset.ab] = Math.max(1, Math.min(30, Number(inp.value) || 10));
        });
        char.saveProfs = Array.from(document.querySelectorAll('.m-save-cb:checked')).map(cb => cb.value);
        saveChar(char);
        App.closeModal();
        renderCurrentTab();
        AppUtils.toast('Atributos atualizados!');
      };
    });
  }

  function openSpellConfigModal(char) {
    char.spellSlots = char.spellSlots && char.spellSlots.length === 9
      ? char.spellSlots
      : [1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => ({ level: l, max: 0, used: 0 }));

    App.openModal('Configurar Conjuração', `
      <div class="form-group">
        <label>Atributo de Conjuração</label>
        <select id="m-sp-ab">
          <option value="" ${!char.spellAbility ? 'selected' : ''}>Não conjura</option>
          <option value="int" ${char.spellAbility === 'int' ? 'selected' : ''}>Inteligência</option>
          <option value="wis" ${char.spellAbility === 'wis' ? 'selected' : ''}>Sabedoria</option>
          <option value="cha" ${char.spellAbility === 'cha' ? 'selected' : ''}>Carisma</option>
        </select>
      </div>
      <div class="section-title">Espaços Máximos por Círculo</div>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:14px;">
        ${char.spellSlots.map(s => `
          <div class="form-group" style="margin:0;">
            <label>${s.level}º Círculo</label>
            <input type="number" min="0" max="9" class="input m-slot-max" data-lvl="${s.level}" value="${s.max}">
          </div>
        `).join('')}
      </div>
      <button id="m-sp-save" class="btn btn-primary btn-block">Salvar Conjuração</button>
    `, () => {
      document.getElementById('m-sp-save').onclick = () => {
        char.spellAbility = document.getElementById('m-sp-ab').value || null;
        document.querySelectorAll('.m-slot-max').forEach(inp => {
          const lvl = Number(inp.dataset.lvl);
          const slot = char.spellSlots.find(s => s.level === lvl);
          if (slot) {
            slot.max = Math.max(0, Number(inp.value) || 0);
            if (slot.used > slot.max) slot.used = slot.max;
          }
        });
        saveChar(char);
        App.closeModal();
        renderCurrentTab();
      };
    });
  }

  function openFeatureModal(char, featId) {
    const existing = featId ? (char.features || []).find(f => f.id === featId) : null;
    App.openModal(existing ? 'Editar Habilidade' : 'Nova Habilidade / Traço', `
      <div class="form-group">
        <label>Nome</label>
        <input id="m-feat-name" class="input" value="${AppUtils.esc(existing ? existing.name : '')}" placeholder="Ex: Ação Ardilosa, Talento, Bênção...">
      </div>
      <div class="form-group">
        <label>Origem (opcional)</label>
        <input id="m-feat-source" class="input" value="${AppUtils.esc(existing ? existing.source : '')}" placeholder="Ex: Classe Nv.3, Mestre, Talento">
      </div>
      <div class="form-group">
        <label>Descrição / Efeito</label>
        <textarea id="m-feat-desc" placeholder="O que essa habilidade faz...">${AppUtils.esc(existing ? existing.desc : '')}</textarea>
      </div>
      <div class="row">
        ${existing ? `<button id="m-feat-del" class="btn btn-danger">Excluir</button>` : ''}
        <button id="m-feat-save" class="btn btn-primary">Salvar</button>
      </div>
    `, () => {
      if (existing) {
        document.getElementById('m-feat-del').onclick = () => {
          char.features = char.features.filter(f => f.id !== featId);
          saveChar(char);
          App.closeModal();
          renderCurrentTab();
        };
      }
      document.getElementById('m-feat-save').onclick = () => {
        const name = document.getElementById('m-feat-name').value.trim();
        if (!name) return AppUtils.toast('Digite o nome da habilidade.');
        const source = document.getElementById('m-feat-source').value.trim();
        const desc = document.getElementById('m-feat-desc').value.trim();
        char.features = char.features || [];
        if (existing) {
          existing.name = name;
          existing.source = source;
          existing.desc = desc;
        } else {
          char.features.unshift({ id: AppUtils.uid('feat'), name, source, desc });
        }
        saveChar(char);
        App.closeModal();
        renderCurrentTab();
      };
    });
  }

  function openAddXpModal(char) {
    App.openModal('Gerenciar Experiência (XP)', `
      <p class="subtitle" style="margin-bottom:10px;">XP atual: <strong>${(char.xp || 0).toLocaleString('pt-BR')}</strong></p>
      <div class="form-group">
        <label>Ganhar XP (+)</label>
        <div class="row">
          <input id="m-xp-add" type="number" min="0" class="input" placeholder="Ex: 350">
          <button id="m-xp-add-btn" class="btn btn-gold">Adicionar</button>
        </div>
      </div>
      <hr style="border:none; border-top:1px solid var(--border); margin:14px 0;">
      <div class="form-group">
        <label>Ou definir XP total manualmente</label>
        <div class="row">
          <input id="m-xp-set" type="number" min="0" class="input" value="${char.xp || 0}">
          <button id="m-xp-set-btn" class="btn btn-secondary">Definir</button>
        </div>
      </div>
    `, () => {
      document.getElementById('m-xp-add-btn').onclick = () => {
        const add = Number(document.getElementById('m-xp-add').value) || 0;
        if (add > 0) {
          char.xp = (Number(char.xp) || 0) + add;
          saveChar(char);
          AppUtils.toast(`+${add} XP adicionado!`);
        }
        App.closeModal();
        renderCurrentTab();
      };
      document.getElementById('m-xp-set-btn').onclick = () => {
        char.xp = Math.max(0, Number(document.getElementById('m-xp-set').value) || 0);
        saveChar(char);
        App.closeModal();
        renderCurrentTab();
      };
    });
  }

  function openLevelUpModal(char) {
    const newLevel = Math.min(20, (char.level || 1) + 1);
    const conMod = CharRules.getAbilityMod(char, 'con');
    const avgRoll = Math.floor(char.hitDie / 2) + 1;
    const extraPerLvl = (char.hasToughFeat ? 2 : 0) + (char.hasDwarfToughness ? 1 : 0);
    const defaultHpGain = Math.max(1, avgRoll + conMod + extraPerLvl);
    const cls = DND55.getClassById(char.classId);
    const newFeatures = (cls && cls.featuresByLevel && cls.featuresByLevel[newLevel]) ? cls.featuresByLevel[newLevel] : [];
    const isAsiLevel = [4, 8, 12, 16, 19].includes(newLevel);

    App.openModal(`⬆ Subir para o Nível ${newLevel}`, `
      <div class="card" style="border-color:var(--gold);">
        <strong>${AppUtils.esc(char.name)}</strong> vai do Nível ${char.level} → <strong style="color:var(--gold)">Nível ${newLevel}</strong>
        <div class="subtitle">Novo Bônus de Proficiência: +${DND55.getProfBonus(newLevel)}</div>
      </div>

      <div class="form-group">
        <label>Ganho de PV Máximo (Dado d${char.hitDie} + CON ${DND55.formatMod(conMod)}${extraPerLvl ? ` + Bônus +${extraPerLvl}` : ''})</label>
        <div class="row">
          <input id="lu-hp" type="number" min="1" class="input" value="${defaultHpGain}">
          <button id="lu-roll-hp" class="btn btn-secondary">🎲 Rolar d${char.hitDie}</button>
        </div>
        <span class="subtitle">Média oficial do livro: ${defaultHpGain} PV.</span>
      </div>

      ${newLevel === 3 && !char.subclass ? `
        <div class="form-group">
          <label>Subclasse (Nível 3)</label>
          <input id="lu-subclass" class="input" placeholder="Ex: Ladrão, Assassino, Campeão, Evocador...">
        </div>
      ` : ''}

      ${isAsiLevel ? `
        <div class="card">
          <h3 style="margin-bottom:6px; color:var(--gold);">Aumento de Atributo (opcional)</h3>
          <p class="subtitle" style="margin-bottom:8px;">Escolha até dois pontos (+1 e +1, ou +2 no mesmo) — ou deixe em branco se escolher um Talento.</p>
          <div class="row">
            <select id="lu-asi1">
              <option value="">+1 em (nenhum)</option>
              ${DND55.ABILITIES.map(a => `<option value="${a.id}">${a.name} (atual ${char.abilities[a.id]})</option>`).join('')}
            </select>
            <select id="lu-asi2">
              <option value="">+1 em (nenhum)</option>
              ${DND55.ABILITIES.map(a => `<option value="${a.id}">${a.name} (atual ${char.abilities[a.id]})</option>`).join('')}
            </select>
          </div>
        </div>
      ` : ''}

      ${newFeatures.length ? `
        <div class="card">
          <strong style="color:var(--gold);">Novas Habilidades de ${AppUtils.esc(char.className)}:</strong>
          <ul style="padding-left:18px; margin-top:6px; font-size:13px;">
            ${newFeatures.map(f => `<li>${AppUtils.esc(f)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <button id="lu-confirm" class="btn btn-primary btn-block btn-lg">Confirmar Nível ${newLevel} ✓</button>
    `, () => {
      document.getElementById('lu-roll-hp').onclick = () => {
        const r = Math.floor(Math.random() * char.hitDie) + 1;
        const total = Math.max(1, r + conMod + extraPerLvl);
        document.getElementById('lu-hp').value = total;
        AppUtils.toast(`Rolou ${r} no d${char.hitDie} → +${total} PV!`);
      };

      document.getElementById('lu-confirm').onclick = () => {
        const hpGain = Math.max(1, Number(document.getElementById('lu-hp').value) || defaultHpGain);
        char.level = newLevel;
        char.hp.max += hpGain;
        char.hp.current += hpGain;

        const minXpForNewLvl = DND55.XP_TABLE[newLevel - 1] || 0;
        if ((char.xp || 0) < minXpForNewLvl) char.xp = minXpForNewLvl;

        const subInp = document.getElementById('lu-subclass');
        if (subInp && subInp.value.trim()) char.subclass = subInp.value.trim();

        const asi1 = document.getElementById('lu-asi1')?.value;
        const asi2 = document.getElementById('lu-asi2')?.value;
        const oldConMod = CharRules.getAbilityMod(char, 'con');
        if (asi1) char.abilities[asi1] = Math.min(20, char.abilities[asi1] + 1);
        if (asi2) char.abilities[asi2] = Math.min(20, char.abilities[asi2] + 1);
        const newConMod = CharRules.getAbilityMod(char, 'con');
        if (newConMod > oldConMod) {
          const retroHp = (newConMod - oldConMod) * newLevel;
          char.hp.max += retroHp;
          char.hp.current += retroHp;
        }

        char.features = char.features || [];
        newFeatures.forEach(fName => {
          char.features.unshift({ id: AppUtils.uid('feat'), name: fName, source: `${char.className} Nv.${newLevel}`, desc: '' });
        });

        saveChar(char);
        App.closeModal();
        renderCurrentTab();
        AppUtils.toast(`Parabéns! ${char.name} subiu para o Nível ${newLevel}!`);
      };
    });
  }

  return {
    open,
    setTab,
    renderCurrentTab,
    getChar
  };
})();
