window.Inventory = (() => {
  let activeFilter = 'all';

  function formatKg(val) {
    const num = Math.round((Number(val) || 0) * 100) / 100;
    return String(num).replace('.', ',');
  }

  function render(container, char, onSave) {
    const items = Array.isArray(char.items) ? char.items : [];
    const cur = char.currency || { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 };
    const carry = CharRules.getCarryWeight(char);
    const pct = carry.max > 0 ? Math.min(100, Math.round((carry.current / carry.max) * 100)) : 0;

    const filtered = activeFilter === 'all'
      ? items
      : items.filter(i => {
        if (activeFilter === 'armor') return i.type === 'armor' || i.type === 'shield';
        return i.type === activeFilter;
      });

    const filterBtns = [
      { id: 'all', label: `Todos (${items.length})` },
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
      <div class="card" style="${carry.overloaded ? 'border-color:#e5484d;' : ''}">
        <div class="card-header">
          <h3>⚖️ Capacidade de Carga</h3>
          <span class="tag ${carry.overloaded ? 'red' : 'gold'}">
            ${formatKg(carry.current)} / ${formatKg(carry.max)} kg
          </span>
        </div>
        <div style="height:8px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden; margin:8px 0;">
          <div style="height:100%; width:${pct}%; background:${carry.overloaded ? '#e5484d' : 'var(--gold)'}; transition:width 0.25s;"></div>
        </div>
        <p class="subtitle">
          Limite: Força (${char.abilities?.str ?? 10}) × 6,8 kg${carry.isPowerfulBuild ? ' × 2 (Porte Poderoso)' : ''}.
          ${carry.overloaded ? '<strong style="color:#ff7b7b;"> Atenção: acima da capacidade!</strong>' : ''}
        </p>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>💰 Moedas</h3>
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

      <div class="card">
        <div class="card-header">
          <h3>🎒 Mochila & Equipamentos</h3>
          <button type="button" id="btn-add-item" class="btn btn-primary btn-sm">+ Novo Item</button>
        </div>
        <div class="row-wrap" style="margin:10px 0;">${filterBtns}</div>

        ${filtered.length === 0 ? `
          <p class="subtitle" style="text-align:center; padding:14px 0;">Nenhum item nesta categoria.</p>
        ` : filtered.map(item => renderItemRow(char, item)).join('')}
      </div>
    `;

    document.getElementById('btn-edit-currency').onclick = () => openCurrencyModal(char, onSave);
    document.getElementById('btn-add-item').onclick = () => openItemModal(char, null, onSave);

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
        if (it) openItemModal(char, it, onSave);
      };
    });

    container.querySelectorAll('.item-del-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        if (confirm(`Remover "${it.name}" do inventário?`)) {
          char.items = char.items.filter(x => x.id !== it.id);
          onSave();
        }
      };
    });
  }

  function renderItemRow(char, item) {
    const qty = item.qty !== undefined ? Number(item.qty) : 1;
    const unitW = Number(item.weight) || 0;
    const totalW = unitW * Math.max(0, qty);
    const weightTag = unitW > 0
      ? `<span class="tag">${formatKg(totalW)} kg${qty > 1 ? ` (${qty}×${formatKg(unitW)})` : ''}</span>`
      : '';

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

    const canEquip = item.type !== 'consumable';

    return `
      <div class="card" style="padding:10px 12px; margin-bottom:8px; ${item.equipped ? 'border-color:var(--gold);' : ''}">
        <div class="card-header" style="align-items:flex-start;">
          <div>
            <strong>${AppUtils.esc(item.name)}</strong>
            ${qty > 1 ? `<span class="tag">×${qty}</span>` : ''}
            ${weightTag}
            ${item.equipped ? '<span class="tag gold">Equipado</span>' : ''}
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
          ` : `
            <button type="button" class="btn btn-sm btn-primary item-use-btn" data-id="${item.id}">
              🧪 Usar${item.useFormula ? ` (${AppUtils.esc(item.useFormula)})` : ''}
            </button>
          `}
          <button type="button" class="btn btn-sm btn-secondary item-qty-dec" data-id="${item.id}">-</button>
          <span style="padding:0 4px; align-self:center; font-size:13px;">Qtd: ${qty}</span>
          <button type="button" class="btn btn-sm btn-secondary item-qty-inc" data-id="${item.id}">+</button>
          <button type="button" class="btn btn-sm btn-secondary item-edit-btn" data-id="${item.id}">Editar</button>
          <button type="button" class="btn btn-sm btn-danger item-del-btn" data-id="${item.id}">✕</button>
        </div>
      </div>
    `;
  }

  function openItemModal(char, existingItem, onSave) {
    const isEdit = Boolean(existingItem);
    const data = isEdit ? JSON.parse(JSON.stringify(existingItem)) : {
      id: AppUtils.uid('item'),
      name: '',
      type: 'weapon',
      qty: 1,
      weight: 0.5,
      equipped: true,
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

    function renderForm() {
      const presetBar = !isEdit ? `
        <div class="form-group">
          <label>Preencher com modelo pronto (opcional)</label>
          <select id="item-preset-sel">
            <option value="">-- Criar do zero --</option>
            ${DND55.ITEM_PRESETS.map((p, i) => `<option value="${i}">${AppUtils.esc(p.name)}</option>`).join('')}
          </select>
        </div>
      ` : '';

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

      const html = `
        ${presetBar}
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
        <div class="form-group">
          <label>Nome do Item *</label>
          <input id="it-name" class="input" value="${AppUtils.esc(data.name)}" placeholder="Ex: Adaga de Sacrifício">
        </div>
        <div class="row">
          <div class="form-group">
            <label>Quantidade</label>
            <input id="it-qty" type="number" min="0" class="input" value="${data.qty ?? 1}">
          </div>
          <div class="form-group">
            <label>Peso unitário (kg)</label>
            <input id="it-weight" type="number" step="0.05" min="0" class="input" value="${data.weight ?? 0}">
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
        ${data.type !== 'consumable' ? `
          <label class="check-item" style="margin-bottom:12px;">
            <input type="checkbox" id="it-equipped" ${data.equipped ? 'checked' : ''}>
            <span>Equipado agora</span>
          </label>
        ` : ''}
        <button type="button" id="btn-save-item" class="btn btn-primary btn-block">Salvar Item</button>
      `;

      App.openModal(isEdit ? 'Editar Item' : 'Novo Item', html, () => {
        const presetSel = document.getElementById('item-preset-sel');
        if (presetSel) {
          presetSel.onchange = () => {
            if (presetSel.value === '') return;
            const p = DND55.ITEM_PRESETS[Number(presetSel.value)];
            if (p) {
              Object.assign(data, JSON.parse(JSON.stringify(p)));
              renderForm();
            }
          };
        }

        document.getElementById('it-type').onchange = e => {
          data.type = e.target.value;
          if (data.type === 'shield' && !data.acBonus) data.acBonus = 2;
          if (data.type === 'consumable') data.equipped = false;
          renderForm();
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

    renderForm();
  }

  function openCurrencyModal(char, onSave) {
    const cur = char.currency || { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 };
    const html = `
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
