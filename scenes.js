// 童年守護者：消失的五把鑰匙 — 3D 立體紙雕微縮場景 SVG 繪製引擎
(function (global) {
  'use strict';

  const SVG_DEFS = `
    <defs>
      <filter id="paperShadow" x="-15%" y="-15%" width="140%" height="145%">
        <feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#354448" flood-opacity="0.22"/>
      </filter>
      <filter id="paperSoft" x="-10%" y="-10%" width="130%" height="130%">
        <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#354448" flood-opacity="0.16"/>
      </filter>
      <filter id="glowKey" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="5" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
      <linearGradient id="wallMint" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e5f4ea"/>
        <stop offset="100%" stop-color="#cde8d7"/>
      </linearGradient>
      <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f3dfc0"/>
        <stop offset="100%" stop-color="#e2c398"/>
      </linearGradient>
      <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#bde4f9"/>
        <stop offset="100%" stop-color="#eaf7fd"/>
      </linearGradient>
      <linearGradient id="goldChest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffd966"/>
        <stop offset="100%" stop-color="#e09a24"/>
      </linearGradient>
    </defs>
  `;

  function chestSvg(x, y, unlocked, collected) {
    const label = collected ? '鑰匙已取得' : unlocked ? '點我輸入密碼' : '寶箱（已上鎖）';
    const badgeColor = collected ? '#43a047' : unlocked ? '#f59f00' : '#78909c';
    return `
      <g class="hotspot ${unlocked && !collected ? 'hotspot-pulse' : ''}" data-chest="true" transform="translate(${x}, ${y})" filter="url(#paperShadow)">
        <rect x="-52" y="-12" width="104" height="66" rx="12" fill="#b86b1b" stroke="#ffffff" stroke-width="3"/>
        <path d="M-52 8 Q0 -16 52 8 L52 14 L-52 14 Z" fill="url(#goldChest)" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="-52" y="14" width="104" height="40" rx="8" fill="#d48324" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="-10" y="6" width="20" height="22" rx="5" fill="#fff2b2" stroke="#8f5308" stroke-width="2"/>
        <circle cx="0" cy="17" r="4" fill="#6b3e04"/>
        <rect x="-54" y="57" width="108" height="24" rx="12" fill="${badgeColor}" stroke="#ffffff" stroke-width="2"/>
        <text x="0" y="73" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">${label}</text>
      </g>
    `;
  }

  function statusTag(x, y, text, done) {
    const bg = done ? '#389e64' : '#ffffff';
    const fg = done ? '#ffffff' : '#2d3b40';
    const border = done ? '#ffffff' : '#96b3a3';
    const prefix = done ? '✓ ' : '🔍 ';
    const w = Math.max(82, text.length * 13 + 28);
    return `
      <g class="hs-badge" transform="translate(${x}, ${y})">
        <rect x="${-w / 2}" y="-13" width="${w}" height="24" rx="12" fill="${bg}" stroke="${border}" stroke-width="2" filter="url(#paperSoft)"/>
        <text x="0" y="3" text-anchor="middle" fill="${fg}" font-size="11.5" font-weight="800">${prefix}${text}</text>
      </g>
    `;
  }

  // =========================================================
  // 首頁紙雕校舍微縮場景（獨立 defs ID，避免與遊戲場景在隱藏時衝突）
  // =========================================================
  function renderHomeDiorama() {
    return `
      <svg viewBox="0 0 540 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="童年守護學校立體紙雕">
        <defs>
          <filter id="homePaperShadow" x="-15%" y="-15%" width="140%" height="145%">
            <feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#354448" flood-opacity="0.22"/>
          </filter>
          <filter id="homePaperSoft" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#354448" flood-opacity="0.16"/>
          </filter>
          <linearGradient id="homeSkyDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#bde4f9"/>
            <stop offset="100%" stop-color="#eaf7fd"/>
          </linearGradient>
        </defs>
        <rect width="540" height="360" rx="18" fill="url(#homeSkyDay)"/>
        <!-- 紙雕太陽與雲朵 -->
        <circle cx="465" cy="64" r="34" fill="#ffe072" stroke="#ffffff" stroke-width="4" filter="url(#homePaperSoft)"/>
        <g fill="#ffffff" filter="url(#homePaperSoft)">
          <rect x="46" y="42" width="110" height="34" rx="17"/>
          <circle cx="82" cy="44" r="20"/>
          <circle cx="114" cy="46" r="16"/>
          <rect x="270" y="54" width="96" height="28" rx="14"/>
          <circle cx="305" cy="54" r="17"/>
        </g>
        <!-- 後方綠坡 -->
        <path d="M0 265 Q150 215 310 250 T540 240 L540 360 L0 360 Z" fill="#b4dfc2" stroke="#ffffff" stroke-width="4"/>
        <path d="M0 295 Q220 260 540 290 L540 360 L0 360 Z" fill="#92cfa7" stroke="#ffffff" stroke-width="4"/>
        <!-- 學校主建築 -->
        <g transform="translate(115, 118)" filter="url(#homePaperShadow)">
          <rect x="0" y="42" width="310" height="145" rx="14" fill="#fff7e6" stroke="#ffffff" stroke-width="4"/>
          <polygon points="-14,46 155,-14 324,46" fill="#f0826d" stroke="#ffffff" stroke-width="4"/>
          <rect x="115" y="18" width="80" height="34" rx="10" fill="#ffe082" stroke="#ffffff" stroke-width="3"/>
          <text x="155" y="40" text-anchor="middle" fill="#633a00" font-size="14" font-weight="900">童年守護學校</text>
          <!-- 窗戶 -->
          <rect x="24" y="72" width="54" height="44" rx="8" fill="#bde4f9" stroke="#ffffff" stroke-width="3"/>
          <rect x="232" y="72" width="54" height="44" rx="8" fill="#bde4f9" stroke="#ffffff" stroke-width="3"/>
          <!-- 中央大門 -->
          <path d="M122 187 L122 106 Q155 82 188 106 L188 187 Z" fill="#8d5b3e" stroke="#ffffff" stroke-width="4"/>
          <circle cx="155" cy="144" r="16" fill="#ffdf7d" stroke="#ffffff" stroke-width="2.5"/>
          <text x="155" y="150" text-anchor="middle" font-size="18">🛡️</text>
        </g>
        <!-- 五把消失鑰匙剪影與彩光 -->
        <g transform="translate(88, 322)" filter="url(#homePaperSoft)">
          <circle cx="0" cy="0" r="21" fill="#e8f5e9" stroke="#43a047" stroke-width="3"/>
          <text x="0" y="6" text-anchor="middle" font-size="18">🗝️</text>
          <circle cx="91" cy="0" r="21" fill="#fff8e1" stroke="#f9a825" stroke-width="3"/>
          <text x="91" y="6" text-anchor="middle" font-size="18">🗝️</text>
          <circle cx="182" cy="0" r="21" fill="#e3f2fd" stroke="#1e88e5" stroke-width="3"/>
          <text x="182" y="6" text-anchor="middle" font-size="18">🗝️</text>
          <circle cx="273" cy="0" r="21" fill="#f3e5f5" stroke="#8e24aa" stroke-width="3"/>
          <text x="273" y="6" text-anchor="middle" font-size="18">🗝️</text>
          <circle cx="364" cy="0" r="21" fill="#ffebee" stroke="#e53935" stroke-width="3"/>
          <text x="364" y="6" text-anchor="middle" font-size="18">🗝️</text>
        </g>
      </svg>
    `;
  }

  // =========================================================
  // 第一關：生命補給室（學校健康中心）
  // =========================================================
  function renderRoom1(state) {
    const collected = state.collectedHotspots.room1 || {};
    const tasksDone = state.completedTasks;
    const roomReady = Boolean(tasksDone.r1_t1 && tasksDone.r1_t2);
    const hasKey = Boolean(state.collectedKeys.green);

    return `
      <svg viewBox="0 0 800 470" xmlns="http://www.w3.org/2000/svg">
        ${SVG_DEFS}
        <!-- 3D 立體牆壁與木地板 -->
        <rect width="800" height="310" fill="url(#wallMint)"/>
        <polygon points="0,310 800,310 800,470 0,470" fill="url(#floorWood)"/>
        <line x1="0" y1="310" x2="800" y2="310" stroke="#ffffff" stroke-width="5"/>
        <!-- 左牆立體景深 -->
        <polygon points="0,0 56,35 56,285 0,310" fill="#bce0c9" stroke="#ffffff" stroke-width="3"/>
        <polygon points="800,0 744,35 744,285 800,310" fill="#bce0c9" stroke="#ffffff" stroke-width="3"/>

        <!-- 健康中心招牌與窗戶 -->
        <g transform="translate(275, 22)" filter="url(#paperSoft)">
          <rect x="0" y="0" width="250" height="44" rx="14" fill="#ffffff" stroke="#82c99e" stroke-width="3"/>
          <text x="125" y="29" text-anchor="middle" fill="#216641" font-size="19" font-weight="900">🏥 學校健康中心</text>
        </g>

        <!-- 窗戶（安全住所圖卡放在窗邊展示架） -->
        <g class="hotspot ${collected.hs_shelter ? 'collected' : ''}" data-hotspot="hs_shelter" transform="translate(150, 128)" filter="url(#paperShadow)">
          <rect x="-56" y="-50" width="112" height="96" rx="12" fill="#d9f0fc" stroke="#ffffff" stroke-width="4"/>
          <polygon points="-28,12 0,-18 28,12" fill="#f0826d" stroke="#ffffff" stroke-width="2.5"/>
          <rect x="-20" y="12" width="40" height="26" rx="4" fill="#fff7e2" stroke="#ffffff" stroke-width="2"/>
          <rect x="-7" y="21" width="14" height="17" fill="#8d5b3e"/>
          ${statusTag(0, 62, '安全住所圖卡', collected.hs_shelter)}
        </g>

        <!-- 牆上視力表／裝飾海報（與身高體重計區分） -->
        <g class="hotspot ${collected.hs_scale ? 'collected' : ''}" data-hotspot="hs_scale" transform="translate(650, 195)" filter="url(#paperShadow)">
          <rect x="-26" y="-110" width="52" height="145" rx="10" fill="#f4f8f5" stroke="#ffffff" stroke-width="3"/>
          <rect x="-12" y="-98" width="24" height="122" rx="4" fill="#dceee2"/>
          <line x1="-10" y1="-80" x2="4" y2="-80" stroke="#487d60" stroke-width="2.5"/>
          <line x1="-10" y1="-55" x2="8" y2="-55" stroke="#487d60" stroke-width="2.5"/>
          <line x1="-10" y1="-30" x2="4" y2="-30" stroke="#487d60" stroke-width="2.5"/>
          <rect x="-38" y="26" width="76" height="22" rx="8" fill="#84b89a" stroke="#ffffff" stroke-width="3"/>
          <text x="0" y="41" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">KG / CM</text>
          ${statusTag(0, 68, '身高體重計', collected.hs_scale)}
        </g>

        <!-- 飲水機（乾淨飲用水） -->
        <g class="hotspot ${collected.hs_water ? 'collected' : ''}" data-hotspot="hs_water" transform="translate(86, 255)" filter="url(#paperShadow)">
          <rect x="-28" y="-34" width="56" height="86" rx="10" fill="#e9f5fb" stroke="#ffffff" stroke-width="3"/>
          <rect x="-20" y="-68" width="40" height="36" rx="10" fill="#7ec8f2" stroke="#ffffff" stroke-width="3"/>
          <rect x="-14" y="-14" width="28" height="24" rx="5" fill="#b7e2f8"/>
          <text x="0" y="5" text-anchor="middle" font-size="16">💧</text>
          ${statusTag(0, 68, '乾淨飲用水', collected.hs_water)}
        </g>

        <!-- 護理師診療桌（醫療照顧） -->
        <g class="hotspot ${collected.hs_nurse ? 'collected' : ''}" data-hotspot="hs_nurse" transform="translate(400, 232)" filter="url(#paperShadow)">
          <rect x="-88" y="-14" width="176" height="62" rx="12" fill="#ffffff" stroke="#a6d5b8" stroke-width="3"/>
          <rect x="-80" y="-26" width="160" height="16" rx="6" fill="#7ac497" stroke="#ffffff" stroke-width="2.5"/>
          <text x="-28" y="24" text-anchor="middle" font-size="28">🩺</text>
          <text x="26" y="24" text-anchor="middle" font-size="26">👩‍⚕️</text>
          ${statusTag(0, 64, '護理師診療桌', collected.hs_nurse)}
        </g>

        <!-- 急救醫療箱（醫療用品） -->
        <g class="hotspot ${collected.hs_medical ? 'collected' : ''}" data-hotspot="hs_medical" transform="translate(238, 286)" filter="url(#paperShadow)">
          <rect x="-36" y="-24" width="72" height="48" rx="10" fill="#ffffff" stroke="#e57373" stroke-width="3"/>
          <rect x="-14" y="-33" width="28" height="11" rx="4" fill="#ef9a9a" stroke="#ffffff" stroke-width="2"/>
          <rect x="-5" y="-14" width="10" height="28" rx="2" fill="#e53935"/>
          <rect x="-14" y="-5" width="28" height="10" rx="2" fill="#e53935"/>
          ${statusTag(0, 42, '急救醫療箱', collected.hs_medical)}
        </g>

        <!-- 均衡食物餐盤 -->
        <g class="hotspot ${collected.hs_food ? 'collected' : ''}" data-hotspot="hs_food" transform="translate(155, 385)" filter="url(#paperShadow)">
          <ellipse cx="0" cy="4" rx="52" ry="26" fill="#ffffff" stroke="#85c89e" stroke-width="3"/>
          <text x="-18" y="10" text-anchor="middle" font-size="22">🥦</text>
          <text x="14" y="10" text-anchor="middle" font-size="22">🍗</text>
          <text x="0" y="-6" text-anchor="middle" font-size="18">🍚</text>
          ${statusTag(0, 46, '均衡食物', collected.hs_food)}
        </g>

        <!-- 營養午餐餐車 -->
        <g class="hotspot ${collected.hs_lunch ? 'collected' : ''}" data-hotspot="hs_lunch" transform="translate(320, 382)" filter="url(#paperShadow)">
          <rect x="-52" y="-26" width="104" height="46" rx="10" fill="#ffe699" stroke="#ffffff" stroke-width="3"/>
          <circle cx="-30" cy="24" r="9" fill="#5d6d74" stroke="#ffffff" stroke-width="2"/>
          <circle cx="30" cy="24" r="9" fill="#5d6d74" stroke="#ffffff" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-size="25">🍛</text>
          ${statusTag(0, 48, '營養午餐車', collected.hs_lunch)}
        </g>

        <!-- 疫苗保冷箱 -->
        <g class="hotspot ${collected.hs_vaccine ? 'collected' : ''}" data-hotspot="hs_vaccine" transform="translate(528, 286)" filter="url(#paperShadow)">
          <rect x="-38" y="-24" width="76" height="48" rx="10" fill="#bfe3fa" stroke="#ffffff" stroke-width="3"/>
          <rect x="-40" y="-30" width="80" height="12" rx="6" fill="#4fa3db" stroke="#ffffff" stroke-width="2"/>
          <text x="0" y="10" text-anchor="middle" font-size="24">💉</text>
          ${statusTag(0, 42, '疫苗保冷箱', collected.hs_vaccine)}
        </g>

        <!-- 等待區其他道具：玩具積木 & 汽水糖果 -->
        <g class="hotspot ${collected.hs_toy ? 'collected' : ''}" data-hotspot="hs_toy" transform="translate(510, 392)" filter="url(#paperShadow)">
          <rect x="-34" y="-24" width="68" height="42" rx="10" fill="#fce4ec" stroke="#ffffff" stroke-width="3"/>
          <text x="0" y="5" text-anchor="middle" font-size="24">🧸</text>
          ${statusTag(0, 38, '玩具積木', collected.hs_toy)}
        </g>

        <g class="hotspot ${collected.hs_snack ? 'collected' : ''}" data-hotspot="hs_snack" transform="translate(612, 392)" filter="url(#paperShadow)">
          <rect x="-32" y="-24" width="64" height="42" rx="10" fill="#fff3cd" stroke="#ffffff" stroke-width="3"/>
          <text x="0" y="5" text-anchor="middle" font-size="24">🍭</text>
          ${statusTag(0, 38, '汽水糖果', collected.hs_snack)}
        </g>

        <!-- 寶箱與密碼鎖 -->
        ${chestSvg(720, 365, roomReady, hasKey)}
      </svg>
    `;
  }

  // =========================================================
  // 第二關：危險警報屋（廚房、陽臺、浴室及外部道路）
  // =========================================================
  function renderRoom2(state) {
    const fixed = state.room2Fixed || {};
    const count = Object.keys(fixed).length;
    const roomReady = count === 8;
    const hasKey = Boolean(state.collectedKeys.yellow);

    function hzBadge(id, x, y, title, icon, isDone) {
      const bg = isDone ? '#43a047' : '#e53935';
      const pulse = isDone ? '' : 'hotspot-pulse';
      return `
        <g class="hotspot ${pulse}" data-hotspot="${id}" data-hazard-target="${id}" transform="translate(${x}, ${y})" filter="url(#paperShadow)">
          <rect x="-48" y="-34" width="96" height="66" rx="14" fill="#ffffff" stroke="${bg}" stroke-width="3.5"/>
          <text x="0" y="2" text-anchor="middle" font-size="26">${icon}</text>
          <rect x="-52" y="22" width="104" height="22" rx="11" fill="${bg}" stroke="#ffffff" stroke-width="2"/>
          <text x="0" y="37" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">${isDone ? '✓ 已改善' : '! ' + title}</text>
        </g>
      `;
    }

    return `
      <svg viewBox="0 0 800 470" xmlns="http://www.w3.org/2000/svg">
        ${SVG_DEFS}
        <!-- 背景天空與草地馬路 -->
        <rect width="800" height="470" fill="url(#skyDay)"/>
        <rect x="0" y="310" width="800" height="160" fill="#c7d5dc"/>
        <!-- 馬路斑馬線 -->
        <rect x="0" y="346" width="800" height="92" fill="#63737a"/>
        <g fill="#ffffff" opacity="0.92">
          <rect x="330" y="355" width="18" height="72" rx="3"/>
          <rect x="362" y="355" width="18" height="72" rx="3"/>
          <rect x="394" y="355" width="18" height="72" rx="3"/>
          <rect x="426" y="355" width="18" height="72" rx="3"/>
        </g>

        <!-- 左上方立體剖面房屋 -->
        <g transform="translate(26, 26)" filter="url(#paperShadow)">
          <polygon points="-10,36 225,-12 462,36" fill="#f0826d" stroke="#ffffff" stroke-width="4"/>
          <rect x="8" y="36" width="436" height="248" rx="12" fill="#fffdf6" stroke="#ffffff" stroke-width="4"/>
          <!-- 隔間線：廚房 / 陽臺 / 浴室 -->
          <line x1="226" y1="36" x2="226" y2="284" stroke="#d5cab4" stroke-width="4"/>
          <line x1="8" y1="160" x2="444" y2="160" stroke="#d5cab4" stroke-width="4"/>
          <rect x="14" y="42" width="206" height="112" fill="#fff3e0" rx="6"/>
          <text x="26" y="62" fill="#8b5500" font-size="13" font-weight="900">🍳 廚房</text>
          <rect x="232" y="42" width="206" height="112" fill="#e8f6fb" rx="6"/>
          <text x="244" y="62" fill="#1b5e82" font-size="13" font-weight="900">🌬️ 後陽臺（熱水器）</text>
          <rect x="14" y="166" width="206" height="112" fill="#f3eefc" rx="6"/>
          <text x="26" y="186" fill="#5e35b1" font-size="13" font-weight="900">🪟 客廳高處窗戶</text>
          <rect x="232" y="166" width="206" height="112" fill="#e6f7f5" rx="6"/>
          <text x="244" y="186" fill="#00695c" font-size="13" font-weight="900">🚿 浴室</text>
        </g>

        <!-- 愛心服務站商店（右上方） -->
        <g transform="translate(530, 52)" filter="url(#paperShadow)">
          <rect x="0" y="36" width="236" height="168" rx="14" fill="#fff7e8" stroke="#ffffff" stroke-width="4"/>
          <rect x="-8" y="18" width="252" height="32" rx="10" fill="#5fb4e5" stroke="#ffffff" stroke-width="3"/>
          <text x="118" y="39" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="900">🏠 愛心服務站商店</text>
          <text x="118" y="88" text-anchor="middle" fill="#d93b58" font-size="14" font-weight="800">❤️SAFE・遇到危險可求助</text>
        </g>

        <!-- 8 個可互動危險位置（完成時會改變圖示與提示） -->
        ${hzBadge('hz_kettle', 140, 134, '熱水壺冒煙', fixed.hz_kettle ? '🫖✨' : '🫖🔥', fixed.hz_kettle)}
        ${hzBadge('hz_heater', 360, 134, '熱水器沒開窗', fixed.hz_heater ? '🪟💨' : '🔥🪟', fixed.hz_heater)}
        ${hzBadge('hz_window', 140, 256, '窗戶沒防墜', fixed.hz_window ? '🛡️🪟' : '⚠️🪟', fixed.hz_window)}
        ${hzBadge('hz_bathroom', 360, 256, '浴室溼滑', fixed.hz_bathroom ? '🧼✅' : '💦⚠️', fixed.hz_bathroom)}

        ${hzBadge('hz_crosswalk', 380, 392, '過馬路車多', fixed.hz_crosswalk ? '🚦🚶' : '🚗⚠️', fixed.hz_crosswalk)}
        ${hzBadge('hz_car', 142, 392, '沒繫安全帶', fixed.hz_car ? '🚗🔒' : '🚗❗', fixed.hz_car)}
        ${hzBadge('hz_scooter', 575, 392, '沒戴安全帽', fixed.hz_scooter ? '🛵🪖' : '🛵❗', fixed.hz_scooter)}
        ${hzBadge('hz_help', 648, 206, '遇危險求助', fixed.hz_help ? '🏪❤️' : '🆘❓', fixed.hz_help)}

        <!-- 寶箱與密碼鎖 -->
        ${chestSvg(722, 392, roomReady, hasKey)}
      </svg>
    `;
  }

  // =========================================================
  // 第三關：祕密檔案室
  // =========================================================
  function renderRoom3(state) {
    const tasksDone = state.completedTasks;
    const roomReady = Boolean(tasksDone.r3_t1 && tasksDone.r3_t2 && tasksDone.r3_t3 && tasksDone.r3_t4);
    const hasKey = Boolean(state.collectedKeys.blue);

    return `
      <svg viewBox="0 0 800 470" xmlns="http://www.w3.org/2000/svg">
        ${SVG_DEFS}
        <rect width="800" height="312" fill="#e5eef7"/>
        <rect x="0" y="312" width="800" height="158" fill="url(#floorWood)"/>
        <line x1="0" y1="312" x2="800" y2="312" stroke="#ffffff" stroke-width="5"/>

        <g transform="translate(275, 22)" filter="url(#paperSoft)">
          <rect x="0" y="0" width="250" height="44" rx="14" fill="#ffffff" stroke="#7aaede" stroke-width="3"/>
          <text x="125" y="29" text-anchor="middle" fill="#185282" font-size="19" font-weight="900">🔐 祕密檔案室</text>
        </g>

        <!-- 檔案桌與隱私保護箱（任務一） -->
        <g class="hotspot ${tasksDone.r3_t1 ? 'collected' : ''}" data-hotspot="p_cabinet" transform="translate(135, 250)" filter="url(#paperShadow)">
          <rect x="-78" y="-38" width="156" height="86" rx="14" fill="#d3e6f7" stroke="#ffffff" stroke-width="3.5"/>
          <rect x="-54" y="-22" width="108" height="46" rx="10" fill="#3b8fd8" stroke="#ffffff" stroke-width="2.5"/>
          <text x="0" y="7" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="900">🔒 隱私保護箱</text>
          ${statusTag(0, 62, '隱私保護箱', tasksDone.r3_t1)}
        </g>

        <!-- 電腦（任務二：陌生網站） -->
        <g class="hotspot ${tasksDone.r3_t2 ? 'collected' : ''}" data-hotspot="p_computer" transform="translate(338, 222)" filter="url(#paperShadow)">
          <rect x="-66" y="-56" width="132" height="84" rx="10" fill="#3a4c57" stroke="#ffffff" stroke-width="3.5"/>
          <rect x="-56" y="-46" width="112" height="64" rx="6" fill="#fff7e2"/>
          <text x="0" y="-20" text-anchor="middle" fill="#c62828" font-size="12" font-weight="900">⚠️ 不明網站</text>
          <text x="0" y="0" text-anchor="middle" fill="#333" font-size="11" font-weight="700">請輸入姓名電話</text>
          <rect x="-14" y="28" width="28" height="18" fill="#9fb0ba"/>
          <rect x="-40" y="46" width="80" height="10" rx="5" fill="#9fb0ba" stroke="#ffffff" stroke-width="2"/>
          ${statusTag(0, 74, '電腦不明網站', tasksDone.r3_t2)}
        </g>

        <!-- 關閉的房門與書包筆記（任務三） -->
        <g class="hotspot ${tasksDone.r3_t3 ? 'collected' : ''}" data-hotspot="p_door" transform="translate(545, 195)" filter="url(#paperShadow)">
          <rect x="-56" y="-102" width="112" height="205" rx="10" fill="#a87654" stroke="#ffffff" stroke-width="4"/>
          <rect x="-38" y="-70" width="76" height="52" rx="6" fill="#fffbe6" stroke="#7d5235" stroke-width="2"/>
          <text x="0" y="-50" text-anchor="middle" fill="#4e342e" font-size="11" font-weight="900">用功中</text>
          <text x="0" y="-32" text-anchor="middle" fill="#2e7d32" font-size="11" font-weight="900">有事請敲門</text>
          <circle cx="38" cy="14" r="7" fill="#ffd966"/>
          <!-- 旁邊私人書包 -->
          <rect x="-82" y="44" width="48" height="56" rx="12" fill="#f0826d" stroke="#ffffff" stroke-width="3"/>
          <text x="-58" y="78" text-anchor="middle" font-size="22">🎒</text>
          ${statusTag(0, 120, '房門與書包筆記', tasksDone.r3_t3)}
        </g>

        <!-- 門口陌生人禮物（任務四） -->
        <g class="hotspot ${tasksDone.r3_t4 ? 'collected' : ''}" data-hotspot="p_stranger" transform="translate(705, 180)" filter="url(#paperShadow)">
          <rect x="-54" y="-58" width="108" height="104" rx="14" fill="#fff4e3" stroke="#ffffff" stroke-width="3.5"/>
          <text x="0" y="-12" text-anchor="middle" font-size="30">🎁</text>
          <text x="0" y="18" text-anchor="middle" fill="#8b4200" font-size="11.5" font-weight="900">陌生人問電話</text>
          ${statusTag(0, 62, '陌生人禮物', tasksDone.r3_t4)}
        </g>

        <!-- 誘惑機關：未上鎖的私人日記 -->
        <g class="hotspot hotspot-pulse" data-hotspot="p_diary" transform="translate(345, 390)" filter="url(#paperShadow)">
          <rect x="-62" y="-32" width="124" height="62" rx="10" fill="#fce4ec" stroke="#f06292" stroke-width="3"/>
          <rect x="-52" y="-24" width="104" height="46" rx="6" fill="#fff9fb"/>
          <text x="0" y="-4" text-anchor="middle" fill="#ad1457" font-size="13" font-weight="900">📕 未上鎖日記</text>
          <text x="0" y="14" text-anchor="middle" fill="#c2185b" font-size="10.5" font-weight="700">輕輕一碰就會打開…</text>
        </g>

        <!-- 寶箱與密碼鎖 -->
        ${chestSvg(712, 378, roomReady, hasKey)}
      </svg>
    `;
  }

  // =========================================================
  // 第四關：公平運動場
  // =========================================================
  function renderRoom4(state) {
    const tasksDone = state.completedTasks;
    const roomReady = Boolean(tasksDone.r4_t1 && tasksDone.r4_t2 && tasksDone.r4_t3 && tasksDone.r4_t4);
    const hasKey = Boolean(state.collectedKeys.purple);

    return `
      <svg viewBox="0 0 800 470" xmlns="http://www.w3.org/2000/svg">
        ${SVG_DEFS}
        <rect width="800" height="235" fill="url(#skyDay)"/>
        <rect x="0" y="235" width="800" height="235" fill="#9cd4a7"/>
        <!-- 操場紅跑道 -->
        <path d="M-20 355 Q400 285 820 355 L820 435 Q400 365 -20 435 Z" fill="#eb8a73" stroke="#ffffff" stroke-width="4"/>
        <path d="M-20 395 Q400 325 820 395" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="10 8"/>

        <!-- 運動會黑板 -->
        <g transform="translate(245, 22)" filter="url(#paperShadow)">
          <rect x="0" y="0" width="310" height="84" rx="12" fill="#2e6f52" stroke="#c89a64" stroke-width="6"/>
          <text x="155" y="28" text-anchor="middle" fill="#ffe082" font-size="16" font-weight="900">🏃 運動會競賽項目</text>
          <text x="155" y="52" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">400公尺接力・100公尺短跑・立定跳遠</text>
          <text x="155" y="72" text-anchor="middle" fill="#c8f2d8" font-size="12" font-weight="700">班級趣味競賽（歡迎大家一起參加！）</text>
        </g>

        <!-- 任務一：坐輪椅的小文 -->
        <g class="hotspot ${tasksDone.r4_t1 ? 'collected' : ''}" data-hotspot="eq_xiaowen" transform="translate(128, 232)" filter="url(#paperShadow)">
          <rect x="-66" y="-58" width="132" height="106" rx="16" fill="#fffdf6" stroke="#9b6dd6" stroke-width="3.5"/>
          <text x="0" y="-6" text-anchor="middle" font-size="38">🧑‍🦽</text>
          <text x="0" y="26" text-anchor="middle" fill="#4a2b7a" font-size="13" font-weight="900">想參加運動會的小文</text>
          ${statusTag(0, 62, '協助小文', tasksDone.r4_t1)}
        </g>

        <!-- 任務二：學習速度較慢的同學 -->
        <g class="hotspot ${tasksDone.r4_t2 ? 'collected' : ''}" data-hotspot="eq_slow" transform="translate(310, 224)" filter="url(#paperShadow)">
          <rect x="-66" y="-54" width="132" height="102" rx="16" fill="#fffdf6" stroke="#9b6dd6" stroke-width="3.5"/>
          <text x="0" y="-6" text-anchor="middle" font-size="34">👧🏻📝</text>
          <text x="0" y="26" text-anchor="middle" fill="#4a2b7a" font-size="13" font-weight="900">慢慢思考的同學</text>
          ${statusTag(0, 62, '互相協助', tasksDone.r4_t2)}
        </g>

        <!-- 任務三：不同運動喜好的同學 -->
        <g class="hotspot ${tasksDone.r4_t3 ? 'collected' : ''}" data-hotspot="eq_hobby" transform="translate(495, 224)" filter="url(#paperShadow)">
          <rect x="-66" y="-54" width="132" height="102" rx="16" fill="#fffdf6" stroke="#9b6dd6" stroke-width="3.5"/>
          <text x="0" y="-6" text-anchor="middle" font-size="34">🏀🩰</text>
          <text x="0" y="26" text-anchor="middle" fill="#4a2b7a" font-size="13" font-weight="900">籃球與芭蕾舞區</text>
          ${statusTag(0, 62, '尊重喜好', tasksDone.r4_t3)}
        </g>

        <!-- 任務四：不同家庭的飲食習慣 -->
        <g class="hotspot ${tasksDone.r4_t4 ? 'collected' : ''}" data-hotspot="eq_food" transform="translate(675, 232)" filter="url(#paperShadow)">
          <rect x="-66" y="-58" width="132" height="106" rx="16" fill="#fffdf6" stroke="#9b6dd6" stroke-width="3.5"/>
          <text x="0" y="-6" text-anchor="middle" font-size="32">🥖🍢</text>
          <text x="0" y="26" text-anchor="middle" fill="#4a2b7a" font-size="13" font-weight="900">麵包牛肉＆印尼沙嗲</text>
          ${statusTag(0, 62, '尊重飲食', tasksDone.r4_t4)}
        </g>

        <!-- 寶箱與密碼鎖 -->
        ${chestSvg(712, 386, roomReady, hasKey)}
      </svg>
    `;
  }

  // =========================================================
  // 第五關：友善救援中心
  // =========================================================
  function renderRoom5(state) {
    const tasksDone = state.completedTasks;
    const roomReady = Boolean(tasksDone.r5_t1 && tasksDone.r5_t2 && tasksDone.r5_t3 && tasksDone.r5_t4);
    const hasKey = Boolean(state.collectedKeys.red);

    return `
      <svg viewBox="0 0 800 470" xmlns="http://www.w3.org/2000/svg">
        ${SVG_DEFS}
        <rect width="800" height="312" fill="#fbeee9"/>
        <rect x="0" y="312" width="800" height="158" fill="url(#floorWood)"/>
        <line x1="0" y1="312" x2="800" y2="312" stroke="#ffffff" stroke-width="5"/>

        <g transform="translate(265, 22)" filter="url(#paperSoft)">
          <rect x="0" y="0" width="270" height="44" rx="14" fill="#ffffff" stroke="#e57373" stroke-width="3"/>
          <text x="135" y="29" text-anchor="middle" fill="#a82626" font-size="19" font-weight="900">🤝 友善救援中心</text>
        </g>

        <!-- 事件線索板（任務一） -->
        <g class="hotspot ${tasksDone.r5_t1 ? 'collected' : ''}" data-hotspot="fr_board" transform="translate(148, 178)" filter="url(#paperShadow)">
          <rect x="-86" y="-68" width="172" height="128" rx="14" fill="#fffdf8" stroke="#c98e64" stroke-width="5"/>
          <text x="0" y="-36" text-anchor="middle" fill="#8e2c24" font-size="14" font-weight="900">📌 事件線索板</text>
          <rect x="-66" y="-22" width="58" height="28" rx="6" fill="#ffebee"/>
          <rect x="8" y="-22" width="58" height="28" rx="6" fill="#e3f2fd"/>
          <rect x="-66" y="14" width="58" height="28" rx="6" fill="#fff3e0"/>
          <rect x="8" y="14" width="58" height="28" rx="6" fill="#f3e5f5"/>
          <text x="-37" y="-4" text-anchor="middle" font-size="11" font-weight="800">言語</text>
          <text x="37" y="-4" text-anchor="middle" font-size="11" font-weight="800">關係</text>
          <text x="-37" y="32" text-anchor="middle" font-size="11" font-weight="800">肢體</text>
          <text x="37" y="32" text-anchor="middle" font-size="11" font-weight="800">網路</text>
          ${statusTag(0, 76, '霸凌類型配對', tasksDone.r5_t1)}
        </g>

        <!-- 求助信箱與教師辦公室（任務二） -->
        <g class="hotspot ${tasksDone.r5_t2 ? 'collected' : ''}" data-hotspot="fr_mailbox" transform="translate(362, 186)" filter="url(#paperShadow)">
          <rect x="-74" y="-76" width="148" height="142" rx="14" fill="#e8f5e9" stroke="#ffffff" stroke-width="4"/>
          <rect x="-46" y="-58" width="92" height="26" rx="6" fill="#2e7d32"/>
          <text x="0" y="-41" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">教師辦公室</text>
          <rect x="-32" y="-12" width="64" height="58" rx="8" fill="#66bb6a" stroke="#ffffff" stroke-width="2.5"/>
          <text x="0" y="16" text-anchor="middle" font-size="22">📮</text>
          <text x="0" y="36" text-anchor="middle" fill="#1b5e20" font-size="11" font-weight="900">學生申訴信箱</text>
          ${statusTag(0, 82, '安全求助順序', tasksDone.r5_t2)}
        </g>

        <!-- 芳芳與亨利對話卡（任務三） -->
        <g class="hotspot ${tasksDone.r5_t3 ? 'collected' : ''}" data-hotspot="fr_story" transform="translate(585, 178)" filter="url(#paperShadow)">
          <rect x="-86" y="-68" width="172" height="128" rx="16" fill="#fffdf6" stroke="#f08a6c" stroke-width="3.5"/>
          <text x="-30" y="-6" text-anchor="middle" font-size="34">👧🏻</text>
          <text x="30" y="-6" text-anchor="middle" font-size="34">👦🏼</text>
          <text x="0" y="22" text-anchor="middle" fill="#6b3410" font-size="12" font-weight="900">芳芳與亨利的故事</text>
          <text x="0" y="40" text-anchor="middle" fill="#b71c1c" font-size="11" font-weight="700">觀察亨利的表情與感受</text>
          ${statusTag(0, 76, '品德故事屋', tasksDone.r5_t3)}
        </g>

        <!-- 友善行動盾牌牆（任務四） -->
        <g class="hotspot ${tasksDone.r5_t4 ? 'collected' : ''}" data-hotspot="fr_bystander" transform="translate(275, 385)" filter="url(#paperShadow)">
          <rect x="-92" y="-36" width="184" height="72" rx="16" fill="#ffffff" stroke="#42a5f5" stroke-width="3.5"/>
          <text x="0" y="-4" text-anchor="middle" font-size="24">🛡️🤝</text>
          <text x="0" y="20" text-anchor="middle" fill="#1565c0" font-size="13" font-weight="900">旁觀者的友善行動盾牌</text>
          ${statusTag(0, 48, '友善行動牆', tasksDone.r5_t4)}
        </g>

        <!-- 寶箱與密碼鎖 -->
        ${chestSvg(712, 382, roomReady, hasKey)}
      </svg>
    `;
  }

  // =========================================================
  // 最終關卡：快樂童年之門
  // =========================================================
  function renderFinalGate(state) {
    const matched = state.gateMatches || {};
    const slots = [
      { keyId: 'green', x: 165, y: 175, color: '#43a047', label: '健康' },
      { keyId: 'yellow', x: 282, y: 120, color: '#f9a825', label: '安全' },
      { keyId: 'blue', x: 400, y: 92, color: '#1e88e5', label: '隱私' },
      { keyId: 'purple', x: 518, y: 120, color: '#8e24aa', label: '平等' },
      { keyId: 'red', x: 635, y: 175, color: '#e53935', label: '尊重' },
    ];

    const allMatched = slots.every((s) => matched[s.keyId]);

    return `
      <svg viewBox="0 0 800 470" xmlns="http://www.w3.org/2000/svg">
        ${SVG_DEFS}
        <rect width="800" height="470" fill="url(#skyDay)"/>
        <path d="M0 355 Q400 310 800 355 L800 470 L0 470 Z" fill="#a2d9b1" stroke="#ffffff" stroke-width="4"/>

        <!-- 神祕大門 -->
        <g transform="translate(400, 268)" filter="url(#paperShadow)">
          <path d="M-190 135 L-190 -75 Q0 -215 190 -75 L190 135 Z" fill="#f6ead4" stroke="#ffffff" stroke-width="6"/>
          <path d="M-160 135 L-160 -62 Q0 -180 160 -62 L160 135 Z" fill="${allMatched ? '#fff5c4' : '#8e6b4f'}" stroke="#ffffff" stroke-width="4"/>
          <line x1="0" y1="-120" x2="0" y2="135" stroke="#fff7e2" stroke-width="4"/>
          <text x="0" y="20" text-anchor="middle" fill="#fffdf6" font-size="22" font-weight="900">
            ${allMatched ? '✨ 大門正在開啟 ✨' : '🚪 快樂童年之門'}
          </text>
          <text x="0" y="54" text-anchor="middle" fill="#ffe9b3" font-size="14" font-weight="700">
            請將五把鑰匙放進右側正確的概念鑰匙孔
          </text>
        </g>

        <!-- 五個彩色鑰匙孔 -->
        ${slots
          .map((s) => {
            const isOn = Boolean(matched[s.keyId]);
            return `
              <g class="hotspot ${isOn ? '' : 'hotspot-pulse'}" data-gate-slot="${s.keyId}" transform="translate(${s.x}, ${s.y})" filter="${isOn ? 'url(#glowKey)' : 'url(#paperShadow)'}">
                <circle cx="0" cy="0" r="34" fill="${isOn ? s.color : '#ffffff'}" stroke="${s.color}" stroke-width="5"/>
                <text x="0" y="7" text-anchor="middle" font-size="24">${isOn ? '🗝️' : '🔒'}</text>
                <rect x="-32" y="40" width="64" height="22" rx="11" fill="${s.color}" stroke="#ffffff" stroke-width="2"/>
                <text x="0" y="55" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">${s.label}</text>
              </g>
            `;
          })
          .join('')}
      </svg>
    `;
  }

  // =========================================================
  // 通關快樂校園場景（獨立 defs ID）
  // =========================================================
  function renderHappyCampusVictory() {
    return `
      <svg viewBox="0 0 860 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="陽光充足、同學友善相處的快樂校園">
        <defs>
          <filter id="vicPaperShadow" x="-15%" y="-15%" width="140%" height="145%">
            <feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#354448" flood-opacity="0.22"/>
          </filter>
          <filter id="vicPaperSoft" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#354448" flood-opacity="0.16"/>
          </filter>
          <filter id="vicGlowKey" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="vicSkyDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#bde4f9"/>
            <stop offset="100%" stop-color="#eaf7fd"/>
          </linearGradient>
        </defs>
        <rect width="860" height="320" fill="url(#vicSkyDay)"/>
        <circle cx="775" cy="62" r="42" fill="#ffe066" stroke="#ffffff" stroke-width="5" filter="url(#vicGlowKey)"/>
        <!-- 雲朵與彩虹 -->
        <path d="M90 190 Q430 -25 770 190" fill="none" stroke="#ff9aa2" stroke-width="10" opacity="0.55"/>
        <path d="M105 198 Q430 -8 755 198" fill="none" stroke="#ffdac1" stroke-width="10" opacity="0.55"/>
        <path d="M120 206 Q430 8 740 206" fill="none" stroke="#b5ead7" stroke-width="10" opacity="0.55"/>

        <!-- 校園草地 -->
        <path d="M0 215 Q430 175 860 215 L860 320 L0 320 Z" fill="#9bd8aa" stroke="#ffffff" stroke-width="4"/>

        <!-- 開啟的快樂童年大門 -->
        <g transform="translate(430, 165)" filter="url(#vicPaperShadow)">
          <path d="M-90 65 L-90 -45 Q0 -110 90 -45 L90 65 Z" fill="#fff8e3" stroke="#ffffff" stroke-width="5"/>
          <path d="M-68 65 L-68 -36 Q0 -88 68 -36 L68 65 Z" fill="#ffe89e" stroke="#ffffff" stroke-width="3"/>
          <text x="0" y="-12" text-anchor="middle" fill="#9a5c00" font-size="14" font-weight="900">★ 快樂童年之門 ★</text>
          <text x="0" y="18" text-anchor="middle" font-size="24">☀️🏫🌳</text>
        </g>

        <!-- 友善相處的同學們（小文、芳芳、亨利、琪琪、嘉家） -->
        <g transform="translate(155, 248)" filter="url(#vicPaperSoft)">
          <rect x="-78" y="-36" width="156" height="62" rx="16" fill="#ffffff" stroke="#81c784" stroke-width="3"/>
          <text x="0" y="-2" text-anchor="middle" font-size="28">🧑‍🦽⚽👧🏻</text>
          <text x="0" y="18" text-anchor="middle" fill="#1b5e20" font-size="12" font-weight="800">一起參加趣味競賽！</text>
        </g>

        <g transform="translate(430, 266)" filter="url(#vicPaperSoft)">
          <rect x="-86" y="-30" width="172" height="54" rx="16" fill="#ffffff" stroke="#ffb74d" stroke-width="3"/>
          <text x="0" y="-2" text-anchor="middle" font-size="24">🗝️💚💛💙💜❤️</text>
          <text x="0" y="17" text-anchor="middle" fill="#7c4700" font-size="12" font-weight="800">五把守護鑰匙閃閃發亮</text>
        </g>

        <g transform="translate(705, 248)" filter="url(#vicPaperSoft)">
          <rect x="-78" y="-36" width="156" height="62" rx="16" fill="#ffffff" stroke="#64b5f6" stroke-width="3"/>
          <text x="0" y="-2" text-anchor="middle" font-size="28">👧🏻🤝👦🏼</text>
          <text x="0" y="18" text-anchor="middle" fill="#0d47a1" font-size="12" font-weight="800">芳芳、亨利與大家開心微笑</text>
        </g>
      </svg>
    `;
  }

  global.GameScenes = {
    renderHomeDiorama,
    renderRoom1,
    renderRoom2,
    renderRoom3,
    renderRoom4,
    renderRoom5,
    renderFinalGate,
    renderHappyCampusVictory,
  };
})(window);
