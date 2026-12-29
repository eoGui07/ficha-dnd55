window.Inventory = (() => {
  const COLLAPSED_KEY = 'dnd55_inv_collapsed_v1';
  const SORT_KEY = 'dnd55_inv_sort_v1';

  const ITEM_GROUPS = [
    { id: 'weapon', label: 'Armas', icon: '⚔️' },
    { id: 'armor', label: 'Armaduras & Escudos', icon: '🛡️' },
    { id: 'consumable', label: 'Consumíveis & Munição', icon: '🧪' },
    { id: 'gear', label: 'Equipamentos & Outros', icon: '🎒' }
  ];

  const COIN_TYPES = [
    { key: 'pc', label: 'PC', name: 'Cobre' },
    { key: 'pp', label: 'PP', name: 'Prata' },
    { key: 'pe', label: 'PE', name: 'Electro' },
    { key: 'po', label: 'PO', name: 'Ouro' },
    { key: 'pl', label: 'PL', name: 'Platina' }
  ];

  let activeContainerId = 'carried';
  let activeFilter = 'all';
  let sortMode = loadSortMode(); // 'type' | 'az' | 'weight'
  let collapsedGroups = loadCollapsedGroups();

  function loadSortMode() {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      return ['type', 'az', 'weight'].includes(saved) ? saved : 'type';
    } catch {
      return 'type';
    }
  }

  function saveSortMode(mode) {
    sortMode = mode;
    try {
      localStorage.setItem(SORT_KEY, mode);
    } catch {}
  }

  function loadCollapsedGroups() {
    try {
      const parsed = JSON.parse(localStorage.getItem(COLLAPSED_KEY));
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCollapsedGroups() {
    try {
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify(collapsedGroups));
    } catch {}
  }

  function formatKg(val) {
    const num = Math.round((Number(val) || 0) * 100) / 100;
    return String(num).replace('.', ',');
  }

  // ==================== HELPERS DE MOEDAS POR LOCAL ====================

  function emptyCurrency() {
    return { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 };
  }

  function normalizeCurrency(cur) {
    const out = emptyCurrency();
    if (!cur || typeof cur !== 'object') return out;
    COIN_TYPES.forEach(({ key }) => {
      out[key] = Math.max(0, Math.floor(Number(cur[key]) || 0));
    });
    return out;
  }

  function getCurrency(char, containerId = 'carried') {
    if (containerId === 'carried') return normalizeCurrency(char?.currency);
    const cont = (char?.containers || []).find(c => c.id === containerId);
    return normalizeCurrency(cont?.currency);
  }

  function getCurrencyRef(char, containerId = 'carried') {
    if (containerId === 'carried') {
      char.currency = normalizeCurrency(char.currency);
      return char.currency;
    }
    char.containers = Array.isArray(char.containers) ? char.containers : [];
    const cont = char.containers.find(c => c.id === containerId);
    if (!cont) return emptyCurrency();
    cont.currency = normalizeCurrency(cont.currency);
    return cont.currency;
  }

  function getTotalCoins(cur) {
    const c = normalizeCurrency(cur);
    return c.pc + c.pp + c.pe + c.po + c.pl;
  }

  function getCoinsWeightKg(cur) {
    const total = getTotalCoins(cur);
    // 50 moedas = 0,5 kg (0,01 kg por moeda)
    return Math.round(total) / 100;
  }

  function getTotalCurrencyAll(char) {
    const total = emptyCurrency();
    CharRules.getContainers(char).forEach(c => {
      const cur = getCurrency(char, c.id);
      COIN_TYPES.forEach(({ key }) => {
        total[key] += cur[key];
      });
    });
    return total;
  }

  function formatCurrencySummary(cur) {
    const c = normalizeCurrency(cur);
    return COIN_TYPES
      .filter(({ key }) => c[key] > 0)
      .map(({ key, label }) => `${c[key]} ${label}`)
      .join(', ');
  }

  function getContainerCarry(char, containerId, currentCont) {
    const base = CharRules.getCarryWeight(char, containerId);
    if (containerId === 'carried') return base;

    const cur = getCurrency(char, containerId);
    const totalCoins = getTotalCoins(cur);
    const coinWeightKg = getCoinsWeightKg(cur);

    // Evita dupla contagem caso CharRules.getCarryWeight passe a somar moedas de containers no futuro
    const baseCoinKg = Number(base.coinWeightKg) || 0;
    const itemsKg = base.itemsKg !== undefined
      ? Math.round((Number(base.itemsKg) || 0) * 100) / 100
      : Math.round(Math.max(0, (Number(base.current) || 0) - baseCoinKg) * 100) / 100;

    const current = Math.round((itemsKg + coinWeightKg) * 100) / 100;
    const max = Number(base.max) || Number(currentCont?.maxWeight) || 0;
    const overloaded = max > 0 && current > max;

    return {
      ...base,
      itemsKg,
      coinWeightKg,
      totalCoins,
      current,
      max,
      overloaded
    };
  }

  // ==================== HELPERS DE ITENS ====================

  function getIcon(item) {
    return window.ItemCatalog ? ItemCatalog.getItemIcon(item) : '🎒';
  }

  function getGroupId(item) {
    if (item?.type === 'weapon') return 'weapon';
    if (item?.type === 'armor' || item?.type === 'shield') return 'armor';
    if (item?.type === 'consumable') return 'consumable';
    return 'gear';
  }

  function getItemTotalWeight(item) {
    const qty = item?.qty !== undefined ? Math.max(0, Number(item.qty) || 0) : 1;
    const unitW = Number(item?.weight) || 0;
    return Math.round(unitW * qty * 100) / 100;
  }

  // Ordem de desempate para itens repetidos:
  // 0 = Mão Principal -> 1 = Mão Secundária -> 2 = Equipado -> 3 = Na mochila
  function getEquipRank(item) {
    const isCarried = CharRules.getItemLocation(item) === 'carried';
    if (!isCarried || !item?.equipped) return 3;
    if (item.type === 'weapon') {
      if (item.equipSlot === 'main') return 0;
      if (item.equipSlot === 'offhand') return 1;
      return 2;
    }
    return 2;
  }

  function getEquippedPanelOrder(item) {
    if (item.type === 'weapon') {
      if (item.equipSlot === 'main') return 0;
      if (item.equipSlot === 'offhand') return 1;
      return 2;
    }
    if (item.type === 'armor') return 3;
    if (item.type === 'shield') return 4;
    return 5;
  }

  function compareByNameAndSlot(a, b) {
    const nameDiff = String(a?.name || '').localeCompare(String(b?.name || ''), 'pt-BR', {
      sensitivity: 'base',
      numeric: true
    });
    if (nameDiff !== 0) return nameDiff;

    const rankDiff = getEquipRank(a) - getEquipRank(b);
    if (rankDiff !== 0) return rankDiff;

    const weightDiff = getItemTotalWeight(b) - getItemTotalWeight(a);
    if (weightDiff !== 0) return weightDiff;

    return String(a?.id || '').localeCompare(String(b?.id || ''));
  }

  function compareByWeight(a, b) {
    const weightDiff = getItemTotalWeight(b) - getItemTotalWeight(a);
    if (weightDiff !== 0) return weightDiff;
    return compareByNameAndSlot(a, b);
  }

  function getSlotBadgeLabel(item) {
    if (!item?.equipped || CharRules.getItemLocation(item) !== 'carried') return '';
    if (item.type === 'weapon') {
      if (item.equipSlot === 'main') return 'Mão Principal';
      if (item.equipSlot === 'offhand') return 'Mão Secundária';
      return 'Equipado';
    }
    if (item.type === 'armor') return 'Armadura';
    if (item.type === 'shield') return 'Escudo';
    return 'Equipado';
  }

  function equipWeaponToSlot(char, item, slot) {
    const sameSlot = item.equipped && item.equipSlot === slot;
    if (sameSlot) {
      item.equipped = false;
      item.equipSlot = null;
      return;
    }

    // Libera a mão escolhida de qualquer outra arma que esteja "Comigo"
    (char.items || []).forEach(other => {
      if (
        other.id !== item.id &&
        other.type === 'weapon' &&
        CharRules.getItemLocation(other) === 'carried' &&
        other.equipSlot === slot
      ) {
        other.equipped = false;
        other.equipSlot = null;
      }
    });

    item.equipped = true;
    item.equipSlot = slot;
  }

  function unequipItem(item) {
    item.equipped = false;
    item.equipSlot = null;
  }

  function getItemSummary(char, item) {
    if (item.type === 'weapon') {
      const st = CharRules.getWeaponStats(char, item);
      let text = `Atq ${DND55.formatMod(st.attackBonus)} • Dano ${st.damageFormula} (${st.damageType})`;
      if (st.mastery && st.mastery.id !== 'nenhuma') text += ` • ${st.mastery.name}`;
      return text;
    }
    if (item.type === 'armor') {
      const typeMap = { light: 'Leve', medium: 'Média', heavy: 'Pesada' };
      const armorLabel = typeMap[item.armorType] || item.armorType || 'Leve';
      return `CA Base ${item.armorClass || 11}${item.magicBonus ? ` ${DND55.formatMod(item.magicBonus)}` : ''} (${armorLabel})`;
    }
    if (item.type === 'shield') {
      const tot = (Number(item.acBonus) || 2) + (Number(item.magicBonus) || 0);
      return `+${tot} na CA quando equipado`;
    }
    if (item.type === 'consumable') {
      return item.useFormula ? `Fórmula: ${item.useFormula}` : 'Item consumível';
    }
    return Number(item.acBonus) ? `+${item.acBonus} CA quando equipado` : '';
  }

  function renderEquippedNowCard(char, locItems) {
    const equippedItems = locItems
      .filter(i => i.equipped)
      .sort((a, b) => {
        const orderDiff = getEquippedPanelOrder(a) - getEquippedPanelOrder(b);
        if (orderDiff !== 0) return orderDiff;
        return compareByNameAndSlot(a, b);
      });

    return `
      <div class="card" style="${equippedItems.length ? 'border-color:rgba(212,175,55,0.45);' : ''}">
        <div class="card-header" style="margin-bottom:${equippedItems.length ? '8px' : '4px'};">
          <h3>✨ Equipado Agora</h3>
          <span class="tag ${equippedItems.length ? 'gold' : ''}">${equippedItems.length}</span>
        </div>

        ${equippedItems.length === 0 ? `
          <p class="subtitle">Nenhum item equipado no momento. Use os botões na lista abaixo para equipar armas, armaduras ou escudos.</p>
        ` : `
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${equippedItems.map(item => {
              const slotLabel = getSlotBadgeLabel(item);
              const summary = getItemSummary(char, item);
              return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-radius:10px; background:rgba(255,255,255,0.03); border:1px solid rgba(212,175,55,0.28);">
                  <div style="min-width:0; flex:1;">
                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
                      <strong style="font-size:14px;">${AppUtils.esc(getIcon(item))} ${AppUtils.esc(item.name)}</strong>
                      <span class="tag gold" style="font-size:11px;">${AppUtils.esc(slotLabel)}</span>
                    </div>
                    ${summary ? `<div class="subtitle" style="font-size:11.5px; margin-top:2px;">${AppUtils.esc(summary)}</div>` : ''}
                  </div>
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm unequip-quick-btn"
                    data-id="${item.id}"
                    style="flex-shrink:0; font-size:11.5px; padding:5px 8px;"
                    title="Desequipar item"
                  >
                    Desequipar
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  }

  function renderItemsListHtml(char, filtered, containers) {
    if (filtered.length === 0) {
      return `
        <p class="subtitle" style="text-align:center; padding:14px 0;">
          Nenhum item nesta aba${activeContainerId !== 'carried' ? '. Use "+ Novo Item" ou mova itens de outro local.' : '.'}
        </p>
      `;
    }

    // Modo A–Z ou Peso ↓: lista corrida
    if (sortMode === 'az' || sortMode === 'weight') {
      const sorted = [...filtered].sort(sortMode === 'weight' ? compareByWeight : compareByNameAndSlot);
      return sorted.map(item => renderItemRow(char, item, containers)).join('');
    }

    // Modo Por Tipo com filtro específico ativo: já está em uma única categoria
    if (activeFilter !== 'all') {
      const sorted = [...filtered].sort(compareByNameAndSlot);
      return sorted.map(item => renderItemRow(char, item, containers)).join('');
    }

    // Modo Por Tipo + Todos: seções agrupadas recolhíveis
    return ITEM_GROUPS.map(group => {
      const groupItems = filtered
        .filter(item => getGroupId(item) === group.id)
        .sort(compareByNameAndSlot);

      if (groupItems.length === 0) return '';

      const isCollapsed = Boolean(collapsedGroups[group.id]);
      const groupWeight = groupItems.reduce((sum, it) => sum + getItemTotalWeight(it), 0);

      return `
        <div class="inv-group" style="margin-bottom:10px;">
          <button
            type="button"
            class="inv-group-toggle"
            data-group="${group.id}"
            style="width:100%; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 10px; margin-bottom:${isCollapsed ? '0' : '8px'}; border-radius:8px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.09); color:inherit; cursor:pointer; text-align:left;"
          >
            <span style="display:flex; align-items:center; gap:6px; font-size:12px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; color:var(--gold);">
              <span style="font-size:11px; opacity:0.85;">${isCollapsed ? '▸' : '▾'}</span>
              <span>${group.icon} ${group.label}</span>
              <span style="opacity:0.7; font-weight:600;">(${groupItems.length})</span>
            </span>
            <span class="subtitle" style="font-size:11.5px; white-space:nowrap;">
              ${formatKg(groupWeight)} kg
            </span>
          </button>

          ${isCollapsed ? '' : groupItems.map(item => renderItemRow(char, item, containers)).join('')}
        </div>
      `;
    }).join('');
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
    const cur = getCurrency(char, activeContainerId);
    const carry = getContainerCarry(char, activeContainerId, currentCont);
    const pct = carry.max > 0 ? Math.min(100, Math.round((carry.current / carry.max) * 100)) : 0;

    const grandCur = getTotalCurrencyAll(char);
    const grandTotalCoins = getTotalCoins(grandCur);
    const grandWeightKg = getCoinsWeightKg(grandCur);
    const carriedCoins = getTotalCoins(getCurrency(char, 'carried'));
    const storedElsewhereCoins = grandTotalCoins - carriedCoins;
    const otherWithCoins = containers.find(
      c => c.id !== activeContainerId && getTotalCoins(getCurrency(char, c.id)) > 0
    );

    const locItems = char.items.filter(i => CharRules.getItemLocation(i) === activeContainerId);
    const filtered = activeFilter === 'all'
      ? locItems
      : locItems.filter(i => getGroupId(i) === activeFilter);

    const counts = {
      all: locItems.length,
      weapon: locItems.filter(i => getGroupId(i) === 'weapon').length,
      armor: locItems.filter(i => getGroupId(i) === 'armor').length,
      consumable: locItems.filter(i => getGroupId(i) === 'consumable').length,
      gear: locItems.filter(i => getGroupId(i) === 'gear').length
    };

    const containerTabsHtml = containers.map(c => {
      const count = char.items.filter(i => CharRules.getItemLocation(i) === c.id).length;
      const tabCoins = getTotalCoins(getCurrency(char, c.id));
      const active = c.id === activeContainerId;
      return `
        <button type="button" class="btn btn-sm ${active ? 'btn-gold' : 'btn-secondary'} cont-tab-btn" data-cid="${c.id}" style="white-space:nowrap;">
          ${AppUtils.esc(c.icon || '📦')} ${AppUtils.esc(c.name)} <span style="opacity:0.75;">(${count}${tabCoins > 0 ? ' • 💰' : ''})</span>
        </button>
      `;
    }).join('');

    const filterBtns = [
      { id: 'all', label: `Todos (${counts.all})` },
      { id: 'weapon', label: `⚔️ Armas${counts.weapon ? ` (${counts.weapon})` : ''}` },
      { id: 'armor', label: `🛡️ Armaduras${counts.armor ? ` (${counts.armor})` : ''}` },
      { id: 'consumable', label: `🧪 Consumíveis${counts.consumable ? ` (${counts.consumable})` : ''}` },
      { id: 'gear', label: `🎒 Geral${counts.gear ? ` (${counts.gear})` : ''}` }
    ].map(f => `
      <button type="button" class="btn btn-sm ${activeFilter === f.id ? 'btn-gold' : 'btn-secondary'} inv-filter" data-f="${f.id}" style="white-space:nowrap; font-size:12px; padding:5px 9px;">
        ${f.label}
      </button>
    `).join('');

    const sortBtns = [
      { id: 'type', label: 'Por Tipo' },
      { id: 'az', label: 'A–Z' },
      { id: 'weight', label: 'Peso ↓' }
    ].map(s => `
      <button type="button" class="btn btn-sm ${sortMode === s.id ? 'btn-gold' : 'btn-ghost'} inv-sort" data-sort="${s.id}" style="font-size:11.5px; padding:4px 8px;">
        ${s.label}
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

        <p class="subtitle" style="margin-top:4px;">
          Itens: <strong>${formatKg(carry.itemsKg)} kg</strong> •
          Moedas: <strong>${formatKg(carry.coinWeightKg)} kg</strong> (${carry.totalCoins} moedas, 0,5 kg / 50)
          ${!isCarried ? `<br>${carry.max > 0 ? `Limite definido: ${formatKg(carry.max)} kg.` : 'Sem limite de peso configurado (toque em ⚙️ para definir se quiser).'}` : ''}
          ${carry.overloaded ? '<br><strong style="color:#ff7b7b;">⚠️ Atenção: acima da capacidade!</strong>' : ''}
        </p>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3>💰 ${isCarried ? 'Moedas' : `Moedas — ${AppUtils.esc(currentCont.icon || '📦')} ${AppUtils.esc(currentCont.name)}`}</h3>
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

        ${containers.length > 1 ? `
          <div class="row" style="gap:6px; margin-top:10px;">
            ${isCarried ? `
              <button type="button" id="btn-cur-deposit" class="btn btn-primary btn-sm" style="flex:1;">📥 Guardar em Local</button>
              <button type="button" id="btn-cur-withdraw" class="btn btn-secondary btn-sm" style="flex:1;">📤 Sacar de Local</button>
            ` : `
              <button type="button" id="btn-cur-withdraw" class="btn btn-primary btn-sm" style="flex:1;">📤 Sacar para Comigo</button>
              <button type="button" id="btn-cur-deposit" class="btn btn-secondary btn-sm" style="flex:1;">📥 Depositar / Mover</button>
            `}
          </div>
        ` : ''}

        ${containers.length > 1 && storedElsewhereCoins > 0 ? `
          <div class="subtitle" style="margin-top:8px; font-size:11.5px;">
            Total em todos os locais: <strong>${formatCurrencySummary(grandCur)}</strong> (${grandTotalCoins} moedas • ${formatKg(grandWeightKg)} kg)
          </div>
        ` : ''}
      </div>

      ${isCarried ? renderEquippedNowCard(char, locItems) : ''}

      <div class="card">
        <div class="card-header">
          <h3>${AppUtils.esc(currentCont.icon || '🎒')} ${isCarried ? 'Todos os Itens' : AppUtils.esc(currentCont.name)}</h3>
          <button type="button" id="btn-add-item" class="btn btn-primary btn-sm">+ Novo Item</button>
        </div>

        <div style="display:flex; gap:5px; overflow-x:auto; padding:10px 0 6px;">
          ${filterBtns}
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:4px 0 10px; border-bottom:1px solid rgba(255,255,255,0.08); margin-bottom:10px;">
          <span class="subtitle" style="font-size:11.5px;">Ordenar:</span>
          <div style="display:flex; gap:4px; align-items:center;">
            ${sortBtns}
          </div>
        </div>

        ${renderItemsListHtml(char, filtered, containers)}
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
    if (editCurBtn) editCurBtn.onclick = () => openCurrencyModal(char, onSave, activeContainerId);

    const depositCurBtn = document.getElementById('btn-cur-deposit');
    if (depositCurBtn) {
      depositCurBtn.onclick = () => {
        if (isCarried) {
          if (getTotalCoins(getCurrency(char, 'carried')) <= 0) {
            AppUtils.toast('Você não tem moedas com você para guardar.');
            return;
          }
          const target = containers.find(c => c.id !== 'carried');
          if (target) openCurrencyTransferModal(char, 'carried', target.id, onSave);
        } else {
          if (getTotalCoins(getCurrency(char, 'carried')) > 0) {
            openCurrencyTransferModal(char, 'carried', activeContainerId, onSave);
          } else if (otherWithCoins) {
            openCurrencyTransferModal(char, otherWithCoins.id, activeContainerId, onSave);
          } else {
            AppUtils.toast('Não há moedas em outros locais para depositar ou mover.');
          }
        }
      };
    }

    const withdrawCurBtn = document.getElementById('btn-cur-withdraw');
    if (withdrawCurBtn) {
      withdrawCurBtn.onclick = () => {
        if (isCarried) {
          const source = containers.find(
            c => c.id !== 'carried' && getTotalCoins(getCurrency(char, c.id)) > 0
          );
          if (!source) {
            AppUtils.toast('Nenhum outro local possui moedas para sacar.');
            return;
          }
          openCurrencyTransferModal(char, source.id, 'carried', onSave);
        } else {
          if (getTotalCoins(getCurrency(char, activeContainerId)) <= 0) {
            AppUtils.toast('Este local não tem moedas para sacar.');
            return;
          }
          openCurrencyTransferModal(char, activeContainerId, 'carried', onSave);
        }
      };
    }

    document.getElementById('btn-add-item').onclick = () => openItemModal(char, null, onSave, activeContainerId);

    // Filtros
    container.querySelectorAll('.inv-filter').forEach(btn => {
      btn.onclick = () => {
        activeFilter = btn.dataset.f;
        render(container, char, onSave);
      };
    });

    // Ordenação
    container.querySelectorAll('.inv-sort').forEach(btn => {
      btn.onclick = () => {
        saveSortMode(btn.dataset.sort);
        render(container, char, onSave);
      };
    });

    // Recolher / expandir seções
    container.querySelectorAll('.inv-group-toggle').forEach(btn => {
      btn.onclick = () => {
        const gid = btn.dataset.group;
        collapsedGroups[gid] = !collapsedGroups[gid];
        saveCollapsedGroups();
        render(container, char, onSave);
      };
    });

    // Desequipar rápido no topo ("Equipado Agora")
    container.querySelectorAll('.unequip-quick-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        unequipItem(it);
        onSave();
        AppUtils.toast(`${it.name} desequipado.`);
      };
    });

    // Equipar arma em Mão Principal / Mão Secundária
    container.querySelectorAll('.item-slot-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        equipWeaponToSlot(char, it, btn.dataset.slot);
        onSave();
      };
    });

    // Equipar / desequipar armaduras, escudos, acessórios e armas legadas
    container.querySelectorAll('.item-equip-btn').forEach(btn => {
      btn.onclick = () => {
        const it = char.items.find(x => x.id === btn.dataset.id);
        if (!it) return;
        const willEquip = !it.equipped;
        if (willEquip && it.type === 'armor') {
          char.items.forEach(x => {
            if (x.type === 'armor') {
              x.equipped = false;
              x.equipSlot = null;
            }
          });
        }
        it.equipped = willEquip;
        if (!willEquip) it.equipSlot = null;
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
    const details = getItemSummary(char, item);
    const slotBadge = getSlotBadgeLabel(item);
    const canEquip = item.type !== 'consumable' && isCarried;

    let equipControlsHtml = '';
    if (canEquip && item.type === 'weapon') {
      const isMain = item.equipped && item.equipSlot === 'main';
      const isOff = item.equipped && item.equipSlot === 'offhand';
      const isLegacyEquipped = item.equipped && !isMain && !isOff;
      equipControlsHtml = `
        <button type="button" class="btn btn-sm ${isMain ? 'btn-gold' : 'btn-secondary'} item-slot-btn" data-id="${item.id}" data-slot="main">
          ${isMain ? '✓ Principal' : 'Principal'}
        </button>
        <button type="button" class="btn btn-sm ${isOff ? 'btn-gold' : 'btn-secondary'} item-slot-btn" data-id="${item.id}" data-slot="offhand">
          ${isOff ? '✓ Secundária' : 'Secundária'}
        </button>
        ${isLegacyEquipped ? `
          <button type="button" class="btn btn-sm btn-gold item-equip-btn" data-id="${item.id}">
            ✓ Equipado
          </button>
        ` : ''}
      `;
    } else if (canEquip) {
      equipControlsHtml = `
        <button type="button" class="btn btn-sm ${item.equipped ? 'btn-gold' : 'btn-secondary'} item-equip-btn" data-id="${item.id}">
          ${item.equipped ? '✓ Equipado' : 'Equipar'}
        </button>
      `;
    } else if (item.type === 'consumable') {
      equipControlsHtml = `
        <button type="button" class="btn btn-sm btn-primary item-use-btn" data-id="${item.id}">
          🧪 Usar${item.useFormula ? ` (${AppUtils.esc(item.useFormula)})` : ''}
        </button>
      `;
    }

    return `
      <div class="card" style="padding:10px 12px; margin-bottom:8px; ${item.equipped && isCarried ? 'border-color:var(--gold);' : ''}">
        <div class="card-header" style="align-items:flex-start;">
          <div>
            <strong>${AppUtils.esc(icon)} ${AppUtils.esc(item.name)}</strong>
            ${qty > 1 ? `<span class="tag">×${qty}</span>` : ''}
            ${weightTag}
            ${slotBadge ? `<span class="tag gold">${AppUtils.esc(slotBadge)}</span>` : ''}
            ${details ? `<div class="subtitle" style="margin-top:3px;">${AppUtils.esc(details)}</div>` : ''}
            ${item.properties ? `<div class="subtitle">${AppUtils.esc(item.properties)}</div>` : ''}
            ${item.notes ? `<div class="subtitle" style="margin-top:2px;">${AppUtils.esc(item.notes)}</div>` : ''}
          </div>
        </div>
        <div class="row-wrap" style="margin-top:8px; gap:6px;">
          ${equipControlsHtml}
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
      equipped: false,
      equipSlot: null,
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
    if (data.equipSlot === undefined) data.equipSlot = null;

    function addFromCatalog(preset) {
      const dest = targetLocation || 'carried';
      const addQty = preset.qty || 1;
      const hasMainWeapon = (char.items || []).some(
        x => x.type === 'weapon' && CharRules.getItemLocation(x) === 'carried' && x.equipped && x.equipSlot === 'main'
      );
      const autoEquipMain = dest === 'carried' && preset.type === 'weapon' && !hasMainWeapon;

      const newItem = {
        id: AppUtils.uid('item'),
        icon: preset.icon || getIcon(preset),
        name: preset.name,
        type: preset.type || 'gear',
        location: dest,
        qty: addQty,
        weight: Number(preset.weight) || 0,
        equipped: autoEquipMain,
        equipSlot: autoEquipMain ? 'main' : null,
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

        let lastSub = null;
        const rowsHtml = catList.length === 0
          ? '<p class="subtitle" style="text-align:center; padding:18px 8px;">Nenhum item encontrado. Use a aba "✨ Criar Personalizado" para itens exclusivos do mestre.</p>'
          : catList.map((it, idx) => {
            const subDivider = it.sub && it.sub !== lastSub
              ? `<div style="padding:6px 10px; font-size:11px; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:var(--gold); background:rgba(255,255,255,0.04); border-bottom:1px solid rgba(255,255,255,0.08);">${AppUtils.esc(it.sub)}</div>`
              : '';
            lastSub = it.sub || lastSub;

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
              ${subDivider}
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

      let equipFieldHtml = '';
      if (data.type === 'weapon' && data.location === 'carried') {
        const currentSlotVal = data.equipped ? (data.equipSlot || 'main') : '';
        equipFieldHtml = `
          <div class="form-group" style="margin-bottom:12px;">
            <label>Estado de Uso</label>
            <select id="it-equip-slot">
              <option value="" ${currentSlotVal === '' ? 'selected' : ''}>🎒 Na mochila (não equipada)</option>
              <option value="main" ${currentSlotVal === 'main' ? 'selected' : ''}>⚔️ Mão Principal</option>
              <option value="offhand" ${currentSlotVal === 'offhand' ? 'selected' : ''}>🗡️ Mão Secundária</option>
            </select>
          </div>
        `;
      } else if (data.type !== 'consumable' && data.location === 'carried') {
        equipFieldHtml = `
          <label class="check-item" style="margin-bottom:12px;">
            <input type="checkbox" id="it-equipped" ${data.equipped ? 'checked' : ''}>
            <span>Equipado agora</span>
          </label>
        `;
      }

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
        ${equipFieldHtml}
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
          if (data.type !== 'weapon') data.equipSlot = null;
          if (data.type === 'shield' && !data.acBonus) data.acBonus = 2;
          if (data.type === 'consumable') {
            data.equipped = false;
            data.equipSlot = null;
          }
          renderModal();
        };

        document.getElementById('it-name').oninput = e => { data.name = e.target.value; };
        document.getElementById('it-qty').oninput = e => { data.qty = Math.max(0, Number(e.target.value) || 0); };
        document.getElementById('it-weight').oninput = e => { data.weight = Math.max(0, Number(e.target.value) || 0); };
        document.getElementById('it-props').oninput = e => { data.properties = e.target.value; };
        document.getElementById('it-notes').oninput = e => { data.notes = e.target.value; };

        const slotEl = document.getElementById('it-equip-slot');
        if (slotEl) {
          slotEl.onchange = () => {
            data.equipSlot = slotEl.value || null;
            data.equipped = Boolean(data.equipSlot);
          };
        }

        const eqEl = document.getElementById('it-equipped');
        if (eqEl) {
          eqEl.onchange = () => {
            data.equipped = eqEl.checked;
            if (!data.equipped) data.equipSlot = null;
          };
        }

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
          if (data.location !== 'carried') {
            data.equipped = false;
            data.equipSlot = null;
          }
          if (data.type === 'armor' && data.equipped) {
            char.items.forEach(x => {
              if (x.type === 'armor' && x.id !== data.id) {
                x.equipped = false;
                x.equipSlot = null;
              }
            });
          }
          if (data.type === 'weapon' && data.equipped && data.equipSlot) {
            char.items.forEach(x => {
              if (
                x.id !== data.id &&
                x.type === 'weapon' &&
                CharRules.getItemLocation(x) === 'carried' &&
                x.equipSlot === data.equipSlot
              ) {
                x.equipped = false;
                x.equipSlot = null;
              }
            });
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
      : { id: AppUtils.uid('loc'), name: '', icon: '🐎', maxWeight: 0, currency: emptyCurrency() };
    const storedCoins = isEdit ? getTotalCoins(existing.currency) : 0;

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
          Excluir Local (devolve itens e moedas para Comigo)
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
          if (idx >= 0) {
            char.containers[idx] = {
              ...char.containers[idx],
              ...data,
              name,
              icon,
              maxWeight,
              currency: normalizeCurrency(char.containers[idx].currency)
            };
          }
        } else {
          const created = { id: data.id, name, icon, maxWeight, currency: emptyCurrency() };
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
          const msg = storedCoins > 0
            ? `Excluir "${existing.name}"? Todos os itens e ${storedCoins} moeda${storedCoins === 1 ? '' : 's'} dele voltarão para "Comigo".`
            : `Excluir "${existing.name}"? Todos os itens dele voltarão para "Comigo".`;
          if (!confirm(msg)) return;

          char.items.forEach(it => {
            if (CharRules.getItemLocation(it) === existing.id) it.location = 'carried';
          });
          if (storedCoins > 0) {
            const carriedRef = getCurrencyRef(char, 'carried');
            const oldCur = normalizeCurrency(existing.currency);
            COIN_TYPES.forEach(({ key }) => {
              carriedRef[key] += oldCur[key];
            });
          }

          char.containers = char.containers.filter(c => c.id !== existing.id);
          activeContainerId = 'carried';
          App.closeModal();
          onSave();
          AppUtils.toast(
            storedCoins > 0
              ? 'Local removido; itens e moedas devolvidos para Comigo.'
              : 'Local removido e itens devolvidos para Comigo.'
          );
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
              if (destId !== 'carried') {
                item.equipped = false;
                item.equipSlot = null;
              }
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
              split.equipSlot = null;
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

  // ==================== MODAL: EDITAR MOEDAS DO LOCAL ====================

  function openCurrencyModal(char, onSave, containerId = 'carried') {
    const isCarried = containerId === 'carried';
    const targetCont = isCarried
      ? null
      : CharRules.getContainers(char).find(c => c.id === containerId);
    const cur = getCurrency(char, containerId);
    const baseCarry = getContainerCarry(char, containerId, targetCont);
    const modalTitle = isCarried
      ? 'Alterar Moedas'
      : `Alterar Moedas — ${targetCont?.icon || '📦'} ${targetCont?.name || 'Local'}`;

    const html = `
      <p class="subtitle" style="margin-bottom:10px;">Regra de peso: <strong>50 moedas = 0,5 kg</strong> (somando todos os tipos).</p>
      <div class="row">
        <div class="form-group"><label>PC (Cobre)</label><input id="cur-pc" type="number" min="0" step="1" class="input" value="${cur.pc || 0}"></div>
        <div class="form-group"><label>PP (Prata)</label><input id="cur-pp" type="number" min="0" step="1" class="input" value="${cur.pp || 0}"></div>
      </div>
      <div class="row">
        <div class="form-group"><label>PE (Electro)</label><input id="cur-pe" type="number" min="0" step="1" class="input" value="${cur.pe || 0}"></div>
        <div class="form-group"><label>PO (Ouro)</label><input id="cur-po" type="number" min="0" step="1" class="input" value="${cur.po || 0}"></div>
      </div>
      <div class="form-group"><label>PL (Platina)</label><input id="cur-pl" type="number" min="0" step="1" class="input" value="${cur.pl || 0}"></div>
      <div id="cur-edit-preview" class="subtitle" style="margin-bottom:10px; font-size:12px;"></div>
      <button type="button" id="btn-save-cur" class="btn btn-primary btn-block">Salvar Moedas</button>
    `;

    App.openModal(modalTitle, html, () => {
      function readForm() {
        return {
          pc: Math.max(0, Math.floor(Number(document.getElementById('cur-pc').value) || 0)),
          pp: Math.max(0, Math.floor(Number(document.getElementById('cur-pp').value) || 0)),
          pe: Math.max(0, Math.floor(Number(document.getElementById('cur-pe').value) || 0)),
          po: Math.max(0, Math.floor(Number(document.getElementById('cur-po').value) || 0)),
          pl: Math.max(0, Math.floor(Number(document.getElementById('cur-pl').value) || 0))
        };
      }

      function updatePreview() {
        const previewEl = document.getElementById('cur-edit-preview');
        if (!previewEl) return;
        const next = readForm();
        const totalCoins = getTotalCoins(next);
        const coinKg = getCoinsWeightKg(next);
        const projectedTotal = Math.round(((baseCarry.itemsKg || 0) + coinKg) * 100) / 100;
        let msg = `Total neste local: <strong>${totalCoins} moeda${totalCoins === 1 ? '' : 's'}</strong> (${formatKg(coinKg)} kg)`;
        if (baseCarry.max > 0 && projectedTotal > baseCarry.max) {
          msg += ` • <strong style="color:#ff7b7b;">⚠️ ${formatKg(projectedTotal)} / ${formatKg(baseCarry.max)} kg</strong>`;
        }
        previewEl.innerHTML = msg;
      }

      COIN_TYPES.forEach(({ key }) => {
        const inp = document.getElementById(`cur-${key}`);
        if (inp) inp.oninput = updatePreview;
      });

      document.getElementById('btn-save-cur').onclick = () => {
        const ref = getCurrencyRef(char, containerId);
        const next = readForm();
        COIN_TYPES.forEach(({ key }) => { ref[key] = next[key]; });
        App.closeModal();
        onSave();
        AppUtils.toast('Moedas atualizadas!');
      };

      updatePreview();
    });
  }

  // ==================== MODAL: GUARDAR / SACAR / TRANSFERIR MOEDAS ====================

  function openCurrencyTransferModal(char, initialFromId, initialToId, onSave) {
    const containers = CharRules.getContainers(char);
    if (containers.length < 2) {
      AppUtils.toast('Crie outro local de armazenamento primeiro.');
      return;
    }

    let fromId = containers.some(c => c.id === initialFromId) ? initialFromId : containers[0].id;
    let toId = containers.some(c => c.id === initialToId && c.id !== fromId)
      ? initialToId
      : (containers.find(c => c.id !== fromId) || containers[0]).id;

    let amounts = emptyCurrency();

    function renderModal() {
      const fromCont = containers.find(c => c.id === fromId) || containers[0];
      const toCont = containers.find(c => c.id === toId) || containers[0];
      const fromCur = getCurrency(char, fromId);
      const fromTotalCoins = getTotalCoins(fromCur);
      const toCarry = getContainerCarry(char, toId, toCont);

      const optionsHtml = selectedId => containers.map(c => {
        const cTotal = getTotalCoins(getCurrency(char, c.id));
        return `<option value="${AppUtils.esc(c.id)}" ${c.id === selectedId ? 'selected' : ''}>${AppUtils.esc(c.icon || '📦')} ${AppUtils.esc(c.name)} (${cTotal})</option>`;
      }).join('');

      const rowsHtml = COIN_TYPES.map(({ key, label, name }) => {
        const avail = fromCur[key] || 0;
        const val = Math.min(avail, amounts[key] || 0);
        amounts[key] = val;
        return `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 0; border-bottom:1px solid rgba(255,255,255,0.08);">
            <div style="min-width:90px;">
              <strong style="${key === 'po' ? 'color:var(--gold);' : ''}">${label}</strong>
              <span class="subtitle" style="font-size:11.5px;"> (${name})</span>
              <div class="subtitle" style="font-size:11.5px;">Disp.: <strong>${avail}</strong></div>
            </div>
            <div style="display:flex; align-items:center; gap:5px;">
              <input
                id="ct-${key}"
                type="number"
                min="0"
                max="${avail}"
                step="1"
                class="input ct-coin-inp"
                data-key="${key}"
                value="${val}"
                ${avail === 0 ? 'disabled' : ''}
                style="width:76px; text-align:center;"
              >
              <button
                type="button"
                class="btn btn-secondary btn-sm ct-preset-btn"
                data-key="${key}"
                data-q="${Math.floor(avail / 2)}"
                ${avail < 2 ? 'disabled' : ''}
                style="padding:4px 7px; font-size:11.5px;"
              >½</button>
              <button
                type="button"
                class="btn btn-secondary btn-sm ct-preset-btn"
                data-key="${key}"
                data-q="${avail}"
                ${avail === 0 ? 'disabled' : ''}
                style="padding:4px 7px; font-size:11.5px;"
              >Tudo</button>
            </div>
          </div>
        `;
      }).join('');

      const actionLabel = fromId === 'carried'
        ? '📥 Guardar Moedas'
        : toId === 'carried'
          ? '📤 Sacar Moedas'
          : '⇄ Transferir Moedas';

      const html = `
        <div style="display:flex; align-items:flex-end; gap:6px; margin-bottom:10px;">
          <div class="form-group" style="flex:1; margin:0; min-width:0;">
            <label>Origem</label>
            <select id="ct-from">${optionsHtml(fromId)}</select>
          </div>
          <button type="button" id="ct-swap" class="btn btn-secondary btn-sm" title="Inverter origem e destino" style="height:38px; padding:0 10px; flex-shrink:0;">⇄</button>
          <div class="form-group" style="flex:1; margin:0; min-width:0;">
            <label>Destino</label>
            <select id="ct-to">${optionsHtml(toId)}</select>
          </div>
        </div>

        <div class="row" style="gap:6px; margin-bottom:8px;">
          <button type="button" id="ct-clear-all" class="btn btn-secondary btn-sm" style="flex:1;">Limpar</button>
          <button type="button" id="ct-fill-all" class="btn btn-gold btn-sm" style="flex:1;" ${fromTotalCoins === 0 ? 'disabled' : ''}>Tudo da Origem (${fromTotalCoins})</button>
        </div>

        <div style="margin-bottom:10px;">
          ${rowsHtml}
        </div>

        <div id="ct-preview" class="subtitle" style="margin-bottom:10px; font-size:12px; line-height:1.45;"></div>

        <button type="button" id="btn-confirm-cur-transfer" class="btn btn-primary btn-block">${actionLabel}</button>
      `;

      App.openModal('⇄ Transferir Moedas', html, () => {
        function updatePreview() {
          const previewEl = document.getElementById('ct-preview');
          if (!previewEl) return;

          const movingCoins = getTotalCoins(amounts);
          const movingKg = getCoinsWeightKg(amounts);

          if (movingCoins === 0) {
            previewEl.innerHTML = 'Escolha a quantidade de moedas acima (regra: <strong>50 moedas = 0,5 kg</strong>).';
            return;
          }

          const projectedCoinKg = Math.round(toCarry.totalCoins + movingCoins) / 100;
          const projectedTotalKg = Math.round(((toCarry.itemsKg || 0) + projectedCoinKg) * 100) / 100;
          const willOverload = toCarry.max > 0 && projectedTotalKg > toCarry.max;

          let msg = `Transferindo: <strong>${movingCoins} moeda${movingCoins === 1 ? '' : 's'}</strong> (${formatKg(movingKg)} kg)`;
          if (toCarry.max > 0) {
            msg += `<br>Destino ficará com: <strong>${formatKg(projectedTotalKg)} / ${formatKg(toCarry.max)} kg</strong>`;
            if (willOverload) {
              msg += ` <strong style="color:#ff7b7b;">⚠️ Acima do limite!</strong>`;
            }
          }
          previewEl.innerHTML = msg;
        }

        document.getElementById('ct-from').onchange = e => {
          const nextFrom = e.target.value;
          if (nextFrom === toId) toId = fromId;
          fromId = nextFrom;
          amounts = emptyCurrency();
          renderModal();
        };

        document.getElementById('ct-to').onchange = e => {
          const nextTo = e.target.value;
          if (nextTo === fromId) fromId = toId;
          toId = nextTo;
          renderModal();
        };

        document.getElementById('ct-swap').onclick = () => {
          const prev = fromId;
          fromId = toId;
          toId = prev;
          amounts = emptyCurrency();
          renderModal();
        };

        document.getElementById('ct-clear-all').onclick = () => {
          amounts = emptyCurrency();
          COIN_TYPES.forEach(({ key }) => {
            const inp = document.getElementById(`ct-${key}`);
            if (inp) inp.value = 0;
          });
          updatePreview();
        };

        document.getElementById('ct-fill-all').onclick = () => {
          COIN_TYPES.forEach(({ key }) => {
            const avail = fromCur[key] || 0;
            amounts[key] = avail;
            const inp = document.getElementById(`ct-${key}`);
            if (inp) inp.value = avail;
          });
          updatePreview();
        };

        document.querySelectorAll('.ct-coin-inp').forEach(inp => {
          inp.oninput = () => {
            const key = inp.dataset.key;
            const avail = fromCur[key] || 0;
            const raw = parseInt(inp.value, 10);
            amounts[key] = isNaN(raw) ? 0 : Math.max(0, Math.min(avail, raw));
            updatePreview();
          };
        });

        document.querySelectorAll('.ct-preset-btn').forEach(btn => {
          btn.onclick = () => {
            const key = btn.dataset.key;
            const avail = fromCur[key] || 0;
            const q = Math.max(0, Math.min(avail, Number(btn.dataset.q) || 0));
            amounts[key] = q;
            const inp = document.getElementById(`ct-${key}`);
            if (inp) inp.value = q;
            updatePreview();
          };
        });

        document.getElementById('btn-confirm-cur-transfer').onclick = () => {
          if (fromId === toId) {
            AppUtils.toast('Escolha locais diferentes para origem e destino.');
            return;
          }

          const realFrom = getCurrency(char, fromId);
          const toMove = emptyCurrency();
          let movingTotal = 0;
          COIN_TYPES.forEach(({ key }) => {
            const clamped = Math.max(0, Math.min(realFrom[key] || 0, Math.floor(Number(amounts[key]) || 0)));
            toMove[key] = clamped;
            movingTotal += clamped;
          });

          if (movingTotal <= 0) {
            AppUtils.toast('Informe pelo menos 1 moeda para transferir.');
            return;
          }

          const fromRef = getCurrencyRef(char, fromId);
          const toRef = getCurrencyRef(char, toId);
          COIN_TYPES.forEach(({ key }) => {
            fromRef[key] = Math.max(0, (fromRef[key] || 0) - toMove[key]);
            toRef[key] = (toRef[key] || 0) + toMove[key];
          });

          const summary = formatCurrencySummary(toMove);
          let toastMsg = `Transferido ${summary} de ${fromCont.name} para ${toCont.name}!`;
          if (fromId === 'carried') toastMsg = `Guardado ${summary} em ${toCont.icon || '📦'} ${toCont.name}!`;
          else if (toId === 'carried') toastMsg = `Sacado ${summary} de ${fromCont.icon || '📦'} ${fromCont.name}!`;

          App.closeModal();
          onSave();
          AppUtils.toast(toastMsg);
        };

        updatePreview();
      });
    }

    renderModal();
  }

  return { render, openItemModal, openCurrencyModal, openCurrencyTransferModal };
})();
