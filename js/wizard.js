window.Wizard = (() => {
  const TOTAL_STEPS = 6;
  const POINT_BUY_COSTS = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

  let state = null;
  let onCompleteCb = null;
  let onCancelCb = null;

  function createInitialState() {
    return {
      step: 1,
      classId: '',
      customClass: {
        name: '',
        hitDie: 8,
        saves: ['str', 'con'],
        skillCount: 2,
        expertiseCount: 0,
        spellAbility: '',
        unarmoredType: '',
        armorProfs: 'Armaduras Leves',
        weaponProfs: 'Armas Simples'
      },
      backgroundId: '',
      customBg: {
        name: '',
        skills: ['percepcao', 'sobrevivencia'],
        featId: 'alerta',
        customFeatName: '',
        tool: ''
      },
      speciesId: '',
      humanExtraSkill: '',
      humanExtraFeatId: 'sortudo',
      humanCustomFeatName: '',
      customSpecies: {
        name: '',
        speed: 9,
        size: 'Médio',
        darkvision: 0,
        traitsText: ''
      },
      abilityMethod: 'standard',
      baseAbilities: { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 },
      rolledPool: [],
      bgBonusMode: '2-1',
      bgBonusPlus2: '',
      bgBonusPlus1: '',
      bgBonusTriple: [],
      classSkills: [],
      expertiseSkills: [],
      name: '',
      playerName: '',
      level: 1,
      starterPresetIndexes: [],
      gold: 50,
      notes: ''
    };
  }

  function start(onComplete, onCancel) {
    state = createInitialState();
    onCompleteCb = onComplete;
    onCancelCb = onCancel;

    document.getElementById('btn-wizard-cancel').onclick = () => {
      if (onCancelCb) onCancelCb();
    };
    document.getElementById('btn-wizard-prev').onclick = prevStep;
    document.getElementById('btn-wizard-next').onclick = nextStep;

    render();
  }

  function getActiveClass() {
    if (state.classId === 'custom') {
      const c = state.customClass;
      return {
        id: 'custom',
        name: c.name.trim() || 'Classe Personalizada',
        hitDie: Number(c.hitDie) || 8,
        saves: c.saves,
        skillCount: Number(c.skillCount) || 2,
        skillOptions: DND55.ALL_SKILL_IDS,
        expertiseCount: Number(c.expertiseCount) || 0,
        spellAbility: c.spellAbility || null,
        unarmoredType: c.unarmoredType || null,
        armorProfs: c.armorProfs || 'A definir',
        weaponProfs: c.weaponProfs || 'A definir',
        featuresByLevel: {}
      };
    }
    return DND55.getClassById(state.classId);
  }

  function getActiveBackground() {
    if (state.backgroundId === 'custom') {
      const b = state.customBg;
      const featObj = DND55.getFeatById(b.featId);
      return {
        id: 'custom',
        name: b.name.trim() || 'Antecedente Personalizado',
        abilities: DND55.ABILITIES.map(a => a.id),
        feat: b.featId,
        featName: b.featId === 'custom' ? (b.customFeatName.trim() || 'Talento Personalizado') : (featObj ? featObj.name : ''),
        skills: b.skills.filter(Boolean),
        tool: b.tool || ''
      };
    }
    const bg = DND55.getBackgroundById(state.backgroundId);
    if (!bg) return null;
    const featObj = DND55.getFeatById(bg.feat);
    return { ...bg, featName: featObj ? featObj.name : '' };
  }

  function getActiveSpecies() {
    if (state.speciesId === 'custom') {
      const s = state.customSpecies;
      const traits = s.traitsText.split('\n').map(t => t.trim()).filter(Boolean);
      return {
        id: 'custom',
        name: s.name.trim() || 'Espécie Personalizada',
        size: s.size || 'Médio',
        speed: Number(s.speed) || 9,
        darkvision: Number(s.darkvision) || 0,
        traits
      };
    }
    return DND55.getSpeciesById(state.speciesId);
  }

  function getBgBonusesMap() {
    const map = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
    if (state.bgBonusMode === '2-1') {
      if (state.bgBonusPlus2) map[state.bgBonusPlus2] += 2;
      if (state.bgBonusPlus1 && state.bgBonusPlus1 !== state.bgBonusPlus2) {
        map[state.bgBonusPlus1] += 1;
      }
    } else {
      state.bgBonusTriple.slice(0, 3).forEach(ab => {
        if (map[ab] !== undefined) map[ab] += 1;
      });
    }
    return map;
  }

  function getFinalAbilities() {
    const bonuses = getBgBonusesMap();
    const res = {};
    DND55.ABILITIES.forEach(a => {
      const base = Math.max(3, Math.min(20, Number(state.baseAbilities[a.id]) || 10));
      res[a.id] = Math.min(20, base + (bonuses[a.id] || 0));
    });
    return res;
  }

  function ensureDefaultBgBonuses() {
    const bg = getActiveBackground();
    if (!bg) return;
    const allowed = bg.abilities;
    if (!allowed.includes(state.bgBonusPlus2)) state.bgBonusPlus2 = allowed[0];
    if (!allowed.includes(state.bgBonusPlus1) || state.bgBonusPlus1 === state.bgBonusPlus2) {
      state.bgBonusPlus1 = allowed[1] || allowed[0];
    }
    if (state.bgBonusTriple.length !== 3 || !state.bgBonusTriple.every(a => allowed.includes(a))) {
      state.bgBonusTriple = allowed.slice(0, 3);
    }
  }

  function getPointBuyUsed() {
    return DND55.ABILITIES.reduce((sum, a) => {
      const val = Math.max(8, Math.min(15, Number(state.baseAbilities[a.id]) || 8));
      return sum + (POINT_BUY_COSTS[val] ?? 0);
    }, 0);
  }

  function validateStep() {
    if (state.step === 1) {
      if (!state.classId) {
        AppUtils.toast('Escolha uma classe (ou Personalizada) para continuar.');
        return false;
      }
      if (state.classId === 'custom' && !state.customClass.name.trim()) {
        AppUtils.toast('Digite o nome da sua classe personalizada.');
        return false;
      }
    }
    if (state.step === 2) {
      if (!state.backgroundId) {
        AppUtils.toast('Escolha um antecedente (ou Personalizado) para continuar.');
        return false;
      }
      if (state.backgroundId === 'custom' && !state.customBg.name.trim()) {
        AppUtils.toast('Digite o nome do antecedente personalizado.');
        return false;
      }
      ensureDefaultBgBonuses();
    }
    if (state.step === 3) {
      if (!state.speciesId) {
        AppUtils.toast('Escolha uma espécie (ou Personalizada) para continuar.');
        return false;
      }
      if (state.speciesId === 'custom' && !state.customSpecies.name.trim()) {
        AppUtils.toast('Digite o nome da espécie personalizada.');
        return false;
      }
    }
    if (state.step === 4) {
      // Garante valores entre 3 e 20 ao avançar
      DND55.ABILITIES.forEach(a => {
        const v = parseInt(state.baseAbilities[a.id], 10);
        state.baseAbilities[a.id] = isNaN(v) ? 10 : Math.max(3, Math.min(20, v));
      });
      if (state.abilityMethod === 'pointbuy' && getPointBuyUsed() > 27) {
        AppUtils.toast('Você ultrapassou o limite de 27 pontos.');
        return false;
      }
      if (state.bgBonusMode === '2-1' && (!state.bgBonusPlus2 || !state.bgBonusPlus1 || state.bgBonusPlus2 === state.bgBonusPlus1)) {
        AppUtils.toast('Escolha dois atributos diferentes para o bônus +2 e +1.');
        return false;
      }
      if (state.bgBonusMode === '1-1-1' && state.bgBonusTriple.length < 3) {
        AppUtils.toast('Selecione 3 atributos para receber +1 cada.');
        return false;
      }
    }
    if (state.step === 5) {
      const cls = getActiveClass();
      if (state.classSkills.length < cls.skillCount) {
        AppUtils.toast(`Escolha ${cls.skillCount} perícias de ${cls.name} (faltam ${cls.skillCount - state.classSkills.length}).`);
        return false;
      }
      if (cls.expertiseCount > 0 && state.expertiseSkills.length < cls.expertiseCount) {
        AppUtils.toast(`Escolha ${cls.expertiseCount} perícias para Especialista.`);
        return false;
      }
    }
    if (state.step === 6) {
      if (!state.name.trim()) {
        AppUtils.toast('Dê um nome ao seu personagem antes de finalizar.');
        return false;
      }
    }
    return true;
  }

  function prevStep() {
    if (state.step > 1) {
      state.step -= 1;
      render();
    } else if (onCancelCb) {
      onCancelCb();
    }
  }

  function nextStep() {
    if (!validateStep()) return;
    if (state.step < TOTAL_STEPS) {
      state.step += 1;
      if (state.step === 4) ensureDefaultBgBonuses();
      if (state.step === 5) sanitizeSkillsForStep5();
      render();
    } else {
      finishWizard();
    }
  }

  function sanitizeSkillsForStep5() {
    const cls = getActiveClass();
    const bg = getActiveBackground();
    const bgSet = new Set(bg ? bg.skills : []);
    state.classSkills = state.classSkills
      .filter(id => cls.skillOptions.includes(id) && !bgSet.has(id))
      .slice(0, cls.skillCount);

    const allProfs = new Set([...bgSet, ...state.classSkills, ...(state.humanExtraSkill ? [state.humanExtraSkill] : [])]);
    state.expertiseSkills = state.expertiseSkills
      .filter(id => allProfs.has(id))
      .slice(0, cls.expertiseCount);
  }

  function finishWizard() {
    const cls = getActiveClass();
    const bg = getActiveBackground();
    const sp = getActiveSpecies();
    const finalAbilities = getFinalAbilities();
    const conMod = DND55.getMod(finalAbilities.con);
    const level = Math.max(1, Math.min(20, Number(state.level) || 1));

    const originFeats = [];
    if (bg.featName) originFeats.push(bg.featName);

    let hasTough = bg.feat === 'vigoroso';
    let hasAlert = bg.feat === 'alerta';
    const hasDwarf = sp.id === 'anao';

    if (sp.id === 'humano') {
      const extraFeatObj = DND55.getFeatById(state.humanExtraFeatId);
      const extraName = state.humanExtraFeatId === 'custom'
        ? (state.humanCustomFeatName.trim() || 'Talento Extra')
        : (extraFeatObj ? extraFeatObj.name : '');
      if (extraName) originFeats.push(extraName);
      if (state.humanExtraFeatId === 'vigoroso') hasTough = true;
      if (state.humanExtraFeatId === 'alerta') hasAlert = true;
    }

    const maxHp = CharRules.calcMaxHpForLevel(cls.hitDie, conMod, level, hasTough, hasDwarf);

    const skillProfs = Array.from(new Set([
      ...(bg.skills || []),
      ...state.classSkills,
      ...(sp.id === 'humano' && state.humanExtraSkill ? [state.humanExtraSkill] : [])
    ]));

    const tempCharForDesc = { level, skillExpertise: [...state.expertiseSkills] };

    const features = [];
    if (cls.featuresByLevel) {
      for (let l = 1; l <= level; l++) {
        (cls.featuresByLevel[l] || []).forEach(fName => {
          features.push({
            id: AppUtils.uid('feat'),
            name: fName,
            source: `${cls.name} Nv.${l}`,
            desc: DND55.getFeatureDescription ? DND55.getFeatureDescription(fName, tempCharForDesc) : ''
          });
        });
      }
    }
    (sp.traits || []).forEach(t => {
      features.push({
        id: AppUtils.uid('feat'),
        name: t,
        source: sp.name,
        desc: DND55.getFeatureDescription ? DND55.getFeatureDescription(t, tempCharForDesc) : ''
      });
    });
    originFeats.forEach(fName => {
      const fObj = DND55.ORIGIN_FEATS.find(o => o.name === fName);
      features.push({
        id: AppUtils.uid('feat'),
        name: `Talento: ${fName}`,
        source: 'Origem',
        desc: fObj ? fObj.desc : ''
      });
    });

    const items = state.starterPresetIndexes.map(idx => {
      const preset = DND55.ITEM_PRESETS[idx];
      return {
        ...preset,
        id: AppUtils.uid('item'),
        qty: 1,
        equipped: true,
        extraAttackBonus: 0,
        extraDamageBonus: 0,
        notes: ''
      };
    });

    const char = {
      id: AppUtils.uid('char'),
      name: state.name.trim(),
      playerName: state.playerName.trim(),
      level,
      xp: DND55.XP_TABLE[level - 1] || 0,
      classId: cls.id,
      className: cls.name,
      subclass: '',
      hitDie: cls.hitDie,
      unarmoredType: cls.unarmoredType || null,
      spellAbility: cls.spellAbility || null,
      twoWeaponStyle: false,
      speciesId: sp.id,
      speciesName: sp.name,
      size: sp.size,
      speed: sp.speed,
      darkvision: sp.darkvision || 0,
      backgroundId: bg.id,
      backgroundName: bg.name,
      originFeats,
      hasToughFeat: hasTough,
      hasAlertFeat: hasAlert,
      hasDwarfToughness: hasDwarf,
      abilities: finalAbilities,
      saveProfs: [...(cls.saves || [])],
      skillProfs,
      skillExpertise: [...state.expertiseSkills],
      armorProfs: cls.armorProfs,
      weaponProfs: cls.weaponProfs,
      toolProfs: bg.tool || '',
      languages: 'Comum',
      hp: { max: maxHp, current: maxHp, temp: 0 },
      hitDiceUsed: 0,
      deathSaves: { successes: 0, failures: 0 },
      heroicInspiration: sp.id === 'humano',
      customAcBonus: 0,
      customInitBonus: 0,
      currency: { pc: 0, pp: 0, pe: 0, po: Number(state.gold) || 0, pl: 0 },
      items,
      features,
      spellSlots: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(lvl => ({ level: lvl, max: 0, used: 0 })),
      spellsNotes: '',
      notes: state.notes.trim()
    };

    StorageAPI.save(char);
    AppUtils.toast(`Ficha de ${char.name} criada!`);
    if (onCompleteCb) onCompleteCb(char);
  }

  function render() {
    const titles = [
      '1. Escolha a Classe',
      '2. Antecedente (Origem)',
      '3. Escolha a Espécie',
      '4. Atributos & Bônus',
      '5. Perícias & Especialista',
      '6. Finalizar Personagem'
    ];

    document.getElementById('wizard-title').textContent = titles[state.step - 1];
    document.getElementById('wizard-step-label').textContent = `Passo ${state.step} de ${TOTAL_STEPS}`;
    document.getElementById('wizard-progress-bar').style.width = `${(state.step / TOTAL_STEPS) * 100}%`;

    const prevBtn = document.getElementById('btn-wizard-prev');
    const nextBtn = document.getElementById('btn-wizard-next');
    prevBtn.textContent = state.step === 1 ? 'Cancelar' : 'Voltar';
    nextBtn.textContent = state.step === TOTAL_STEPS ? 'Criar Ficha ✓' : 'Próximo →';

    const body = document.getElementById('wizard-body');
    body.scrollTop = 0;

    if (state.step === 1) renderStep1(body);
    else if (state.step === 2) renderStep2(body);
    else if (state.step === 3) renderStep3(body);
    else if (state.step === 4) renderStep4(body);
    else if (state.step === 5) renderStep5(body);
    else if (state.step === 6) renderStep6(body);
  }

  function renderStep1(body) {
    const cards = DND55.CLASSES.map(c => `
      <div class="choice-card ${state.classId === c.id ? 'selected' : ''}" data-class="${c.id}">
        <h4>${AppUtils.esc(c.name)}</h4>
        <p>DV d${c.hitDie} • ${AppUtils.esc(c.primaryAbility)}</p>
        <p style="margin-top:4px;"><span class="tag">${c.skillCount} perícias</span> ${c.expertiseCount ? '<span class="tag gold">Especialista</span>' : ''}</p>
      </div>
    `).join('');

    const customSelected = state.classId === 'custom';
    const cc = state.customClass;

    body.innerHTML = `
      <p class="subtitle" style="margin-bottom:12px;">A classe define seu Dado de Vida, testes de resistência e a lista permitida de perícias.</p>
      <div class="choice-grid">
        ${cards}
        <div class="choice-card ${customSelected ? 'selected' : ''}" data-class="custom" style="grid-column: 1 / -1;">
          <h4>✨ Classe Personalizada / Suplemento</h4>
          <p>Use para classes de livros extras ou homebrew do mestre.</p>
        </div>
      </div>
      ${customSelected ? `
        <div class="card" style="margin-top:12px;">
          <h3 style="margin-bottom:10px;">Configurar Classe Personalizada</h3>
          <div class="form-group">
            <label>Nome da Classe</label>
            <input id="cc-name" class="input" value="${AppUtils.esc(cc.name)}" placeholder="Ex: Artífice, Caçador de Sangue...">
          </div>
          <div class="row">
            <div class="form-group">
              <label>Dado de Vida</label>
              <select id="cc-hd">
                ${[6, 8, 10, 12].map(d => `<option value="${d}" ${Number(cc.hitDie) === d ? 'selected' : ''}>d${d}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Qtd. Perícias</label>
              <select id="cc-skills">
                ${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${Number(cc.skillCount) === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="row">
            <div class="form-group">
              <label>TR 1</label>
              <select id="cc-save1">
                ${DND55.ABILITIES.map(a => `<option value="${a.id}" ${cc.saves[0] === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>TR 2</label>
              <select id="cc-save2">
                ${DND55.ABILITIES.map(a => `<option value="${a.id}" ${cc.saves[1] === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="row">
            <div class="form-group">
              <label>Conjuração (opcional)</label>
              <select id="cc-spell">
                <option value="">Não conjura</option>
                <option value="int" ${cc.spellAbility === 'int' ? 'selected' : ''}>Inteligência</option>
                <option value="wis" ${cc.spellAbility === 'wis' ? 'selected' : ''}>Sabedoria</option>
                <option value="cha" ${cc.spellAbility === 'cha' ? 'selected' : ''}>Carisma</option>
              </select>
            </div>
            <div class="form-group">
              <label>Especialista Nv.1</label>
              <select id="cc-exp">
                ${[0, 1, 2].map(n => `<option value="${n}" ${Number(cc.expertiseCount) === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    body.querySelectorAll('[data-class]').forEach(el => {
      el.onclick = () => {
        state.classId = el.dataset.class;
        state.classSkills = [];
        state.expertiseSkills = [];
        render();
      };
    });

    if (customSelected) {
      document.getElementById('cc-name').oninput = e => { state.customClass.name = e.target.value; };
      document.getElementById('cc-hd').onchange = e => { state.customClass.hitDie = Number(e.target.value); };
      document.getElementById('cc-skills').onchange = e => { state.customClass.skillCount = Number(e.target.value); };
      document.getElementById('cc-save1').onchange = e => { state.customClass.saves[0] = e.target.value; };
      document.getElementById('cc-save2').onchange = e => { state.customClass.saves[1] = e.target.value; };
      document.getElementById('cc-spell').onchange = e => { state.customClass.spellAbility = e.target.value; };
      document.getElementById('cc-exp').onchange = e => { state.customClass.expertiseCount = Number(e.target.value); };
    }
  }

  function renderStep2(body) {
    const cards = DND55.BACKGROUNDS.map(b => {
      const abs = b.abilities.map(id => DND55.getAbilityById(id).short).join(', ');
      const feat = DND55.getFeatById(b.feat);
      const sks = b.skills.map(id => DND55.getSkillById(id).name).join(' • ');
      return `
        <div class="choice-card ${state.backgroundId === b.id ? 'selected' : ''}" data-bg="${b.id}">
          <h4>${AppUtils.esc(b.name)}</h4>
          <p><strong style="color:var(--gold)">${abs}</strong></p>
          <p>${AppUtils.esc(sks)}</p>
          <p style="margin-top:4px;"><span class="tag">${AppUtils.esc(feat ? feat.name : '')}</span></p>
        </div>
      `;
    }).join('');

    const customSelected = state.backgroundId === 'custom';
    const cb = state.customBg;

    body.innerHTML = `
      <p class="subtitle" style="margin-bottom:12px;">No D&D 5.5e, o Antecedente define os 3 atributos disponíveis para bônus (+2/+1 ou +1/+1/+1), 2 perícias e seu Talento de Origem.</p>
      <div class="choice-grid">
        ${cards}
        <div class="choice-card ${customSelected ? 'selected' : ''}" data-bg="custom" style="grid-column: 1 / -1;">
          <h4>✨ Antecedente Personalizado / Suplemento</h4>
          <p>Libera bônus em qualquer atributo, 2 perícias livres e talento à escolha.</p>
        </div>
      </div>
      ${customSelected ? `
        <div class="card" style="margin-top:12px;">
          <h3 style="margin-bottom:10px;">Configurar Antecedente Personalizado</h3>
          <div class="form-group">
            <label>Nome do Antecedente</label>
            <input id="cb-name" class="input" value="${AppUtils.esc(cb.name)}" placeholder="Ex: Caçador de Recompensas">
          </div>
          <div class="row">
            <div class="form-group">
              <label>Perícia 1</label>
              <select id="cb-sk1">
                ${DND55.SKILLS.map(s => `<option value="${s.id}" ${cb.skills[0] === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Perícia 2</label>
              <select id="cb-sk2">
                ${DND55.SKILLS.map(s => `<option value="${s.id}" ${cb.skills[1] === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Talento de Origem</label>
            <select id="cb-feat">
              ${DND55.ORIGIN_FEATS.map(f => `<option value="${f.id}" ${cb.featId === f.id ? 'selected' : ''}>${f.name}</option>`).join('')}
              <option value="custom" ${cb.featId === 'custom' ? 'selected' : ''}>Outro (Personalizado)</option>
            </select>
          </div>
          ${cb.featId === 'custom' ? `
            <div class="form-group">
              <label>Nome do Talento Personalizado</label>
              <input id="cb-feat-custom" class="input" value="${AppUtils.esc(cb.customFeatName)}" placeholder="Nome do talento">
            </div>
          ` : ''}
          <div class="form-group">
            <label>Ferramenta (opcional)</label>
            <input id="cb-tool" class="input" value="${AppUtils.esc(cb.tool)}" placeholder="Ex: Ferramentas de Ladrão">
          </div>
        </div>
      ` : ''}
    `;

    body.querySelectorAll('[data-bg]').forEach(el => {
      el.onclick = () => {
        state.backgroundId = el.dataset.bg;
        ensureDefaultBgBonuses();
        render();
      };
    });

    if (customSelected) {
      document.getElementById('cb-name').oninput = e => { state.customBg.name = e.target.value; };
      document.getElementById('cb-sk1').onchange = e => { state.customBg.skills[0] = e.target.value; };
      document.getElementById('cb-sk2').onchange = e => { state.customBg.skills[1] = e.target.value; };
      document.getElementById('cb-feat').onchange = e => { state.customBg.featId = e.target.value; render(); };
      const cfc = document.getElementById('cb-feat-custom');
      if (cfc) cfc.oninput = e => { state.customBg.customFeatName = e.target.value; };
      document.getElementById('cb-tool').oninput = e => { state.customBg.tool = e.target.value; };
    }
  }

  function renderStep3(body) {
    const cards = DND55.SPECIES.map(s => `
      <div class="choice-card ${state.speciesId === s.id ? 'selected' : ''}" data-sp="${s.id}">
        <h4>${AppUtils.esc(s.name)}</h4>
        <p>${s.speed}m • ${AppUtils.esc(s.size)}</p>
        <p style="margin-top:4px;">${s.darkvision ? `<span class="tag">Escuro ${s.darkvision}m</span>` : '<span class="tag">Visão normal</span>'}</p>
      </div>
    `).join('');

    const sp = getActiveSpecies();
    const isHuman = state.speciesId === 'humano';
    const isCustom = state.speciesId === 'custom';
    const cs = state.customSpecies;

    body.innerHTML = `
      <p class="subtitle" style="margin-bottom:12px;">Escolha sua Espécie para definir deslocamento, tamanho, visão e traços raciais.</p>
      <div class="choice-grid">
        ${cards}
        <div class="choice-card ${isCustom ? 'selected' : ''}" data-sp="custom" style="grid-column: 1 / -1;">
          <h4>✨ Espécie Personalizada / Suplemento</h4>
          <p>Crie qualquer raça/espécie de suplemento ou homebrew.</p>
        </div>
      </div>

      ${sp && !isCustom ? `
        <div class="card" style="margin-top:12px;">
          <h3 style="margin-bottom:6px; color:var(--gold);">${AppUtils.esc(sp.name)} — Traços</h3>
          <ul style="padding-left:18px; font-size:13px; color:var(--text-muted);">
            ${sp.traits.map(t => `<li style="margin-bottom:4px;">${AppUtils.esc(t)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${isHuman ? `
        <div class="card" style="margin-top:10px; border-color:var(--gold);">
          <h3 style="margin-bottom:8px;">Escolhas de Humano (Versátil)</h3>
          <div class="form-group">
            <label>Talento de Origem Extra</label>
            <select id="hum-feat">
              ${DND55.ORIGIN_FEATS.map(f => `<option value="${f.id}" ${state.humanExtraFeatId === f.id ? 'selected' : ''}>${f.name}</option>`).join('')}
              <option value="custom" ${state.humanExtraFeatId === 'custom' ? 'selected' : ''}>Personalizado</option>
            </select>
          </div>
          ${state.humanExtraFeatId === 'custom' ? `
            <div class="form-group">
              <label>Nome do Talento Extra</label>
              <input id="hum-feat-custom" class="input" value="${AppUtils.esc(state.humanCustomFeatName)}" placeholder="Ex: Talento de suplemento">
            </div>
          ` : ''}
          <p class="subtitle">A perícia extra de Humano (Habilidoso) será escolhida no Passo 5.</p>
        </div>
      ` : ''}

      ${isCustom ? `
        <div class="card" style="margin-top:12px;">
          <h3 style="margin-bottom:10px;">Configurar Espécie Personalizada</h3>
          <div class="form-group">
            <label>Nome da Espécie</label>
            <input id="cs-name" class="input" value="${AppUtils.esc(cs.name)}" placeholder="Ex: Tabaxi, Genasi, Changeling...">
          </div>
          <div class="row">
            <div class="form-group">
              <label>Deslocamento (m)</label>
              <input id="cs-speed" type="number" step="1.5" class="input" value="${cs.speed}">
            </div>
            <div class="form-group">
              <label>Visão no Escuro (m)</label>
              <input id="cs-dv" type="number" step="3" class="input" value="${cs.darkvision}">
            </div>
          </div>
          <div class="form-group">
            <label>Tamanho</label>
            <select id="cs-size">
              ${['Pequeno', 'Médio', 'Médio ou Pequeno', 'Grande'].map(sz => `<option value="${sz}" ${cs.size === sz ? 'selected' : ''}>${sz}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Traços (um por linha)</label>
            <textarea id="cs-traits" placeholder="Ex: Garras (1d6 cortante)
Agilidade Felina">${AppUtils.esc(cs.traitsText)}</textarea>
          </div>
        </div>
      ` : ''}
    `;

    body.querySelectorAll('[data-sp]').forEach(el => {
      el.onclick = () => {
        state.speciesId = el.dataset.sp;
        render();
      };
    });

    if (isHuman) {
      document.getElementById('hum-feat').onchange = e => { state.humanExtraFeatId = e.target.value; render(); };
      const hfc = document.getElementById('hum-feat-custom');
      if (hfc) hfc.oninput = e => { state.humanCustomFeatName = e.target.value; };
    }

    if (isCustom) {
      document.getElementById('cs-name').oninput = e => { state.customSpecies.name = e.target.value; };
      document.getElementById('cs-speed').oninput = e => { state.customSpecies.speed = Number(e.target.value) || 9; };
      document.getElementById('cs-dv').oninput = e => { state.customSpecies.darkvision = Number(e.target.value) || 0; };
      document.getElementById('cs-size').onchange = e => { state.customSpecies.size = e.target.value; };
      document.getElementById('cs-traits').oninput = e => { state.customSpecies.traitsText = e.target.value; };
    }
  }

  function renderStep4(body) {
    const bg = getActiveBackground();
    const allowedAbs = bg ? bg.abilities : DND55.ABILITIES.map(a => a.id);
    const bonuses = getBgBonusesMap();
    const finals = getFinalAbilities();
    const pbUsed = getPointBuyUsed();

    const methodBtns = [
      { id: 'standard', label: 'Padrão (15..8)' },
      { id: 'pointbuy', label: 'Compra (27 pts)' },
      { id: 'roll', label: 'Rolar 4d6' },
      { id: 'manual', label: 'Manual' }
    ].map(m => `
      <button type="button" class="btn btn-sm ${state.abilityMethod === m.id ? 'btn-gold' : 'btn-secondary'}" data-method="${m.id}">
        ${m.label}
      </button>
    `).join('');

    const abilityRows = DND55.ABILITIES.map(a => {
      const base = Number(state.baseAbilities[a.id]) || 10;
      const bVal = bonuses[a.id] || 0;
      const fin = finals[a.id];
      const mod = DND55.formatMod(DND55.getMod(fin));

      let controlHtml = '';
      if (state.abilityMethod === 'standard') {
        controlHtml = `
          <select class="ab-std-select" data-ab="${a.id}" style="width:82px; padding:6px;">
            ${DND55.STANDARD_ARRAY.map(v => `<option value="${v}" ${base === v ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        `;
      } else if (state.abilityMethod === 'pointbuy') {
        controlHtml = `
          <div class="row" style="gap:4px; max-width:110px;">
            <button type="button" class="btn btn-secondary btn-sm pb-dec" data-ab="${a.id}" ${base <= 8 ? 'disabled' : ''}>-</button>
            <strong style="text-align:center;">${base}</strong>
            <button type="button" class="btn btn-secondary btn-sm pb-inc" data-ab="${a.id}" ${base >= 15 ? 'disabled' : ''}>+</button>
          </div>
        `;
      } else {
        controlHtml = `
          <input type="number" inputmode="numeric" min="3" max="20" class="input ab-num-input" data-ab="${a.id}" value="${base}" style="width:74px; padding:6px; text-align:center;">
        `;
      }

      return `
        <div class="list-row">
          <div>
            <strong>${a.name}</strong>
            <div class="subtitle" id="ab-sub-${a.id}">Base ${base} ${bVal ? `<span style="color:var(--gold)">+${bVal}</span>` : ''}</div>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            ${controlHtml}
            <div class="bonus-pill" id="ab-pill-${a.id}" style="min-width:64px;">${fin} (${mod})</div>
          </div>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>Método de Atributos</h3>
          ${state.abilityMethod === 'pointbuy' ? `<span class="tag ${pbUsed > 27 ? 'red' : 'gold'}">${pbUsed} / 27 pts</span>` : ''}
        </div>
        <div class="row-wrap" style="margin-bottom:10px;">${methodBtns}</div>
        ${state.abilityMethod === 'roll' ? `
          <button type="button" id="btn-roll-4d6" class="btn btn-primary btn-sm btn-block" style="margin-bottom:8px;">
            🎲 Rolar 6x (4d6 descarta o menor)
          </button>
          ${state.rolledPool.length ? `<p class="subtitle">Rolados: <strong style="color:var(--gold)">${state.rolledPool.join(', ')}</strong> — distribua nos campos abaixo.</p>` : ''}
        ` : ''}
      </div>

      ${abilityRows}

      <div class="card" style="margin-top:12px; border-color:var(--gold);">
        <h3 style="margin-bottom:6px;">Bônus de Origem (${AppUtils.esc(bg ? bg.name : '')})</h3>
        <p class="subtitle" style="margin-bottom:10px;">
          Atributos permitidos: <strong>${allowedAbs.map(id => DND55.getAbilityById(id).short).join(', ')}</strong>
        </p>
        <div class="row" style="margin-bottom:12px;">
          <button type="button" class="btn btn-sm ${state.bgBonusMode === '2-1' ? 'btn-gold' : 'btn-secondary'}" id="mode-2-1">+2 e +1</button>
          <button type="button" class="btn btn-sm ${state.bgBonusMode === '1-1-1' ? 'btn-gold' : 'btn-secondary'}" id="mode-1-1-1">+1, +1 e +1</button>
        </div>

        ${state.bgBonusMode === '2-1' ? `
          <div class="row">
            <div class="form-group">
              <label>Recebe +2</label>
              <select id="bg-plus2">
                ${allowedAbs.map(id => `<option value="${id}" ${state.bgBonusPlus2 === id ? 'selected' : ''}>${DND55.getAbilityById(id).name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Recebe +1</label>
              <select id="bg-plus1">
                ${allowedAbs.map(id => `<option value="${id}" ${state.bgBonusPlus1 === id ? 'selected' : ''}>${DND55.getAbilityById(id).name}</option>`).join('')}
              </select>
            </div>
          </div>
        ` : `
          <div class="row-wrap">
            ${allowedAbs.map(id => {
              const checked = state.bgBonusTriple.includes(id);
              return `
                <button type="button" class="btn btn-sm ${checked ? 'btn-gold' : 'btn-secondary'} bg-triple-btn" data-ab="${id}">
                  ${checked ? '✓ ' : ''}${DND55.getAbilityById(id).short} +1
                </button>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    body.querySelectorAll('[data-method]').forEach(btn => {
      btn.onclick = () => {
        state.abilityMethod = btn.dataset.method;
        if (state.abilityMethod === 'standard') {
          state.baseAbilities = { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 };
        } else if (state.abilityMethod === 'pointbuy') {
          state.baseAbilities = { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 };
        }
        render();
      };
    });

    const rollBtn = document.getElementById('btn-roll-4d6');
    if (rollBtn) {
      rollBtn.onclick = () => {
        const rolled = [];
        for (let i = 0; i < 6; i++) {
          const d = [1, 2, 3, 4].map(() => Math.floor(Math.random() * 6) + 1).sort((x, y) => x - y);
          rolled.push(d[1] + d[2] + d[3]);
        }
        rolled.sort((a, b) => b - a);
        state.rolledPool = rolled;
        DND55.ABILITIES.forEach((a, i) => { state.baseAbilities[a.id] = rolled[i]; });
        render();
      };
    }

    body.querySelectorAll('.ab-std-select').forEach(sel => {
      sel.onchange = () => {
        const ab = sel.dataset.ab;
        const newVal = Number(sel.value);
        const oldVal = state.baseAbilities[ab];
        const other = DND55.ABILITIES.find(a => a.id !== ab && state.baseAbilities[a.id] === newVal);
        if (other) state.baseAbilities[other.id] = oldVal;
        state.baseAbilities[ab] = newVal;
        render();
      };
    });

    body.querySelectorAll('.pb-dec').forEach(btn => {
      btn.onclick = () => {
        const ab = btn.dataset.ab;
        if (state.baseAbilities[ab] > 8) { state.baseAbilities[ab] -= 1; render(); }
      };
    });

    body.querySelectorAll('.pb-inc').forEach(btn => {
      btn.onclick = () => {
        const ab = btn.dataset.ab;
        if (state.baseAbilities[ab] < 15) { state.baseAbilities[ab] += 1; render(); }
      };
    });

    // Edição manual sem perder o foco e permitindo apagar o número livremente
    function updateManualPreview(ab, val) {
      const bVal = getBgBonusesMap()[ab] || 0;
      const clamped = Math.max(3, Math.min(20, val));
      const fin = Math.min(20, clamped + bVal);
      const mod = DND55.formatMod(DND55.getMod(fin));
      const subEl = document.getElementById(`ab-sub-${ab}`);
      const pillEl = document.getElementById(`ab-pill-${ab}`);
      if (subEl) subEl.innerHTML = `Base ${val} ${bVal ? `<span style="color:var(--gold)">+${bVal}</span>` : ''}`;
      if (pillEl) pillEl.textContent = `${fin} (${mod})`;
    }

    body.querySelectorAll('.ab-num-input').forEach(inp => {
      inp.oninput = () => {
        const ab = inp.dataset.ab;
        const raw = inp.value.trim();
        if (raw === '') return;
        const parsed = parseInt(raw, 10);
        if (isNaN(parsed)) return;
        state.baseAbilities[ab] = parsed;
        updateManualPreview(ab, parsed);
      };
      inp.onblur = () => {
        const ab = inp.dataset.ab;
        const parsed = parseInt(inp.value, 10);
        const clamped = isNaN(parsed) ? 10 : Math.max(3, Math.min(20, parsed));
        state.baseAbilities[ab] = clamped;
        inp.value = clamped;
        updateManualPreview(ab, clamped);
      };
    });

    document.getElementById('mode-2-1').onclick = () => { state.bgBonusMode = '2-1'; ensureDefaultBgBonuses(); render(); };
    document.getElementById('mode-1-1-1').onclick = () => { state.bgBonusMode = '1-1-1'; ensureDefaultBgBonuses(); render(); };

    const sel2 = document.getElementById('bg-plus2');
    const sel1 = document.getElementById('bg-plus1');
    if (sel2) {
      sel2.onchange = e => {
        const val = e.target.value;
        if (val === state.bgBonusPlus1) state.bgBonusPlus1 = state.bgBonusPlus2;
        state.bgBonusPlus2 = val;
        render();
      };
    }
    if (sel1) {
      sel1.onchange = e => {
        const val = e.target.value;
        if (val === state.bgBonusPlus2) state.bgBonusPlus2 = state.bgBonusPlus1;
        state.bgBonusPlus1 = val;
        render();
      };
    }

    body.querySelectorAll('.bg-triple-btn').forEach(btn => {
      btn.onclick = () => {
        const ab = btn.dataset.ab;
        if (state.bgBonusTriple.includes(ab)) {
          state.bgBonusTriple = state.bgBonusTriple.filter(x => x !== ab);
        } else if (state.bgBonusTriple.length < 3) {
          state.bgBonusTriple.push(ab);
        } else {
          AppUtils.toast('Máximo de 3 atributos no modo +1/+1/+1.');
        }
        render();
      };
    });
  }

  function renderStep5(body) {
    const cls = getActiveClass();
    const bg = getActiveBackground();
    const bgSkills = bg ? bg.skills : [];
    const remaining = cls.skillCount - state.classSkills.length;

    const allProfs = Array.from(new Set([
      ...bgSkills,
      ...state.classSkills,
      ...(state.speciesId === 'humano' && state.humanExtraSkill ? [state.humanExtraSkill] : [])
    ]));

    const classOptionsHtml = cls.skillOptions.map(skId => {
      const sk = DND55.getSkillById(skId);
      const fromBg = bgSkills.includes(skId);
      const checked = fromBg || state.classSkills.includes(skId);
      const disabled = fromBg || (!checked && remaining <= 0);
      return `
        <label class="check-item" style="${disabled && !fromBg ? 'opacity:0.5;' : ''}">
          <input type="checkbox" class="cls-skill-cb" value="${skId}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
          <div style="flex:1;">
            <strong>${sk.name}</strong>
            <span class="subtitle"> (${DND55.getAbilityById(sk.ability).short})</span>
          </div>
          ${fromBg ? '<span class="tag gold">Antecedente</span>' : ''}
        </label>
      `;
    }).join('');

    const humanBlock = state.speciesId === 'humano' ? `
      <div class="card" style="margin-top:12px; border-color:var(--gold);">
        <h3 style="margin-bottom:6px;">Perícia Extra de Humano (Habilidoso)</h3>
        <select id="hum-extra-skill">
          <option value="">-- Escolha 1 perícia livre --</option>
          ${DND55.SKILLS.filter(s => !bgSkills.includes(s.id) && !state.classSkills.includes(s.id)).map(s => `
            <option value="${s.id}" ${state.humanExtraSkill === s.id ? 'selected' : ''}>${s.name} (${DND55.getAbilityById(s.ability).short})</option>
          `).join('')}
        </select>
      </div>
    ` : '';

    const expRemaining = cls.expertiseCount - state.expertiseSkills.length;
    const expertiseBlock = cls.expertiseCount > 0 ? `
      <div class="card" style="margin-top:12px; border-color:var(--gold);">
        <div class="card-header">
          <h3>Especialista (${cls.name})</h3>
          <span class="tag gold">${state.expertiseSkills.length} / ${cls.expertiseCount}</span>
        </div>
        <p class="subtitle" style="margin-bottom:8px;">Dobra o Bônus de Proficiência nas perícias escolhidas:</p>
        ${allProfs.map(skId => {
          const sk = DND55.getSkillById(skId);
          const checked = state.expertiseSkills.includes(skId);
          const disabled = !checked && expRemaining <= 0;
          return `
            <label class="check-item" style="${disabled ? 'opacity:0.5;' : ''}">
              <input type="checkbox" class="exp-skill-cb" value="${skId}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
              <strong>${sk.name}</strong>
            </label>
          `;
        }).join('')}
      </div>
    ` : '';

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3>Perícias de ${AppUtils.esc(cls.name)}</h3>
          <span class="tag ${remaining === 0 ? 'green' : 'gold'}">
            ${state.classSkills.length} / ${cls.skillCount} escolhidas
          </span>
        </div>
        <p class="subtitle">Já garantidas pelo antecedente (${AppUtils.esc(bg.name)}): <strong>${bgSkills.map(id => DND55.getSkillById(id).name).join(', ')}</strong>.</p>
      </div>

      ${classOptionsHtml}
      ${humanBlock}
      ${expertiseBlock}
    `;

    body.querySelectorAll('.cls-skill-cb').forEach(cb => {
      cb.onchange = () => {
        const id = cb.value;
        if (cb.checked) {
          if (state.classSkills.length < cls.skillCount) state.classSkills.push(id);
        } else {
          state.classSkills = state.classSkills.filter(x => x !== id);
        }
        sanitizeSkillsForStep5();
        render();
      };
    });

    const humSel = document.getElementById('hum-extra-skill');
    if (humSel) {
      humSel.onchange = e => {
        state.humanExtraSkill = e.target.value;
        sanitizeSkillsForStep5();
        render();
      };
    }

    body.querySelectorAll('.exp-skill-cb').forEach(cb => {
      cb.onchange = () => {
        const id = cb.value;
        if (cb.checked) {
          if (state.expertiseSkills.length < cls.expertiseCount) state.expertiseSkills.push(id);
        } else {
          state.expertiseSkills = state.expertiseSkills.filter(x => x !== id);
        }
        render();
      };
    });
  }

  function renderStep6(body) {
    const cls = getActiveClass();
    const bg = getActiveBackground();
    const sp = getActiveSpecies();
    const fin = getFinalAbilities();
    const conMod = DND55.getMod(fin.con);
    const hasTough = bg.feat === 'vigoroso' || (sp.id === 'humano' && state.humanExtraFeatId === 'vigoroso');
    const previewHp = CharRules.calcMaxHpForLevel(cls.hitDie, conMod, state.level, hasTough, sp.id === 'anao');

    body.innerHTML = `
      <div class="card">
        <h3 style="margin-bottom:10px;">Identidade</h3>
        <div class="form-group">
          <label>Nome do Personagem *</label>
          <input id="w-name" class="input" value="${AppUtils.esc(state.name)}" placeholder="Ex: Kaelen, Lyra, Thorin...">
        </div>
        <div class="row">
          <div class="form-group">
            <label>Nível Inicial</label>
            <input id="w-level" type="number" min="1" max="20" class="input" value="${state.level}">
          </div>
          <div class="form-group">
            <label>Ouro Inicial (PO)</label>
            <input id="w-gold" type="number" min="0" class="input" value="${state.gold}">
          </div>
        </div>
        <div class="form-group">
          <label>Nome do Jogador (opcional)</label>
          <input id="w-player" class="input" value="${AppUtils.esc(state.playerName)}" placeholder="Seu nome">
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:6px;">Equipamento Inicial Rápido (opcional)</h3>
        <p class="subtitle" style="margin-bottom:10px;">Você poderá criar, editar ou remover qualquer item personalizado depois na aba Itens.</p>
        <div class="row-wrap">
          ${DND55.ITEM_PRESETS.map((item, idx) => {
            const active = state.starterPresetIndexes.includes(idx);
            return `
              <button type="button" class="btn btn-sm ${active ? 'btn-gold' : 'btn-secondary'} preset-pick" data-idx="${idx}">
                ${active ? '✓ ' : '+ '}${AppUtils.esc(item.name)}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card" style="border-color:var(--gold);">
        <h3 style="margin-bottom:8px; color:var(--gold);">Resumo da Ficha</h3>
        <p><strong>${AppUtils.esc(sp.name)}</strong> • <strong>${AppUtils.esc(cls.name)}</strong> (Nv. ${state.level}) • <strong>${AppUtils.esc(bg.name)}</strong></p>
        <p class="subtitle" style="margin:6px 0;">
          PV Máx estimado: <strong style="color:var(--green)">${previewHp}</strong> •
          Proficiência: <strong style="color:var(--gold)">+${DND55.getProfBonus(state.level)}</strong> •
          Deslocamento: <strong>${sp.speed}m</strong>
        </p>
        <div class="row-wrap" style="margin-top:8px;">
          ${DND55.ABILITIES.map(a => `<span class="tag">${a.short} ${fin[a.id]} (${DND55.formatMod(DND55.getMod(fin[a.id]))})</span>`).join('')}
        </div>
      </div>
    `;

    document.getElementById('w-name').oninput = e => { state.name = e.target.value; };
    document.getElementById('w-player').oninput = e => { state.playerName = e.target.value; };
    document.getElementById('w-gold').oninput = e => { state.gold = Number(e.target.value) || 0; };
    document.getElementById('w-level').onchange = e => {
      state.level = Math.max(1, Math.min(20, Number(e.target.value) || 1));
      render();
    };

    body.querySelectorAll('.preset-pick').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        if (state.starterPresetIndexes.includes(idx)) {
          state.starterPresetIndexes = state.starterPresetIndexes.filter(i => i !== idx);
        } else {
          state.starterPresetIndexes.push(idx);
        }
        render();
      };
    });
  }

  return { start };
})();
