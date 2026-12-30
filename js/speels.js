window.Spells = (() => {
  const SCHOOLS = [
    'Abjuração', 'Adivinhação', 'Encantamento', 'Evocação',
    'Ilusão', 'Invocação', 'Necromancia', 'Transmutação'
  ];

  const CLASSES = [
    { id: 'bardo', label: 'Bardo' },
    { id: 'bruxo', label: 'Bruxo' },
    { id: 'clerigo', label: 'Clérigo' },
    { id: 'druida', label: 'Druida' },
    { id: 'feiticeiro', label: 'Feiticeiro' },
    { id: 'guardiao', label: 'Guardião' },
    { id: 'mago', label: 'Mago' },
    { id: 'paladino', label: 'Paladino' }
  ];

  const ABILITIES = {
    str: 'Força', dex: 'Destreza', con: 'Constituição',
    int: 'Inteligência', wis: 'Sabedoria', cha: 'Carisma'
  };

  const AB_SHORT = {
    str: 'FOR', dex: 'DES', con: 'CON',
    int: 'INT', wis: 'SAB', cha: 'CAR'
  };

  const DMG_TYPES = [
    'Ácido', 'Contundente', 'Cortante', 'Elétrico', 'Energético',
    'Gélido', 'Ígneo', 'Necrótico', 'Perfurante', 'Psíquico',
    'Radiante', 'Trovejante', 'Venenoso', 'Cura (PV)'
  ];

  const uiState = {
    filter: 'all',
    search: '',
    expandedIds: new Set()
  };

  function norm(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function getCatalog() {
    return Array.isArray(window.SPELLS_CATALOG) ? window.SPELLS_CATALOG : [];
  }

  function ensureState(char) {
    if (!Array.isArray(char.spellCards)) char.spellCards = [];
    if (!char.spellSlots || typeof char.spellSlots !== 'object') {
      char.spellSlots = {};
    }
    for (let lvl = 1; lvl <= 9; lvl++) {
      if (!char.spellSlots[lvl] || typeof char.spellSlots[lvl] !== 'object') {
        char.spellSlots[lvl] = { max: 0, used: 0 };
      } else {
        char.spellSlots[lvl].max = Math.max(0, Number(char.spellSlots[lvl].max) || 0);
        char.spellSlots[lvl].used = Math.max(0, Math.min(char.spellSlots[lvl].max, Number(char.spellSlots[lvl].used) || 0));
      }
    }
    if (char.activeConcentration === undefined) char.activeConcentration = null;
  }

  function detectLegacyText(char) {
    const candidates = [
      char.spellsText,
      char.spellNotes,
      typeof char.spells === 'string' ? char.spells : ''
    ];
    return candidates.find(v => typeof v === 'string' && v.trim().length > 0) || '';
  }

  function getCantripDice(card, charLevel) {
    const base = card.damageDice || '';
    const cs = card.cantripScaling;
    if (!cs || Number(card.level) !== 0) return base;
    const lvl = Number(charLevel) || 1;
    if (lvl >= 17 && cs['17']) return cs['17'];
    if (lvl >= 11 && cs['11']) return cs['11'];
    if (lvl >= 5 && cs['5']) return cs['5'];
    return base;
  }

  function scaleUpcastDice(baseFormula, upcastDice, diff) {
    const cleanBase = String(baseFormula || '').replace(/\s+/g, '');
    const cleanUp = String(upcastDice || '').replace(/\s+/g, '');
    if (!cleanBase || !cleanUp || diff <= 0) return cleanBase;

    const mUp = cleanUp.match(/^(\d+)d(\d+)$/i);
    if (!mUp) return cleanBase;
    const extraCount = Number(mUp[1]) * diff;
    const extraSides = Number(mUp[2]);

    const mBase = cleanBase.match(/^(\d+)d(\d+)([+-]\d+)?$/i);
    if (mBase && Number(mBase[2]) === extraSides) {
      const totalCount = Number(mBase[1]) + extraCount;
      const tail = mBase[3] || '';
      return `${totalCount}d${extraSides}${tail}`;
    }
    return `${cleanBase} + ${extraCount}d${extraSides}`;
  }

  function getEffectiveRollFormula(card, char, castLevel) {
    const lvl = Number(card.level) || 0;
    const diff = lvl > 0 ? Math.max(0, Number(castLevel) - lvl) : 0;
    const stats = CharRules.getSpellStats(char);
    const spellMod = stats ? stats.mod : 0;

    if (card.flatHeal && !card.damageDice) {
      const total = Number(card.flatHeal) + diff * (Number(card.upcastFlat) || 0);
      return { diceFormula: '', bonus: 0, flatTotal: total, isFlat: true };
    }

    const baseDice = lvl === 0 ? getCantripDice(card, char.level) : (card.damageDice || '');
    if (!baseDice) return { diceFormula: '', bonus: 0, flatTotal: 0, isFlat: false };

    const scaled = diff > 0 ? scaleUpcastDice(baseDice, card.upcastDice, diff) : baseDice;
    const extraFlat = diff > 0 && !card.upcastDice ? diff * (Number(card.upcastFlat) || 0) : 0;
    const bonus = (card.addSpellMod ? spellMod : 0) + extraFlat;
    return { diceFormula: scaled, bonus, flatTotal: 0, isFlat: false };
  }

  function formatCompactFormula(formulaObj) {
    if (formulaObj.isFlat) return `${formulaObj.flatTotal} PV`;
    if (!formulaObj.diceFormula) return '';
    if (!formulaObj.bonus) return formulaObj.diceFormula;
    return `${formulaObj.diceFormula} ${DND55.formatMod(formulaObj.bonus)}`;
  }

  function cardFromCatalog(sp) {
    return {
      id: AppUtils.uid('spl'),
      catalogId: sp.id || '',
      isCustom: false,
      name: sp.name,
      level: Number(sp.level) || 0,
      school: sp.school || 'Evocação',
      classes: Array.isArray(sp.classes) ? [...sp.classes] : [],
      castingTime: sp.castingTime || 'Ação',
      range: sp.range || 'Pessoal',
      components: sp.components || 'V, S',
      duration: sp.duration || 'Instantânea',
      ritual: Boolean(sp.ritual),
      concentration: Boolean(sp.concentration),
      prepared: Number(sp.level) === 0 ? true : true,
      alwaysPrepared: false,
      sourceTag: 'Livro 5.5e',
      desc: sp.desc || '',
      higherLevels: sp.higherLevels || '',
      resolution: sp.resolution || 'none',
      saveAbility: sp.saveAbility || '',
      damageDice: sp.damageDice || '',
      damageType: sp.damageType || '',
      isHealing: Boolean(sp.isHealing),
      flatHeal: Number(sp.flatHeal) || 0,
      addSpellMod: Boolean(sp.addSpellMod),
      halfOnSave: Boolean(sp.halfOnSave),
      area: sp.area || '',
      upcastDice: sp.upcastDice || '',
      upcastFlat: Number(sp.upcastFlat) || 0,
      cantripScaling: sp.cantripScaling || null,
      consumesMaterial: Boolean(sp.consumesMaterial),
      materialCost: sp.materialCost || ''
    };
  }

  function commit(char, onMutate) {
    StorageAPI.save(char);
    if (typeof onMutate === 'function') onMutate();
  }

  function getAvailableSlotLevels(char, minLevel) {
    const levels = [];
    for (let lvl = Math.max(1, minLevel); lvl <= 9; lvl++) {
      const slot = char.spellSlots[lvl];
      if (slot && slot.max > 0) {
        levels.push({ level: lvl, max: slot.max, used: slot.used, remaining: Math.max(0, slot.max - slot.used) });
      }
    }
    return levels;
  }

  // ==================== RENDER PRINCIPAL ====================

  function renderSection(char, target, onMutate) {
    ensureState(char);
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (!el) return;

    const stats = CharRules.getSpellStats(char);
    const legacyText = detectLegacyText(char);
    const cards = char.spellCards;
    const term = norm(uiState.search);

    const filtered = cards.filter(c => {
      if (uiState.filter === 'prepared' && !c.prepared && !c.alwaysPrepared && c.level > 0) return false;
      if (uiState.filter === 'cantrip' && Number(c.level) !== 0) return false;
      if (uiState.filter === 'conc' && !c.concentration) return false;
      if (uiState.filter === 'ritual' && !c.ritual) return false;
      if (uiState.filter === 'custom' && !c.isCustom) return false;
      if (term) {
        const hay = norm(`${c.name} ${c.school} ${c.sourceTag || ''} ${c.desc || ''}`);
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    const groups = new Map();
    for (let lvl = 0; lvl <= 9; lvl++) groups.set(lvl, []);
    filtered
      .slice()
      .sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name, 'pt-BR'))
      .forEach(c => groups.get(Math.min(9, Math.max(0, Number(c.level) || 0))).push(c));

    const slotCircles = [];
    for (let lvl = 1; lvl <= 9; lvl++) {
      if (char.spellSlots[lvl].max > 0) slotCircles.push(lvl);
    }

    const prepCount = cards.filter(c => Number(c.level) > 0 && c.prepared && !c.alwaysPrepared).length;

    const statsBarHtml = stats ? `
      <div class="spell-stats-bar">
        <div class="spell-stat">
          <span class="spell-stat-label">Atributo</span>
          <strong>${AppUtils.esc(stats.abilityShort)} (${DND55.formatMod(stats.mod)})</strong>
        </div>
        <div class="spell-stat">
          <span class="spell-stat-label">CD de Magia</span>
          <strong>${stats.dc}</strong>
        </div>
        <div class="spell-stat">
          <span class="spell-stat-label">Ataque Mágico</span>
          <strong>${DND55.formatMod(stats.attackBonus)}</strong>
        </div>
        <div class="spell-stat">
          <span class="spell-stat-label">Preparadas</span>
          <strong>${prepCount}</strong>
        </div>
      </div>
    ` : `
      <div class="spell-warn-box">
        Defina um <strong>Atributo de Conjuração</strong> na ficha para calcular CD e Ataque Mágico automaticamente.
      </div>
    `;

    const concBannerHtml = char.activeConcentration ? `
      <div class="spell-conc-banner">
        <div>
          <span class="tag gold">Concentração Ativa</span>
          <strong style="margin-left:6px;">${AppUtils.esc(char.activeConcentration.name)}</strong>
          <div class="subtitle">
            ${char.activeConcentration.circle > 0 ? `${char.activeConcentration.circle}º círculo • ` : ''}${AppUtils.esc(char.activeConcentration.duration || '')}
            • Ao sofrer dano: Salvaguarda CON (CD máx 10 ou metade do dano)
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" id="btn-end-conc">Encerrar</button>
      </div>
    ` : '';

    const slotsHtml = `
      <div class="spell-slots-box">
        <div class="spell-slots-head">
          <strong>Espaços de Magia</strong>
          <div class="row-wrap" style="gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-long-rest-slots">↺ Descanso Longo</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-config-slots">⚙ Espaços</button>
          </div>
        </div>
        ${slotCircles.length === 0 ? `
          <p class="subtitle" style="margin-top:6px;">Nenhum espaço configurado. Toque em <strong>⚙ Espaços</strong> para definir seus círculos.</p>
        ` : `
          <div class="spell-slots-grid">
            ${slotCircles.map(lvl => {
              const s = char.spellSlots[lvl];
              const rem = Math.max(0, s.max - s.used);
              const pips = [];
              for (let i = 0; i < s.max; i++) {
                const isUsed = i < s.used;
                pips.push(`<button type="button" class="slot-pip ${isUsed ? 'used' : ''}" data-lvl="${lvl}" title="${isUsed ? 'Recuperar espaço' : 'Gastar espaço'}"></button>`);
              }
              return `
                <div class="slot-row">
                  <span class="slot-lvl">${lvl}º</span>
                  <div class="slot-pips">${pips.join('')}</div>
                  <span class="subtitle">${rem}/${s.max}</span>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    const filters = [
      { id: 'all', label: `Todas (${cards.length})` },
      { id: 'prepared', label: 'Preparadas' },
      { id: 'cantrip', label: 'Truques' },
      { id: 'conc', label: 'Concentração' },
      { id: 'ritual', label: 'Ritual' },
      { id: 'custom', label: 'Personalizadas' }
    ];

    const groupsHtml = [];
    groups.forEach((list, lvl) => {
      if (list.length === 0) return;
      const heading = lvl === 0 ? 'Truques (Círculo 0)' : `${lvl}º Círculo`;
      groupsHtml.push(`
        <div class="spell-group">
          <h4 class="spell-group-title">${heading} <span class="tag">${list.length}</span></h4>
          <div class="spell-cards-grid">
            ${list.map(c => renderSpellCardHtml(char, c, stats)).join('')}
          </div>
        </div>
      `);
    });

    el.innerHTML = `
      <div class="spells-module">
        ${statsBarHtml}
        ${concBannerHtml}
        ${slotsHtml}

        <div class="spell-toolbar">
          <button type="button" class="btn btn-primary" id="btn-open-spell-catalog" style="flex:1;">
            📚 Listar Magias do Livro
          </button>
          <button type="button" class="btn btn-gold" id="btn-create-custom-spell">
            + Criar Magia
          </button>
        </div>

        ${legacyText ? `
          <button type="button" class="btn btn-secondary btn-sm btn-block" id="btn-view-legacy-spells" style="margin-bottom:10px;">
            📝 Ver anotações antigas de magias (texto salvo anteriormente)
          </button>
        ` : ''}

        <input type="search" id="spell-search-input" class="input spell-search"
               placeholder="Buscar no grimório da ficha..." value="${AppUtils.esc(uiState.search)}">

        <div class="spell-filter-row">
          ${filters.map(f => `
            <button type="button" class="pill-filter ${uiState.filter === f.id ? 'active' : ''}" data-filter="${f.id}">
              ${AppUtils.esc(f.label)}
            </button>
          `).join('')}
        </div>

        ${groupsHtml.length > 0 ? groupsHtml.join('') : `
          <div class="empty-state">
            <p class="empty-title">${cards.length === 0 ? 'Nenhuma magia adicionada ainda' : 'Nenhuma magia encontrada nesse filtro'}</p>
            <p class="empty-desc">Use <strong>Listar Magias do Livro</strong> para escolher com as características oficiais ou <strong>+ Criar Magia</strong> para registrar uma magia despertada pelo mestre.</p>
          </div>
        `}
      </div>
    `;

    // Bind eventos
    const rerender = () => renderSection(char, el, onMutate);

    const endConc = el.querySelector('#btn-end-conc');
    if (endConc) {
      endConc.onclick = () => {
        const name = char.activeConcentration?.name || 'magia';
        char.activeConcentration = null;
        commit(char, onMutate);
        AppUtils.toast(`Concentração encerrada: ${name}.`);
        rerender();
      };
    }

    el.querySelector('#btn-config-slots').onclick = () => openSlotsModal(char, () => {
      if (typeof onMutate === 'function') onMutate();
      rerender();
    });

    el.querySelector('#btn-long-rest-slots').onclick = () => {
      for (let lvl = 1; lvl <= 9; lvl++) char.spellSlots[lvl].used = 0;
      char.activeConcentration = null;
      commit(char, onMutate);
      AppUtils.toast('Todos os espaços de magia recuperados (Descanso Longo).');
      rerender();
    };

    el.querySelectorAll('.slot-pip').forEach(pip => {
      pip.onclick = () => {
        const lvl = Number(pip.dataset.lvl);
        const slot = char.spellSlots[lvl];
        if (!slot) return;
        if (pip.classList.contains('used')) slot.used = Math.max(0, slot.used - 1);
        else slot.used = Math.min(slot.max, slot.used + 1);
        commit(char, onMutate);
        rerender();
      };
    });

    el.querySelector('#btn-open-spell-catalog').onclick = () => openCatalogModal(char, () => {
      if (typeof onMutate === 'function') onMutate();
      rerender();
    });

    el.querySelector('#btn-create-custom-spell').onclick = () => openCustomSpellModal(char, null, () => {
      if (typeof onMutate === 'function') onMutate();
      rerender();
    });

    const legBtn = el.querySelector('#btn-view-legacy-spells');
    if (legBtn) {
      legBtn.onclick = () => {
        App.openModal('Anotações Antigas de Magias', `
          <p class="subtitle" style="margin-bottom:8px;">Este texto estava salvo no campo antigo antes dos cards. Use como referência para adicionar as magias pelo catálogo:</p>
          <pre class="legacy-spell-box">${AppUtils.esc(legacyText)}</pre>
        `);
      };
    }

    const searchInput = el.querySelector('#spell-search-input');
    searchInput.oninput = () => {
      uiState.search = searchInput.value;
      const pos = searchInput.selectionStart;
      rerender();
      const again = el.querySelector('#spell-search-input');
      if (again) {
        again.focus();
        again.setSelectionRange(pos, pos);
      }
    };

    el.querySelectorAll('.pill-filter').forEach(btn => {
      btn.onclick = () => {
        uiState.filter = btn.dataset.filter;
        rerender();
      };
    });

    el.querySelectorAll('[data-spell-action]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const action = btn.dataset.spellAction;
        const card = char.spellCards.find(x => x.id === id);
        if (!card) return;

        if (action === 'toggle-desc') {
          if (uiState.expandedIds.has(id)) uiState.expandedIds.delete(id);
          else uiState.expandedIds.add(id);
          rerender();
        } else if (action === 'toggle-prep') {
          card.prepared = !card.prepared;
          commit(char, onMutate);
          rerender();
        } else if (action === 'cast') {
          openCastModal(char, card, () => {
            if (typeof onMutate === 'function') onMutate();
            rerender();
          });
        } else if (action === 'edit') {
          openCustomSpellModal(char, card, () => {
            if (typeof onMutate === 'function') onMutate();
            rerender();
          });
        } else if (action === 'delete') {
          if (confirm(`Remover "${card.name}" do grimório desta ficha?`)) {
            char.spellCards = char.spellCards.filter(x => x.id !== id);
            if (char.activeConcentration?.id === id) char.activeConcentration = null;
            commit(char, onMutate);
            AppUtils.toast(`"${card.name}" removida.`);
            rerender();
          }
        }
      };
    });
  }

  function renderSpellCardHtml(char, c, stats) {
    const isExpanded = uiState.expandedIds.has(c.id);
    const isConcNow = char.activeConcentration?.id === c.id;
    const formulaObj = getEffectiveRollFormula(c, char, c.level);
    const compactRoll = formatCompactFormula(formulaObj);
    const circleTag = Number(c.level) === 0 ? 'Truque' : `${c.level}º Círculo`;
    const isPrepared = Number(c.level) === 0 || c.alwaysPrepared || c.prepared;

    let mechBadges = '';
    if (c.resolution === 'attack' && stats) {
      mechBadges += `<span class="tag green">Ataque ${DND55.formatMod(stats.attackBonus)}</span>`;
    } else if (c.resolution === 'save' && c.saveAbility) {
      const dcText = stats ? ` CD ${stats.dc}` : '';
      mechBadges += `<span class="tag red">SG ${AB_SHORT[c.saveAbility] || c.saveAbility.toUpperCase()}${dcText}</span>`;
    }
    if (compactRoll) {
      mechBadges += `<span class="tag ${c.isHealing ? 'green' : 'gold'}">${c.isHealing ? 'Cura' : 'Dano'} ${AppUtils.esc(compactRoll)}</span>`;
    }
    if (c.area) {
      mechBadges += `<span class="tag">${AppUtils.esc(c.area)}</span>`;
    }

    return `
      <article class="spell-card ${!isPrepared ? 'unprepared' : ''} ${isConcNow ? 'is-conc' : ''}">
        <div class="spell-card-header">
          <div>
            <h5 class="spell-card-title">${AppUtils.esc(c.name)}</h5>
            <div class="row-wrap" style="gap:4px; margin-top:4px;">
              <span class="tag gold">${circleTag}</span>
              <span class="tag">${AppUtils.esc(c.school)}</span>
              ${c.concentration ? `<span class="tag">C</span>` : ''}
              ${c.ritual ? `<span class="tag">R</span>` : ''}
              ${c.alwaysPrepared ? `<span class="tag green">Sempre</span>` : ''}
              ${c.isCustom ? `<span class="tag purple">${AppUtils.esc(c.sourceTag || 'Personalizada')}</span>` : ''}
            </div>
          </div>
          ${Number(c.level) > 0 && !c.alwaysPrepared ? `
            <button type="button" class="prep-toggle ${c.prepared ? 'active' : ''}"
                    data-spell-action="toggle-prep" data-id="${c.id}"
                    title="${c.prepared ? 'Preparada (clique para despreparar)' : 'Não preparada (clique para preparar)'}">
              ${c.prepared ? '● Prep' : '○ Prep'}
            </button>
          ` : ''}
        </div>

        <div class="spell-meta-grid">
          <div><span>Tempo</span><strong>${AppUtils.esc(c.castingTime)}</strong></div>
          <div><span>Alcance</span><strong>${AppUtils.esc(c.range)}</strong></div>
          <div><span>Duração</span><strong>${AppUtils.esc(c.duration)}</strong></div>
          <div><span>Comp.</span><strong>${AppUtils.esc(c.components)}</strong></div>
        </div>

        ${(c.consumesMaterial || c.materialCost) ? `
          <div class="spell-mat-alert">
            ${c.consumesMaterial ? '⚠️ Consome material' : '💎 Material com custo'}${c.materialCost ? `: ${AppUtils.esc(c.materialCost)}` : ''}
          </div>
        ` : ''}

        ${mechBadges ? `<div class="row-wrap" style="gap:4px; margin-top:6px;">${mechBadges}</div>` : ''}

        ${isExpanded ? `
          <div class="spell-desc-box">
            <p>${AppUtils.esc(c.desc || 'Sem descrição registrada.').replace(/\n/g, '<br>')}</p>
            ${c.higherLevels ? `<p class="spell-higher"><strong>Círculo Superior:</strong> ${AppUtils.esc(c.higherLevels.replace(/^Usando um Espa[cç]o de Magia de C[ií]rculo Superior\.\s*/i, ''))}</p>` : ''}
            ${c.halfOnSave ? `<p class="subtitle" style="margin-top:6px;"><em>Em caso de sucesso na salvaguarda, o alvo sofre metade do dano.</em></p>` : ''}
          </div>
        ` : ''}

        <div class="spell-card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-spell-action="cast" data-id="${c.id}" style="flex:1;">
            ⚡ Conjurar
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-spell-action="toggle-desc" data-id="${c.id}">
            ${isExpanded ? 'Ocultar' : 'Detalhes'}
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-spell-action="edit" data-id="${c.id}" title="Editar">✎</button>
          <button type="button" class="btn btn-danger btn-sm" data-spell-action="delete" data-id="${c.id}" title="Remover">✕</button>
        </div>
      </article>
    `;
  }

  // ==================== MODAL: CONJURAR / USAR ====================

  function openCastModal(char, card, onDone) {
    ensureState(char);
    const stats = CharRules.getSpellStats(char);
    const baseLvl = Number(card.level) || 0;
    const availSlots = baseLvl > 0 ? getAvailableSlotLevels(char, baseLvl) : [];
    const defaultSlot = availSlots.find(s => s.remaining > 0)?.level || baseLvl;

    let selectedMode = baseLvl === 0 ? 'cantrip' : (availSlots.some(s => s.remaining > 0) ? 'slot' : 'free');
    let castCircle = defaultSlot;
    let slotSpent = false;

    function renderCast() {
      const effectiveLvl = selectedMode === 'slot' ? castCircle : baseLvl;
      const formulaObj = getEffectiveRollFormula(card, char, effectiveLvl);
      const rollLabel = formatCompactFormula(formulaObj);
      const canRitual = baseLvl > 0 && card.ritual && (card.prepared || card.alwaysPrepared);
      const otherConc = card.concentration && char.activeConcentration && char.activeConcentration.id !== card.id
        ? char.activeConcentration
        : null;

      let castOptionsHtml = '';
      if (baseLvl > 0) {
        castOptionsHtml = `
          <div class="spell-cast-modes">
            <button type="button" class="btn btn-sm ${selectedMode === 'slot' ? 'btn-primary' : 'btn-secondary'}" data-cmode="slot">
              Gastar Espaço
            </button>
            ${canRitual ? `
              <button type="button" class="btn btn-sm ${selectedMode === 'ritual' ? 'btn-gold' : 'btn-secondary'}" data-cmode="ritual">
                Ritual (+10 min)
              </button>
            ` : ''}
            <button type="button" class="btn btn-sm ${selectedMode === 'free' ? 'btn-gold' : 'btn-secondary'}" data-cmode="free">
              Sem Espaço (Item/Hab.)
            </button>
          </div>
          ${selectedMode === 'slot' ? `
            <div style="margin-top:10px;">
              <label class="subtitle">Escolha o círculo do espaço:</label>
              <div class="spell-circle-picker">
                ${availSlots.length === 0 ? `
                  <p class="subtitle">Nenhum espaço configurado para círculo ${baseLvl}º ou superior. Configure em <strong>⚙ Espaços</strong> ou use <strong>Sem Espaço</strong>.</p>
                ` : availSlots.map(s => `
                  <button type="button" class="btn btn-sm ${castCircle === s.level ? 'btn-gold' : 'btn-secondary'}"
                          data-circle="${s.level}" ${s.remaining <= 0 ? 'disabled' : ''}>
                    ${s.level}º (${s.remaining}/${s.max})
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        `;
      } else {
        castOptionsHtml = `<p class="subtitle">Truque: conjurado à vontade, sem gastar espaço de magia.</p>`;
      }

      const rollButtonsHtml = `
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:12px;">
          ${card.resolution === 'attack' && stats ? `
            <button type="button" class="btn btn-primary btn-block" id="btn-cast-roll-atk">
              🎯 Rolar Ataque Mágico (${DND55.formatMod(stats.attackBonus)})
            </button>
          ` : ''}
          ${formulaObj.diceFormula ? `
            <button type="button" class="btn btn-gold btn-block" id="btn-cast-roll-dmg">
              ${card.isHealing ? '💚 Rolar Cura' : '💥 Rolar Dano'} (${AppUtils.esc(rollLabel)}${card.damageType && !card.isHealing ? ` • ${AppUtils.esc(card.damageType)}` : ''})
            </button>
          ` : ''}
          ${formulaObj.isFlat ? `
            <div class="card" style="text-align:center; padding:10px;">
              <strong>Restaura ${formulaObj.flatTotal} Pontos de Vida</strong>
            </div>
          ` : ''}
        </div>
      `;

      const confirmLabel = slotSpent
        ? '✓ Espaço já gasto nesta conjuração'
        : baseLvl === 0
          ? (card.concentration ? 'Ativar Concentração (Truque)' : 'Registrar Uso do Truque')
          : selectedMode === 'slot'
            ? `⚡ Confirmar Conjuração (${castCircle}º círculo)`
            : selectedMode === 'ritual'
              ? '🕯️ Conjurar como Ritual (sem gasto)'
              : '✨ Confirmar Uso (sem espaço)';

      App.openModal(`Conjurar: ${card.name}`, `
        <div class="row-wrap" style="gap:6px; margin-bottom:10px;">
          <span class="tag gold">${baseLvl === 0 ? 'Truque' : `${baseLvl}º Círculo`}</span>
          <span class="tag">${AppUtils.esc(card.castingTime)}</span>
          <span class="tag">${AppUtils.esc(card.range)}</span>
          <span class="tag">${AppUtils.esc(card.duration)}</span>
          ${card.resolution === 'save' && card.saveAbility ? `<span class="tag red">SG ${AB_SHORT[card.saveAbility]}${stats ? ` CD ${stats.dc}` : ''}</span>` : ''}
        </div>

        ${otherConc ? `
          <div class="spell-warn-box" style="margin-bottom:10px;">
            ⚠️ Você já está concentrando em <strong>${AppUtils.esc(otherConc.name)}</strong>. Confirmar esta conjuração encerrará a anterior.
          </div>
        ` : ''}

        ${castOptionsHtml}

        ${(selectedMode === 'slot' && castCircle > baseLvl && card.higherLevels) ? `
          <div class="spell-desc-box" style="margin-top:10px;">
            <strong>Aprimorado (${castCircle}º círculo):</strong> ${AppUtils.esc(card.higherLevels.replace(/^Usando um Espa[cç]o de Magia de C[ií]rculo Superior\.\s*/i, ''))}
          </div>
        ` : ''}

        ${rollButtonsHtml}

        <button type="button" class="btn btn-primary btn-block" id="btn-cast-confirm" style="margin-top:12px;"
                ${slotSpent || (selectedMode === 'slot' && !availSlots.some(s => s.level === castCircle && s.remaining > 0)) ? 'disabled' : ''}>
          ${confirmLabel}
        </button>

        <div class="spell-desc-box" style="margin-top:12px;">
          <p>${AppUtils.esc(card.desc || 'Sem descrição.').replace(/\n/g, '<br>')}</p>
        </div>
      `, () => {
        document.querySelectorAll('[data-cmode]').forEach(b => {
          b.onclick = () => {
            selectedMode = b.dataset.cmode;
            renderCast();
          };
        });
        document.querySelectorAll('[data-circle]').forEach(b => {
          b.onclick = () => {
            castCircle = Number(b.dataset.circle);
            renderCast();
          };
        });

        const atkBtn = document.getElementById('btn-cast-roll-atk');
        if (atkBtn && stats) {
          atkBtn.onclick = () => {
            const fObj = getEffectiveRollFormula(card, char, effectiveLvl);
            Dice.rollD20({
              title: `${card.name} — Ataque Mágico`,
              modifier: stats.attackBonus,
              subtitle: `${card.range} • ${card.castingTime}`,
              isAttack: true,
              damageConfig: fObj.diceFormula ? {
                title: `${card.name} — ${card.isHealing ? 'Cura' : 'Dano'}`,
                diceFormula: fObj.diceFormula,
                bonus: fObj.bonus,
                damageType: card.damageType || 'Mágico'
              } : null
            });
          };
        }

        const dmgBtn = document.getElementById('btn-cast-roll-dmg');
        if (dmgBtn) {
          dmgBtn.onclick = () => {
            const fObj = getEffectiveRollFormula(card, char, effectiveLvl);
            Dice.rollDamage({
              title: `${card.name} — ${card.isHealing ? 'Cura' : 'Dano'}`,
              diceFormula: fObj.diceFormula,
              bonus: fObj.bonus,
              damageType: card.damageType || (card.isHealing ? 'Cura (PV)' : ''),
              subtitle: effectiveLvl > baseLvl ? `Conjurada no ${effectiveLvl}º círculo` : `${card.range}`,
              note: card.halfOnSave ? 'Sucesso na salvaguarda: metade do dano.' : ''
            });
          };
        }

        const confirmBtn = document.getElementById('btn-cast-confirm');
        if (confirmBtn) {
          confirmBtn.onclick = () => {
            if (selectedMode === 'slot') {
              const slot = char.spellSlots[castCircle];
              if (!slot || slot.used >= slot.max) {
                AppUtils.toast('Sem espaços disponíveis nesse círculo.');
                return;
              }
              slot.used += 1;
              slotSpent = true;
            }
            if (card.concentration) {
              char.activeConcentration = {
                id: card.id,
                name: card.name,
                circle: effectiveLvl,
                duration: card.duration
              };
            }
            commit(char, onDone);
            AppUtils.toast(`${card.name} conjurada${selectedMode === 'slot' ? ` (${castCircle}º círculo)` : ''}!`);
            renderCast();
          };
        }
      });
    }

    renderCast();
  }

  // ==================== MODAL: CATÁLOGO DO LIVRO ====================

  function openCatalogModal(char, onDone) {
    ensureState(char);
    const catalog = getCatalog();
    const charClassNorm = norm(char.classId || '');
    const defaultClass = CLASSES.some(c => c.id === charClassNorm) ? charClassNorm : 'all';

    const state = {
      q: '',
      cls: defaultClass,
      level: 'all',
      school: 'all',
      ritual: false,
      conc: false,
      limit: 60,
      openDesc: new Set()
    };

    function isAlreadyAdded(sp) {
      return char.spellCards.some(c =>
        (c.catalogId && c.catalogId === sp.id) || norm(c.name) === norm(sp.name)
      );
    }

    function renderCatalog() {
      const qn = norm(state.q);
      const matches = catalog.filter(sp => {
        if (state.cls !== 'all' && !(sp.classes || []).includes(state.cls)) return false;
        if (state.level !== 'all' && Number(sp.level) !== Number(state.level)) return false;
        if (state.school !== 'all' && sp.school !== state.school) return false;
        if (state.ritual && !sp.ritual) return false;
        if (state.conc && !sp.concentration) return false;
        if (qn) {
          const hay = norm(`${sp.name} ${sp.school} ${sp.desc}`);
          if (!hay.includes(qn)) return false;
        }
        return true;
      }).sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name, 'pt-BR'));

      const slice = matches.slice(0, state.limit);

      App.openModal('Magias do Livro (D&D 5.5e)', `
        ${catalog.length === 0 ? `
          <div class="spell-warn-box" style="margin-bottom:10px;">
            O catálogo <code>js/spells_data.js</code> ainda não foi carregado. Rode o script <code>build_spells_data.py</code> e inclua <code><script src="./js/spells_data.js" defer></script></code> no <code>index.html</code>.
          </div>
        ` : ''}

        <div class="spell-catalog-filters">
          <input type="search" id="cat-search" class="input" placeholder="Buscar magia (ex.: bola de fogo, cura)..." value="${AppUtils.esc(state.q)}">
          <div class="spell-filter-grid">
            <select id="cat-class" class="input">
              <option value="all" ${state.cls === 'all' ? 'selected' : ''}>Todas as classes</option>
              ${CLASSES.map(c => `<option value="${c.id}" ${state.cls === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
            <select id="cat-level" class="input">
              <option value="all" ${state.level === 'all' ? 'selected' : ''}>Todos círculos</option>
              <option value="0" ${state.level === '0' ? 'selected' : ''}>Truques (0)</option>
              ${[1,2,3,4,5,6,7,8,9].map(l => `<option value="${l}" ${state.level === String(l) ? 'selected' : ''}>${l}º Círculo</option>`).join('')}
            </select>
            <select id="cat-school" class="input">
              <option value="all" ${state.school === 'all' ? 'selected' : ''}>Todas escolas</option>
              ${SCHOOLS.map(s => `<option value="${s}" ${state.school === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="row-wrap" style="gap:6px; align-items:center; justify-content:space-between;">
            <div class="row-wrap" style="gap:6px;">
              <button type="button" class="pill-filter ${state.conc ? 'active' : ''}" id="cat-conc">Concentração</button>
              <button type="button" class="pill-filter ${state.ritual ? 'active' : ''}" id="cat-ritual">Ritual</button>
            </div>
            <span class="subtitle">${matches.length} de ${catalog.length} magias</span>
          </div>
        </div>

        <div class="spell-catalog-list">
          ${slice.length === 0 ? `
            <div class="empty-state" style="padding:18px;">
              <p class="empty-title">Nenhuma magia encontrada</p>
              <p class="empty-desc">Tente trocar os filtros ou crie uma magia personalizada.</p>
            </div>
          ` : slice.map(sp => {
            const added = isAlreadyAdded(sp);
            const open = state.openDesc.has(sp.id);
            return `
              <div class="cat-spell-item">
                <div class="cat-spell-top">
                  <div style="flex:1; min-width:0;">
                    <strong>${AppUtils.esc(sp.name)}</strong>
                    <div class="row-wrap" style="gap:4px; margin-top:4px;">
                      <span class="tag gold">${Number(sp.level) === 0 ? 'Truque' : `${sp.level}º`}</span>
                      <span class="tag">${AppUtils.esc(sp.school)}</span>
                      <span class="tag">${AppUtils.esc(sp.castingTime)}</span>
                      <span class="tag">${AppUtils.esc(sp.range)}</span>
                      ${sp.concentration ? '<span class="tag">C</span>' : ''}
                      ${sp.ritual ? '<span class="tag">R</span>' : ''}
                    </div>
                  </div>
                  <div style="display:flex; flex-direction:column; gap:4px; align-items:flex-end;">
                    <button type="button" class="btn btn-sm ${added ? 'btn-secondary' : 'btn-primary'}"
                            data-cat-add="${AppUtils.esc(sp.id)}" ${added ? 'disabled' : ''}>
                      ${added ? '✓ Na ficha' : '+ Adicionar'}
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm" data-cat-desc="${AppUtils.esc(sp.id)}">
                      ${open ? 'Ocultar' : 'Ler texto'}
                    </button>
                  </div>
                </div>
                ${open ? `
                  <div class="spell-desc-box" style="margin-top:8px;">
                    <p class="subtitle" style="margin-bottom:6px;">
                      <strong>Componentes:</strong> ${AppUtils.esc(sp.components)} •
                      <strong>Duração:</strong> ${AppUtils.esc(sp.duration)}
                    </p>
                    <p>${AppUtils.esc(sp.desc).replace(/\n/g, '<br>')}</p>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>

        ${matches.length > state.limit ? `
          <button type="button" class="btn btn-secondary btn-block" id="cat-load-more" style="margin-top:10px;">
            Mostrar mais (${matches.length - state.limit} restantes)
          </button>
        ` : ''}

        <button type="button" class="btn btn-gold btn-block" id="cat-new-custom" style="margin-top:10px;">
          + Criar Magia Personalizada (não está no livro)
        </button>
      `, () => {
        const sIn = document.getElementById('cat-search');
        sIn.oninput = () => {
          state.q = sIn.value;
          state.limit = 60;
          const pos = sIn.selectionStart;
          renderCatalog();
          const again = document.getElementById('cat-search');
          if (again) {
            again.focus();
            again.setSelectionRange(pos, pos);
          }
        };
        document.getElementById('cat-class').onchange = (e) => { state.cls = e.target.value; state.limit = 60; renderCatalog(); };
        document.getElementById('cat-level').onchange = (e) => { state.level = e.target.value; state.limit = 60; renderCatalog(); };
        document.getElementById('cat-school').onchange = (e) => { state.school = e.target.value; state.limit = 60; renderCatalog(); };
        document.getElementById('cat-conc').onclick = () => { state.conc = !state.conc; renderCatalog(); };
        document.getElementById('cat-ritual').onclick = () => { state.ritual = !state.ritual; renderCatalog(); };

        const moreBtn = document.getElementById('cat-load-more');
        if (moreBtn) moreBtn.onclick = () => { state.limit += 60; renderCatalog(); };

        document.getElementById('cat-new-custom').onclick = () => openCustomSpellModal(char, null, onDone);

        document.querySelectorAll('[data-cat-desc]').forEach(b => {
          b.onclick = () => {
            const id = b.dataset.catDesc;
            if (state.openDesc.has(id)) state.openDesc.delete(id);
            else state.openDesc.add(id);
            renderCatalog();
          };
        });

        document.querySelectorAll('[data-cat-add]').forEach(b => {
          b.onclick = () => {
            const sp = catalog.find(x => x.id === b.dataset.catAdd);
            if (!sp) return;
            char.spellCards.push(cardFromCatalog(sp));
            commit(char, onDone);
            AppUtils.toast(`"${sp.name}" adicionada ao grimório!`);
            renderCatalog();
          };
        });
      });
    }

    renderCatalog();
  }

  // ==================== MODAL: CRIAR / EDITAR MAGIA ====================

  function openCustomSpellModal(char, existing, onDone) {
    ensureState(char);
    const editing = Boolean(existing);
    const c = existing || {
      name: '', level: 1, school: 'Evocação', castingTime: 'Ação',
      range: '18 metros', duration: 'Instantânea', components: 'V, S',
      ritual: false, concentration: false, alwaysPrepared: false, prepared: true,
      sourceTag: 'Despertada pelo Mestre', area: '', resolution: 'none', saveAbility: 'dex',
      damageDice: '', addSpellMod: false, damageType: 'Energético', isHealing: false,
      halfOnSave: false, upcastDice: '', upcastFlat: 0, consumesMaterial: false,
      materialCost: '', desc: '', higherLevels: ''
    };

    const hasV = /\bV\b/.test(c.components || '');
    const hasS = /\bS\b/.test(c.components || '');
    const matMatch = String(c.components || '').match(/\bM\s*\(([^)]+)\)/i);
    const matText = matMatch ? matMatch[1] : '';
    const hasM = /\bM\b/.test(c.components || '') || Boolean(matText);

    App.openModal(editing ? `Editar: ${c.name}` : 'Criar Magia Personalizada', `
      <form id="custom-spell-form" class="spell-form">
        <label class="field">
          <span>Nome da magia *</span>
          <input class="input" id="cs-name" required value="${AppUtils.esc(c.name)}" placeholder="Ex.: Chama Ancestral Despertada">
        </label>

        <div class="spell-filter-grid">
          <label class="field">
            <span>Círculo</span>
            <select class="input" id="cs-level">
              <option value="0" ${Number(c.level) === 0 ? 'selected' : ''}>Truque (0)</option>
              ${[1,2,3,4,5,6,7,8,9].map(l => `<option value="${l}" ${Number(c.level) === l ? 'selected' : ''}>${l}º Círculo</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Escola</span>
            <select class="input" id="cs-school">
              ${SCHOOLS.map(s => `<option value="${s}" ${c.school === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Origem / Tag</span>
            <input class="input" id="cs-origin" value="${AppUtils.esc(c.sourceTag || 'Despertada pelo Mestre')}">
          </label>
        </div>

        <div class="spell-filter-grid">
          <label class="field">
            <span>Conjuração</span>
            <input class="input" id="cs-time" value="${AppUtils.esc(c.castingTime)}" placeholder="Ação / Ação Bônus / Reação">
          </label>
          <label class="field">
            <span>Alcance</span>
            <input class="input" id="cs-range" value="${AppUtils.esc(c.range)}" placeholder="18 metros / Toque / Pessoal">
          </label>
          <label class="field">
            <span>Duração</span>
            <input class="input" id="cs-duration" value="${AppUtils.esc(c.duration)}" placeholder="Instantânea / até 1 min">
          </label>
        </div>

        <div class="row-wrap" style="gap:10px;">
          <label class="inline-check"><input type="checkbox" id="cs-v" ${hasV ? 'checked' : ''}> V</label>
          <label class="inline-check"><input type="checkbox" id="cs-s" ${hasS ? 'checked' : ''}> S</label>
          <label class="inline-check"><input type="checkbox" id="cs-m" ${hasM ? 'checked' : ''}> M</label>
          <label class="inline-check"><input type="checkbox" id="cs-conc" ${c.concentration ? 'checked' : ''}> Concentração</label>
          <label class="inline-check"><input type="checkbox" id="cs-ritual" ${c.ritual ? 'checked' : ''}> Ritual</label>
          <label class="inline-check"><input type="checkbox" id="cs-always" ${c.alwaysPrepared ? 'checked' : ''}> Sempre Prep.</label>
        </div>

        <label class="field">
          <span>Material (opcional)</span>
          <input class="input" id="cs-mat-text" value="${AppUtils.esc(matText)}" placeholder="Ex.: uma escama de dragão no valor de 50 PO">
        </label>

        <div class="row-wrap" style="gap:10px;">
          <label class="inline-check"><input type="checkbox" id="cs-consumes" ${c.consumesMaterial ? 'checked' : ''}> Consome o material</label>
          <input class="input" id="cs-mat-cost" style="flex:1; min-width:140px;" value="${AppUtils.esc(c.materialCost || '')}" placeholder="Custo em PO (opcional)">
        </div>

        <hr style="border-color:rgba(255,255,255,0.08); margin:4px 0;">

        <div class="spell-filter-grid">
          <label class="field">
            <span>Resolução</span>
            <select class="input" id="cs-res">
              <option value="none" ${c.resolution === 'none' ? 'selected' : ''}>Efeito livre</option>
              <option value="attack" ${c.resolution === 'attack' ? 'selected' : ''}>Ataque Mágico</option>
              <option value="save" ${c.resolution === 'save' ? 'selected' : ''}>Salvaguarda</option>
            </select>
          </label>
          <label class="field">
            <span>Atributo da SG</span>
            <select class="input" id="cs-save">
              ${Object.entries(ABILITIES).map(([k, v]) => `<option value="${k}" ${c.saveAbility === k ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>Área de Efeito</span>
            <input class="input" id="cs-area" value="${AppUtils.esc(c.area || '')}" placeholder="Ex.: Cone de 4,5 m">
          </label>
        </div>

        <div class="spell-filter-grid">
          <label class="field">
            <span>Dados (ex.: 3d8)</span>
            <input class="input" id="cs-dice" value="${AppUtils.esc(c.damageDice || '')}" placeholder="Ex.: 2d6">
          </label>
          <label class="field">
            <span>Tipo / Cura</span>
            <select class="input" id="cs-dmg-type">
              <option value="">—</option>
              ${DMG_TYPES.map(t => `<option value="${t}" ${c.damageType === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>+ por Círculo Sup.</span>
            <input class="input" id="cs-upcast" value="${AppUtils.esc(c.upcastDice || (c.upcastFlat ? String(c.upcastFlat) : ''))}" placeholder="1d6 ou 5">
          </label>
        </div>

        <div class="row-wrap" style="gap:10px;">
          <label class="inline-check"><input type="checkbox" id="cs-add-mod" ${c.addSpellMod ? 'checked' : ''}> Somar mod. de conjuração</label>
          <label class="inline-check"><input type="checkbox" id="cs-half" ${c.halfOnSave ? 'checked' : ''}> Metade do dano no sucesso</label>
          <label class="inline-check"><input type="checkbox" id="cs-heal" ${c.isHealing ? 'checked' : ''}> É magia de cura</label>
        </div>

        <label class="field">
          <span>Descrição completa</span>
          <textarea class="input" id="cs-desc" rows="4" placeholder="Descreva os efeitos da magia...">${AppUtils.esc(c.desc || '')}</textarea>
        </label>

        <label class="field">
          <span>Usando Espaço de Círculo Superior (opcional)</span>
          <textarea class="input" id="cs-higher" rows="2" placeholder="O dano aumenta em 1d6 para cada círculo acima...">${AppUtils.esc(c.higherLevels || '')}</textarea>
        </label>

        <button type="submit" class="btn btn-primary btn-block">
          ${editing ? 'Salvar Alterações' : 'Adicionar ao Grimório da Ficha'}
        </button>
      </form>
    `, () => {
      document.getElementById('custom-spell-form').onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('cs-name').value.trim();
        if (!name) {
          AppUtils.toast('Informe o nome da magia.');
          return;
        }
        const compParts = [];
        if (document.getElementById('cs-v').checked) compParts.push('V');
        if (document.getElementById('cs-s').checked) compParts.push('S');
        const matT = document.getElementById('cs-mat-text').value.trim();
        if (document.getElementById('cs-m').checked || matT) {
          compParts.push(matT ? `M (${matT})` : 'M');
        }
        const upRaw = document.getElementById('cs-upcast').value.trim();
        const upIsDice = /^\d+d\d+$/i.test(upRaw);
        const dmgType = document.getElementById('cs-dmg-type').value;

        const data = {
          id: editing ? existing.id : AppUtils.uid('spl'),
          catalogId: editing ? (existing.catalogId || '') : '',
          isCustom: editing ? existing.isCustom : true,
          name,
          level: Number(document.getElementById('cs-level').value) || 0,
          school: document.getElementById('cs-school').value,
          classes: editing ? (existing.classes || []) : [],
          sourceTag: document.getElementById('cs-origin').value.trim() || 'Personalizada',
          castingTime: document.getElementById('cs-time').value.trim() || 'Ação',
          range: document.getElementById('cs-range').value.trim() || 'Pessoal',
          duration: document.getElementById('cs-duration').value.trim() || 'Instantânea',
          components: compParts.join(', ') || '—',
          concentration: document.getElementById('cs-conc').checked,
          ritual: document.getElementById('cs-ritual').checked,
          alwaysPrepared: document.getElementById('cs-always').checked,
          prepared: editing ? existing.prepared : true,
          consumesMaterial: document.getElementById('cs-consumes').checked,
          materialCost: document.getElementById('cs-mat-cost').value.trim(),
          resolution: document.getElementById('cs-res').value,
          saveAbility: document.getElementById('cs-save').value,
          area: document.getElementById('cs-area').value.trim(),
          damageDice: document.getElementById('cs-dice').value.trim().replace(/\s+/g, ''),
          damageType: dmgType,
          isHealing: document.getElementById('cs-heal').checked || dmgType === 'Cura (PV)',
          flatHeal: editing ? (existing.flatHeal || 0) : 0,
          addSpellMod: document.getElementById('cs-add-mod').checked,
          halfOnSave: document.getElementById('cs-half').checked,
          upcastDice: upIsDice ? upRaw : '',
          upcastFlat: (!upIsDice && upRaw) ? (Number(upRaw) || 0) : 0,
          cantripScaling: editing ? (existing.cantripScaling || null) : null,
          desc: document.getElementById('cs-desc').value.trim(),
          higherLevels: document.getElementById('cs-higher').value.trim()
        };

        if (editing) {
          const idx = char.spellCards.findIndex(x => x.id === existing.id);
          if (idx >= 0) char.spellCards[idx] = data;
        } else {
          char.spellCards.push(data);
        }
        commit(char, onDone);
        App.closeModal();
        AppUtils.toast(editing ? `"${name}" atualizada!` : `"${name}" criada no grimório!`);
      };
    });
  }

  // ==================== MODAL: CONFIGURAR ESPAÇOS ====================

  function openSlotsModal(char, onDone) {
    ensureState(char);
    App.openModal('Configurar Espaços de Magia', `
      <p class="subtitle" style="margin-bottom:10px;">Informe quantos espaços máximos seu personagem possui em cada círculo (deixe 0 se não possuir):</p>
      <div class="spell-slots-config">
        ${[1,2,3,4,5,6,7,8,9].map(lvl => `
          <label class="field" style="flex-direction:row; align-items:center; justify-content:space-between;">
            <span><strong>${lvl}º Círculo</strong></span>
            <input type="number" min="0" max="9" class="input slot-max-in" data-lvl="${lvl}"
                   value="${char.spellSlots[lvl].max}" style="width:74px; text-align:center;">
          </label>
        `).join('')}
      </div>
      <button type="button" class="btn btn-primary btn-block" id="btn-save-slots" style="margin-top:12px;">
        Salvar Espaços
      </button>
    `, () => {
      document.getElementById('btn-save-slots').onclick = () => {
        document.querySelectorAll('.slot-max-in').forEach(inp => {
          const lvl = Number(inp.dataset.lvl);
          const max = Math.max(0, Math.min(9, Number(inp.value) || 0));
          char.spellSlots[lvl].max = max;
          char.spellSlots[lvl].used = Math.min(char.spellSlots[lvl].used, max);
        });
        commit(char, onDone);
        App.closeModal();
        AppUtils.toast('Espaços de magia atualizados!');
      };
    });
  }

  return {
    SCHOOLS,
    CLASSES,
    ensureState,
    renderSection,
    openCatalogModal,
    openCustomSpellModal,
    openCastModal,
    openSlotsModal
  };
})();
