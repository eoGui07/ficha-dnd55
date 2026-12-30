window.LevelUp = (() => {
  const norm = (str) =>
    String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  function getAllFeats() {
    if (Array.isArray(DND55.ALL_FEATS) && DND55.ALL_FEATS.length) return DND55.ALL_FEATS;
    if (Array.isArray(DND55.FEATS) && DND55.FEATS.length) return DND55.FEATS;
    return [
      ...(DND55.ORIGIN_FEATS || []),
      ...(DND55.GENERAL_FEATS || []),
      ...(DND55.FIGHTING_STYLE_FEATS || []),
      ...(DND55.EPIC_BOON_FEATS || [])
    ];
  }

  function findFeatById(id) {
    if (typeof DND55.getFeatById === 'function') {
      const found = DND55.getFeatById(id);
      if (found) return found;
    }
    return getAllFeats().find((f) => f.id === id) || null;
  }

  function isAsiLevel(classId, level) {
    if ([4, 8, 12, 16].includes(level)) return true;
    if (classId === 'guerreiro' && [6, 14].includes(level)) return true;
    if (classId === 'ladino' && level === 10) return true;
    return false;
  }

  function hasFeat(char, idOrName) {
    const target = norm(idOrName);
    const list = char.feats || [];
    return list.some((f) => {
      const val = typeof f === 'string' ? f : f.id || f.name;
      return norm(val) === target || norm(val).includes(target);
    });
  }

  function getExtraHpPerLevel(char, chosenSubclassName) {
    let bonus = 0;
    const sp = norm(char.speciesId || char.species);
    if (sp.includes('anao')) bonus += 1; // Tenacidade Anã
    if (hasFeat(char, 'vigoroso')) bonus += 2; // Talento Vigoroso
    const sub = window.DND55Subclasses?.getSubclass(char.classId, chosenSubclassName || char.subclass);
    if (sub && sub.hpBonusPerLevel) bonus += sub.hpBonusPerLevel;
    return bonus;
  }

  function getExtraSubclassHpOnUnlock(char, newLevel, chosenSubclassName) {
    // Resiliência Dracônica dá +3 PV no nível 3 (em vez de +1 apenas)
    if (newLevel !== 3) return 0;
    const sub = window.DND55Subclasses?.getSubclass(char.classId, chosenSubclassName || char.subclass);
    return sub && sub.id === 'feiticaria_draconica' ? 2 : 0; // +1 já entra em hpBonusPerLevel => total +3
  }

  function syncSubclassFeatures(char) {
    if (!char || !char.classId || !char.subclass || !window.DND55Subclasses) return char;
    const sub = DND55Subclasses.getSubclass(char.classId, char.subclass);
    if (!sub) return char;

    const features = Array.isArray(char.features) ? [...char.features] : [];
    const subFeats = DND55Subclasses.getSubclassFeaturesUpToLevel(char.classId, sub.id, char.level || 1);

    subFeats.forEach((sf) => {
      const exists = features.some((f) => norm(typeof f === 'string' ? f : f.name) === norm(sf.name));
      if (!exists) {
        features.push(sf.name);
      }
    });

    char.features = features.filter((f) => !DND55Subclasses.isSubclassPlaceholder(typeof f === 'string' ? f : f.name));
    char.subclassSpells = DND55Subclasses.getSubclassSpellsUpToLevel(char.classId, sub.id, char.level || 1);
    return char;
  }

  function getSpecialChoicesForLevel(classId, subclassId, level) {
    const choices = [];
    if (classId === 'feiticeiro' && [2, 10, 17].includes(level)) {
      choices.push({
        key: 'metamagic',
        title: 'Opções de Metamagia',
        count: 2,
        options: DND55Subclasses?.METAMAGIC_OPTIONS || []
      });
    }
    if (classId === 'bruxo') {
      const invGain = { 2: 2, 5: 2, 7: 1, 9: 1, 12: 1, 15: 1, 18: 1 }[level] || 0;
      if (invGain > 0) {
        choices.push({
          key: 'invocations',
          title: 'Invocações Místicas',
          count: invGain,
          options: (DND55Subclasses?.ELDRITCH_INVOCATIONS || []).filter((i) => i.minLevel <= level)
        });
      }
    }
    if (classId === 'guerreiro' && subclassId === 'mestre_da_batalha') {
      const manGain = { 3: 3, 7: 2, 10: 2, 15: 2 }[level] || 0;
      if (manGain > 0) {
        choices.push({
          key: 'maneuvers',
          title: 'Manobras do Mestre da Batalha',
          count: manGain,
          options: DND55Subclasses?.BATTLE_MASTER_MANEUVERS || []
        });
      }
    }
    return choices;
  }

  function open(char, onComplete) {
    if (!char) return;
    const currentLevel = Number(char.level) || 1;
    if (currentLevel >= 20) {
      window.AppUtils?.toast('Personagem já está no nível máximo (20).');
      return;
    }

    const cls = DND55.getClassById(char.classId);
    if (!cls) {
      window.AppUtils?.toast('Classe não encontrada na ficha.');
      return;
    }

    const nextLevel = currentLevel + 1;
    const hitDie = cls.hitDie || 8;
    const fixedDie = Math.floor(hitDie / 2) + 1;
    const conScore = char.abilities?.con ?? 10;
    const conMod = DND55.getMod(conScore);

    const needsSubclass = nextLevel >= 3 && !char.subclass;
    const subclasses = window.DND55Subclasses?.getSubclassesForClass(char.classId) || [];
    const needsAsi = isAsiLevel(char.classId, nextLevel);
    const needsEpicBoon = nextLevel === 19;

    const state = {
      hpMode: 'fixed',
      rolledDie: fixedDie,
      selectedSubclass: char.subclass || (subclasses[0]?.name || ''),
      asiMode: needsEpicBoon ? 'feat' : 'asi', // 'asi' | 'feat'
      asiBonus1: 'str',
      asiBonus2: 'con',
      selectedFeatId: '',
      specialPicks: {} // { key: string[] }
    };

    function render() {
      const selectedSubObj = window.DND55Subclasses?.getSubclass(char.classId, state.selectedSubclass);
      const extraPerLvl = getExtraHpPerLevel(char, state.selectedSubclass);
      const extraUnlock = getExtraSubclassHpOnUnlock(char, nextLevel, state.selectedSubclass);
      const baseDieVal = state.hpMode === 'fixed' ? fixedDie : Number(state.rolledDie) || 1;
      const hpGain = Math.max(1, baseDieVal + conMod) + extraPerLvl + extraUnlock;

      const rawClassFeatures = (cls.featuresByLevel && cls.featuresByLevel[nextLevel]) || [];
      const classFeatures = rawClassFeatures.filter(
        (f) => !window.DND55Subclasses?.isSubclassPlaceholder(f)
      );
      const subFeatures = selectedSubObj
        ? window.DND55Subclasses.getSubclassFeaturesForLevel(char.classId, selectedSubObj.id, nextLevel)
        : [];
      const specialChoices = getSpecialChoicesForLevel(
        char.classId,
        selectedSubObj?.id || null,
        nextLevel
      );

      const eligibleFeats = getAllFeats().filter((f) => {
        if (needsEpicBoon) return f.category === 'dadiva_epica' || f.category === 'geral';
        return f.category !== 'dadiva_epica';
      });

      const html = `
        <div class="lu-wrap" style="display:flex;flex-direction:column;gap:14px;">
          <div class="card" style="padding:12px;">
            <strong>${char.name || 'Personagem'}</strong>
            <div class="subtitle">${cls.name} • Nível ${currentLevel} → <strong>Nível ${nextLevel}</strong> (BP +${DND55.getProfBonus(nextLevel)})</div>
          </div>

          <!-- 1. PONTOS DE VIDA -->
          <div class="card" style="padding:12px;">
            <h4 style="margin:0 0 8px;">1. Pontos de Vida (d${hitDie})</h4>
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <button type="button" class="btn btn-sm ${state.hpMode === 'fixed' ? 'btn-primary' : 'btn-secondary'}" data-lu-hpmode="fixed">
                Fixo (${fixedDie})
              </button>
              <button type="button" class="btn btn-sm ${state.hpMode === 'roll' ? 'btn-primary' : 'btn-secondary'}" data-lu-hpmode="roll">
                Rolar d${hitDie}
              </button>
            </div>
            ${
              state.hpMode === 'roll'
                ? `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                     <input id="lu-hp-roll" type="number" min="1" max="${hitDie}" value="${state.rolledDie}" style="width:80px;" />
                     <button type="button" id="lu-btn-roll-hp" class="btn btn-sm btn-ghost">🎲 Rolar</button>
                   </div>`
                : ''
            }
            <div class="subtitle">
              Ganho total: <strong>+${hpGain} PV</strong>
              (dado ${baseDieVal} ${DND55.formatMod(conMod)} CON${extraPerLvl + extraUnlock > 0 ? ` +${extraPerLvl + extraUnlock} bônus` : ''})
            </div>
          </div>

          <!-- 2. SUBCLASSE (NÍVEL 3) -->
          ${
            needsSubclass
              ? `
            <div class="card" style="padding:12px;">
              <h4 style="margin:0 0 8px;">2. Escolha sua Subclasse</h4>
              <select id="lu-subclass-select" style="width:100%;margin-bottom:8px;">
                ${subclasses
                  .map(
                    (s) =>
                      `<option value="${s.name}" ${s.name === state.selectedSubclass ? 'selected' : ''}>${s.name}</option>`
                  )
                  .join('')}
              </select>
              ${
                selectedSubObj
                  ? `<p class="subtitle" style="margin:0 0 6px;"><em>${selectedSubObj.tagline}</em> — ${selectedSubObj.summary}</p>`
                  : ''
              }
            </div>
          `
              : ''
          }

          <!-- 3. NOVAS CARACTERÍSTICAS -->
          <div class="card" style="padding:12px;">
            <h4 style="margin:0 0 8px;">Características do Nível ${nextLevel}</h4>
            <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;">
              ${classFeatures
                .map((f) => {
                  const desc = DND55.getFeatureDescription(f);
                  return `<li><strong>${f}</strong>${desc ? `<div class="subtitle">${desc}</div>` : ''}</li>`;
                })
                .join('')}
              ${subFeatures
                .map(
                  (sf) =>
                    `<li><strong>${sf.name}</strong> <span class="badge">${selectedSubObj.name}</span><div class="subtitle">${sf.desc}</div></li>`
                )
                .join('')}
              ${!classFeatures.length && !subFeatures.length ? '<li class="subtitle">Progressão de espaços de magia / dados de classe.</li>' : ''}
            </ul>
          </div>

          <!-- 4. ASI / TALENTO / DÁDIVA ÉPICA -->
          ${
            needsAsi || needsEpicBoon
              ? `
            <div class="card" style="padding:12px;">
              <h4 style="margin:0 0 8px;">${needsEpicBoon ? 'Dádiva Épica (Nível 19)' : 'Aumento no Valor de Atributo ou Talento'}</h4>
              ${
                !needsEpicBoon
                  ? `<div style="display:flex;gap:8px;margin-bottom:10px;">
                       <button type="button" class="btn btn-sm ${state.asiMode === 'asi' ? 'btn-primary' : 'btn-secondary'}" data-lu-asimode="asi">+2 Atributos</button>
                       <button type="button" class="btn btn-sm ${state.asiMode === 'feat' ? 'btn-primary' : 'btn-secondary'}" data-lu-asimode="feat">Escolher Talento</button>
                     </div>`
                  : ''
              }
              ${
                state.asiMode === 'asi' && !needsEpicBoon
                  ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                       <label class="subtitle">+1 em:
                         <select id="lu-asi-1" style="width:100%;">
                           ${(DND55.ABILITIES || [])
                             .map(
                               (a) =>
                                 `<option value="${a.id}" ${state.asiBonus1 === a.id ? 'selected' : ''}>${a.name} (${char.abilities?.[a.id] ?? 10})</option>`
                             )
                             .join('')}
                         </select>
                       </label>
                       <label class="subtitle">+1 em:
                         <select id="lu-asi-2" style="width:100%;">
                           ${(DND55.ABILITIES || [])
                             .map(
                               (a) =>
                                 `<option value="${a.id}" ${state.asiBonus2 === a.id ? 'selected' : ''}>${a.name} (${char.abilities?.[a.id] ?? 10})</option>`
                             )
                             .join('')}
                         </select>
                       </label>
                     </div>
                     <p class="subtitle" style="margin:6px 0 0;">Escolha o mesmo atributo duas vezes para +2 (máximo 20).</p>`
                  : `<div>
                       <select id="lu-feat-select" style="width:100%;margin-bottom:6px;">
                         <option value="">-- Selecione um Talento --</option>
                         ${eligibleFeats
                           .map(
                             (f) =>
                               `<option value="${f.id}" ${state.selectedFeatId === f.id ? 'selected' : ''}>${f.name}${f.prerequisite ? ` (${f.prerequisite})` : ''}</option>`
                           )
                           .join('')}
                       </select>
                       ${
                         state.selectedFeatId
                           ? `<div class="subtitle">${findFeatById(state.selectedFeatId)?.desc || ''}</div>`
                           : ''
                       }
                     </div>`
              }
            </div>
          `
              : ''
          }

          <!-- 5. ESCOLHAS ESPECIAIS (METAMAGIA, INVOCAÇÕES, MANOBRAS) -->
          ${specialChoices
            .map((sc) => {
              const picked = state.specialPicks[sc.key] || [];
              return `
                <div class="card" style="padding:12px;">
                  <h4 style="margin:0 0 6px;">${sc.title} (escolha ${sc.count})</h4>
                  <div style="display:flex;flex-direction:column;gap:6px;max-height:180px;overflow:auto;">
                    ${sc.options
                      .map((opt) => {
                        const checked = picked.includes(opt.name);
                        return `
                          <label style="display:flex;gap:8px;align-items:flex-start;font-size:0.9rem;">
                            <input type="checkbox" data-lu-special="${sc.key}" data-lu-max="${sc.count}" value="${opt.name}" ${checked ? 'checked' : ''} />
                            <span><strong>${opt.name}</strong>${opt.prereq ? ` <em>(${opt.prereq})</em>` : ''}<br><span class="subtitle">${opt.desc}</span></span>
                          </label>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('')}

          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px;">
            <button type="button" id="lu-cancel" class="btn btn-secondary">Cancelar</button>
            <button type="button" id="lu-confirm" class="btn btn-primary">Confirmar Nível ${nextLevel}</button>
          </div>
        </div>
      `;

      App.openModal(`Subir para o Nível ${nextLevel}`, html);
      bindEvents(hpGain, classFeatures, subFeatures, specialChoices);
    }

    function bindEvents(hpGain, classFeatures, subFeatures, specialChoices) {
      document.querySelectorAll('[data-lu-hpmode]').forEach((btn) => {
        btn.onclick = () => {
          state.hpMode = btn.dataset.luHpmode;
          render();
        };
      });

      const hpInput = document.getElementById('lu-hp-roll');
      if (hpInput) {
        hpInput.onchange = () => {
          state.rolledDie = Math.max(1, Math.min(hitDie, Number(hpInput.value) || 1));
          render();
        };
      }

      const rollBtn = document.getElementById('lu-btn-roll-hp');
      if (rollBtn) {
        rollBtn.onclick = () => {
          state.rolledDie = Math.floor(Math.random() * hitDie) + 1;
          render();
        };
      }

      const subSel = document.getElementById('lu-subclass-select');
      if (subSel) {
        subSel.onchange = () => {
          state.selectedSubclass = subSel.value;
          render();
        };
      }

      document.querySelectorAll('[data-lu-asimode]').forEach((btn) => {
        btn.onclick = () => {
          state.asiMode = btn.dataset.luAsimode;
          render();
        };
      });

      const asi1 = document.getElementById('lu-asi-1');
      if (asi1) asi1.onchange = () => { state.asiBonus1 = asi1.value; };
      const asi2 = document.getElementById('lu-asi-2');
      if (asi2) asi2.onchange = () => { state.asiBonus2 = asi2.value; };

      const featSel = document.getElementById('lu-feat-select');
      if (featSel) {
        featSel.onchange = () => {
          state.selectedFeatId = featSel.value;
          render();
        };
      }

      document.querySelectorAll('[data-lu-special]').forEach((chk) => {
        chk.onchange = () => {
          const key = chk.dataset.luSpecial;
          const max = Number(chk.dataset.luMax) || 1;
          const list = state.specialPicks[key] || [];
          if (chk.checked) {
            if (list.length >= max) {
              chk.checked = false;
              window.AppUtils?.toast(`Escolha no máximo ${max}.`);
              return;
            }
            list.push(chk.value);
          } else {
            const idx = list.indexOf(chk.value);
            if (idx >= 0) list.splice(idx, 1);
          }
          state.specialPicks[key] = list;
        };
      });

      const cancelBtn = document.getElementById('lu-cancel');
      if (cancelBtn) cancelBtn.onclick = () => App.closeModal();

      const confirmBtn = document.getElementById('lu-confirm');
      if (confirmBtn) {
        confirmBtn.onclick = () => {
          if ((needsAsi || needsEpicBoon) && state.asiMode === 'feat' && !state.selectedFeatId) {
            window.AppUtils?.toast('Selecione um talento antes de confirmar.');
            return;
          }

          // Aplica nível e PV
          char.level = nextLevel;
          char.maxHp = (Number(char.maxHp) || 0) + hpGain;
          char.hp = (Number(char.hp) || 0) + hpGain;
          if (char.hitDice && typeof char.hitDice === 'object') {
            char.hitDice.total = nextLevel;
            char.hitDice.current = Math.min(nextLevel, (char.hitDice.current || 0) + 1);
          }

          // Aplica subclasse
          if (needsSubclass && state.selectedSubclass) {
            char.subclass = state.selectedSubclass;
          }

          // Aplica ASI ou Talento
          if (needsAsi || needsEpicBoon) {
            if (state.asiMode === 'asi' && !needsEpicBoon) {
              char.abilities = char.abilities || {};
              char.abilities[state.asiBonus1] = Math.min(20, (char.abilities[state.asiBonus1] || 10) + 1);
              char.abilities[state.asiBonus2] = Math.min(20, (char.abilities[state.asiBonus2] || 10) + 1);
            } else if (state.selectedFeatId) {
              const featObj = findFeatById(state.selectedFeatId);
              char.feats = Array.isArray(char.feats) ? char.feats : [];
              if (featObj) {
                char.feats.push(featObj.id);
                if (featObj.id === 'vigoroso') {
                  // Vigoroso soma +2 PV por nível total retroativamente
                  const retro = 2 * nextLevel;
                  char.maxHp += retro;
                  char.hp += retro;
                }
              }
            }
          }

          // Bônus de nível 20 de Bárbaro (FOR/CON +4 até 25) e Monge (DES/SAB +4 até 25)
          if (nextLevel === 20 && char.classId === 'barbaro') {
            char.abilities.str = Math.min(25, (char.abilities.str || 10) + 4);
            char.abilities.con = Math.min(25, (char.abilities.con || 10) + 4);
          }
          if (nextLevel === 20 && char.classId === 'monge') {
            char.abilities.dex = Math.min(25, (char.abilities.dex || 10) + 4);
            char.abilities.wis = Math.min(25, (char.abilities.wis || 10) + 4);
          }

          // Registra características novas + escolhas especiais
          char.features = Array.isArray(char.features) ? char.features : [];
          classFeatures.forEach((f) => {
            if (!char.features.includes(f)) char.features.push(f);
          });
          subFeatures.forEach((sf) => {
            if (!char.features.includes(sf.name)) char.features.push(sf.name);
          });
          specialChoices.forEach((sc) => {
            const picks = state.specialPicks[sc.key] || [];
            picks.forEach((p) => {
              if (!char.features.includes(p)) char.features.push(p);
            });
          });

          syncSubclassFeatures(char);

          if (window.Storage && typeof Storage.saveCharacter === 'function') {
            Storage.saveCharacter(char);
          }
          App.closeModal();
          window.AppUtils?.toast(`Subiu para o Nível ${nextLevel}! (+${hpGain} PV)`);
          if (typeof onComplete === 'function') onComplete(char);
        };
      }
    }

    render();
  }

  return {
    open,
    syncSubclassFeatures
  };
})();
