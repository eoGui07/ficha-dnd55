window.AppUtils = (() => {
  function esc(str) {
    const amp = String.fromCharCode(38);
    return String(str ?? '')
      .replace(/&/g, amp + 'amp;')
      .replace(/</g, amp + 'lt;')
      .replace(/>/g, amp + 'gt;')
      .replace(/"/g, amp + 'quot;')
      .replace(/'/g, amp + '#39;');
  }

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function toast(message, duration = 2600) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  return { esc, uid, toast };
})();

window.StorageAPI = (() => {
  const CHARS_KEY = 'dnd55_characters_v1';
  const PREFS_KEY = 'dnd55_prefs_v1';
  const HISTORY_KEY = 'dnd55_roll_history_v1';

  function getAll() {
    try {
      const raw = localStorage.getItem(CHARS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function _saveAll(list) {
    localStorage.setItem(CHARS_KEY, JSON.stringify(list));
  }

  function getById(id) {
    return getAll().find(c => c.id === id) || null;
  }

  function save(char) {
    const list = getAll();
    char.updatedAt = Date.now();
    const idx = list.findIndex(c => c.id === char.id);
    if (idx >= 0) list[idx] = char;
    else list.unshift(char);
    _saveAll(list);
    return char;
  }

  function remove(id) {
    _saveAll(getAll().filter(c => c.id !== id));
  }

  function duplicate(id) {
    const orig = getById(id);
    if (!orig) return null;
    const copy = JSON.parse(JSON.stringify(orig));
    copy.id = AppUtils.uid('char');
    copy.name = `${orig.name} (Cópia)`;
    return save(copy);
  }

  function exportChar(id) {
    const char = getById(id);
    if (!char) return;
    const blob = new Blob([JSON.stringify(char, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (char.name || 'personagem').toLowerCase().replace(/[^a-z0-9]+/gi, '_');
    a.href = url;
    a.download = `ficha_${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importChar(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !parsed.name || !parsed.abilities) {
      throw new Error('Arquivo JSON não parece ser uma ficha válida do Grimório 5.5e.');
    }
    parsed.id = AppUtils.uid('char');
    parsed.items = Array.isArray(parsed.items) ? parsed.items : [];
    parsed.features = Array.isArray(parsed.features) ? parsed.features : [];
    parsed.containers = Array.isArray(parsed.containers) ? parsed.containers : [];
    parsed.spellCards = Array.isArray(parsed.spellCards) ? parsed.spellCards : [];
    parsed.activeConcentration = parsed.activeConcentration || null;
    return save(parsed);
  }

  function getPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY)) || { diceMode: 'digital' };
    } catch {
      return { diceMode: 'digital' };
    }
  }

  function getDiceMode() {
    return getPrefs().diceMode === 'physical' ? 'physical' : 'digital';
  }

  function setDiceMode(mode) {
    const prefs = getPrefs();
    prefs.diceMode = mode === 'physical' ? 'physical' : 'digital';
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return prefs.diceMode;
  }

  function getRollHistory() {
    try {
      const list = JSON.parse(localStorage.getItem(HISTORY_KEY));
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function addRollHistory(entry) {
    const list = getRollHistory();
    list.unshift({ ...entry, time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) });
    if (list.length > 35) list.length = 35;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  }

  function clearRollHistory() {
    localStorage.removeItem(HISTORY_KEY);
  }

  return {
    getAll,
    getById,
    save,
    remove,
    duplicate,
    exportChar,
    importChar,
    getDiceMode,
    setDiceMode,
    getRollHistory,
    addRollHistory,
    clearRollHistory
  };
})();

window.CharRules = (() => {
  function getProfBonus(char) {
    return DND55.getProfBonus(char.level || 1);
  }

  function getAbilityMod(char, abId) {
    return DND55.getMod(char.abilities?.[abId] ?? 10);
  }

  function getSaveBonus(char, abId) {
    const mod = getAbilityMod(char, abId);
    const prof = (char.saveProfs || []).includes(abId) ? getProfBonus(char) : 0;
    return mod + prof;
  }

  function getSkillBonus(char, skillId) {
    const skill = DND55.getSkillById(skillId);
    if (!skill) return 0;
    const mod = getAbilityMod(char, skill.ability);
    const pb = getProfBonus(char);
    const isExp = (char.skillExpertise || []).includes(skillId);
    const isProf = (char.skillProfs || []).includes(skillId);

    if (isExp) return mod + pb * 2;
    if (isProf) return mod + pb;
    if (char.classId === 'bardo' && (char.level || 1) >= 2) {
      return mod + Math.floor(pb / 2);
    }
    return mod;
  }

  function getPassivePerception(char) {
    return 10 + getSkillBonus(char, 'percepcao');
  }

  function getInitiativeBonus(char) {
    const dex = getAbilityMod(char, 'dex');
    const alert = char.hasAlertFeat ? getProfBonus(char) : 0;
    const extra = Number(char.customInitBonus) || 0;
    return dex + alert + extra;
  }

  function getContainers(char) {
    const extras = Array.isArray(char.containers) ? char.containers : [];
    return [
      { id: 'carried', name: 'Comigo', icon: '🎒', isPrimary: true, maxWeight: null },
      ...extras
    ];
  }

  function getItemLocation(item) {
    return item?.location || 'carried';
  }

  // 50 moedas = 0,5 kg (sempre múltiplos limpos de 0,5 kg)
  function getCoinWeight(char) {
    const cur = char.currency || {};
    const totalCoins =
      (Number(cur.pc) || 0) +
      (Number(cur.pp) || 0) +
      (Number(cur.pe) || 0) +
      (Number(cur.po) || 0) +
      (Number(cur.pl) || 0);
    const weightKg = Math.floor(Math.max(0, totalCoins) / 50) * 0.5;
    return { totalCoins, weightKg };
  }

  function getCarryWeight(char, containerId = 'carried') {
    const items = Array.isArray(char.items) ? char.items : [];
    const locItems = items.filter(it => getItemLocation(it) === containerId);
    const itemsRaw = locItems.reduce((sum, item) => {
      const w = Number(item.weight) || 0;
      const q = item.qty !== undefined ? Number(item.qty) : 1;
      return sum + (w * Math.max(0, q));
    }, 0);
    const itemsKg = Math.round(itemsRaw * 100) / 100;

    if (containerId === 'carried') {
      const str = Number(char.abilities?.str) || 10;
      const isPowerfulBuild = char.speciesId === 'golias' ||
        (char.features || []).some(f => /porte poderoso/i.test(f.name || ''));
      const mult = isPowerfulBuild ? 2 : 1;
      const maxKg = Math.round(str * 6.8 * mult);
      const coins = getCoinWeight(char);
      const current = Math.round((itemsKg + coins.weightKg) * 100) / 100;
      return {
        current,
        itemsKg,
        coinWeightKg: coins.weightKg,
        totalCoins: coins.totalCoins,
        max: maxKg,
        overloaded: current > maxKg,
        isPowerfulBuild
      };
    }

    const cont = (char.containers || []).find(c => c.id === containerId);
    const maxKg = Number(cont?.maxWeight) || 0;
    return {
      current: itemsKg,
      itemsKg,
      coinWeightKg: 0,
      totalCoins: 0,
      max: maxKg,
      overloaded: maxKg > 0 && itemsKg > maxKg,
      isPowerfulBuild: false
    };
  }

  function resolveFeatureDesc(char, feature) {
    const custom = String(feature?.desc || '').trim();
    if (custom) return custom;
    if (DND55.getFeatureDescription) {
      return DND55.getFeatureDescription(feature?.name || '', char);
    }
    return '';
  }

  function getAC(char) {
    const dex = getAbilityMod(char, 'dex');
    const con = getAbilityMod(char, 'con');
    const wis = getAbilityMod(char, 'wis');
    // Só conta itens que estão "Comigo"
    const items = (Array.isArray(char.items) ? char.items : [])
      .filter(i => getItemLocation(i) === 'carried');

    const equippedArmor = items.find(i => i.type === 'armor' && i.equipped);
    const equippedShields = items.filter(i => i.type === 'shield' && i.equipped);
    const acAccessories = items.filter(i => i.type === 'gear' && i.equipped && Number(i.acBonus));

    let base = 10 + dex;
    let formula = `10 + DES (${DND55.formatMod(dex)})`;

    if (equippedArmor) {
      const armorBase = Number(equippedArmor.armorClass) || 10;
      const armorMagic = Number(equippedArmor.magicBonus) || 0;
      if (equippedArmor.armorType === 'heavy') {
        base = armorBase + armorMagic;
        formula = `${equippedArmor.name} (${armorBase}${armorMagic ? DND55.formatMod(armorMagic) : ''})`;
      } else if (equippedArmor.armorType === 'medium') {
        const dexCapped = Math.min(2, dex);
        base = armorBase + dexCapped + armorMagic;
        formula = `${equippedArmor.name} (${armorBase}) + DES (${DND55.formatMod(dexCapped)})${armorMagic ? ` ${DND55.formatMod(armorMagic)}` : ''}`;
      } else {
        base = armorBase + dex + armorMagic;
        formula = `${equippedArmor.name} (${armorBase}) + DES (${DND55.formatMod(dex)})${armorMagic ? ` ${DND55.formatMod(armorMagic)}` : ''}`;
      }
    } else if (char.unarmoredType === 'barbarian') {
      base = 10 + dex + con;
      formula = `Sem Armadura: 10 + DES (${DND55.formatMod(dex)}) + CON (${DND55.formatMod(con)})`;
    } else if (char.unarmoredType === 'monk' && equippedShields.length === 0) {
      base = 10 + dex + wis;
      formula = `Sem Armadura: 10 + DES (${DND55.formatMod(dex)}) + SAB (${DND55.formatMod(wis)})`;
    }

    let shieldTotal = 0;
    equippedShields.forEach(s => {
      const val = (Number(s.acBonus) || 2) + (Number(s.magicBonus) || 0);
      shieldTotal += val;
      formula += ` + ${s.name} (${DND55.formatMod(val)})`;
    });

    let accTotal = 0;
    acAccessories.forEach(a => {
      const val = Number(a.acBonus) || 0;
      accTotal += val;
      formula += ` + ${a.name} (${DND55.formatMod(val)})`;
    });

    const custom = Number(char.customAcBonus) || 0;
    if (custom !== 0) {
      formula += ` + Ajuste (${DND55.formatMod(custom)})`;
    }

    return {
      total: base + shieldTotal + accTotal + custom,
      formula
    };
  }

  function getWeaponStats(char, item) {
    const pb = getProfBonus(char);
    let abilityUsed = item.ability || 'str';

    if (abilityUsed === 'finesse') {
      const strMod = getAbilityMod(char, 'str');
      const dexMod = getAbilityMod(char, 'dex');
      abilityUsed = dexMod >= strMod ? 'dex' : 'str';
    } else if (abilityUsed === 'spell') {
      abilityUsed = char.spellAbility || 'int';
    }

    const abMod = abilityUsed === 'none' ? 0 : getAbilityMod(char, abilityUsed);
    const prof = item.proficient !== false ? pb : 0;
    const magic = Number(item.magicBonus) || 0;
    const extraAtk = Number(item.extraAttackBonus) || 0;
    const extraDmg = Number(item.extraDamageBonus) || 0;

    const attackBonus = abMod + prof + magic + extraAtk;
    const damageBonus = abMod + magic + extraDmg;

    const hasTwfStyle = Boolean(char.twoWeaponStyle);
    const offhandAbMod = hasTwfStyle ? abMod : Math.min(0, abMod);
    const offhandDamageBonus = offhandAbMod + magic + extraDmg;

    const dice = (item.damageDice || '1d4').trim();
    const attackFormula = attackBonus === 0 ? '1d20' : `1d20 ${DND55.formatMod(attackBonus)}`;
    const damageFormula = damageBonus === 0 ? dice : `${dice} ${DND55.formatMod(damageBonus)}`;
    const offhandDamageFormula = offhandDamageBonus === 0 ? dice : `${dice} ${DND55.formatMod(offhandDamageBonus)}`;

    const propsLower = String(item.properties || '').toLowerCase();
    const isLight = item.isLight === true || (item.isLight !== false && /\bleve\b/i.test(propsLower));
    const isThrown = item.isThrown === true || (item.isThrown !== false && /arremess/i.test(propsLower));

    const abObj = DND55.getAbilityById(abilityUsed);

    return {
      abilityUsed,
      abilityShort: abObj ? abObj.short : '—',
      abMod,
      prof,
      magic,
      attackBonus,
      damageBonus,
      offhandDamageBonus,
      hasTwfStyle,
      attackFormula,
      damageFormula,
      offhandDamageFormula,
      damageDice: dice,
      damageType: item.damageType || 'Contundente',
      isLight,
      isThrown,
      mastery: DND55.getMasteryById(item.mastery || 'nenhuma')
    };
  }

  function getSpellStats(char) {
    if (!char.spellAbility) return null;
    const pb = getProfBonus(char);
    const mod = getAbilityMod(char, char.spellAbility);
    const ab = DND55.getAbilityById(char.spellAbility);
    return {
      abilityId: char.spellAbility,
      abilityName: ab ? ab.name : '',
      abilityShort: ab ? ab.short : '',
      mod,
      dc: 8 + pb + mod,
      attackBonus: pb + mod
    };
  }

  function calcMaxHpForLevel(hitDie, conMod, level, hasTough, hasDwarf) {
    const lvl = Math.max(1, Number(level) || 1);
    const avgGain = Math.floor(hitDie / 2) + 1;
    const perLvlBonus = (hasTough ? 2 : 0) + (hasDwarf ? 1 : 0);
    const lvl1 = Math.max(1, hitDie + conMod + perLvlBonus);
    const extraLvls = (lvl - 1) * Math.max(1, avgGain + conMod + perLvlBonus);
    return lvl1 + extraLvls;
  }

  return {
    getProfBonus,
    getAbilityMod,
    getSaveBonus,
    getSkillBonus,
    getPassivePerception,
    getInitiativeBonus,
    getContainers,
    getItemLocation,
    getCoinWeight,
    getCarryWeight,
    resolveFeatureDesc,
    getAC,
    getWeaponStats,
    getSpellStats,
    calcMaxHpForLevel
  };
})();
