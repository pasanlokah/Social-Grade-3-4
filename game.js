// 童年守護者：消失的五把鑰匙 — 核心遊戲引擎、互動解謎與學習回饋
(function (global) {
  'use strict';

  const { KEYS_META, ROOMS_DATA } = global.GAME_DATA;
  const Scenes = global.GameScenes;
  const Audio = global.GameAudio;

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function createInitialState() {
    return {
      currentRoomIndex: 0,
      highestUnlockedIndex: 0,
      activeTaskIndex: 0,
      collectedKeys: {}, // { green: true, ... }
      collectedHotspots: {
        room1: {},
        room2: {},
        room3: {},
        room4: {},
        room5: {},
      },
      backpack: {
        room1: [],
        room2: [],
        room3: [],
        room4: [],
        room5: [],
      },
      slotPlacements: {}, // { r1_t1: { s1: 'item_food' }, ... }
      pairMatches: {}, // { r1_t2: { p1: true }, ... }
      pairOrderList: {}, // { r1_t2: ['p1', ...] }
      room2Fixed: {}, // { hz_kettle: true, ... }
      room2ActionPool: shuffleArray(
        ROOMS_DATA[1].tasks[0].hazards.map((h) => ({
          id: h.actionId,
          name: h.actionLabel,
          icon: h.actionIcon,
          targetHazardId: h.id,
        }))
      ),
      seqProgress: {}, // { r5_t2: ['st1', ...] }
      seqPools: {
        r5_t2: shuffleArray(ROOMS_DATA[4].tasks[1].steps),
      },
      multiPicked: {}, // { r5_t4: { bs1: true } }
      completedTasks: {}, // { r1_t1: true, ... }
      errorCounts: {}, // { r1_t1: 0, ... }
      totalErrorsByRoom: [0, 0, 0, 0, 0, 0],
      diaryTriggered: false,
      gateMatches: {}, // { green: true, ... }
      selectedThing: null, // { kind: 'bag'|'pairLeft'|'gateKey', id: string, label: string }
      keypadDigits: '',
      feedback: null, // { type: 'success'|'hint'|'info'|'warning', text: string }
    };
  }

  let state = createInitialState();

  // DOM 參照
  const el = {
    screenHome: document.getElementById('screen-home'),
    screenGame: document.getElementById('screen-game'),
    screenVictory: document.getElementById('screen-victory'),
    homeDiorama: document.getElementById('home-diorama'),
    hudRoomBadge: document.getElementById('hud-room-badge'),
    hudRoomName: document.getElementById('hud-room-name'),
    sceneSubtitle: document.getElementById('scene-subtitle'),
    taskProgressText: document.getElementById('task-progress-text'),
    sceneSvgContainer: document.getElementById('scene-svg-container'),
    selectionBanner: document.getElementById('selection-banner'),
    selectionBannerText: document.getElementById('selection-banner-text'),
    btnCancelSelection: document.getElementById('btn-cancel-selection'),
    backpackItems: document.getElementById('backpack-items'),
    backpackHint: document.getElementById('backpack-hint'),
    clueCards: document.getElementById('clue-cards'),
    clueOrderHint: document.getElementById('clue-order-hint'),
    btnOpenChest: document.getElementById('btn-open-chest'),
    puzzleTabs: document.getElementById('puzzle-tabs'),
    puzzleBody: document.getElementById('puzzle-body'),
    feedbackBox: document.getElementById('feedback-box'),
    modalBackdrop: document.getElementById('modal-backdrop'),
    modalTitle: document.getElementById('modal-title'),
    modalContent: document.getElementById('modal-content'),
    modalFooter: document.getElementById('modal-footer'),
    btnModalClose: document.getElementById('btn-modal-close'),
    victorySceneWrap: document.getElementById('victory-scene-wrap'),
    learningReportGrid: document.getElementById('learning-report-grid'),
  };

  function showScreen(name) {
    [el.screenHome, el.screenGame, el.screenVictory].forEach((s) => s.classList.remove('active'));
    if (name === 'home') el.screenHome.classList.add('active');
    if (name === 'game') el.screenGame.classList.add('active');
    if (name === 'victory') el.screenVictory.classList.add('active');
  }

  function updateSoundButtons() {
    const muted = Audio.isMuted();
    document.querySelectorAll('.sound-toggle').forEach((btn) => {
      const icon = btn.querySelector('.sound-icon');
      const label = btn.querySelector('.sound-label');
      if (icon) icon.textContent = muted ? '🔇' : '🔊';
      if (label) label.textContent = muted ? '音效：關' : '音效：開';
    });
  }

  function setFeedback(type, text) {
    state.feedback = { type, text };
    renderFeedback();
  }

  function renderFeedback() {
    if (!state.feedback) {
      el.feedbackBox.className = 'feedback-box hidden';
      el.feedbackBox.textContent = '';
      return;
    }
    el.feedbackBox.className = `feedback-box ${state.feedback.type}`;
    el.feedbackBox.textContent = state.feedback.text;
  }

  function recordError(taskId, errorsArray) {
    Audio.playGentleWrong();
    const prev = state.errorCounts[taskId] || 0;
    const next = prev + 1;
    state.errorCounts[taskId] = next;
    state.totalErrorsByRoom[state.currentRoomIndex] =
      (state.totalErrorsByRoom[state.currentRoomIndex] || 0) + 1;

    const idx = Math.min(next - 1, errorsArray.length - 1);
    const tierTag = next === 1 ? '【第 1 次提醒・觀察提示】' : next === 2 ? '【第 2 次提醒・知識線索】' : '【第 3 次提醒・解題引導】';
    setFeedback('hint', `${tierTag} ${errorsArray[idx]}`);
  }

  function setSelection(thing) {
    state.selectedThing = thing;
    if (thing) {
      el.selectionBanner.classList.remove('hidden');
      el.selectionBannerText.textContent = `已選取：${thing.label}（請點選要放入的位置）`;
    } else {
      el.selectionBanner.classList.add('hidden');
    }
  }

  // =========================================================
  // 彈窗控制
  // =========================================================
  function openModal(title, contentHtml, footerButtons = []) {
    el.modalTitle.textContent = title;
    el.modalContent.innerHTML = contentHtml;
    el.modalFooter.innerHTML = '';
    footerButtons.forEach((cfg) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = cfg.className || 'btn btn-primary';
      btn.textContent = cfg.label;
      btn.addEventListener('click', () => {
        Audio.playClick();
        cfg.onClick();
      });
      el.modalFooter.appendChild(btn);
    });
    el.modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    el.modalBackdrop.classList.add('hidden');
  }

  function openHowToPlayModal() {
    openModal(
      '📖 遊戲說明：成為童年守護者',
      `
        <p>歡迎來到<strong>童年守護學校</strong>！請依照課本第四單元《健康成長的快樂童年》學到的知識，解開五間密室：</p>
        <ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px;">
          <li><strong>點擊探索場景</strong>：點擊密室中發光的桌子、物品或人物，收集道具和線索卡。</li>
          <li><strong>拖曳或點選操作</strong>：把背包卡片「拖曳」到正確位置；也可以<strong>「點一下選取、再點一下目標」</strong>輕鬆操作！</li>
          <li><strong>依序取得密碼</strong>：完成每關知識任務，才會依編號順序 ①②③④ 出現四位數密碼。</li>
          <li><strong>開啟寶箱拿鑰匙</strong>：輸入四位數密碼打開寶箱，集滿五把鑰匙才能挑戰「快樂童年之門」！</li>
          <li><strong>不怕答錯</strong>：沒有倒數計時也不會扣分，答錯會有三階段提示引導你找到答案喔！</li>
        </ol>
      `,
      [{ label: '我知道了，準備出發！', className: 'btn btn-primary', onClick: closeModal }]
    );
  }

  // =========================================================
  // 關卡判定與切換
  // =========================================================
  function isRoomTasksComplete(roomIdx) {
    const room = ROOMS_DATA[roomIdx];
    if (!room) return false;
    if (room.id === 'final_gate') {
      return KEYS_META.every((k) => state.gateMatches[k.id]);
    }
    if (room.id === 'room2') {
      return Object.keys(state.room2Fixed).length === 8;
    }
    return room.tasks.every((t) => state.completedTasks[t.id]);
  }

  function switchRoom(roomIdx) {
    if (roomIdx > state.highestUnlockedIndex) {
      Audio.playGentleWrong();
      setFeedback('info', '請先完成前面一關並打開寶箱取得守護鑰匙，才能解鎖下一間密室喔！');
      return;
    }
    state.currentRoomIndex = roomIdx;
    state.activeTaskIndex = 0;
    setSelection(null);
    renderGame();
    const nextRoom = ROOMS_DATA[roomIdx];
    setFeedback('info', `歡迎來到「${nextRoom.name}」！請觀察場景線索並完成本關任務。`);
  }

  function resetCurrentRoom() {
    const idx = state.currentRoomIndex;
    const room = ROOMS_DATA[idx];
    if (idx === 0) {
      state.collectedHotspots.room1 = {};
      state.backpack.room1 = [];
      delete state.slotPlacements.r1_t1;
      delete state.pairMatches.r1_t2;
      delete state.pairOrderList.r1_t2;
      delete state.completedTasks.r1_t1;
      delete state.completedTasks.r1_t2;
      delete state.errorCounts.r1_t1;
      delete state.errorCounts.r1_t2;
    } else if (idx === 1) {
      state.collectedHotspots.room2 = {};
      state.room2Fixed = {};
      state.room2ActionPool = shuffleArray(
        room.tasks[0].hazards.map((h) => ({
          id: h.actionId,
          name: h.actionLabel,
          icon: h.actionIcon,
          targetHazardId: h.id,
        }))
      );
      delete state.completedTasks.r2_t1;
      delete state.errorCounts.r2_t1;
    } else if (idx === 2) {
      state.collectedHotspots.room3 = {};
      delete state.slotPlacements.r3_t1;
      room.tasks.forEach((t) => {
        delete state.completedTasks[t.id];
        delete state.errorCounts[t.id];
      });
    } else if (idx === 3) {
      state.collectedHotspots.room4 = {};
      room.tasks.forEach((t) => {
        delete state.completedTasks[t.id];
        delete state.errorCounts[t.id];
      });
    } else if (idx === 4) {
      state.collectedHotspots.room5 = {};
      delete state.pairMatches.r5_t1;
      delete state.pairOrderList.r5_t1;
      state.seqProgress.r5_t2 = [];
      state.seqPools.r5_t2 = shuffleArray(room.tasks[1].steps);
      delete state.multiPicked.r5_t4;
      room.tasks.forEach((t) => {
        delete state.completedTasks[t.id];
        delete state.errorCounts[t.id];
      });
    } else if (idx === 5) {
      state.gateMatches = {};
      delete state.errorCounts.final_gate;
    }
    state.activeTaskIndex = 0;
    setSelection(null);
    setFeedback('info', `已重新整理「${room.name}」的關卡狀態，你可以再次挑戰！`);
    renderGame();
  }

  function resetWholeGame() {
    state = createInitialState();
    closeModal();
    showScreen('game');
    renderGame();
    setFeedback('info', '歡迎成為童年守護者！請從「第一關：生命補給室」開始探索吧！');
  }

  // =========================================================
  // 場景渲染與事件綁定
  // =========================================================
  function renderGame() {
    const idx = state.currentRoomIndex;
    const room = ROOMS_DATA[idx];

    el.hudRoomBadge.textContent = room.badge;
    el.hudRoomName.textContent = `${room.name}（${room.place}）`;
    el.sceneSubtitle.textContent = room.subtitle;

    // 更新頂部鑰匙進度列
    document.querySelectorAll('.key-slot').forEach((btn) => {
      const rIdx = Number(btn.dataset.roomIndex);
      btn.classList.remove('locked', 'current', 'collected', 'unlocked-gate');
      if (rIdx === idx) btn.classList.add('current');
      if (rIdx < 5) {
        const keyMeta = KEYS_META[rIdx];
        if (state.collectedKeys[keyMeta.id]) {
          btn.classList.add('collected');
        } else if (rIdx > state.highestUnlockedIndex) {
          btn.classList.add('locked');
        }
      } else {
        if (state.highestUnlockedIndex >= 5) {
          btn.classList.add('unlocked-gate');
        } else {
          btn.classList.add('locked');
        }
      }
    });

    // 更新任務完成數
    if (room.id === 'final_gate') {
      const mCount = Object.keys(state.gateMatches).length;
      el.taskProgressText.textContent = `${mCount} / 5 把鑰匙`;
    } else if (room.id === 'room2') {
      const fCount = Object.keys(state.room2Fixed).length;
      el.taskProgressText.textContent = `${fCount} / 8 處危險已改善`;
    } else {
      const doneCount = room.tasks.filter((t) => state.completedTasks[t.id]).length;
      el.taskProgressText.textContent = `${doneCount} / ${room.tasks.length} 項任務`;
    }

    // 渲染立體紙雕 SVG 場景
    if (idx === 0) el.sceneSvgContainer.innerHTML = Scenes.renderRoom1(state);
    if (idx === 1) el.sceneSvgContainer.innerHTML = Scenes.renderRoom2(state);
    if (idx === 2) el.sceneSvgContainer.innerHTML = Scenes.renderRoom3(state);
    if (idx === 3) el.sceneSvgContainer.innerHTML = Scenes.renderRoom4(state);
    if (idx === 4) el.sceneSvgContainer.innerHTML = Scenes.renderRoom5(state);
    if (idx === 5) el.sceneSvgContainer.innerHTML = Scenes.renderFinalGate(state);

    bindSceneEvents();
    renderBackpackAndClues();
    renderPuzzlePanel();
    renderFeedback();
  }

  function bindSceneEvents() {
    // 場景熱點點擊
    el.sceneSvgContainer.querySelectorAll('[data-hotspot]').forEach((node) => {
      node.addEventListener('click', () => {
        const hsId = node.getAttribute('data-hotspot');
        handleHotspotClick(hsId);
      });
    });

    // 第二關場景危險點支援拖放放置
    el.sceneSvgContainer.querySelectorAll('[data-hazard-target]').forEach((node) => {
      node.addEventListener('dragover', (e) => e.preventDefault());
      node.addEventListener('drop', (e) => {
        e.preventDefault();
        const actionId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        const hzId = node.getAttribute('data-hazard-target');
        if (actionId && hzId) {
          attemptRoom2Fix(actionId, hzId);
        }
      });
    });

    // 最終關卡大門鑰匙孔也支援點擊與拖放
    el.sceneSvgContainer.querySelectorAll('[data-gate-slot]').forEach((node) => {
      node.addEventListener('click', () => {
        const targetKeyId = node.getAttribute('data-gate-slot');
        if (state.selectedThing && state.selectedThing.kind === 'gateKey') {
          attemptGateMatch(state.selectedThing.id, targetKeyId);
        } else {
          Audio.playClick();
          const slotInfo = ROOMS_DATA[5].gateSlots.find((s) => s.keyId === targetKeyId);
          setFeedback('info', `這是「${slotInfo.colorName}（${slotInfo.label}）」，請從背包選取或拖曳對應的鑰匙放進來！`);
        }
      });
      node.addEventListener('dragover', (e) => e.preventDefault());
      node.addEventListener('drop', (e) => {
        e.preventDefault();
        const draggedKeyId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
        const targetKeyId = node.getAttribute('data-gate-slot');
        if (draggedKeyId && targetKeyId) {
          attemptGateMatch(draggedKeyId, targetKeyId);
        }
      });
    });

    // 寶箱鎖點擊
    const chestNode = el.sceneSvgContainer.querySelector('[data-chest="true"]');
    if (chestNode) {
      chestNode.addEventListener('click', openChestModal);
    }
  }

  function handleHotspotClick(hsId) {
    const idx = state.currentRoomIndex;
    const room = ROOMS_DATA[idx];

    // 第一關：收集物品到背包
    if (idx === 0) {
      const hs = room.sceneHotspots.find((h) => h.id === hsId);
      if (!hs) return;
      const already = Boolean(state.collectedHotspots.room1[hsId]);
      if (!already) {
        Audio.playCollect();
        state.collectedHotspots.room1[hsId] = true;
        state.backpack.room1.push(hs.item);
      } else {
        Audio.playClick();
      }
      if (hs.item.category === 'health_card' && state.completedTasks.r1_t1 && !state.completedTasks.r1_t2) {
        state.activeTaskIndex = 1;
      }
      setFeedback('info', hs.story);
      renderGame();
      return;
    }

    // 第二關：若已選取「改善行動卡」，直接套用修復；否則顯示危險說明
    if (idx === 1) {
      if (state.selectedThing && state.selectedThing.kind === 'room2Action') {
        attemptRoom2Fix(state.selectedThing.id, hsId);
        return;
      }
      Audio.playClick();
      state.collectedHotspots.room2[hsId] = true;
      const hs = room.sceneHotspots.find((h) => h.id === hsId);
      if (hs) {
        const isFixed = Boolean(state.room2Fixed[hsId]);
        setFeedback('info', isFixed ? `✓ 「${hs.label}」已經安全改善完成囉！` : `⚠️ ${hs.label}：${hs.story}`);
      }
      return;
    }

    // 第三關：日記誘惑機關 or 切換對應任務
    if (idx === 2) {
      if (hsId === 'p_diary') {
        openDiaryTrapModal();
        return;
      }
      Audio.playClick();
      const mapTask = { p_cabinet: 0, p_computer: 1, p_door: 2, p_stranger: 3 };
      if (mapTask[hsId] !== undefined) {
        state.activeTaskIndex = mapTask[hsId];
      }
      const hs = room.sceneHotspots.find((h) => h.id === hsId);
      if (hs) setFeedback('info', hs.story);
      renderGame();
      return;
    }

    // 第四關：切換至對應人物情境
    if (idx === 3) {
      Audio.playClick();
      const mapTask = { eq_xiaowen: 0, eq_slow: 1, eq_hobby: 2, eq_food: 3 };
      if (mapTask[hsId] !== undefined) state.activeTaskIndex = mapTask[hsId];
      const hs = room.sceneHotspots.find((h) => h.id === hsId);
      if (hs) setFeedback('info', hs.story);
      renderGame();
      return;
    }

    // 第五關：切換至對應救援任務
    if (idx === 4) {
      Audio.playClick();
      const mapTask = { fr_board: 0, fr_mailbox: 1, fr_story: 2, fr_bystander: 3 };
      if (mapTask[hsId] !== undefined) state.activeTaskIndex = mapTask[hsId];
      const hs = room.sceneHotspots.find((h) => h.id === hsId);
      if (hs) setFeedback('info', hs.story);
      renderGame();
    }
  }

  // =========================================================
  // 第三關誘惑機關：未上鎖的私人日記
  // =========================================================
  function openDiaryTrapModal() {
    const trap = ROOMS_DATA[2].diaryTrap;
    Audio.playClick();
    openModal(
      `📕 ${trap.title}`,
      `
        <div class="scenario-box">${trap.prompt}</div>
        <div id="diary-trap-result"></div>
      `,
      [
        {
          label: `👀 ${trap.temptOption}`,
          className: 'btn btn-amber',
          onClick: () => {
            Audio.playDiaryWarn();
            state.diaryTriggered = true;
            const res = document.getElementById('diary-trap-result');
            if (res) {
              res.innerHTML = `
                <div class="feedback-box warning">
                  <div style="font-size:1.12rem;margin-bottom:6px;">⚠️ ${trap.temptMessage}</div>
                  <div>${trap.temptExplain}</div>
                </div>
              `;
            }
          },
        },
        {
          label: `🔒 ${trap.respectOption}`,
          className: 'btn btn-primary',
          onClick: () => {
            Audio.playCorrect();
            closeModal();
            setFeedback('success', trap.respectMessage);
          },
        },
      ]
    );
  }

  // =========================================================
  // 下方背包與密碼線索卡渲染
  // =========================================================
  function renderBackpackAndClues() {
    const idx = state.currentRoomIndex;
    const room = ROOMS_DATA[idx];
    el.backpackItems.innerHTML = '';

    // 1. 背包物品依據關卡不同而呈現
    if (idx === 0) {
      el.backpackHint.textContent = '點擊健康中心物品放入背包，再拖曳或點選至右側任務板';
      const items = state.backpack.room1;
      if (items.length === 0) {
        el.backpackItems.innerHTML = '<div class="empty-bag-note">背包目前是空的，請點擊上方健康中心場景裡的物品吧！</div>';
      } else {
        const placedMap = state.slotPlacements.r1_t1 || {};
        const usedIds = new Set(Object.values(placedMap));
        items.forEach((item) => {
          const isUsed = usedIds.has(item.id);
          const isSelected = state.selectedThing && state.selectedThing.kind === 'bag' && state.selectedThing.id === item.id;
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `bag-item ${isUsed ? 'used' : ''} ${isSelected ? 'selected' : ''}`;
          chip.draggable = !isUsed;
          chip.innerHTML = `<span>${item.icon}</span><span>${item.name}</span>`;
          if (!isUsed) {
            chip.addEventListener('dragstart', (e) => {
              e.dataTransfer.setData('text/plain', item.id);
              setSelection({ kind: 'bag', id: item.id, label: item.name });
            });
            chip.addEventListener('click', () => {
              Audio.playClick();
              if (isSelected) {
                setSelection(null);
              } else {
                setSelection({ kind: 'bag', id: item.id, label: item.name });
              }
              renderBackpackAndClues();
            });
          }
          el.backpackItems.appendChild(chip);
        });
      }
    } else if (idx === 1) {
      el.backpackHint.textContent = '拖曳「改善行動卡」到場景或右側危險位置（也可點卡再點位置）';
      state.room2ActionPool.forEach((act) => {
        const isUsed = Boolean(state.room2Fixed[act.targetHazardId]);
        const isSelected = state.selectedThing && state.selectedThing.kind === 'room2Action' && state.selectedThing.id === act.id;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `bag-item ${isUsed ? 'used' : ''} ${isSelected ? 'selected' : ''}`;
        chip.draggable = !isUsed;
        chip.innerHTML = `<span>${act.icon}</span><span>${act.name}</span>`;
        if (!isUsed) {
          chip.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', act.id);
            setSelection({ kind: 'room2Action', id: act.id, label: act.name });
          });
          chip.addEventListener('click', () => {
            Audio.playClick();
            if (isSelected) setSelection(null);
            else setSelection({ kind: 'room2Action', id: act.id, label: act.name });
            renderBackpackAndClues();
          });
        }
        el.backpackItems.appendChild(chip);
      });
    } else if (idx === 2) {
      el.backpackHint.textContent = '虛構範例資料卡（可拖曳或點選放入任務一的隱私保護箱）';
      const task1 = room.tasks[0];
      const placedMap = state.slotPlacements.r3_t1 || {};
      const usedIds = new Set(Object.values(placedMap));
      task1.preloadedItems.forEach((item) => {
        const isUsed = usedIds.has(item.id);
        const isSelected = state.selectedThing && state.selectedThing.kind === 'bag' && state.selectedThing.id === item.id;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `bag-item ${isUsed ? 'used' : ''} ${isSelected ? 'selected' : ''}`;
        chip.draggable = !isUsed;
        chip.innerHTML = `<span>${item.icon}</span><span>${item.name}</span>`;
        if (!isUsed) {
          chip.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', item.id);
            setSelection({ kind: 'bag', id: item.id, label: item.name });
          });
          chip.addEventListener('click', () => {
            Audio.playClick();
            if (isSelected) setSelection(null);
            else setSelection({ kind: 'bag', id: item.id, label: item.name });
            renderBackpackAndClues();
          });
        }
        el.backpackItems.appendChild(chip);
      });
    } else if (idx === 5) {
      el.backpackHint.textContent = '點選或拖曳一把守護鑰匙，放進對應的概念鑰匙孔！';
      KEYS_META.forEach((k) => {
        const isUsed = Boolean(state.gateMatches[k.id]);
        const isSelected = state.selectedThing && state.selectedThing.kind === 'gateKey' && state.selectedThing.id === k.id;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `bag-item ${isUsed ? 'used' : ''} ${isSelected ? 'selected' : ''}`;
        chip.draggable = !isUsed;
        chip.style.borderColor = isUsed ? '#cadad0' : k.colorHex;
        chip.innerHTML = `<span style="color:${k.colorHex};font-size:1.15rem;">🗝️</span><span>${k.name}</span>`;
        if (!isUsed) {
          chip.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', k.id);
            setSelection({ kind: 'gateKey', id: k.id, label: k.name });
          });
          chip.addEventListener('click', () => {
            Audio.playClick();
            if (isSelected) setSelection(null);
            else setSelection({ kind: 'gateKey', id: k.id, label: k.name });
            renderBackpackAndClues();
          });
        }
        el.backpackItems.appendChild(chip);
      });
    } else {
      el.backpackHint.textContent = '已蒐集到的守護鑰匙與場景探索線索';
      const collectedList = KEYS_META.filter((k) => state.collectedKeys[k.id]);
      if (collectedList.length === 0) {
        el.backpackItems.innerHTML = '<div class="empty-bag-note">請點擊上方場景區域，並在右側完成互動任務！</div>';
      } else {
        collectedList.forEach((k) => {
          const badge = document.createElement('div');
          badge.className = 'bag-item';
          badge.style.cursor = 'default';
          badge.innerHTML = `<span style="color:${k.colorHex};">🗝️</span><span>${k.name}</span>`;
          el.backpackItems.appendChild(badge);
        });
      }
    }

    // 2. 密碼線索卡顯示（嚴格由完成的任務解鎖，不提前顯示）
    el.clueCards.innerHTML = '';
    if (idx === 5) {
      el.clueOrderHint.textContent = '最終大門不需密碼，配對五把鑰匙即可開啟！';
      el.btnOpenChest.classList.add('hidden');
      KEYS_META.forEach((k) => {
        const done = Boolean(state.gateMatches[k.id]);
        const card = document.createElement('div');
        card.className = `clue-card ${done ? 'unlocked' : ''}`;
        card.innerHTML = `<span class="clue-num">${k.shortName}</span><span class="clue-digit">${done ? '🗝️' : '？'}</span>`;
        el.clueCards.appendChild(card);
      });
      return;
    }

    el.btnOpenChest.classList.remove('hidden');
    el.clueOrderHint.textContent = '依 ①→②→③→④ 順序輸入寶箱密碼';
    const roomReady = isRoomTasksComplete(idx);
    el.btnOpenChest.classList.toggle('ready', roomReady && !state.collectedKeys[room.keyId]);

    room.clues.forEach((clue) => {
      let unlocked = false;
      if (idx === 1) {
        // 第二關依區域 1..4 判斷
        const zoneHazards = room.tasks[0].hazards.filter((h) => h.zoneOrder === clue.unlockByZone);
        unlocked = zoneHazards.every((h) => state.room2Fixed[h.id]);
      } else {
        unlocked = Boolean(state.completedTasks[clue.unlockByTask]);
      }

      const card = document.createElement('div');
      card.className = `clue-card ${unlocked ? 'unlocked' : ''}`;
      card.title = clue.label;
      card.innerHTML = `
        <span class="clue-num">順序 ${clue.order}</span>
        <span class="clue-digit">${unlocked ? clue.digit : '？'}</span>
      `;
      el.clueCards.appendChild(card);
    });
  }

  // =========================================================
  // 右側任務與解謎面板渲染
  // =========================================================
  function renderPuzzlePanel() {
    const idx = state.currentRoomIndex;
    const room = ROOMS_DATA[idx];
    el.puzzleTabs.innerHTML = '';
    el.puzzleBody.innerHTML = '';

    // 最終關卡：快樂童年之門配對介面
    if (room.id === 'final_gate') {
      renderFinalGatePanel(room);
      return;
    }

    // 任務分頁標籤
    room.tasks.forEach((t, tIdx) => {
      const done = Boolean(state.completedTasks[t.id]);
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = `puzzle-tab ${tIdx === state.activeTaskIndex ? 'active' : ''} ${done ? 'done' : ''}`;
      tab.textContent = `${done ? '✓ ' : ''}${t.title.split('：')[0]}`;
      tab.addEventListener('click', () => {
        Audio.playClick();
        state.activeTaskIndex = tIdx;
        renderPuzzlePanel();
      });
      el.puzzleTabs.appendChild(tab);
    });

    const task = room.tasks[state.activeTaskIndex];
    const titleEl = document.createElement('h3');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;

    const instEl = document.createElement('p');
    instEl.className = 'task-instruction';
    instEl.textContent = task.instruction;

    el.puzzleBody.appendChild(titleEl);
    el.puzzleBody.appendChild(instEl);

    if (task.noticeBanner) {
      const notice = document.createElement('div');
      notice.className = 'notice-banner';
      notice.textContent = task.noticeBanner;
      el.puzzleBody.appendChild(notice);
    }

    if (task.type === 'slot_collect') renderSlotCollectTask(task);
    else if (task.type === 'pair_match') renderPairMatchTask(task);
    else if (task.type === 'hazard_fix') renderHazardFixTask(task);
    else if (task.type === 'decision') renderDecisionTask(task);
    else if (task.type === 'sequence_order') renderSequenceTask(task);
    else if (task.type === 'multi_select') renderMultiSelectTask(task);
  }

  // 類型 1：拖曳／點選收集到槽位（第一關任務一、第三關任務一）
  function renderSlotCollectTask(task) {
    const placed = state.slotPlacements[task.id] || {};
    const grid = document.createElement('div');
    grid.className = 'slots-grid';

    const roomIdx = state.currentRoomIndex;
    const itemLookup = new Map();
    if (task.isPreloadedItems) {
      task.preloadedItems.forEach((i) => itemLookup.set(i.id, i));
    } else {
      (state.backpack[`room${roomIdx + 1}`] || []).forEach((i) => itemLookup.set(i.id, i));
    }

    task.slots.forEach((slot) => {
      const filledItemId = placed[slot.id];
      const filledItem = filledItemId ? itemLookup.get(filledItemId) : null;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `drop-slot ${filledItem ? 'filled' : ''}`;
      btn.innerHTML = filledItem
        ? `<span class="slot-title">✓ ${slot.label}</span><span class="slot-hint">${filledItem.icon} ${filledItem.name}</span>`
        : `<span class="slot-title">${slot.label}（${slot.hintLabel}）</span><span class="slot-hint">拖曳或點選物品放在這裡</span>`;

      if (!filledItem) {
        btn.addEventListener('dragover', (e) => {
          e.preventDefault();
          btn.classList.add('drag-over');
        });
        btn.addEventListener('dragleave', () => btn.classList.remove('drag-over'));
        btn.addEventListener('drop', (e) => {
          e.preventDefault();
          btn.classList.remove('drag-over');
          const draggedId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
          if (draggedId) attemptSlotPlace(task, slot.id, draggedId);
        });
        btn.addEventListener('click', () => {
          if (state.selectedThing && state.selectedThing.kind === 'bag') {
            attemptSlotPlace(task, slot.id, state.selectedThing.id);
          } else {
            Audio.playClick();
            setFeedback('info', '請先從下方「道具線索背包」點選或拖曳一個物品卡片喔！');
          }
        });
      }
      grid.appendChild(btn);
    });

    el.puzzleBody.appendChild(grid);
  }

  function attemptSlotPlace(task, slotId, itemId) {
    const placed = state.slotPlacements[task.id] || {};
    const alreadyIds = Object.values(placed);
    if (alreadyIds.includes(itemId)) {
      setFeedback('info', '這個物品已經放進守護板裡面囉！請選另一個物品。');
      return;
    }

    if (!task.requiredItemIds.includes(itemId)) {
      recordError(task.id, task.errors);
      setSelection(null);
      renderBackpackAndClues();
      return;
    }

    Audio.playCorrect();
    if (!state.slotPlacements[task.id]) state.slotPlacements[task.id] = {};
    state.slotPlacements[task.id][slotId] = itemId;
    setSelection(null);

    const nowCount = Object.keys(state.slotPlacements[task.id]).length;
    if (nowCount === task.slots.length) {
      state.completedTasks[task.id] = true;
      setFeedback('success', task.completeMessage);
    } else {
      setFeedback('success', `放對了！還差 ${task.slots.length - nowCount} 項就能完成這個任務囉！`);
    }
    renderGame();
  }

  // 類型 2：配對任務（第一關任務二、第五關任務一）
  function renderPairMatchTask(task) {
    const matched = state.pairMatches[task.id] || {};
    const board = document.createElement('div');
    board.className = 'match-board';

    const leftCol = document.createElement('div');
    leftCol.className = 'match-col';
    const rightCol = document.createElement('div');
    rightCol.className = 'match-col';

    // 固定打亂右側顯示順序（以穩定方式打亂，避免每次重繪跳動）
    if (!state.pairOrderList[task.id]) {
      state.pairOrderList[task.id] = shuffleArray(task.pairs.map((p) => p.id));
    }
    const rightOrderIds = state.pairOrderList[task.id];

    task.pairs.forEach((p) => {
      const isMatched = Boolean(matched[p.id]);
      const isSelected = state.selectedThing && state.selectedThing.kind === `pair_${task.id}` && state.selectedThing.id === p.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `match-card ${isMatched ? 'matched' : ''} ${isSelected ? 'selected' : ''}`;
      card.draggable = !isMatched;
      card.innerHTML = `<span>${p.left}</span><span>${isMatched ? '✓' : '👉'}</span>`;

      if (!isMatched) {
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', p.id);
          setSelection({ kind: `pair_${task.id}`, id: p.id, label: p.left });
        });
        card.addEventListener('click', () => {
          Audio.playClick();
          if (isSelected) setSelection(null);
          else setSelection({ kind: `pair_${task.id}`, id: p.id, label: p.left });
          renderPuzzlePanel();
        });
      }
      leftCol.appendChild(card);
    });

    rightOrderIds.forEach((pid) => {
      const p = task.pairs.find((item) => item.id === pid);
      const isMatched = Boolean(matched[p.id]);
      const target = document.createElement('button');
      target.type = 'button';
      target.className = `match-target ${isMatched ? 'matched' : ''}`;
      target.innerHTML = isMatched
        ? `<span>✓ ${p.right}</span><small style="color:#1b5e20;">已配對：${p.left} <span class="digit-pill">線索 ${p.order}：${p.digit}</span></small>`
        : `<span>${p.right}</span><small style="color:#6c7a82;">拖曳或點選左方項目到此處</small>`;

      if (!isMatched) {
        target.addEventListener('dragover', (e) => {
          e.preventDefault();
          target.classList.add('drag-over');
        });
        target.addEventListener('dragleave', () => target.classList.remove('drag-over'));
        target.addEventListener('drop', (e) => {
          e.preventDefault();
          target.classList.remove('drag-over');
          const draggedPairId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
          if (draggedPairId) attemptPairMatch(task, draggedPairId, p.id);
        });
        target.addEventListener('click', () => {
          if (state.selectedThing && state.selectedThing.kind === `pair_${task.id}`) {
            attemptPairMatch(task, state.selectedThing.id, p.id);
          } else {
            Audio.playClick();
            setFeedback('info', '請先點選或拖曳左邊的項目卡片，再點選右邊對應的功能或類型！');
          }
        });
      }
      rightCol.appendChild(target);
    });

    board.appendChild(leftCol);
    board.appendChild(rightCol);
    el.puzzleBody.appendChild(board);
  }

  function attemptPairMatch(task, leftPairId, rightPairId) {
    if (leftPairId !== rightPairId) {
      recordError(task.id, task.errors);
      setSelection(null);
      renderPuzzlePanel();
      return;
    }

    Audio.playCorrect();
    if (!state.pairMatches[task.id]) state.pairMatches[task.id] = {};
    state.pairMatches[task.id][leftPairId] = true;
    setSelection(null);

    const pairObj = task.pairs.find((p) => p.id === leftPairId);
    const doneCount = Object.keys(state.pairMatches[task.id]).length;
    if (doneCount === task.pairs.length) {
      state.completedTasks[task.id] = true;
      setFeedback('success', `${pairObj.reason} ${task.completeMessage}`);
    } else {
      setFeedback('success', `配對正確！${pairObj.reason}`);
    }
    renderGame();
  }

  // 類型 3：第二關 8 個危險位置修復
  function renderHazardFixTask(task) {
    const grid = document.createElement('div');
    grid.className = 'hazard-list';

    task.hazards.forEach((hz) => {
      const isFixed = Boolean(state.room2Fixed[hz.id]);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `hazard-slot ${isFixed ? 'fixed' : ''}`;
      card.innerHTML = isFixed
        ? `<span class="hz-head">✓ ${hz.title}</span><span>${hz.actionIcon} ${hz.actionLabel}</span>`
        : `<span class="hz-head">⚠️ ${hz.title}</span><span style="color:#6c7a82;">拖曳或點選改善行動到此處</span>`;

      if (!isFixed) {
        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          card.classList.add('drag-over');
        });
        card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
        card.addEventListener('drop', (e) => {
          e.preventDefault();
          card.classList.remove('drag-over');
          const actId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
          if (actId) attemptRoom2Fix(actId, hz.id);
        });
        card.addEventListener('click', () => {
          if (state.selectedThing && state.selectedThing.kind === 'room2Action') {
            attemptRoom2Fix(state.selectedThing.id, hz.id);
          } else {
            Audio.playClick();
            const hs = ROOMS_DATA[1].sceneHotspots.find((h) => h.id === hz.id);
            setFeedback('info', `${hs.story}（請從下方背包選取對應的改善行動卡！）`);
          }
        });
      }
      grid.appendChild(card);
    });

    el.puzzleBody.appendChild(grid);
  }

  function attemptRoom2Fix(actionId, hazardId) {
    const task = ROOMS_DATA[1].tasks[0];
    const hz = task.hazards.find((h) => h.id === hazardId);
    if (!hz) return;

    if (state.room2Fixed[hazardId]) {
      setFeedback('info', '這個位置已經改善完成囉！');
      setSelection(null);
      return;
    }

    if (hz.actionId !== actionId) {
      recordError(task.id, task.errors);
      setSelection(null);
      renderGame();
      return;
    }

    Audio.playCorrect();
    state.room2Fixed[hazardId] = true;
    setSelection(null);

    const fixedCount = Object.keys(state.room2Fixed).length;
    if (fixedCount === 8) {
      state.completedTasks[task.id] = true;
      setFeedback('success', `${hz.reason} ${task.completeMessage}`);
    } else {
      setFeedback('success', `改善成功！${hz.reason}`);
    }
    renderGame();
  }

  // 類型 4：情境決策（第三關任務二～四、第四關、第五關任務三）
  function renderDecisionTask(task) {
    const isDone = Boolean(state.completedTasks[task.id]);

    const box = document.createElement('div');
    box.className = 'scenario-box';
    box.textContent = task.scenarioBox;
    el.puzzleBody.appendChild(box);

    const list = document.createElement('div');
    list.className = 'options-list';

    task.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const labelChar = ['A', 'B', 'C'][i] || String(i + 1);
      btn.className = `option-btn ${isDone && opt.correct ? 'correct-chosen' : ''}`;
      btn.disabled = isDone;
      btn.innerHTML = `<span style="font-weight:900;color:#2f7d5b;">${labelChar}.</span><span>${opt.text}</span>`;

      btn.addEventListener('click', () => {
        if (opt.correct) {
          Audio.playCorrect();
          state.completedTasks[task.id] = true;
          setFeedback('success', `${opt.reason} ${task.completeMessage}`);
          renderGame();
        } else {
          btn.classList.add('wrong-tried');
          recordError(task.id, task.errors);
        }
      });

      list.appendChild(btn);
    });

    el.puzzleBody.appendChild(list);
  }

  // 類型 5：步驟排序（第五關任務二）
  function renderSequenceTask(task) {
    const progress = state.seqProgress[task.id] || [];
    const slotsWrap = document.createElement('div');
    slotsWrap.className = 'sequence-slots';

    task.steps.forEach((st, idx) => {
      const pickedId = progress[idx];
      const pickedStep = pickedId ? task.steps.find((s) => s.id === pickedId) : null;
      const slot = document.createElement('div');
      slot.className = `seq-slot ${pickedStep ? 'filled' : ''}`;
      slot.innerHTML = pickedStep
        ? `<div>✓ 第 ${idx + 1} 步：${pickedStep.text}</div><small style="color:#1b5e20;">${pickedStep.detail}</small>`
        : `<div>第 ${idx + 1} 步</div><small style="color:#6c7a82;">請從下方依序點選</small>`;
      slotsWrap.appendChild(slot);
    });

    el.puzzleBody.appendChild(slotsWrap);

    const poolWrap = document.createElement('div');
    poolWrap.className = 'seq-pool';
    const pool = state.seqPools[task.id] || task.steps;

    pool.forEach((st) => {
      const alreadyPicked = progress.includes(st.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-btn ${alreadyPicked ? 'correct-chosen' : ''}`;
      btn.disabled = alreadyPicked;
      btn.innerHTML = `<span>${alreadyPicked ? '✓' : '👉'}</span><span><strong>${st.text}</strong>（${st.detail}）</span>`;

      btn.addEventListener('click', () => {
        const expectedStep = task.steps[progress.length];
        if (st.id === expectedStep.id) {
          Audio.playCorrect();
          if (!state.seqProgress[task.id]) state.seqProgress[task.id] = [];
          state.seqProgress[task.id].push(st.id);
          if (state.seqProgress[task.id].length === task.steps.length) {
            state.completedTasks[task.id] = true;
            setFeedback('success', task.completeMessage);
          } else {
            setFeedback('success', `第 ${state.seqProgress[task.id].length} 步正確：「${st.text}」！接著請選下一步。`);
          }
          renderGame();
        } else {
          btn.classList.add('wrong-tried');
          recordError(task.id, task.errors);
        }
      });

      poolWrap.appendChild(btn);
    });

    el.puzzleBody.appendChild(poolWrap);
  }

  // 類型 6：多選友善行動盾牌（第五關任務四）
  function renderMultiSelectTask(task) {
    const picked = state.multiPicked[task.id] || {};
    const grid = document.createElement('div');
    grid.className = 'multi-grid';

    const goodCount = task.candidates.filter((c) => c.isFriendly && picked[c.id]).length;

    task.candidates.forEach((cand) => {
      const isPicked = Boolean(picked[cand.id]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `candidate-card ${isPicked ? 'picked-good' : ''}`;
      btn.disabled = isPicked;
      btn.innerHTML = `<span style="font-size:1.35rem;">${cand.icon}</span><span>${cand.text}${isPicked ? ' ✓' : ''}</span>`;

      btn.addEventListener('click', () => {
        if (cand.isFriendly) {
          Audio.playCorrect();
          if (!state.multiPicked[task.id]) state.multiPicked[task.id] = {};
          state.multiPicked[task.id][cand.id] = true;
          const nowGood = task.candidates.filter((c) => c.isFriendly && state.multiPicked[task.id][c.id]).length;
          if (nowGood === 4) {
            state.completedTasks[task.id] = true;
            setFeedback('success', task.completeMessage);
          } else {
            setFeedback('success', `好棒的友善行動：「${cand.text}」！還需要找出 ${4 - nowGood} 項。`);
          }
          renderGame();
        } else {
          btn.classList.add('picked-bad');
          recordError(task.id, task.errors);
        }
      });

      grid.appendChild(btn);
    });

    const statusLine = document.createElement('div');
    statusLine.className = 'notice-banner';
    statusLine.textContent = `🛡️ 已放進友善行動盾牌：${goodCount} / 4 項`;

    el.puzzleBody.appendChild(statusLine);
    el.puzzleBody.appendChild(grid);
  }

  // 最終關卡：快樂童年之門配對面板
  function renderFinalGatePanel(room) {
    const titleEl = document.createElement('h3');
    titleEl.className = 'task-title';
    titleEl.textContent = '最終挑戰：五把守護鑰匙概念配對';

    const instEl = document.createElement('p');
    instEl.className = 'task-instruction';
    instEl.textContent = '請把下方背包裡的 5 把彩色鑰匙，拖曳或點選放進對應的概念鑰匙孔，開啟快樂童年之門！';

    el.puzzleBody.appendChild(titleEl);
    el.puzzleBody.appendChild(instEl);

    const list = document.createElement('div');
    list.className = 'options-list';

    room.gateSlots.forEach((slot) => {
      const keyMeta = KEYS_META.find((k) => k.id === slot.keyId);
      const isMatched = Boolean(state.gateMatches[slot.keyId]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `drop-slot ${isMatched ? 'filled' : ''}`;
      btn.style.borderColor = isMatched ? '#67bd8b' : keyMeta.colorHex;
      btn.innerHTML = isMatched
        ? `<span class="slot-title" style="color:${keyMeta.colorHex};">✓ ${keyMeta.name} 已發光！</span><span class="slot-hint">${keyMeta.concept}</span>`
        : `<span class="slot-title" style="color:${keyMeta.colorHex};">🔒 ${slot.colorName}</span><span class="slot-hint">${slot.label}：${slot.desc}</span>`;

      if (!isMatched) {
        btn.addEventListener('dragover', (e) => {
          e.preventDefault();
          btn.classList.add('drag-over');
        });
        btn.addEventListener('dragleave', () => btn.classList.remove('drag-over'));
        btn.addEventListener('drop', (e) => {
          e.preventDefault();
          btn.classList.remove('drag-over');
          const draggedKeyId = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
          if (draggedKeyId) attemptGateMatch(draggedKeyId, slot.keyId);
        });
        btn.addEventListener('click', () => {
          if (state.selectedThing && state.selectedThing.kind === 'gateKey') {
            attemptGateMatch(state.selectedThing.id, slot.keyId);
          } else {
            Audio.playClick();
            setFeedback('info', '請先從下方背包選取或拖曳一把彩色守護鑰匙！');
          }
        });
      }
      list.appendChild(btn);
    });

    el.puzzleBody.appendChild(list);
  }

  function attemptGateMatch(selectedKeyId, targetSlotKeyId) {
    const room = ROOMS_DATA[5];
    if (state.gateMatches[targetSlotKeyId]) {
      setFeedback('info', '這個鑰匙孔已經放上正確鑰匙囉！');
      setSelection(null);
      return;
    }
    if (selectedKeyId !== targetSlotKeyId) {
      recordError('final_gate', room.errors);
      setSelection(null);
      renderGame();
      return;
    }

    Audio.playCorrect();
    state.gateMatches[targetSlotKeyId] = true;
    setSelection(null);

    const keyMeta = KEYS_META.find((k) => k.id === targetSlotKeyId);
    const doneCount = Object.keys(state.gateMatches).length;

    if (doneCount === 5) {
      setFeedback('success', '五把鑰匙依序發光，快樂童年之門正在緩緩開啟！');
      renderGame();
      setTimeout(() => {
        Audio.playVictory();
        showVictoryScreen();
      }, 950);
    } else {
      setFeedback('success', `配對成功！${keyMeta.name}亮起來了！（${keyMeta.concept}）`);
      renderGame();
    }
  }

  // =========================================================
  // 四位數密碼鎖與寶箱開啟（嚴格擋關，不能猜密碼跳關）
  // =========================================================
  function openChestModal() {
    const idx = state.currentRoomIndex;
    const room = ROOMS_DATA[idx];
    if (room.id === 'final_gate') return;

    if (state.collectedKeys[room.keyId]) {
      const keyMeta = KEYS_META.find((k) => k.id === room.keyId);
      openModal(
        `🧰 ${room.name}寶箱已開啟`,
        `<p>你已經取得「<strong>${keyMeta.name}</strong>」囉！可以繼續前往下一關冒險。</p>`,
        [
          { label: '留在這裡看看', className: 'btn btn-soft', onClick: closeModal },
          {
            label: idx < 4 ? '前往下一關 ➡️' : '前往快樂童年之門 🚪',
            className: 'btn btn-primary',
            onClick: () => {
              closeModal();
              switchRoom(idx + 1);
            },
          },
        ]
      );
      return;
    }

    // 不可只靠猜中密碼跳過知識任務
    if (!isRoomTasksComplete(idx)) {
      Audio.playGentleWrong();
      openModal(
        '🔒 寶箱鎖還沒解鎖喔！',
        `
          <div class="feedback-box hint">
            必須先完成「<strong>${room.name}</strong>」的所有探索與知識任務，蒐集齊四張順序密碼線索卡（①→②→③→④），密碼鎖才會啟動喔！
          </div>
        `,
        [{ label: '繼續完成任務', className: 'btn btn-primary', onClick: closeModal }]
      );
      return;
    }

    state.keypadDigits = '';
    renderKeypadModal(room);
  }

  function renderKeypadModal(room) {
    const digits = state.keypadDigits.padEnd(4, '＿').split('');

    openModal(
      `🔐 輸入 ${room.name}四位數密碼`,
      `
        <p style="margin:0;text-align:center;font-weight:700;">請依線索卡順序（① → ② → ③ → ④）輸入密碼：</p>
        <div style="text-align:center;font-weight:900;color:#8b5500;background:#fff4d6;padding:6px 12px;border-radius:10px;">
          你的密碼線索：${room.clues.map((c) => `(${c.order}) <strong>${c.digit}</strong>`).join(' → ')}
        </div>
        <div class="keypad-display" aria-label="密碼輸入格">
          ${digits.map((d) => `<div class="kp-digit">${d}</div>`).join('')}
        </div>
        <div id="keypad-feedback"></div>
        <div class="keypad-grid">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9]
            .map((n) => `<button type="button" class="kp-btn" data-kp="${n}">${n}</button>`)
            .join('')}
          <button type="button" class="kp-btn" data-kp="clear">清除</button>
          <button type="button" class="kp-btn" data-kp="0">0</button>
          <button type="button" class="kp-btn kp-submit" data-kp="submit">開鎖</button>
        </div>
      `,
      [{ label: '取消', className: 'btn btn-ghost', onClick: closeModal }]
    );

    el.modalContent.querySelectorAll('[data-kp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-kp');
        if (val === 'clear') {
          Audio.playClick();
          state.keypadDigits = '';
          renderKeypadModal(room);
        } else if (val === 'submit') {
          submitKeypad(room);
        } else if (state.keypadDigits.length < 4) {
          Audio.playKeypad();
          state.keypadDigits += val;
          renderKeypadModal(room);
        }
      });
    });
  }

  function submitKeypad(room) {
    const fb = document.getElementById('keypad-feedback');
    if (state.keypadDigits.length < 4) {
      Audio.playGentleWrong();
      if (fb) fb.innerHTML = '<div class="feedback-box hint">請輸入完整的四位數密碼喔！</div>';
      return;
    }

    if (state.keypadDigits !== room.code) {
      Audio.playGentleWrong();
      state.keypadDigits = '';
      renderKeypadModal(room);
      const fbNew = document.getElementById('keypad-feedback');
      if (fbNew) {
        fbNew.innerHTML = `<div class="feedback-box hint">密碼順序不太對喔！請再看一次線索卡順序：${room.clues.map((c) => `(${c.order}) ${c.digit}`).join(' → ')}</div>`;
      }
      return;
    }

    // 密碼正確！開啟寶箱取得守護鑰匙
    Audio.playChestUnlock();
    const keyMeta = KEYS_META.find((k) => k.id === room.keyId);
    state.collectedKeys[room.keyId] = true;
    const idx = state.currentRoomIndex;
    if (state.highestUnlockedIndex <= idx) {
      state.highestUnlockedIndex = Math.min(idx + 1, 5);
    }
    renderGame();

    openModal(
      '✨ 寶箱打開了！',
      `
        <div class="chest-celebration">
          <div class="chest-emoji-anim">🧰✨</div>
          <br />
          <div class="key-float-anim" style="color:${keyMeta.colorHex};">🗝️</div>
          <h3 style="margin:10px 0 6px;color:${keyMeta.colorHex};font-size:1.4rem;">恭喜獲得「${keyMeta.name}」！</h3>
          <p style="margin:0;font-weight:700;background:${keyMeta.bgHex};padding:10px 14px;border-radius:12px;">
            ${keyMeta.concept}
          </p>
        </div>
      `,
      [
        {
          label: idx < 4 ? `前往下一關：${ROOMS_DATA[idx + 1].name} ➡️` : '前往最終關卡：快樂童年之門 🚪',
          className: 'btn btn-primary btn-lg',
          onClick: () => {
            closeModal();
            switchRoom(idx + 1);
          },
        },
      ]
    );
  }

  // =========================================================
  // 提示按鈕、任務說明與通關成果畫面
  // =========================================================
  function openHintModal() {
    const idx = state.currentRoomIndex;
    const room = ROOMS_DATA[idx];
    const hintsHtml = room.generalHints
      .map((h, i) => `<li><strong>提示 ${i + 1}：</strong>${h}</li>`)
      .join('');
    openModal(
      `💡 ${room.name}・探險小提示`,
      `<ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;">${hintsHtml}</ul>`,
      [{ label: '繼續探險', className: 'btn btn-primary', onClick: closeModal }]
    );
  }

  function openMissionModal() {
    const room = ROOMS_DATA[state.currentRoomIndex];
    openModal(
      `📋 ${room.badge}：${room.name} 任務說明`,
      `<p style="margin:0;font-size:1.08rem;">${room.missionSummary}</p>`,
      [{ label: '了解！', className: 'btn btn-primary', onClick: closeModal }]
    );
  }

  function showVictoryScreen() {
    showScreen('victory');
    el.victorySceneWrap.innerHTML = Scenes.renderHappyCampusVictory();
    el.learningReportGrid.innerHTML = '';

    KEYS_META.forEach((k, idx) => {
      const errs = state.totalErrorsByRoom[idx] || 0;
      const room = ROOMS_DATA[idx];
      const needReview = errs >= 2;
      const item = document.createElement('div');
      item.className = 'report-item';
      item.innerHTML = `
        <div class="report-head">
          <span style="color:${k.colorHex};">🗝️ ${room.badge}・${room.name}</span>
          <span class="status-pill ${needReview ? 'review' : 'mastered'}">
            ${needReview ? `建議複習（提示 ${errs} 次）` : '表現超棒！已熟練'}
          </span>
        </div>
        <div style="font-weight:800;font-size:0.96rem;">${k.concept}</div>
        <div style="font-size:0.9rem;color:#4e5d64;">${k.reviewTopic}</div>
      `;
      el.learningReportGrid.appendChild(item);
    });
  }

  // =========================================================
  // 全域事件初始化
  // =========================================================
  function init() {
    if (el.homeDiorama) {
      el.homeDiorama.innerHTML = Scenes.renderHomeDiorama();
    }
    updateSoundButtons();

    document.querySelectorAll('.sound-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.toggle();
        updateSoundButtons();
      });
    });

    document.getElementById('btn-start-game').addEventListener('click', () => {
      Audio.playClick();
      showScreen('game');
      renderGame();
      const activeRoom = ROOMS_DATA[state.currentRoomIndex];
      setFeedback('info', `歡迎來到「${activeRoom.name}」！請觀察場景線索並完成本關任務。`);
    });

    document.getElementById('btn-how-to-play').addEventListener('click', () => {
      Audio.playClick();
      openHowToPlayModal();
    });

    document.getElementById('btn-back-home').addEventListener('click', () => {
      Audio.playClick();
      showScreen('home');
    });

    document.getElementById('btn-mission').addEventListener('click', () => {
      Audio.playClick();
      openMissionModal();
    });

    document.getElementById('btn-hint').addEventListener('click', () => {
      Audio.playClick();
      openHintModal();
    });

    document.getElementById('btn-reset-room').addEventListener('click', () => {
      Audio.playClick();
      openModal(
        '🔄 重新挑戰本關',
        `<p style="margin:0;">確定要重置「<strong>${ROOMS_DATA[state.currentRoomIndex].name}</strong>」的探索與作答紀錄，重新挑戰嗎？</p>`,
        [
          { label: '先不要', className: 'btn btn-soft', onClick: closeModal },
          {
            label: '確定重新挑戰',
            className: 'btn btn-amber',
            onClick: () => {
              closeModal();
              resetCurrentRoom();
            },
          },
        ]
      );
    });

    document.getElementById('btn-open-chest').addEventListener('click', () => {
      Audio.playClick();
      openChestModal();
    });

    el.btnCancelSelection.addEventListener('click', () => {
      Audio.playClick();
      setSelection(null);
      renderBackpackAndClues();
      renderPuzzlePanel();
    });

    document.querySelectorAll('.key-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rIdx = Number(btn.dataset.roomIndex);
        Audio.playClick();
        switchRoom(rIdx);
      });
    });

    el.btnModalClose.addEventListener('click', () => {
      Audio.playClick();
      closeModal();
    });

    el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === el.modalBackdrop) closeModal();
    });

    document.getElementById('btn-play-again').addEventListener('click', () => {
      Audio.playClick();
      resetWholeGame();
    });

    document.getElementById('btn-victory-home').addEventListener('click', () => {
      Audio.playClick();
      state = createInitialState();
      showScreen('home');
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
