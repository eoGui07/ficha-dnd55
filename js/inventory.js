window.Inventory = (() => {
  let activeContainerId = 'carried';
  let activeFilter = 'all';

  function formatKg(val) {
    const num = Math.round((Number(val) || 0) * 100) / 100;
    return String(num).replace('.', ',');
  }

  function getIcon(item) {
    return window.ItemCatalog ? ItemCatalog.getItemIcon(item) : '🎒';
  }

  function render(container, char, onSave) {
    if (!Array.isArray(char.items)) char.items = [];
    if (!Array.isArray(char.containers)) char.containers = [];

    const containers = CharRules.getContainers(char);
    if (!containers.some(c => c.id === activeContainerId)) {
      activeContainerId = 'carried';
    }

    const currentCont = containers.find(c => c.id === activeContainerId) || containers[0];
    const isCarried = activeContainerId === 'carried';
    const cur = char.currency || { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 };
    const carry = CharRules.getCarryWeight(char, activeContainerId);
    const pct = carry.max > 0 ? Math.min(100, Math.round((carry.current / carry.max) * 100)) : 0;

    const locItems = char.items.filter(i => CharRules.getItemLocation(i) === activeContainerId);
    const filtered = activeFilter === 'all'
      ? locItems
      : locItems.filter(i => {
        if (activeFilter === 'armor') return i.type === 'armor' || i.type === 'shield';
        return i.type === activeFilter;
      });

    const containerTabsHtml = containers.map(c => {
      const count = char.items.filter(i => CharRules.getItemLocation(i) === c.id).length;
      const active = c.id === activeContainerId;
      return `
        <button type="button" class="btn btn-sm ${active ? 'btn-gold' : 'btn-secondary'} cont-tab-btn" data-cid="${c.id}" style="white-space:nowrap;">
          ${AppUtils.esc(c.icon || '📦')} ${AppUtils.esc(c.name)} <span style="opacity:0.75;">(${count})</span>
        </button>
      `;
    }).join('');

    const filterBtns = [
      { id: 'all', label: `Todos (${locItems.length})` },
      { id: 'weapon', label: '⚔️ Armas' },
      { id: 'armor', label: '🛡️ Proteção' },
      { id: 'consumable', label: '🧪 Consumíveis' },
      { id: 'gear', label: '🎒 Geral' }
    ].map(f => `
      <button type="button" class="btn btn-sm ${activeFilter === f.id ? 'btn-gold' : 'btn-secondary'} inv-filter" data-f="${f.id}">
        ${f.label}
      </button>
    `).join('');

    container.innerHTML = `
      <div class="card" style="padding:10px 12px;">
        <div class="card-header" style="margin-bottom:8px;">
          <h3>📍 Locais de Armazenamento</h3>
          <button type="button" id="btn-add-container" class="btn btn-secondary btn-sm">+ Novo Local</button>
        </div>
        <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:4px;">
          ${containerTabsHtml}
        </div>
      </div>

      <div class="card" style="${carry.overloaded ? 'border-color:#e5484d;' : ''}">
        <div class="card-header">
          <div>
            <h3>⚖️ ${isCarried ? 'Capacidade de Carga' : `Carga: ${AppUtils.esc(currentCont.icon || '📦')} ${AppUtils.esc(currentCont.name)}`}</h3>
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <span class="tag ${carry.overloaded ? 'red' : 'gold'}">
              ${carry.max > 0 ? `${formatKg(carry.current)} / ${formatKg(carry.max)} kg` : `${formatKg(carry.current)} kg`}
            </span>
            ${!isCarried ? '<button type="button" id="btn-edit-container" class="btn btn-secondary btn-sm">⚙️</button>' : ''}
          </div>
        </div>

        ${carry.max > 0 ? `
          <div style="height:8px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden; margin:8px 0;">
            <div style="height:100%; width:${pct}%; background:${carry.overloaded ? '#e5484d' : 'var(--gold)'}; transition:width 0.25s;"></div>
          </div>
        ` : ''}

        ${isCarried ? `
          <p class="subtitle">
            Itens: <strong>${formatKg(carry.itemsKg)} kg</strong> •
            Moedas: <strong>${formatKg(carry.coinWeightKg)} kg</strong> (${carry.totalCoins} moedas, 0,5 kg / 50)
            ${carry.overloaded ? '<br><strong style="color:#ff7b7b;">⚠️ Atenção: acima da capacidade!</strong>' : ''}
          </p>
        ` : `
          <p class="subtitle" style="margin-top:4px;">
            ${carry.max > 0
              ? `Limite definido: ${formatKg(carry.max)} kg.${carry.overloaded ? ' <strong style="color:#ff7b7b;">⚠️ Acima do limite!</strong>' : ''}`
              : 'Sem limite de peso configurado (toque em ⚙️ para definir se quiser).'}
          </p>
        `}
      </div>

      ${isCarried ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h3>💰 Moedas</h3>
              <span class="subtitle">${carry.totalCoins} moedas • ${formatKg(carry.coinWeightKg)} kg</span>
            </div>
            <button type="button" id="btn-edit-currency" class="btn btn-secondary btn-sm">Alterar</button>
          </div>
          <div class="row-wrap" style="margin-top:8px;">
            <span class="tag">PC: ${cur.pc || 0}</span>
            <span class="tag">PP: ${cur.pp || 0}</span>
            <span class="tag">PE: ${cur.pe || 0}</span>
            <span class="tag gold">PO: ${cur.po || 0}</span>
            <span class="tag">PL: ${cur.pl || 0}</span>
          </div>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-header">
          <h3>${AppUtils.esc(currentCont.icon || '🎒')} ${isCarried ? 'Mochila & Equipamentos' : AppUtils.esc(currentCont.name)}</h3>
          <button type="button" id="btn-add-item" class="btn btn-primary btn-sm">+ Novo Item</button>
        </div>
        <div class="row-wrap" style="margin:10px 0;">${filterBtns}</div>

        ${filtered.length === 0 ? `
          <p class="subtitle" style="text-align:center; padding:14px 0;">
            Nenhum item nesta aba${!isCarried ? '. Use "+ Novo Item" ou mova itens de outro local.' : '.'}
          </p>
        ` : filtered.map(item => renderItemRow(char, item, containers)).join('')}
      </div>
    `;

    // Trocar local de armazenamento
    container.querySelectorAll('.cont-tab-btn').forEach(btn => {
      btn.onclick = () => {
        activeContainerId = btn.dataset.cid;
        activeFilter = 'all';
        render(container, char, onSave);
      };
    });

    document.getElementById('btn-add-container').onclick = () => openContainerModal(char, null, onSave);
    const editContBtn = document.getElementById('btn-edit-container');
    if (editContBtn && !isCarried) {
      editContBtn.onclick = () => openContainerModal(char, currentCont, onSave);
    }

    const editCurBtn = document.getElementById('btn-edit-currency');
    if (editCurBtn) editCurBtn.onclick = () => openCurrencyModal(char, onSave);

    document.getElementById('btn-add-item').onclick = () => openItemModal(char, null, onSave, activeContainerId);

    container.querySelectorAll('.inv-filter').forEach(btn => {
      btn.onclick = () => {
        activeFilter = btn.dataset.f;
        render(container, char, onSave);
      };
    });

    container.querySelectorAll('.item-equip-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        const willEquip = !it.equipped;
        if (willEquip && it.type === 'armor') {
          char.items.forEach(x => { if (x.type === 'armor') x.equipped = false; });
        }
        it.equipped = willEquip;
        onSave();
      };
    });

    container.querySelectorAll('.item-move-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (it) openMoveItemModal(char, it, onSave);
      };
    });

    container.querySelectorAll('.item-qty-dec').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        it.qty = Math.max(0, (Number(it.qty) || 1) - 1);
        onSave();
      };
    });

    container.querySelectorAll('.item-qty-inc').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        it.qty = (Number(it.qty) || 0) + 1;
        onSave();
      };
    });

    container.querySelectorAll('.item-use-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        if ((Number(it.qty) || 0) > 0) {
          it.qty = (Number(it.qty) || 1) - 1;
          onSave();
        }
        if (it.useFormula) {
          Dice.rollDamage({
            title: `Usar: ${it.name}`,
            diceFormula: it.useFormula,
            bonus: 0,
            damageType: 'Efeito / Cura',
            note: it.notes || ''
          });
        } else {
          AppUtils.toast(`Usou 1x ${it.name}`);
        }
      };
    });

    container.querySelectorAll('.item-edit-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (it) openItemModal(char, it, onSave, CharRules.getItemLocation(it));
      };
    });

    container.querySelectorAll('.item-del-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        if (confirm(`Remover "${it.name}"?`)) {
          char.items = char.items.filter(x => x.id !== it.id);
          onSave();
        }
      };
    });
  }

  function renderItemRow(char, item, containers) {
    const qty = item.qty !== undefined ? Number(item.qty) : 1;
    const unitW = Number(item.weight) || 0;
    const totalW = unitW * Math.max(0, qty);
    const weightTag = unitW > 0
      ? `<span class="tag">${formatKg(totalW)} kg${qty > 1 ? ` (${qty}×${formatKg(unitW)})` : ''}</span>`
      : '';
    const icon = getIcon(item);
    const isCarried = CharRules.getItemLocation(item) === 'carried';
    const hasOtherLocs = containers.length > 1;

    let details = '';
    if (item.type === 'weapon') {
      const st = CharRules.getWeaponStats(char, item);
      details = `Atq ${DND55.formatMod(st.attackBonus)} • Dano ${st.damageFormula} (${st.damageType})`;
      if (st.mastery && st.mastery.id !== 'nenhuma') details += ` • ${st.mastery.name}`;
    } else if (item.type === 'armor') {
      details = `CA Base ${item.armorClass || 11}${item.magicBonus ? ` ${DND55.formatMod(item.magicBonus)}` : ''} (${item.armorType || 'light'})`;
    } else if (item.type === 'shield') {
      const tot = (Number(item.acBonus) || 2) + (Number(item.magicBonus) || 0);
      details = `+${tot} na CA quando equipado`;
    } else if (item.type === 'consumable') {
      details = item.useFormula ? `Fórmula: ${item.useFormula}` : 'Item consumível';
    } else {
      details = Number(item.acBonus) ? `+${item.acBonus} CA quando equipado` : '';
    }

    const canEquip = item.type !== 'consumable' && isCarried;

    return `
      <div class="card" style="padding:10px 12px; margin-bottom:8px; ${item.equipped && isCarried ? 'border-color:var(--gold);' : ''}">
        <div class="card-header" style="align-items:flex-start;">
          <div>
            <strong>${AppUtils.esc(icon)} ${AppUtils.esc(item.name)}</strong>
            ${qty > 1 ? `<span class="tag">×${qty}</span>` : ''}
            ${weightTag}
            ${item.equipped && isCarried ? '<span class="tag gold">Equipado</span>' : ''}
            ${details ? `<div class="subtitle" style="margin-top:3px;">${AppUtils.esc(details)}</div>` : ''}
            ${item.properties ? `<div class="subtitle">${AppUtils.esc(item.properties)}</div>` : ''}
            ${item.notes ? `<div class="subtitle" style="margin-top:2px;">${AppUtils.esc(item.notes)}</div>` : ''}
          </div>
        </div>
        <div class="row-wrap" style="margin-top:8px; gap:6px;">
          ${canEquip ? `
            <button type="button" class="btn btn-sm ${item.equipped ? 'btn-gold' : 'btn-secondary'} item-equip-btn" data-id="${item.id}">
              ${item.equipped ? '✓ Equipado' : 'Equipar'}
            </button>
          ` : item.type === 'consumable' ? `
            <button type="button" class="btn btn-sm btn-primary item-use-btn" data-id="${item.id}">
              🧪 Usar${item.useFormula ? ` (${AppUtils.esc(item.useFormula)})` : ''}
            </button>
          ` : ''}
          ${hasOtherLocs ? `
            <button type="button" class="btn btn-sm btn-secondary item-move-btn" data-id="${item.id}">⇄ Mover</button>
          ` : ''}
          <button type="button" class="btn btn-sm btn-secondary item-qty-dec" data-id="${item.id}">-</button>
          <span style="padding:0 4px; align-self:center; font-size:13px;">Qtd: ${qty}</span>
          <button type="button" class="btn btn-sm btn-secondary item-qty-inc" data-id="${item.id}">+</button>
          <button type="button" class="btn btn-sm btn-secondary item-edit-btn" data-id="${item.id}">Editar</button>
          <button type="button" class="btn btn-sm btn-danger item-del-btn" data-id="${item.id}">✕</button>
        </div>
      </div>
    `;
  }

  // ==================== MODAL: CATÁLOGO OFICIAL & ITEM PERSONALIZADO ====================

  function openItemModal(char, existingItem, onSave, targetLocation = 'carried') {
    const isEdit = Boolean(existingItem);
    let modalMode = isEdit ? 'custom' : 'catalog';
    let activeCat = 'weapons';
    let searchTerm = '';

    const data = isEdit ? JSON.parse(JSON.stringify(existingItem)) : {
      id: AppUtils.uid('item'),
      icon: '⚔️',
      name: '',
      type: 'weapon',
      location: targetLocation || 'carried',
      qty: 1,
      weight: 0.5,
      equipped: (targetLocation || 'carried') === 'carried',
      damageDice: '1d6',
      damageType: 'Cortante',
      ability: 'finesse',
      proficient: true,
      magicBonus: 0,
      extraAttackBonus: 0,
      extraDamageBonus: 0,
      mastery: 'nenhuma',
      isLight: false,
      isThrown: false,
      armorClass: 12,
      armorType: 'light',
      acBonus: 0,
      useFormula: '',
      properties: '',
      notes: ''
    };
    if (!data.icon) data.icon = getIcon(data);
    if (!data.location) data.location = targetLocation || 'carried';

    function addFromCatalog(preset) {
      const dest = targetLocation || 'carried';
      const addQty = preset.qty || 1;
      const newItem = {
        id: AppUtils.uid('item'),
        icon: preset.icon || getIcon(preset),
        name: preset.name,
        type: preset.type || 'gear',
        location: dest,
        qty: addQty,
        weight: Number(preset.weight) || 0,
        equipped: dest === 'carried' && preset.type === 'weapon',
        damageDice: preset.damageDice || '1d4',
        damageType: preset.damageType || 'Contundente',
        ability: preset.ability || 'str',
        proficient: true,
        magicBonus: 0,
        extraAttackBonus: 0,
        extraDamageBonus: 0,
        mastery: preset.mastery || 'nenhuma',
        isLight: Boolean(preset.isLight),
        isThrown: Boolean(preset.isThrown),
        armorClass: preset.armorClass || 11,
        armorType: preset.armorType || 'light',
        acBonus: preset.acBonus || 0,
        useFormula: preset.useFormula || '',
        properties: preset.properties || '',
        notes: preset.notes || ''
      };

      // Empilha automaticamente consumíveis e itens gerais iguais no mesmo local
      if (newItem.type === 'consumable' || newItem.type === 'gear') {
        const same = char.items.find(x =>
          CharRules.getItemLocation(x) === dest &&
          x.name === newItem.name &&
          x.type === newItem.type &&
          (x.notes || '') === (newItem.notes || '')
        );
        if (same) {
          same.qty = (Number(same.qty) || 1) + addQty;
          onSave();
          AppUtils.toast(`+${addQty} ${newItem.name} adicionado!`);
          return;
        }
      }

      char.items.push(newItem);
      onSave();
      AppUtils.toast(`${newItem.icon} ${newItem.name} adicionado!`);
    }

    function renderModal() {
      const modeSwitcher = !isEdit ? `
        <div class="row" style="gap:6px; margin-bottom:12px;">
          <button type="button" id="tab-mode-catalog" class="btn btn-sm ${modalMode === 'catalog' ? 'btn-gold' : 'btn-secondary'}" style="flex:1;">
            📚 Catálogo 5.5e
          </button>
          <button type="button" id="tab-mode-custom" class="btn btn-sm ${modalMode === 'custom' ? 'btn-gold' : 'btn-secondary'}" style="flex:1;">
            ✨ Criar Personalizado
          </button>
        </div>
      ` : '';

      if (modalMode === 'catalog' && window.ItemCatalog) {
        const q = searchTerm.trim().toLowerCase();
        const catList = ItemCatalog.ITEMS.filter(it => {
          if (q) {
            return (
              it.name.toLowerCase().includes(q) ||
              (it.sub || '').toLowerCase().includes(q) ||
              (it.properties || '').toLowerCase().includes(q) ||
              (it.notes || '').toLowerCase().includes(q)
            );
          }
          return it.cat === activeCat;
        });

        const catButtons = ItemCatalog.CATEGORIES.map(c => `
          <button type="button" class="btn btn-sm ${!q && activeCat === c.id ? 'btn-gold' : 'btn-secondary'} cat-pick-btn" data-cat="${c.id}" style="font-size:12px; padding:6px 9px;">
            ${c.icon} ${c.label}
          </button>
        `).join('');

        const rowsHtml = catList.length === 0
          ? '<p class="subtitle" style="text-align:center; padding:18px 8px;">Nenhum item encontrado. Use a aba "✨ Criar Personalizado" para itens exclusivos do mestre.</p>'
          : catList.map((it, idx) => {
            const masterName = it.mastery ? DND55.getMasteryById(it.mastery)?.name : '';
            const extraInfo = it.type === 'weapon'
              ? `${it.damageDice} ${it.damageType}${masterName && it.mastery !== 'nenhuma' ? ` • ${masterName}` : ''}`
              : it.type === 'armor'
                ? it.properties
                : it.useFormula
                  ? `Fórmula: ${it.useFormula}`
                  : (it.properties || it.notes || '');
            const totalW = (Number(it.weight) || 0) * (it.qty || 1);

            return `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-bottom:1px solid rgba(255,255,255,0.07);">
                <div style="min-width:0; flex:1;">
                  <div style="font-weight:600; font-size:14px;">
                    ${AppUtils.esc(it.icon)} ${AppUtils.esc(it.name)}
                    ${it.qty > 1 ? `<span class="tag">×${it.qty}</span>` : ''}
                  </div>
                  <div class="subtitle" style="font-size:11.5px; margin-top:2px;">
                    <strong>${formatKg(totalW)} kg</strong>${it.price ? ` • ${AppUtils.esc(it.price)}` : ''}${extraInfo ? ` • ${AppUtils.esc(extraInfo)}` : ''}
                  </div>
                </div>
                <div style="display:flex; gap:5px; flex-shrink:0;">
                  <button type="button" class="btn btn-primary btn-sm cat-add-btn" data-idx="${idx}" title="Adicionar diretamente">+ Add</button>
                  <button type="button" class="btn btn-secondary btn-sm cat-custom-btn" data-idx="${idx}" title="Personalizar antes de salvar">✏️</button>
                </div>
              </div>
            `;
          }).join('');

        const html = `
          ${modeSwitcher}
          <div class="form-group" style="margin-bottom:8px;">
            <input id="cat-search-input" class="input" value="${AppUtils.esc(searchTerm)}" placeholder="🔍 Buscar no livro (ex: adaga, corda, veneno, couro...)">
          </div>
          <div class="row-wrap" style="gap:5px; margin-bottom:10px;">
            ${catButtons}
          </div>
          <div style="max-height:290px; overflow-y:auto; border:1px solid rgba(255,255,255,0.12); border-radius:10px; background:rgba(0,0,0,0.22);">
            ${rowsHtml}
          </div>
          <p class="subtitle" style="margin-top:8px; font-size:12px;">
            Toque em <strong>+ Add</strong> para adicionar rápido ou em <strong>✏️</strong> para modificar (ex: arma +1 ou encantada).
          </p>
        `;

        App.openModal('Adicionar Item', html, () => {
          document.getElementById('tab-mode-catalog').onclick = () => { modalMode = 'catalog'; renderModal(); };
          document.getElementById('tab-mode-custom').onclick = () => { modalMode = 'custom'; renderModal(); };

          const searchInp = document.getElementById('cat-search-input');
          searchInp.oninput = () => {
            searchTerm = searchInp.value;
            const pos = searchInp.selectionStart;
            renderModal();
            const nextInp = document.getElementById('cat-search-input');
            if (nextInp) {
              nextInp.focus();
              nextInp.setSelectionRange(pos, pos);
            }
          };

          document.querySelectorAll('.cat-pick-btn').forEach(btn => {
            btn.onclick = () => {
              activeCat = btn.dataset.cat;
              searchTerm = '';
              renderModal();
            };
          });

          document.querySelectorAll('.cat-add-btn').forEach(btn => {
            btn.onclick = () => {
              const preset = catList[Number(btn.dataset.idx)];
              if (preset) addFromCatalog(preset);
            };
          });

          document.querySelectorAll('.cat-custom-btn').forEach(btn => {
            btn.onclick = () => {
              const preset = catList[Number(btn.dataset.idx)];
              if (!preset) return;
              Object.assign(data, {
                icon: preset.icon || getIcon(preset),
                name: preset.name,
                type: preset.type || 'gear',
                qty: preset.qty || 1,
                weight: Number(preset.weight) || 0,
                damageDice: preset.damageDice || '1d4',
                damageType: preset.damageType || 'Contundente',
                ability: preset.ability || 'str',
                mastery: preset.mastery || 'nenhuma',
                isLight: Boolean(preset.isLight),
                isThrown: Boolean(preset.isThrown),
                armorClass: preset.armorClass || 11,
                armorType: preset.armorType || 'light',
                acBonus: preset.acBonus || 0,
                useFormula: preset.useFormula || '',
                properties: preset.properties || '',
                notes: preset.notes || ''
              });
              modalMode = 'custom';
              renderModal();
            };
          });
        });
        return;
      }

      // ===== MODO: CRIAR / EDITAR ITEM PERSONALIZADO =====
      let typeSpecific = '';
      if (data.type === 'weapon') {
        typeSpecific = `
          <div class="row">
            <div class="form-group">
              <label>Dados de Dano</label>
              <input id="it-dmg-dice" class="input" value="${AppUtils.esc(data.damageDice || '1d6')}" placeholder="Ex: 1d4 ou 1d4 + 1d6">
            </div>
            <div class="form-group">
              <label>Tipo de Dano</label>
              <input id="it-dmg-type" class="input" value="${AppUtils.esc(data.damageType || '')}" placeholder="Ex: Perfurante">
            </div>
          </div>
          <div class="row">
            <div class="form-group">
              <label>Atributo Usado</label>
              <select id="it-ability">
                <option value="finesse" ${data.ability === 'finesse' ? 'selected' : ''}>Acuidade (maior FOR/DES)</option>
                <option value="str" ${data.ability === 'str' ? 'selected' : ''}>Força (FOR)</option>
                <option value="dex" ${data.ability === 'dex' ? 'selected' : ''}>Destreza (DES)</option>
                <option value="spell" ${data.ability === 'spell' ? 'selected' : ''}>Atributo de Conjuração</option>
                <option value="none" ${data.ability === 'none' ? 'selected' : ''}>Nenhum (+0)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Maestria (5.5e)</label>
              <select id="it-mastery">
                ${DND55.WEAPON_MASTERIES.map(m => `<option value="${m.id}" ${data.mastery === m.id ? 'selected' : ''}>${AppUtils.esc(m.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="row">
            <div class="form-group">
              <label>Bônus Mágico</label>
              <input id="it-magic" type="number" class="input" value="${Number(data.magicBonus) || 0}">
            </div>
            <div class="form-group">
              <label>Extra Ataque</label>
              <input id="it-ext-atk" type="number" class="input" value="${Number(data.extraAttackBonus) || 0}">
            </div>
            <div class="form-group">
              <label>Extra Dano</label>
              <input id="it-ext-dmg" type="number" class="input" value="${Number(data.extraDamageBonus) || 0}">
            </div>
          </div>
          <label class="check-item" style="margin-bottom:6px;">
            <input type="checkbox" id="it-prof" ${data.proficient !== false ? 'checked' : ''}>
            <span>Proficiente nesta arma</span>
          </label>
          <div class="row" style="margin-bottom:8px;">
            <label class="check-item" style="flex:1;">
              <input type="checkbox" id="it-light" ${data.isLight ? 'checked' : ''}>
              <span>Arma Leve (2 mãos)</span>
            </label>
            <label class="check-item" style="flex:1;">
              <input type="checkbox" id="it-thrown" ${data.isThrown ? 'checked' : ''}>
              <span>Arremesso</span>
            </label>
          </div>
        `;
      } else if (data.type === 'armor') {
        typeSpecific = `
          <div class="row">
            <div class="form-group">
              <label>CA Base</label>
              <input id="it-ac-base" type="number" class="input" value="${Number(data.armorClass) || 12}">
            </div>
            <div class="form-group">
              <label>Categoria</label>
              <select id="it-ac-type">
                <option value="light" ${data.armorType === 'light' ? 'selected' : ''}>Leve (+DES)</option>
                <option value="medium" ${data.armorType === 'medium' ? 'selected' : ''}>Média (+DES máx 2)</option>
                <option value="heavy" ${data.armorType === 'heavy' ? 'selected' : ''}>Pesada (fixa)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Mágico</label>
              <input id="it-magic" type="number" class="input" value="${Number(data.magicBonus) || 0}">
            </div>
          </div>
        `;
      } else if (data.type === 'shield') {
        typeSpecific = `
          <div class="row">
            <div class="form-group">
              <label>Bônus de CA</label>
              <input id="it-ac-bonus" type="number" class="input" value="${Number(data.acBonus) || 2}">
            </div>
            <div class="form-group">
              <label>Bônus Mágico</label>
              <input id="it-magic" type="number" class="input" value="${Number(data.magicBonus) || 0}">
            </div>
          </div>
        `;
      } else if (data.type === 'consumable') {
        typeSpecific = `
          <div class="form-group">
            <label>Fórmula ao Usar (opcional)</label>
            <input id="it-use-formula" class="input" value="${AppUtils.esc(data.useFormula || '')}" placeholder="Ex: 2d4 + 2 (Poção de Cura)">
          </div>
        `;
      } else {
        typeSpecific = `
          <div class="form-group">
            <label>Bônus de CA (opcional)</label>
            <input id="it-ac-bonus" type="number" class="input" value="${Number(data.acBonus) || 0}" placeholder="Ex: 3 para manto/anel mágico">
          </div>
        `;
      }

      const quickEmojisHtml = (window.ItemCatalog ? ItemCatalog.QUICK_EMOJIS : ['⚔️', '🛡️', '🧪', '🎒']).map(em => `
        <button type="button" class="btn btn-sm ${data.icon === em ? 'btn-gold' : 'btn-secondary'} emoji-pick" data-em="${em}" style="padding:4px 7px; font-size:15px;">${em}</button>
      `).join('');

      const html = `
        ${modeSwitcher}
        <div class="form-group">
          <label>Tipo do Item</label>
          <select id="it-type">
            <option value="weapon" ${data.type === 'weapon' ? 'selected' : ''}>⚔️ Arma</option>
            <option value="armor" ${data.type === 'armor' ? 'selected' : ''}>🛡️ Armadura</option>
            <option value="shield" ${data.type === 'shield' ? 'selected' : ''}>🔰 Escudo</option>
            <option value="consumable" ${data.type === 'consumable' ? 'selected' : ''}>🧪 Consumível / Poção / Munição</option>
            <option value="gear" ${data.type === 'gear' ? 'selected' : ''}>🎒 Equipamento / Item Mágico / Acessório</option>
          </select>
        </div>

        <div class="row" style="align-items:flex-end;">
          <div class="form-group" style="width:76px; flex:none;">
            <label>Emoji</label>
            <input id="it-icon" class="input" value="${AppUtils.esc(data.icon || '🎒')}" style="text-align:center; font-size:18px;">
          </div>
          <div class="form-group" style="flex:1;">
            <label>Nome do Item *</label>
            <input id="it-name" class="input" value="${AppUtils.esc(data.name)}" placeholder="Ex: Adaga de Sacrifício">
          </div>
        </div>

        <div style="display:flex; gap:4px; overflow-x:auto; padding-bottom:6px; margin-bottom:8px;">
          ${quickEmojisHtml}
        </div>

        <div class="row">
          <div class="form-group">
            <label>Quantidade</label>
            <input id="it-qty" type="number" min="0" class="input" value="${data.qty ?? 1}">
          </div>
          <div class="form-group">
            <label>Peso unitário (kg)</label>
            <input id="it-weight" type="number" step="0.025" min="0" class="input" value="${data.weight ?? 0}">
          </div>
        </div>
        ${typeSpecific}
        <div class="form-group">
          <label>Propriedades (opcional)</label>
          <input id="it-props" class="input" value="${AppUtils.esc(data.properties || '')}" placeholder="Ex: Acuidade, Leve, Encantamento de Retorno">
        </div>
        <div class="form-group">
          <label>Notas / Efeito Especial (opcional)</label>
          <textarea id="it-notes" placeholder="Detalhes extras do item...">${AppUtils.esc(data.notes || '')}</textarea>
        </div>
        ${data.type !== 'consumable' && data.location === 'carried' ? `
          <label class="check-item" style="margin-bottom:12px;">
            <input type="checkbox" id="it-equipped" ${data.equipped ? 'checked' : ''}>
            <span>Equipado agora</span>
          </label>
        ` : ''}
        <button type="button" id="btn-save-item" class="btn btn-primary btn-block">Salvar Item</button>
      `;

      App.openModal(isEdit ? 'Editar Item' : 'Item Personalizado', html, () => {
        const tc = document.getElementById('tab-mode-catalog');
        const tcu = document.getElementById('tab-mode-custom');
        if (tc) tc.onclick = () => { modalMode = 'catalog'; renderModal(); };
        if (tcu) tcu.onclick = () => { modalMode = 'custom'; renderModal(); };

        document.querySelectorAll('.emoji-pick').forEach(btn => {
          btn.onclick = () => {
            data.icon = btn.dataset.em;
            document.getElementById('it-icon').value = data.icon;
            document.querySelectorAll('.emoji-pick').forEach(b => {
              b.classList.toggle('btn-gold', b.dataset.em === data.icon);
              b.classList.toggle('btn-secondary', b.dataset.em !== data.icon);
            });
          };
        });

        document.getElementById('it-icon').oninput = e => { data.icon = e.target.value.trim() || '🎒'; };
        document.getElementById('it-type').onchange = e => {
          data.type = e.target.value;
          if (data.type === 'shield' && !data.acBonus) data.acBonus = 2;
          if (data.type === 'consumable') data.equipped = false;
          renderModal();
        };

        document.getElementById('it-name').oninput = e => { data.name = e.target.value; };
        document.getElementById('it-qty').oninput = e => { data.qty = Math.max(0, Number(e.target.value) || 0); };
        document.getElementById('it-weight').oninput = e => { data.weight = Math.max(0, Number(e.target.value) || 0); };
        document.getElementById('it-props').oninput = e => { data.properties = e.target.value; };
        document.getElementById('it-notes').oninput = e => { data.notes = e.target.value; };

        const eqEl = document.getElementById('it-equipped');
        if (eqEl) eqEl.onchange = () => { data.equipped = eqEl.checked; };

        if (data.type === 'weapon') {
          document.getElementById('it-dmg-dice').oninput = e => { data.damageDice = e.target.value; };
          document.getElementById('it-dmg-type').oninput = e => { data.damageType = e.target.value; };
          document.getElementById('it-ability').onchange = e => { data.ability = e.target.value; };
          document.getElementById('it-mastery').onchange = e => { data.mastery = e.target.value; };
          document.getElementById('it-magic').oninput = e => { data.magicBonus = Number(e.target.value) || 0; };
          document.getElementById('it-ext-atk').oninput = e => { data.extraAttackBonus = Number(e.target.value) || 0; };
          document.getElementById('it-ext-dmg').oninput = e => { data.extraDamageBonus = Number(e.target.value) || 0; };
          document.getElementById('it-prof').onchange = e => { data.proficient = e.target.checked; };
          document.getElementById('it-light').onchange = e => { data.isLight = e.target.checked; };
          document.getElementById('it-thrown').onchange = e => { data.isThrown = e.target.checked; };
        } else if (data.type === 'armor') {
          document.getElementById('it-ac-base').oninput = e => { data.armorClass = Number(e.target.value) || 10; };
          document.getElementById('it-ac-type').onchange = e => { data.armorType = e.target.value; };
          document.getElementById('it-magic').oninput = e => { data.magicBonus = Number(e.target.value) || 0; };
        } else if (data.type === 'shield') {
          document.getElementById('it-ac-bonus').oninput = e => { data.acBonus = Number(e.target.value) || 0; };
          document.getElementById('it-magic').oninput = e => { data.magicBonus = Number(e.target.value) || 0; };
        } else if (data.type === 'consumable') {
          document.getElementById('it-use-formula').oninput = e => { data.useFormula = e.target.value; };
        } else {
          document.getElementById('it-ac-bonus').oninput = e => { data.acBonus = Number(e.target.value) || 0; };
        }

        document.getElementById('btn-save-item').onclick = () => {
          if (!data.name.trim()) {
            AppUtils.toast('Digite o nome do item.');
            return;
          }
          data.name = data.name.trim();
          if (data.location !== 'carried') data.equipped = false;
          if (data.type === 'armor' && data.equipped) {
            char.items.forEach(x => { if (x.type === 'armor' && x.id !== data.id) x.equipped = false; });
          }
          if (isEdit) {
            const idx = char.items.findIndex(x => x.id === data.id);
            if (idx >= 0) char.items[idx] = data;
          } else {
            char.items.push(data);
          }
          App.closeModal();
          onSave();
          AppUtils.toast(isEdit ? 'Item atualizado!' : 'Item adicionado!');
        };
      });
    }

    renderModal();
  }

  // ==================== MODAL: CRIAR / EDITAR LOCAL DE ARMAZENAMENTO ====================

  function openContainerModal(char, existing, onSave) {
    const isEdit = Boolean(existing);
    const data = isEdit
      ? { ...existing }
      : { id: AppUtils.uid('loc'), name: '', icon: '🐎', maxWeight: 0 };

    const templates = [
      { icon: '🐎', name: 'Cavalo de Guerra (Alforjes)', maxWeight: 245 },
      { icon: '🐴', name: 'Cavalo de Montaria', maxWeight: 215 },
      { icon: '📦', name: 'Baú / Depósito', maxWeight: 0 },
      { icon: '🏠', name: 'Casa / Esconderijo', maxWeight: 0 },
      { icon: '🛒', name: 'Carroça / Carruagem', maxWeight: 500 }
    ];

    const html = `
      ${!isEdit ? `
        <div class="form-group">
          <label>Modelos rápidos (opcional)</label>
          <div class="row-wrap" style="gap:6px;">
            ${templates.map((t, i) => `
              <button type="button" class="btn btn-secondary btn-sm loc-tpl" data-i="${i}">${t.icon} ${t.name}</button>
            `).join('')}
          </div>
        </div>
      ` : ''}
      <div class="row" style="align-items:flex-end;">
        <div class="form-group" style="width:76px; flex:none;">
          <label>Emoji</label>
          <input id="loc-icon" class="input" value="${AppUtils.esc(data.icon || '📦')}" style="text-align:center; font-size:18px;">
        </div>
        <div class="form-group" style="flex:1;">
          <label>Nome do Local *</label>
          <input id="loc-name" class="input" value="${AppUtils.esc(data.name)}" placeholder="Ex: Alforjes do Sombra, Baú em Casa...">
        </div>
      </div>
      <div class="form-group">
        <label>Capacidade Máxima em kg (deixe 0 para ilimitado)</label>
        <input id="loc-max" type="number" min="0" step="1" class="input" value="${Number(data.maxWeight) || 0}">
        <p class="subtitle" style="margin-top:4px;">Ex.: Cavalo de Guerra = 245 kg • Alforjes apenas = 30 kg • Baú/Casa = 0 (livre)</p>
      </div>
      <button type="button" id="btn-save-loc" class="btn btn-primary btn-block">Salvar Local</button>
      ${isEdit ? `
        <button type="button" id="btn-del-loc" class="btn btn-danger btn-block" style="margin-top:8px;">
          Excluir Local (devolve itens para Comigo)
        </button>
      ` : ''}
    `;

    App.openModal(isEdit ? 'Editar Local' : 'Novo Local de Armazenamento', html, () => {
      document.querySelectorAll('.loc-tpl').forEach(btn => {
        btn.onclick = () => {
          const t = templates[Number(btn.dataset.i)];
          document.getElementById('loc-icon').value = t.icon;
          document.getElementById('loc-name').value = t.name;
          document.getElementById('loc-max').value = t.maxWeight;
        };
      });

      document.getElementById('btn-save-loc').onclick = () => {
        const name = document.getElementById('loc-name').value.trim();
        if (!name) { AppUtils.toast('Digite um nome para o local.'); return; }
        const icon = document.getElementById('loc-icon').value.trim() || '📦';
        const maxWeight = Math.max(0, Number(document.getElementById('loc-max').value) || 0);

        char.containers = Array.isArray(char.containers) ? char.containers : [];
        if (isEdit) {
          const idx = char.containers.findIndex(c => c.id === data.id);
          if (idx >= 0) char.containers[idx] = { ...data, name, icon, maxWeight };
        } else {
          const created = { id: data.id, name, icon, maxWeight };
          char.containers.push(created);
          activeContainerId = created.id;
        }
        App.closeModal();
        onSave();
        AppUtils.toast(isEdit ? 'Local atualizado!' : `Local "${name}" criado!`);
      };

      const delBtn = document.getElementById('btn-del-loc');
      if (delBtn) {
        delBtn.onclick = () => {
          if (!confirm(`Excluir "${existing.name}"? Todos os itens dele voltarão para "Comigo".`)) return;
          char.items.forEach(it => {
            if (CharRules.getItemLocation(it) === existing.id) it.location = 'carried';
          });
          char.containers = char.containers.filter(c => c.id !== existing.id);
          activeContainerId = 'carried';
          App.closeModal();
          onSave();
          AppUtils.toast('Local removido e itens devolvidos para Comigo.');
        };
      }
    });
  }

  // ==================== MODAL: TRANSFERÊNCIA RÁPIDA DE ITEM ====================

  function openMoveItemModal(char, item, onSave) {
    const currentLoc = CharRules.getItemLocation(item);
    const others = CharRules.getContainers(char).filter(c => c.id !== currentLoc);
    const maxQty = Math.max(1, Number(item.qty) || 1);
    let moveQty = maxQty;

    const html = `
      <div class="card" style="padding:10px 12px; margin-bottom:12px;">
        <strong>${AppUtils.esc(getIcon(item))} ${AppUtils.esc(item.name)}</strong>
        <div class="subtitle">Quantidade atual: ${maxQty}</div>
      </div>

      ${maxQty > 1 ? `
        <div class="form-group">
          <label>Quantos mover?</label>
          <div class="row" style="gap:6px; align-items:center;">
            <input id="mv-qty" type="number" min="1" max="${maxQty}" class="input" value="${maxQty}" style="width:90px; text-align:center;">
            <button type="button" class="btn btn-secondary btn-sm mv-preset" data-q="1">1</button>
            <button type="button" class="btn btn-secondary btn-sm mv-preset" data-q="${Math.max(1, Math.floor(maxQty / 2))}">Metade</button>
            <button type="button" class="btn btn-gold btn-sm mv-preset" data-q="${maxQty}">Tudo (${maxQty})</button>
          </div>
        </div>
      ` : ''}

      <label style="display:block; margin-bottom:8px; font-weight:600;">Transferir para:</label>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${others.map(c => `
          <button type="button" class="btn btn-primary btn-block mv-dest-btn" data-cid="${c.id}">
            ${AppUtils.esc(c.icon || '📦')} ${AppUtils.esc(c.name)}
          </button>
        `).join('')}
      </div>
    `;

    App.openModal('⇄ Transferir Item', html, () => {
      const qtyInp = document.getElementById('mv-qty');
      if (qtyInp) {
        qtyInp.oninput = () => {
          moveQty = Math.max(1, Math.min(maxQty, parseInt(qtyInp.value, 10) || 1));
        };
      }

      document.querySelectorAll('.mv-preset').forEach(btn => {
        btn.onclick = () => {
          moveQty = Number(btn.dataset.q);
          if (qtyInp) qtyInp.value = moveQty;
        };
      });

      document.querySelectorAll('.mv-dest-btn').forEach(btn => {
        btn.onclick = () => {
          const destId = btn.dataset.cid;
          const destObj = others.find(c => c.id === destId);
          const qToMove = Math.max(1, Math.min(maxQty, moveQty));

          // Tenta empilhar se já existir um item idêntico no destino (consumível/geral)
          const stackTarget = (item.type === 'consumable' || item.type === 'gear')
            ? char.items.find(x =>
              x.id !== item.id &&
              CharRules.getItemLocation(x) === destId &&
              x.name === item.name &&
              x.type === item.type &&
              (x.notes || '') === (item.notes || '') &&
              !x.equipped
            )
            : null;

          if (qToMove >= maxQty) {
            if (stackTarget) {
              stackTarget.qty = (Number(stackTarget.qty) || 1) + maxQty;
              char.items = char.items.filter(x => x.id !== item.id);
            } else {
              item.location = destId;
              if (destId !== 'carried') item.equipped = false;
            }
          } else {
            item.qty = maxQty - qToMove;
            if (stackTarget) {
              stackTarget.qty = (Number(stackTarget.qty) || 1) + qToMove;
            } else {
              const split = JSON.parse(JSON.stringify(item));
              split.id = AppUtils.uid('item');
              split.qty = qToMove;
              split.location = destId;
              split.equipped = false;
              char.items.push(split);
            }
          }

          App.closeModal();
          onSave();
          AppUtils.toast(`Movido (${qToMove}×) para ${destObj?.icon || ''} ${destObj?.name || ''}!`);
        };
      });
    });
  }

  function openCurrencyModal(char, onSave) {
    const cur = char.currency || { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 };
    const html = `
      <p class="subtitle" style="margin-bottom:10px;">Regra de peso: <strong>50 moedas = 0,5 kg</strong> (somando todos os tipos).</p>
      <div class="row">
        <div class="form-group"><label>PC (Cobre)</label><input id="cur-pc" type="number" min="0" class="input" value="${cur.pc || 0}"></div>
        <div class="form-group"><label>PP (Prata)</label><input id="cur-pp" type="number" min="0" class="input" value="${cur.pp || 0}"></div>
      </div>
      <div class="row">
        <div class="form-group"><label>PE (Electro)</label><input id="cur-pe" type="number" min="0" class="input" value="${cur.pe || 0}"></div>
        <div class="form-group"><label>PO (Ouro)</label><input id="cur-po" type="number" min="0" class="input" value="${cur.po || 0}"></div>
      </div>
      <div class="form-group"><label>PL (Platina)</label><input id="cur-pl" type="number" min="0" class="input" value="${cur.pl || 0}"></div>
      <button type="button" id="btn-save-cur" class="btn btn-primary btn-block">Salvar Moedas</button>
    `;

    App.openModal('Alterar Moedas', html, () => {
      document.getElementById('btn-save-cur').onclick = () => {
        char.currency = {
          pc: Math.max(0, Number(document.getElementById('cur-pc').value) || 0),
          pp: Math.max(0, Number(document.getElementById('cur-pp').value) || 0),
          pe: Math.max(0, Number(document.getElementById('cur-pe').value) || 0),
          po: Math.max(0, Number(document.getElementById('cur-po').value) || 0),
          pl: Math.max(0, Number(document.getElementById('cur-pl').value) || 0)
        };
        App.closeModal();
        onSave();
        AppUtils.toast('Moedas atualizadas!');
      };
    });
  }

  return { render, openItemModal, openCurrencyModal };
})();
