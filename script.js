(function injectGatherToolsDraggable() {
  if (document.getElementById('gather-hack-ui')) {
    document.getElementById('gather-hack-ui').remove();
  }

  const ui = document.createElement('div');
  ui.id = 'gather-hack-ui';
  ui.style.cssText = `
    position: fixed; top: 20px; right: 20px; width: 300px;
    background: rgba(15, 15, 20, 0.95); color: #00ffcc; border: 1px solid #00ffcc;
    border-radius: 8px; z-index: 999999; padding: 15px; font-family: monospace;
    box-shadow: 0 0 15px rgba(0, 255, 204, 0.3); backdrop-filter: blur(5px);
  `;

  let savedLocations = JSON.parse(localStorage.getItem('gather_waypoints')) || {};
  let dashEnabled = false;

  const doTeleport = (x, y, dir = 'Down') => {
    const user = window.pm?.spaceUser;
    if (!user) return;
    user.teleport({ x: parseInt(x), y: parseInt(y), mapId: user.mapId, direction: dir })
      .catch(() => console.log("Warp bloqueado."));
  };

  ui.innerHTML = `
    <div id="gh-drag-header" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #333; padding-bottom: 10px; margin-bottom: 15px; cursor: grab; user-select: none;">
      <h3 style="margin: 0; font-size: 16px;">⚡ GATHER TOOLS</h3>
      <button id="gh-close" style="background: red; color: white; border: none; cursor: pointer; border-radius: 3px; font-weight: bold; padding: 2px 6px;">X</button>
    </div>

    <div style="font-weight: bold; margin-bottom: 5px; color: #fff;">🏃 Modo Dash (Teleporte Rápido)</div>
    <button id="gh-dash-btn" style="width: 100%; background: #222; color: #00ffcc; border: 1px solid #00ffcc; padding: 8px; cursor: pointer; margin-bottom: 5px;">
      DASH: DESLIGADO
    </button>
    <div style="font-size: 10px; color: #888; margin-bottom: 15px; text-align: center;">
      Quando ligado: Segure SHIFT + Setas para pular blocos.
    </div>

    <div style="font-weight: bold; margin-bottom: 5px; color: #fff;">🗺️ Waypoints</div>
    <div style="display: flex; gap: 5px; margin-bottom: 10px;">
      <input type="text" id="gh-loc-name" placeholder="Ex: Minha Mesa" style="flex: 1; background: #222; border: 1px solid #555; color: #fff; padding: 5px;">
      <button id="gh-save-btn" style="background: #444; color: #fff; border: 1px solid #888; cursor: pointer; padding: 5px;">Salvar Atual</button>
    </div>
    <div id="gh-list" style="max-height: 150px; overflow-y: auto; border: 1px dashed #333; padding: 5px; border-radius: 4px;"></div>
  `;
  document.body.appendChild(ui);

  // === LÓGICA DE DRAG AND DROP ===
  const header = document.getElementById('gh-drag-header');
  let isDragging = false;
  let offsetX, offsetY;

  header.addEventListener('mousedown', (e) => {
    // Ignora o clique se for exatamente em cima do botão fechar
    if (e.target.id === 'gh-close') return;
    
    isDragging = true;
    header.style.cursor = 'grabbing';
    
    // Converte a posição baseada em 'right' para 'left' para evitar pulos ao arrastar
    const rect = ui.getBoundingClientRect();
    ui.style.right = 'auto';
    ui.style.left = rect.left + 'px';
    ui.style.top = rect.top + 'px';
    
    // Calcula onde o mouse clicou dentro da div
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    // Move a janela acompanhando o mouse
    ui.style.left = (e.clientX - offsetX) + 'px';
    ui.style.top = (e.clientY - offsetY) + 'px';
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    header.style.cursor = 'grab';
  });

  // === DASH MODE LOGIC ===
  const dashBtn = document.getElementById('gh-dash-btn');
  dashBtn.onclick = () => {
      dashEnabled = !dashEnabled;
      dashBtn.innerText = dashEnabled ? "DASH: LIGADO (Shift + Setas)" : "DASH: DESLIGADO";
      dashBtn.style.background = dashEnabled ? "#00ffcc" : "#222";
      dashBtn.style.color = dashEnabled ? "#000" : "#00ffcc";
  };

  document.addEventListener('keydown', (e) => {
      if (!dashEnabled || !e.shiftKey) return;
      const u = window.pm?.spaceUser;
      if (!u) return;

      let dx = 0, dy = 0, dir = 'Down';
      const distance = 4; // Quantidade de blocos pulados por click

      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { dy = -distance; dir = 'Up'; }
      else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') { dy = distance; dir = 'Down'; }
      else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { dx = -distance; dir = 'Left'; }
      else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { dx = distance; dir = 'Right'; }

      if (dx !== 0 || dy !== 0) {
          doTeleport(u.x + dx, u.y + dy, dir);
      }
  });

  // === LÓGICA DA LISTA DE LOCAIS ===
  const renderList = () => {
    const listDiv = document.getElementById('gh-list');
    listDiv.innerHTML = '';
    
    if (Object.keys(savedLocations).length === 0) {
        listDiv.innerHTML = '<span style="color:#666; font-size: 11px;">Nenhum local salvo.</span>';
        return;
    }

    for (const [name, coords] of Object.entries(savedLocations)) {
      const item = document.createElement('div');
      item.style.cssText = "display: flex; justify-content: space-between; margin-bottom: 5px; background: #2a2a35; padding: 5px; align-items: center; border-radius: 3px;";
      item.innerHTML = `
        <span style="font-size: 12px; cursor: pointer; flex:1; color: #fff;">${name}</span>
        <button data-name="${name}" class="gh-del-btn" style="background: transparent; border: none; color: #ff4444; cursor: pointer; font-size: 12px; font-weight:bold;">[ X ]</button>
      `;
      item.querySelector('span').onclick = () => doTeleport(coords.x, coords.y);
      item.querySelector('.gh-del-btn').onclick = (e) => {
        delete savedLocations[e.target.dataset.name];
        localStorage.setItem('gather_waypoints', JSON.stringify(savedLocations));
        renderList();
      };
      listDiv.appendChild(item);
    }
  };
  renderList();

  document.getElementById('gh-save-btn').onclick = () => {
    const nameInput = document.getElementById('gh-loc-name');
    const name = nameInput.value.trim() || 'Local ' + (Object.keys(savedLocations).length + 1);
    const u = window.pm.spaceUser;
    savedLocations[name] = { x: u.x, y: u.y };
    localStorage.setItem('gather_waypoints', JSON.stringify(savedLocations));
    nameInput.value = '';
    renderList();
  };

  document.getElementById('gh-close').onclick = () => ui.remove();

})();
