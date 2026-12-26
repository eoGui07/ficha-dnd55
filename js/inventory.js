window.Inventory = (() => {
  let activeFilter = 'all';

  const TYPE_LABELS = {
    weapon: '⚔️ Arma',
    armor: '🛡️ Armadura',
    shield: '🔰 Escudo',
    gear: '🎒 Equipamento / Acessório',
    consumable: '🧪 Consumível'
  };

  function ensureCurrency(char) {
    char.currency = char.currency || { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 };
    return char.currency;
  }

  function renderTab(el, char, onChange) {
    const items = Array.isArray(char.items) ? char.items : [];
    const cur = ensureCurrency(char);

    const filtered = items.filter(item => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'armor') return item.type === 'armor' || item.type === 'shield';
      if (activeFilter === 'gear') return item.type === 'gear' || item.type === 'consumable';
      return item.type === activeFilter;
    });

    // Ordena: equipados primeiro, depois por tipo e nome
    const sorted = [...filtered].sort((a, b) => {
      if (Boolean(b.equipped) !== Boolean(a.equipped)) return b.equipped ? 1 : -1;
      return (a.name || '').localeCompare(b.name || '', 'pt-BR');
    });

    const filters = [
      { id: 'all', label: `Todos (${items.length})` },
      { id: 'weapon', label: '⚔️ Armas' },
      { id: 'armor', label: '🛡️ Defesa' },
      { id: 'gear', label: '🎒 Outros' }
    ];

    el.innerHTML = `
      <!-- MOEDAS -->
      <div class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <h3>💰 Moedas</h3>
          <button class="btn btn-ghost btn-sm" id="btn-edit-coins">Alterar</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:6px; text-align:center;">
          <div class="stat-box" style="padding:7px 4px;">
            <div class="stat-label">PL</div>
            <div class="stat-value" style="font-size:15px;">${cur.pl || 0}</div>
          </div>
          <div class="stat-box" style="padding:7px 4px; border-color:rgba(226,184,87,0.45);">
            <div class="stat-label" style="color:var(--gold);">PO</div>
            <div class="stat-value" style="font-size:15px; color:var(--gold);">${cur.po || 0}</div>
          </div>
          <div class="stat-box" style="padding:7px 4px;">
            <div class="stat-label">PE</div>
            <div class="stat-value" style="font-size:15px;">${cur.pe || 0}</div>
          </div>
          <div class="stat-box" style="padding:7px 4px;">
            <div class="stat-label">PP</div>
            <div class="stat-value" style="font-size:15px;">${cur.pp || 0}</div>
          </div>
          <div class="stat-box" style="padding:7px 4px;">
            <div class="stat-label">PC</div>
            <div class="stat-value" style="font-size:15px;">${cur.pc || 0}</div>
          </div>
        </div>
      </div>

      <!-- AÇÕES E FILTROS -->
      <div class="row" style="margin-bottom:10px;">
        <button class="btn btn-primary" id="btn-inv-new">+ Criar Item</button>
        <button class="btn btn-secondary" id="btn-inv-preset">📦 Modelos Prontos</button>
      </div>

      <div class="row-wrap" style="margin-bottom:12px;">
        ${filters.map(f => `
          <button class="btn btn-sm ${activeFilter === f.id ? 'btn-gold' : 'btn-secondary'} inv-filter" data-filter="${f.id}">
            ${f.label}
          </button>
        `).join('')}
      </div>

      <!-- LISTA DE ITENS -->
      ${sorted.length === 0 ? `
        <div class="empty-state">
          <p class="empty-title">Mochila vazia nesta categoria</p>
          <p class="empty-desc">Crie qualquer arma, armadura, poção ou item mágico do mestre. Itens equipados atualizam suas rolagens e CA automaticamente.</p>
        </div>
      ` : sorted.map(item => renderItemCard(char, item)).join('')}
    `;

    // Listeners
    document.getElementById('btn-edit-coins').onclick = () => openCoinsModal(char, onChange);
    document.getElementById('btn-inv-new').onclick = () => openItemModal(char, null, onChange, 'weapon');
    document.getElementById('btn-inv-preset').onclick = () => openPresetsModal(char, onChange);

    el.querySelectorAll('.inv-filter').forEach(btn => {
      btn.onclick = () => {
        activeFilter = btn.dataset.filter;
        renderTab(el, char, onChange);
      };
    });

    el.querySelectorAll('.inv-toggle-equip').forEach(btn => {
      btn.onclick = () => {
        const item = (char.items || []).find(i => i.id === btn.dataset.id);
        if (!item) return;
        const willEquip = !item.equipped;
        // Se equipar uma armadura, desequipa outra armadura ativa
        if (willEquip && item.type === 'armor') {
          char.items.forEach(other => {
            if (other.id !== item.id && other.type === 'armor') other.equipped = false;
          });
        }
        item.equipped = willEquip;
        StorageAPI.save(char);
        AppUtils.toast(willEquip ? `${item.name} equipado!` : `${item.name} desequipado.`);
        if (onChange) onChange();
      };
    });

    el.querySelectorAll('.inv-edit').forEach(btn => {
      btn.onclick = () => openItemModal(char, btn.dataset.id, onChange);
    });

    el.querySelectorAll('.inv-qty').forEach(btn => {
      btn.onclick = () => {
        const item = (char.items || []).find(i => i.id === btn.dataset.id);
        if (!item) return;
        const delta = Number(btn.dataset.delta);
        item.qty = Math.max(0, (Number(item.qty) || 1) + delta);
        StorageAPI.save(char);
        if (onChange) onChange();
      };
    });

    el.querySelectorAll('.inv-use-item').forEach(btn => {
      btn.onclick = () => {
        const item = (char.items || []).find(i => i.id === btn.dataset.id);
        if (!item) return;
        const qty = Number(item.qty) || 0;
        if (qty <= 0) return AppUtils.toast(`Você não tem mais unidades de ${item.name}.`);
        item.qty = qty - 1;
        StorageAPI.save(char);
        if (item.rollFormula && window.Dice) {
          Dice.rollExpression({
            title: `Usando: ${item.name}`,
            formula: item.rollFormula,
            detail: item.notes || 'Item consumível',
            allowCrit: false
          });
        } else {
          AppUtils.toast(`Usou 1x ${item.name} (restam ${item.qty}).`);
        }
        if (onChange) onChange();
      };
    });
  }

  function renderItemCard(char, item) {
    const typeLabel = TYPE_LABELS[item.type] || '🎒 Item';
    const qty = Number(item.qty ?? 1);
    const canEquip = item.type === 'weapon' || item.type === 'armor' || item.type === 'shield' || (item.type === 'gear' && Number(item.acBonus));

    let statsLine = '';
    if (item.type === 'weapon') {
      const ws = CharRules.getWeaponStats(char, item);
      statsLine = `
        <div class="row-wrap" style="margin:6px 0;">
          <span class="tag gold">Atq ${DND55.formatMod(ws.attackBonus)}</span>
          <span class="tag">${AppUtils.esc(ws.damageFormula)} ${AppUtils.esc(ws.damageType)}</span>
          ${ws.mastery.id !== 'nenhuma' ? `<span class="tag">${AppUtils.esc(ws.mastery.name)}</span>` : ''}
        </div>
      `;
    } else if (item.type === 'armor') {
      const catMap = { light: 'Leve (+DES)', medium: 'Média (+DES máx 2)', heavy: 'Pesada (Fixa)' };
      const magic = Number(item.magicBonus) || 0;
      statsLine = `
        <div class="row-wrap" style="margin:6px 0;">
          <span class="tag gold">CA ${item.armorClass || 11}${magic ? DND55.formatMod(magic) : ''}</span>
          <span class="tag">${catMap[item.armorType] || 'Leve'}</span>
        </div>
      `;
    } else if (item.type === 'shield') {
      const bonus = (Number(item.acBonus) || 2) + (Number(item.magicBonus) || 0);
      statsLine = `<div class="row-wrap" style="margin:6px 0;"><span class="tag gold">+${bonus} CA</span></div>`;
    } else if (item.type === 'gear' && Number(item.acBonus)) {
      statsLine = `<div class="row-wrap" style="margin:6px 0;"><span class="tag gold">${DND55.formatMod(item.acBonus)} CA (quando equipado)</span></div>`;
    } else if (item.type === 'consumable' && item.rollFormula) {
      statsLine = `<div class="row-wrap" style="margin:6px 0;"><span class="tag green">Efeito: ${AppUtils.esc(item.rollFormula)}</span></div>`;
    }

    return `
      <div class="card" style="${item.equipped ? 'border-color:rgba(226,184,87,0.55);' : ''}">
        <div class="card-header" style="margin-bottom:4px;">
          <div>
            <strong>${AppUtils.esc(item.name)}</strong>
            ${qty !== 1 || item.type === 'consumable' ? `<span class="tag" style="margin-left:5px;">x${qty}</span>` : ''}
            ${item.magicBonus ? `<span class="tag gold" style="margin-left:4px;">${DND55.formatMod(item.magicBonus)}</span>` : ''}
            <div class="subtitle">${typeLabel}${item.properties ? ` • ${AppUtils.esc(item.properties)}` : ''}</div>
          </div>
          ${item.equipped ? '<span class="tag green">Equipado</span>' : ''}
        </div>

        ${statsLine}
        ${item.notes ? `<p class="subtitle" style="margin-bottom:8px; white-space:pre-wrap;">${AppUtils.esc(item.notes)}</p>` : ''}

        <div class="row" style="gap:6px; margin-top:8px;">
          ${canEquip ? `
            <button class="btn btn-sm ${item.equipped ? 'btn-gold' : 'btn-secondary'} inv-toggle-equip" data-id="${item.id}">
              ${item.equipped ? 'Desequipar' : 'Equipar'}
            </button>
          ` : ''}

          ${item.type === 'consumable' ? `
            <button class="btn btn-green btn-sm inv-use-item" data-id="${item.id}">
              ${item.rollFormula ? '🎲 Usar' : 'Usar (-1)'}
            </button>
          ` : ''}

          ${(item.type === 'gear' || item.type === 'consumable') ? `
            <button class="btn btn-secondary btn-sm inv-qty" data-id="${item.id}" data-delta="-1" style="flex:0 0 38px;">-</button>
            <button class="btn btn-secondary btn-sm inv-qty" data-id="${item.id}" data-delta="1" style="flex:0 0 38px;">+</button>
          ` : ''}

          <button class="btn btn-ghost btn-sm inv-edit" data-id="${item.id}">Editar</button>
        </div>
      </div>
    `;
  }

  // ==================== MODAL DE CRIAR / EDITAR ITEM ====================

  function openItemModal(char, itemId, onChange, defaultType = 'weapon') {
    const existing = itemId ? (char.items || []).find(i => i.id === itemId) : null;

    const draft = existing
      ? JSON.parse(JSON.stringify(existing))
      : {
          id: AppUtils.uid('item'),
          name: '',
          type: defaultType,
          qty: 1,
          equipped: defaultType === 'weapon' || defaultType === 'armor' || defaultType === 'shield',
          // Arma
          damageDice: '1d6',
          damageType: 'Cortante',
          ability: 'str',
          proficient: true,
          magicBonus: 0,
          extraAttackBonus: 0,
          extraDamageBonus: 0,
          mastery: 'nenhuma',
          // Armadura / Escudo / Acessório
          armorClass: 12,
          armorType: 'light',
          acBonus: defaultType === 'shield' ? 2 : 0,
          // Consumível
          rollFormula: '',
          properties: '',
          notes: ''
        };

    function renderForm() {
      const t = draft.type;
      const bodyHtml = `
        <div class="form-group">
          <label>Tipo do Item</label>
          <select id="it-type">
            <option value="weapon" ${t === 'weapon' ? 'selected' : ''}>⚔️ Arma (entra nas rolagens de Combate)</option>
            <option value="armor" ${t === 'armor' ? 'selected' : ''}>🛡️ Armadura (calcula CA automaticamente)</option>
            <option value="shield" ${t === 'shield' ? 'selected' : ''}>🔰 Escudo (soma na CA)</option>
            <option value="gear" ${t === 'gear' ? 'selected' : ''}>🎒 Equipamento / Item Mágico / Acessório</option>
            <option value="consumable" ${t === 'consumable' ? 'selected' : ''}>🧪 Consumível / Poção / Munição</option>
          </select>
        </div>

        <div class="form-group">
          <label>Nome do Item *</label>
          <input id="it-name" class="input" value="${AppUtils.esc(draft.name)}" placeholder="Ex: Espada Flamejante +1, Poção de Cura...">
        </div>

        ${t === 'weapon' ? `
          <div class="row">
            <div class="form-group">
              <label>Dados de Dano</label>
              <input id="it-dice" class="input" value="${AppUtils.esc(draft.damageDice)}" placeholder="Ex: 1d8 ou 1d8 + 1d6">
            </div>
            <div class="form-group">
              <label>Tipo de Dano</label>
              <input id="it-dmgtype" class="input" value="${AppUtils.esc(draft.damageType)}" placeholder="Cortante, Perfurante...">
            </div>
          </div>

          <div class="row">
            <div class="form-group">
              <label>Atributo Usado</label>
              <select id="it-ab">
                <option value="str" ${draft.ability === 'str' ? 'selected' : ''}>Força (FOR)</option>
                <option value="dex" ${draft.ability === 'dex' ? 'selected' : ''}>Destreza (DES)</option>
                <option value="finesse" ${draft.ability === 'finesse' ? 'selected' : ''}>Acuidade (maior FOR/DES)</option>
                <option value="spell" ${draft.ability === 'spell' ? 'selected' : ''}>Atributo de Conjuração</option>
                <option value="int" ${draft.ability === 'int' ? 'selected' : ''}>Inteligência (INT)</option>
                <option value="wis" ${draft.ability === 'wis' ? 'selected' : ''}>Sabedoria (SAB)</option>
                <option value="cha" ${draft.ability === 'cha' ? 'selected' : ''}>Carisma (CAR)</option>
                <option value="none" ${draft.ability === 'none' ? 'selected' : ''}>Nenhum (só dado/bônus)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Bônus Mágico (+Atq/+Dano)</label>
              <input id="it-magic" type="number" class="input" value="${draft.magicBonus || 0}">
            </div>
          </div>

          <div class="form-group">
            <label>Maestria de Arma (D&D 5.5e)</label>
            <select id="it-mastery">
              ${DND55.WEAPON_MASTERIES.map(m => `<option value="${m.id}" ${draft.mastery === m.id ? 'selected' : ''}>${AppUtils.esc(m.name)}</option>`).join('')}
            </select>
          </div>

          <div class="row">
            <div class="form-group">
              <label>Bônus Extra Só Ataque</label>
              <input id="it-xatk" type="number" class="input" value="${draft.extraAttackBonus || 0}">
            </div>
            <div class="form-group">
              <label>Bônus Extra Só Dano</label>
              <input id="it-xdmg" type="number" class="input" value="${draft.extraDamageBonus || 0}">
            </div>
          </div>

          <label class="check-item" style="margin-bottom:10px;">
            <input type="checkbox" id="it-prof" ${draft.proficient !== false ? 'checked' : ''}>
            <span>Tenho proficiência com esta arma (+Bônus de Proficiência no ataque)</span>
          </label>
        ` : ''}

        ${t === 'armor' ? `
          <div class="row">
            <div class="form-group">
              <label>CA Base</label>
              <input id="it-ac" type="number" min="10" max="25" class="input" value="${draft.armorClass || 11}">
            </div>
            <div class="form-group">
              <label>Categoria</label>
              <select id="it-armortype">
                <option value="light" ${draft.armorType === 'light' ? 'selected' : ''}>Leve (+DES)</option>
                <option value="medium" ${draft.armorType === 'medium' ? 'selected' : ''}>Média (+DES máx +2)</option>
                <option value="heavy" ${draft.armorType === 'heavy' ? 'selected' : ''}>Pesada (CA fixa)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Mágico (+)</label>
              <input id="it-magic" type="number" class="input" value="${draft.magicBonus || 0}">
            </div>
          </div>
        ` : ''}

        ${t === 'shield' ? `
          <div class="row">
            <div class="form-group">
              <label>Bônus na CA</label>
              <input id="it-acbonus" type="number" class="input" value="${draft.acBonus ?? 2}">
            </div>
            <div class="form-group">
              <label>Bônus Mágico (+)</label>
              <input id="it-magic" type="number" class="input" value="${draft.magicBonus || 0}">
            </div>
          </div>
        ` : ''}

        ${t === 'gear' ? `
          <div class="row">
            <div class="form-group">
              <label>Quantidade</label>
              <input id="it-qty" type="number" min="0" class="input" value="${draft.qty ?? 1}">
            </div>
            <div class="form-group">
              <label>Bônus de CA (opcional)</label>
              <input id="it-acbonus" type="number" class="input" value="${draft.acBonus || 0}" placeholder="Ex: 1">
            </div>
          </div>
        ` : ''}

        ${t === 'consumable' ? `
          <div class="row">
            <div class="form-group">
              <label>Quantidade</label>
              <input id="it-qty" type="number" min="0" class="input" value="${draft.qty ?? 1}">
            </div>
            <div class="form-group">
              <label>Fórmula ao Usar (opcional)</label>
              <input id="it-formula" class="input" value="${AppUtils.esc(draft.rollFormula || '')}" placeholder="Ex: 2d4 + 2">
            </div>
          </div>
        ` : ''}

        <div class="form-group">
          <label>Propriedades / Resumo (opcional)</label>
          <input id="it-props" class="input" value="${AppUtils.esc(draft.properties || '')}" placeholder="Ex: Leve, Alcance 18m, Requer Sintonização">
        </div>

        <div class="form-group">
          <label>Descrição / Efeitos Especiais do Mestre</label>
          <textarea id="it-notes" placeholder="Detalhes, cargas, efeitos especiais...">${AppUtils.esc(draft.notes || '')}</textarea>
        </div>

        ${t !== 'consumable' ? `
          <label class="check-item" style="margin-bottom:14px;">
            <input type="checkbox" id="it-equipped" ${draft.equipped ? 'checked' : ''}>
            <span>Equipado agora (ativa efeito em Combate / CA)</span>
          </label>
        ` : ''}

        <div class="row">
          ${existing ? `<button type="button" id="it-delete" class="btn btn-danger">Excluir</button>` : ''}
          <button type="button" id="it-save" class="btn btn-primary">${existing ? 'Salvar Alterações' : 'Adicionar Item'}</button>
        </div>
      `;

      App.openModal(existing ? 'Editar Item' : 'Novo Item Personalizado', bodyHtml, bindFormEvents);
    }

    function readInputsIntoDraft() {
      const val = id => document.getElementById(id)?.value;
      const num = (id, def = 0) => {
        const el = document.getElementById(id);
        return el ? (Number(el.value) || 0) : def;
      };
      draft.name = val('it-name') ?? draft.name;
      draft.properties = val('it-props') ?? draft.properties;
      draft.notes = val('it-notes') ?? draft.notes;
      const eqEl = document.getElementById('it-equipped');
      if (eqEl) draft.equipped = eqEl.checked;

      if (draft.type === 'weapon') {
        draft.damageDice = val('it-dice') || '1d4';
        draft.damageType = val('it-dmgtype') || 'Contundente';
        draft.ability = val('it-ab') || 'str';
        draft.magicBonus = num('it-magic', 0);
        draft.mastery = val('it-mastery') || 'nenhuma';
        draft.extraAttackBonus = num('it-xatk', 0);
        draft.extraDamageBonus = num('it-xdmg', 0);
        draft.proficient = document.getElementById('it-prof')?.checked ?? true;
      } else if (draft.type === 'armor') {
        draft.armorClass = num('it-ac', 11);
        draft.armorType = val('it-armortype') || 'light';
        draft.magicBonus = num('it-magic', 0);
      } else if (draft.type === 'shield') {
        draft.acBonus = num('it-acbonus', 2);
        draft.magicBonus = num('it-magic', 0);
      } else if (draft.type === 'gear') {
        draft.qty = Math.max(0, num('it-qty', 1));
        draft.acBonus = num('it-acbonus', 0);
      } else if (draft.type === 'consumable') {
        draft.qty = Math.max(0, num('it-qty', 1));
        draft.rollFormula = val('it-formula') || '';
        draft.equipped = false;
      }
    }

    function bindFormEvents() {
      document.getElementById('it-type').onchange = e => {
        readInputsIntoDraft();
        draft.type = e.target.value;
        if (draft.type === 'shield' && !draft.acBonus) draft.acBonus = 2;
        if (draft.type === 'consumable') draft.equipped = false;
        renderForm();
      };

      const delBtn = document.getElementById('it-delete');
      if (delBtn) {
        delBtn.onclick = () => {
          char.items = (char.items || []).filter(i => i.id !== itemId);
          StorageAPI.save(char);
          App.closeModal();
          AppUtils.toast('Item removido.');
          if (onChange) onChange();
        };
      }

      document.getElementById('it-save').onclick = () => {
        readInputsIntoDraft();
        if (!draft.name.trim()) return AppUtils.toast('Dê um nome ao item.');
        draft.name = draft.name.trim();

        char.items = char.items || [];
        // Se equipar armadura nova, desequipa outras armaduras
        if (draft.type === 'armor' && draft.equipped) {
          char.items.forEach(other => {
            if (other.id !== draft.id && other.type === 'armor') other.equipped = false;
          });
        }

        const idx = char.items.findIndex(i => i.id === draft.id);
        if (idx >= 0) {
          char.items[idx] = draft;
        } else {
          char.items.unshift(draft);
        }

        StorageAPI.save(char);
        App.closeModal();
        AppUtils.toast(existing ? 'Item atualizado!' : `${draft.name} adicionado!`);
        if (onChange) onChange();
      };
    }

    renderForm();
  }

  // ==================== MODELOS PRONTOS & MOEDAS ====================

  function openPresetsModal(char, onChange) {
    const extraPresets = [
      ...DND55.ITEM_PRESETS,
      { name: 'Poção de Cura', type: 'consumable', qty: 1, rollFormula: '2d4 + 2', properties: 'Ação Bônus (D&D 5.5e)', notes: 'Recupera 2d4 + 2 Pontos de Vida.' },
      { name: 'Poção de Cura Maior', type: 'consumable', qty: 1, rollFormula: '4d4 + 4', properties: 'Ação Bônus', notes: 'Recupera 4d4 + 4 Pontos de Vida.' },
      { name: 'Anel de Proteção', type: 'gear', qty: 1, acBonus: 1, equipped: true, properties: 'Requer Sintonização', notes: '+1 na CA e em Testes de Resistência.' }
    ];

    App.openModal('Adicionar Modelo Pronto', `
      <p class="subtitle" style="margin-bottom:10px;">Toque em um item para adicionar direto à sua ficha (você pode editar qualquer detalhe depois).</p>
      ${extraPresets.map((p, idx) => `
        <div class="list-row clickable preset-add-row" data-idx="${idx}">
          <div>
            <strong>${AppUtils.esc(p.name)}</strong>
            <div class="subtitle">${TYPE_LABELS[p.type] || ''} • ${AppUtils.esc(p.properties || p.damageDice || '')}</div>
          </div>
          <span class="tag gold">+ Add</span>
        </div>
      `).join('')}
    `, () => {
      document.querySelectorAll('.preset-add-row').forEach(row => {
        row.onclick = () => {
          const p = extraPresets[Number(row.dataset.idx)];
          const newItem = {
            ...JSON.parse(JSON.stringify(p)),
            id: AppUtils.uid('item'),
            qty: p.qty ?? 1,
            equipped: p.type !== 'consumable' && p.type !== 'armor',
            extraAttackBonus: 0,
            extraDamageBonus: 0,
            notes: p.notes || ''
          };
          char.items = char.items || [];
          char.items.unshift(newItem);
          StorageAPI.save(char);
          AppUtils.toast(`${newItem.name} adicionado!`);
          if (onChange) onChange();
        };
      });
    });
  }

  function openCoinsModal(char, onChange) {
    const cur = ensureCurrency(char);
    App.openModal('Gerenciar Moedas', `
      <div class="row">
        <div class="form-group"><label>Platina (PL)</label><input id="c-pl" type="number" min="0" class="input" value="${cur.pl || 0}"></div>
        <div class="form-group"><label>Ouro (PO)</label><input id="c-po" type="number" min="0" class="input" value="${cur.po || 0}"></div>
      </div>
      <div class="row">
        <div class="form-group"><label>Electro (PE)</label><input id="c-pe" type="number" min="0" class="input" value="${cur.pe || 0}"></div>
        <div class="form-group"><label>Prata (PP)</label><input id="c-pp" type="number" min="0" class="input" value="${cur.pp || 0}"></div>
        <div class="form-group"><label>Cobre (PC)</label><input id="c-pc" type="number" min="0" class="input" value="${cur.pc || 0}"></div>
      </div>
      <button id="c-save" class="btn btn-primary btn-block">Salvar Moedas</button>
    `, () => {
      document.getElementById('c-save').onclick = () => {
        char.currency = {
          pl: Math.max(0, Number(document.getElementById('c-pl').value) || 0),
          po: Math.max(0, Number(document.getElementById('c-po').value) || 0),
          pe: Math.max(0, Number(document.getElementById('c-pe').value) || 0),
          pp: Math.max(0, Number(document.getElementById('c-pp').value) || 0),
          pc: Math.max(0, Number(document.getElementById('c-pc').value) || 0)
        };
        StorageAPI.save(char);
        App.closeModal();
        if (onChange) onChange();
        AppUtils.toast('Moedas atualizadas!');
      };
    });
  }

  return {
    renderTab,
    openItemModal
  };
})();
