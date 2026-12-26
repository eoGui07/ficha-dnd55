window.App = (() => {
  function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => {
      v.classList.toggle('active', v.id === `view-${viewId}`);
    });
    window.scrollTo(0, 0);
  }

  function updateDiceModeUI() {
    const mode = StorageAPI.getDiceMode();
    const btn = document.getElementById('btn-dice-mode');
    const icon = document.getElementById('dice-mode-icon');
    const label = document.getElementById('dice-mode-label');
    if (!btn) return;
    btn.classList.toggle('physical', mode === 'physical');
    icon.textContent = mode === 'physical' ? '📋' : '🎲';
    label.textContent = mode === 'physical' ? 'Físico' : 'Digital';
  }

  function toggleDiceMode() {
    const current = StorageAPI.getDiceMode();
    const next = StorageAPI.setDiceMode(current === 'digital' ? 'physical' : 'digital');
    updateDiceModeUI();
    AppUtils.toast(
      next === 'physical'
        ? 'Modo Dado Físico: toques na ficha mostram a fórmula exata.'
        : 'Modo Digital: o app rola os dados automaticamente.'
    );
    if (document.getElementById('view-sheet').classList.contains('active')) {
      Sheet.renderCurrentTab();
    }
  }

  // ==================== MODAIS ====================

  function openModal(title, bodyHtml, onBind) {
    const backdrop = document.getElementById('modal-generic');
    document.getElementById('generic-modal-title').textContent = title;
    document.getElementById('generic-modal-body').innerHTML = bodyHtml;
    backdrop.classList.remove('hidden');
    if (typeof onBind === 'function') onBind();
  }

  function closeModal() {
    document.getElementById('modal-generic').classList.add('hidden');
  }

  function openRollModal(title, bodyHtml, onBind) {
    const backdrop = document.getElementById('modal-roll');
    document.getElementById('roll-modal-title').textContent = title;
    document.getElementById('roll-modal-body').innerHTML = bodyHtml;
    backdrop.classList.remove('hidden');
    if (typeof onBind === 'function') onBind();
  }

  function closeRollModal() {
    document.getElementById('modal-roll').classList.add('hidden');
  }

  // ==================== TELA INICIAL (LISTA DE FICHAS) ====================

  function renderHome() {
    const container = document.getElementById('character-list');
    const chars = StorageAPI.getAll();

    if (chars.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p class="empty-title">Nenhuma ficha salva ainda</p>
          <p class="empty-desc">Toque em "Criar Novo Personagem" para montar sua primeira ficha de D&D 5.5e passo a passo.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = chars.map(c => {
      const ac = CharRules.getAC(c).total;
      const sub = c.subclass ? ` (${c.subclass})` : '';
      return `
        <div class="char-card">
          <div class="char-card-top open-char" data-id="${c.id}">
            <div>
              <h3>${AppUtils.esc(c.name)}</h3>
              <p class="subtitle">${AppUtils.esc(c.speciesName)} • ${AppUtils.esc(c.className)}${AppUtils.esc(sub)}</p>
              <div class="row-wrap" style="margin-top:6px;">
                <span class="tag green">PV ${c.hp?.current ?? 0}/${c.hp?.max ?? 0}</span>
                <span class="tag gold">CA ${ac}</span>
                <span class="tag">Prof +${CharRules.getProfBonus(c)}</span>
              </div>
            </div>
            <span class="char-lvl-badge">Nv. ${c.level || 1}</span>
          </div>

          <div class="char-card-actions">
            <button class="btn btn-primary btn-sm open-char" data-id="${c.id}" style="flex:1;">Abrir Ficha</button>
            <button class="btn btn-secondary btn-sm dup-char" data-id="${c.id}">Duplicar</button>
            <button class="btn btn-secondary btn-sm exp-char" data-id="${c.id}">JSON</button>
            <button class="btn btn-danger btn-sm del-char" data-id="${c.id}">✕</button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.open-char').forEach(el => {
      el.onclick = () => {
        Sheet.open(el.dataset.id);
        showView('sheet');
      };
    });

    container.querySelectorAll('.dup-char').forEach(btn => {
      btn.onclick = () => {
        StorageAPI.duplicate(btn.dataset.id);
        renderHome();
        AppUtils.toast('Ficha duplicada!');
      };
    });

    container.querySelectorAll('.exp-char').forEach(btn => {
      btn.onclick = () => {
        StorageAPI.exportChar(btn.dataset.id);
        AppUtils.toast('Ficha exportada!');
      };
    });

    container.querySelectorAll('.del-char').forEach(btn => {
      btn.onclick = () => {
        const ch = StorageAPI.getById(btn.dataset.id);
        if (!ch) return;
        if (confirm(`Excluir permanentemente a ficha de "${ch.name}"?`)) {
          StorageAPI.remove(ch.id);
          renderHome();
          AppUtils.toast('Ficha excluída.');
        }
      };
    });
  }

  // ==================== INICIALIZAÇÃO ====================

  function init() {
    updateDiceModeUI();
    renderHome();

    // Botão criar personagem
    document.getElementById('btn-new-char').onclick = () => {
      showView('wizard');
      Wizard.start(
        (createdChar) => {
          Sheet.open(createdChar.id);
          showView('sheet');
        },
        () => {
          renderHome();
          showView('home');
        }
      );
    };

    // Importar JSON
    const importInput = document.getElementById('input-import-file');
    document.getElementById('btn-import-char').onclick = () => importInput.click();
    importInput.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = StorageAPI.importChar(reader.result);
          renderHome();
          AppUtils.toast(`Ficha "${imported.name}" importada!`);
        } catch (err) {
          AppUtils.toast(err.message || 'Erro ao importar arquivo JSON.');
        }
        importInput.value = '';
      };
      reader.readAsText(file);
    };

    // Navegação da ficha
    document.getElementById('btn-sheet-back').onclick = () => {
      renderHome();
      showView('home');
    };

    document.getElementById('btn-dice-mode').onclick = toggleDiceMode;

    document.querySelectorAll('.bottom-nav .nav-item').forEach(btn => {
      btn.onclick = () => Sheet.setTab(btn.dataset.tab);
    });

    // Fechar modais
    document.getElementById('btn-close-generic').onclick = closeModal;
    document.getElementById('modal-generic').onclick = (e) => {
      if (e.target.id === 'modal-generic') closeModal();
    };

    document.getElementById('btn-close-roll').onclick = closeRollModal;
    document.getElementById('modal-roll').onclick = (e) => {
      if (e.target.id === 'modal-roll') closeRollModal();
    };

    // Registrar Service Worker (PWA offline)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    showView,
    renderHome,
    toggleDiceMode,
    openModal,
    closeModal,
    openRollModal,
    closeRollModal
  };
})();
