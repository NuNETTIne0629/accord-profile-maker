(function () {
  'use strict';

  /* ---------- 진영 ---------- */
  // code: 카드 상단 "대상 CODE-0000" 및 문양에 들어가는 표기
  // rows: 카드 정보 칸 (k, 라벨)
  // introKey/introLabel: 소개글 오른쪽 위 둘째 줄에 들어가는 값
  var COMMON_ROWS = [['gender', '성별'], ['age', '나이'], ['height', '키'], ['nation', '국적']];
  var FACTIONS = {
    RF:       { code: 'RF',       full: 'RECLAMATION FORCE',   tag: 'SWORN, NOT SIGNED',  motto: 'WE HOLD THE LINE.',        introKey: 'rank', introLabel: '계급',
                rows: [['nameEn', '콜사인'], ['rank', '계급'], ['role', '직책']], unit: true },
    BFS:      { code: 'BFS',      full: 'BLACK FLAG SECURITY', tag: 'SIGNED, NOT SWORN',  motto: 'WE DELIVER.',              introKey: 'rank', introLabel: '등급',
                rows: [['nameEn', '코드네임'], ['rank', '계약등급']] },
    BURST:    { code: 'Burst',    full: 'BURST',               tag: 'DOOM IS A VERDICT.', motto: 'WE BREAK THE RESISTANCE.', introKey: 'role', introLabel: '역할',
                rows: [['nameEn', '세례명'], ['role', '직책']] },
    WRECKERS: { code: 'WRECKERS', full: 'WRECKERS',            tag: '',                   motto: '',                         introKey: 'role', introLabel: '직책',
                rows: [['nameEn', '이름'], ['role', '직책']] },
    NONE:     { code: '무소속',    full: 'UNAFFILIATED',        tag: '',                   motto: '',                         introKey: 'role', introLabel: '직책',
                rows: [['nameEn', '이름']] }
  };
  var GRADES = ['E', 'D', 'C', 'B', 'A', 'S'];
  var NPC_DEFAULT = 'https://acprofile.naru.pub/#49b6e4347d76f487~project-7145588395314163373-default-rtdb.firebaseio.com';

  /* ---------- 입력 항목 ---------- */
  // 같은 k를 쓰는 칸은 두 탭에서 함께 바뀜
  var F = {
    faction: { label: '진영', type: 'select', opts: [['RF', 'RF · 국토수복군'], ['BFS', 'BFS · Black Flag Security'], ['BURST', 'Burst'], ['WRECKERS', 'WRECKERS'], ['NONE', '무소속']], def: 'RF' },
    idNo: { label: '기록 번호 (4자리)', ph: '0000', help: '"대상 RF-0000"에 들어가요. 숫자를 바꾸면 회로·지문 무늬도 바뀌어요.' },
    nameEn: { label: '콜사인', ph: '예: CALLSIGN-1', help: '소개글에서는 한 글자씩 색 스티커로 붙어요. 대문자, 8~10자 이내 추천.' },
    rank: { label: '계급', ph: '예: 준위' },
    role: { label: '직책', ph: '예: 저격수 / 비우면 —' },
    unit: { label: '소속 부대', ph: '예: 정밀사격대(SHRIKE)', help: '문양 아래와 "RF / 부대" 칸에 들어가요.' },
    gender: { label: '성별', ph: '남성' },
    age: { label: '나이', ph: '24' },
    height: { label: '키', ph: '172' },
    weight: { label: '몸무게', ph: '60' },
    nation: { label: '국적', ph: '국적' },
    affil: { label: '소속 (부대)', ph: '예: RF · 부대명' },
    affilSub: { label: '소속 보충 설명', ph: '예: 입대 ○년차, 직책' },
    abilityType: { label: '능력 분류 표기', ph: '[O]', def: '[O]', help: 'ABILITY 옆 괄호 표기' },
    abilityGrade: { label: '이능력 등급', type: 'select', opts: [['', '없음 (비이능력자)'], ['E', 'E'], ['D', 'D'], ['C', 'C'], ['B', 'B'], ['A', 'A'], ['S', 'S']], def: '', help: '없음이면 카드에 등급 대신 바코드가 들어가요.' },
    abilityName: { label: '능력 이름', ph: '예: 능력명 (English Name)' },
    abilityDesc: { label: '능력 설명', type: 'textarea', ph: '능력을 한두 문장으로' },
    abilityDetail: { label: '한계 · 부작용 (인물 카드용)', type: 'textarea', ph: '한계\n어떤 조건에서만 유지된다.\n\n부작용\n사용 후 어떤 대가가 따른다.', help: '인물 카드의 이능력 칸에만 들어가요. 자유 형식, 줄바꿈 그대로.' },
    like: { label: '♥ 좋아하는 것', ph: '예: 무엇 · 무엇 · 무엇', help: '가운뎃점(·)으로 구분하면 깔끔해요.' },
    hate: { label: '✕ 싫어하는 것', ph: '예: 무엇 · 무엇 · 무엇' },
    quote: { label: '대사', type: 'textarea', ph: '"캐릭터의 대표 대사\n줄바꿈은 그대로 들어가요\n*강조할 부분*은 별표로 감싸기"', help: '*별표*로 감싼 부분에 동그라미 강조가 들어가요. 2~3줄 추천.' },
    summary1: { label: '성격 요약 1줄', ph: '큰 글씨 첫 줄 (짧게)' },
    summary1Indent: { label: '1줄 들여쓰기', type: 'range', min: 0, max: 50, step: 1, def: 20, unit: '%' },
    summary2: { label: '성격 요약 2줄', ph: '큰 글씨 둘째 줄' },
    personality: { label: '기록 · 성격 본문', type: 'textarea', tall: true, ph: '성격·외모·배경 등 자유롭게. 줄바꿈 그대로 반영돼요.', help: '인물 카드의 "> 기록"과 소개글의 성격 본문에 같이 들어가요.' },
    keywords: { label: '키워드', ph: '예: 군인, 저격수, 통제벽', help: '쉼표로 구분. #은 자동으로 붙어요.' },
    motto: { label: '표어', ph: '비워두면 진영 표어 자동', help: 'RF: WE HOLD THE LINE. / BFS: WE DELIVER. / Burst: WE BREAK THE RESISTANCE.' },
    dead: { label: '사망 처리 (死亡 도장)', type: 'check', def: false },
    theme: { label: '화면 테마', type: 'select', opts: [['light', '밝은 테마'], ['dark', '어두운 테마']], def: 'light' },

    photo: { label: '캐릭터 사진', type: 'file', help: '정사각형으로 잘려 들어가요.' },
    photoX: { label: '좌우 위치', type: 'range', min: 0, max: 100, step: 1, def: 50, unit: '%' },
    photoY: { label: '상하 위치', type: 'range', min: 0, max: 100, step: 1, def: 0, unit: '%' },
    photoZoom: { label: '확대', type: 'range', min: 100, max: 250, step: 1, def: 100, unit: '%' },

    cutout: { label: '누끼(배경 투명) 이미지', type: 'file', help: '배경을 지운 PNG. 이미지 저장에 쓰여요.' },
    cutoutRight: { label: '좌우 위치', type: 'range', min: -40, max: 40, step: 1, def: -4, unit: '%' },
    cutoutTop: { label: '상하 위치', type: 'range', min: -10, max: 40, step: 1, def: 9, unit: '%' },
    cutoutH: { label: '크기 (높이)', type: 'range', min: 40, max: 130, step: 1, def: 90, unit: '%' },
    likeX: { label: '♥ LIKE 좌우', type: 'range', min: 0, max: 78, step: 0.5, def: 30.3, unit: '%' },
    likeY: { label: '♥ LIKE 상하', type: 'range', min: 0, max: 90, step: 0.5, def: 10, unit: '%' },
    hateX: { label: '✕ HATE 좌우', type: 'range', min: 0, max: 73, step: 0.5, def: 4.7, unit: '%' },
    hateY: { label: '✕ HATE 상하', type: 'range', min: 0, max: 90, step: 0.5, def: 58, unit: '%' },
    topLeft: { label: '왼쪽 위 작은 글씨', type: 'textarea', def: 'THE ACCORD\nPERSONNEL FILE', ph: 'THE ACCORD\nPERSONNEL FILE', small: true },
    nick1: { label: '별명 첫 줄', ph: '흰 글씨 큰 별명' },
    nick2: { label: '별명 둘째 줄', ph: '종이 띠 위 별명' },
    nickStrike: { label: '취소선 별명', ph: '줄 그어진 별명' },
    secret: { label: '과거 · 비밀설정', type: 'textarea', tall: true, ph: '첫 덩어리: 제목\n\n둘째 덩어리: 비밀 내용 1\n\n셋째 덩어리: 비밀 내용 2', help: '빈 줄 하나로 덩어리를 나눠요 (최대 5개). 덩어리마다 검게 가려지고, 누르면 열려요.' },
    npcUrl: { label: '"ACCORD 인물들" 버튼 링크', type: 'url', def: NPC_DEFAULT, ph: NPC_DEFAULT },
    playlist: { label: '플레이리스트', type: 'textarea', ph: '가수 - 곡 제목 | https://youtu.be/...\n가수 - 곡 제목 | https://youtu.be/...', help: '한 줄에 한 곡, "제목 | 링크" 형식. 최대 6곡.' }
  };

  var COMMON_TOP = ['faction', 'nameEn', ['row', 'rank', 'role']];
  var CARD_FORM = [
    ['h', '사진'], 'photo', ['row', 'photoX', 'photoY'], 'photoZoom', 'dead',
    ['h', '기본 정보']].concat(COMMON_TOP, ['unit', 'idNo',
    ['row4', 'gender', 'age', 'height', 'nation'],
    ['h', '이능력'], 'abilityGrade', 'abilityName', 'abilityDesc', 'abilityDetail',
    ['h', '기록'], 'personality',
    ['h', '표시'], 'theme'
  ]);
  var INTRO_FORM = [
    ['h', '위: 콜라주'], 'cutout', 'topLeft'].concat(COMMON_TOP, [
    ['row', 'nick1', 'nick2'], 'nickStrike',
    'like', ['row', 'likeX', 'likeY'], 'hate', ['row', 'hateX', 'hateY'], 'quote',
    ['h', '00 · DATA'], ['row4', 'age', 'gender', 'height', 'weight'], 'affil', 'affilSub',
    ['row', 'abilityName', 'abilityGrade'], 'abilityType', 'abilityDesc',
    ['h', '01 · PERSONALITY'], 'summary1', 'summary1Indent', 'summary2', 'personality', 'keywords',
    ['h', '02 · 과거/비밀설정'], 'secret',
    ['h', '03 · SUB NPC  ·  04 · PLAYLIST'], 'npcUrl', 'playlist',
    ['h', '맨 아래'], 'motto'
  ]);

  // 진영에 따라 숨기는 칸
  function hidden(k, form) {
    var f = fac();
    if (form === 'card') {
      if (k === 'rank' || k === 'role') return !f.rows.some(function (r) { return r[0] === k; });
      if (k === 'unit') return !f.unit;
    } else if (k === 'rank' || k === 'role') return f.introKey !== k;
    return false;
  }
  function label(k, form) {
    var f = fac();
    if (form === 'card') {
      var r = f.rows.filter(function (r) { return r[0] === k; })[0];
      if (r) return r[1];
    } else {
      if (k === f.introKey) return f.introLabel + ' (오른쪽 위 둘째 줄)';
      if (k === 'nameEn') return '이름 스티커 (영문 콜사인)';
    }
    return F[k].label;
  }

  /* ---------- 상태 ---------- */
  var KEY = 'accord-maker-v1';
  var state = {};
  Object.keys(F).forEach(function (k) { if (F[k].def !== undefined) state[k] = F[k].def; });
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    Object.keys(saved).forEach(function (k) { if (k in F) state[k] = saved[k]; });
  } catch (e) {}

  function newId() { return String(Math.floor(Math.random() * 10000)).padStart(4, '0'); }
  if (!state.idNo) state.idNo = newId();

  var saveTimer;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch (e) { // 용량 초과 시 이미지 빼고 저장
        var s = Object.assign({}, state); delete s.photo; delete s.cutout;
        try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e2) {}
      }
    }, 300);
  }

  /* ---------- 유틸 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function nl(s) { return esc(s).replace(/\r?\n/g, '<br>'); }
  function has(k) { return state[k] != null && String(state[k]).trim() !== ''; }
  function val(k) { return String(state[k] == null ? '' : state[k]).trim(); }
  function num(k) { var n = parseFloat(state[k]); return isNaN(n) ? F[k].def : n; }
  function fac() { return FACTIONS[state.faction] || FACTIONS.RF; }
  function safeUrl(u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : ''; }
  function emph(s) { // *강조* → 동그라미
    return nl(s).replace(/\*([^*]+)\*/g, '<span class="ol">$1</span>');
  }
  // 값이 있으면 값, 없으면 안내 문구 (preview 모드에서는 점선 표시)
  function P(mode, k, guide, fmt) {
    if (has(k)) return (fmt || esc)(val(k));
    return mode === 'code' ? esc(guide) : '<span class="phd">' + esc(guide) + '</span>';
  }
  function keywords() {
    return val('keywords').split(/[,，\n]+/).map(function (s) { return s.trim(); }).filter(Boolean)
      .map(function (s) { return s.charAt(0) === '#' ? s : '#' + s; });
  }
  function letters(mode) {
    var chars = Array.from(val('nameEn').replace(/\s+/g, ''));
    if (!chars.length) {
      var g = Array.from('NAME');
      return g.map(function (c) { return mode === 'code' ? '<span>' + c + '</span>' : '<span class="phd">' + c + '</span>'; }).join('');
    }
    return chars.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
  }

  /* ---------- 인물 카드 (acprofile 상세페이지 형식) ---------- */
  function rng(seedStr) {
    var h = 1779033703 ^ seedStr.length;
    for (var i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    var a = h >>> 0;
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function circuitSvg(r) {
    var s = '<svg class="circ" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="currentColor" stroke-width="1" opacity=".55">';
    function ri(a, b) { return a + Math.floor(r() * (b - a + 1)); }
    for (var n = 0; n < 22; n++) {
      var x = ri(1, 19) * 10, y = ri(1, 19) * 10, d = 'M' + x + ' ' + y, horiz = r() < 0.5;
      for (var k = 0; k < 4; k++) {
        var step = (r() < 0.5 ? -1 : 1) * ri(2, 6) * 10;
        if (horiz) x += step; else y += step;
        horiz = !horiz; d += ' L' + x + ' ' + y;
      }
      s += '<path d="' + d + '"></path><rect x="' + (x - 2) + '" y="' + (y - 2) + '" width="4" height="4" fill="currentColor"></rect>';
    }
    for (var m = 0; m < 6; m++) s += '<rect x="' + ri(4, 16) * 10 + '" y="' + ri(4, 16) * 10 + '" width="' + ri(2, 4) * 10 + '" height="' + ri(1, 2) * 10 + '"></rect>';
    return s + '</g></svg>';
  }
  function fingerprintSvg(r) {
    var s = '<svg viewBox="0 0 100 120"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">';
    for (var i = 0; i < 11; i++) {
      var rx = 7.3 + i * 3.3, ry = 10.3 + i * 4.3, cy = 57.4 - i * 0.6;
      s += '<ellipse cx="50" cy="' + cy.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" stroke-dasharray="' + (6 + r() * 14).toFixed(1) + ' ' + (2 + r() * 2.2).toFixed(1) + '" stroke-dashoffset="' + (r() * 20).toFixed(1) + '"></ellipse>';
    }
    return s + '</g></svg>';
  }
  function waveSvg(r) {
    var s = '<svg viewBox="0 0 400 84" preserveAspectRatio="none"><g stroke="currentColor" stroke-width=".5" opacity=".35">';
    for (var x = 0; x <= 400; x += 20) s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="84"></line>';
    for (var y = 0; y <= 84; y += 14) s += '<line x1="0" y1="' + y + '" x2="400" y2="' + y + '"></line>';
    s += '</g><g class="wmove">';
    [['a', 19 + r() * 6, 1, 0], ['b', 14 + r() * 4, 2, r() * 6]].forEach(function (w) {
      var amp = w[1], k = w[2], ph = w[3], d = '';
      for (var px = 0; px <= 800; px += 4) {
        var v = 42 + amp * Math.sin((px / 200) * Math.PI * 2 * k + ph) * (w[0] === 'a' ? 1 : 0.6) + (w[0] === 'a' ? 4 * Math.sin(px / 25 * Math.PI) : 0);
        d += (px ? ' L' : 'M') + px + ' ' + v.toFixed(1);
      }
      s += '<path d="' + d + '" class="wv ' + w[0] + '"></path>';
    });
    return s + '</g></svg>';
  }
  function waveNums(r) {
    var lines = [];
    for (var l = 0; l < 3; l++) {
      var g = [];
      for (var i = 0; i < 14; i++) g.push(String(Math.floor(r() * 100000)).padStart(5, '0'));
      lines.push(g.join(' '));
    }
    return lines.join('\n');
  }
  var RGBS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="acd-rgbs" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"></feColorMatrix><feOffset in="r" dx="-1" result="r2"></feOffset><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"></feColorMatrix><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"></feColorMatrix><feOffset in="b" dx="1" result="b2"></feOffset><feBlend in="r2" in2="g" mode="screen" result="rg"></feBlend><feBlend in="rg" in2="b2" mode="screen" result="sp"></feBlend><feComposite in="SourceGraphic" in2="sp" operator="arithmetic" k1="0" k2=".8" k3=".2" k4="0"></feComposite></filter></svg>';

  // mode: 'preview' (빈 칸 안내 표시) | 'export' (빈 칸은 —)
  function buildCard(mode) {
    var f = fac();
    var C = function (k, guide, fmt) {
      if (has(k)) return (fmt || esc)(val(k));
      return mode === 'export' ? '—' : '<span class="phd">' + esc(guide) + '</span>';
    };
    var id = (val('idNo') || '0000');
    var r = rng(f.code + '-' + id);
    var circ = circuitSvg(r), fp = fingerprintSvg(r), wave = waveSvg(r), nums = waveNums(r);
    var dead = !!state.dead;

    var photo = state.photo
      ? '<img class="ph" alt="" src="' + state.photo + '" style="object-position:' + num('photoX') + '% ' + num('photoY') + '%;transform:scale(' + (num('photoZoom') / 100) + ')">'
      : (mode === 'export' ? '' : '<div class="none">캐릭터 사진을<br>올려주세요</div>');

    // 정보 칸: 짝이 안 맞으면 마지막 칸을 넓게, 소속은 항상 넓게
    var items = f.rows.concat(COMMON_ROWS);
    var rows = items.map(function (it, i) {
      var wide = (i === items.length - 1) && (items.length % 2 === 1);
      return '<div class="row' + (wide ? ' wide' : '') + '"><b>' + esc(it[1]) + '</b><span>' + C(it[0], it[1]) + '</span></div>';
    });
    var affil = esc(f.code) + (f.unit ? ' / ' + C('unit', '소속 부대') : '');
    rows.push('<div class="row wide"><b>소속</b><span>' + affil + '</span></div>');

    var g = val('abilityGrade'), gi = GRADES.indexOf(g);
    var sideBottom = gi >= 0
      ? '<div class="abbox"><div><b>이능력 등급</b><div class="g">' + g + '</div><span class="cells">' +
          GRADES.map(function (_, i) { return '<i class="' + (i <= gi ? 'on' : '') + '"></i>'; }).join('') + '</span></div></div>'
      : '<div class="idbox"><div class="bc"></div><div class="no">' + esc(f.code + '-' + id) + '</div><div class="st"><i></i>지문 대조 완료</div></div>';

    var abilityNotes = '';
    if (gi >= 0) {
      var parts = [];
      if (has('abilityName')) parts.push(esc(val('abilityName')));
      if (has('abilityDesc')) parts.push(esc(val('abilityDesc')));
      var body = parts.join('\n');
      if (has('abilityDetail')) body += (body ? '\n\n' : '') + esc(val('abilityDetail'));
      if (!body) body = mode === 'export' ? '—' : '<span class="phd">능력 이름</span>\n<span class="phd">능력 설명</span>\n\n<span class="phd">한계 · 부작용</span>';
      abilityNotes = '<div class="notes"><div class="t">&gt; 이능력 · ' + g + '급</div><div class="pre">' + body + '</div></div>';
    }

    return '' +
      '<div class="acd' + (state.theme === 'dark' ? ' dark' : '') + (mode === 'export' ? ' still' : '') + '">' + RGBS +
      '<div class="mbox pn">' +
        '<div class="bar-h">대상 ' + esc(f.code + '-' + id) + '<span class="sp"></span><span class="ico"></span></div>' +
        '<div class="grid2">' +
          '<div class="cellb"><div class="photo"><div class="pic' + (dead ? ' dead' : '') + '">' + photo + '<i class="tint"></i><i class="hud"><b></b><b></b><b></b><b></b></i>' +
            (dead ? '<span class="stamp"><b>死亡</b></span>' : '') + '</div><span class="dots bar3"><i></i><i></i><i></i></span></div></div>' +
          '<div class="cellb"><div class="emb">' + circ + '<div class="code">' + esc(f.code) + '</div>' +
            (f.unit ? '<div class="unitn">' + C('unit', '소속 부대') + '</div>' : '') + '</div></div>' +
        '</div>' +
        '<div class="mid">' +
          '<div class="side"><div class="fpbox">' + fp + '</div>' + sideBottom + '</div>' +
          '<div class="rows two">' + rows.join('') + '</div>' +
        '</div>' +
        abilityNotes +
        '<div class="notes"><div class="t">&gt; 기록</div><div class="pre">' + C('personality', '성격·배경 등 기록을 적어주세요') + '</div></div>' +
        '<div class="wave">' + wave + '<div class="nums">' + esc(nums) + '</div></div>' +
      '</div></div>';
  }

  /* ---------- 소개글 HTML ---------- */
  var INTRO_CSS = [
    '.ac,.ac *{box-sizing:border-box}',
    '.ac{color:#111216!important;-webkit-text-fill-color:#111216!important}',
    '.ac *{color:inherit!important;-webkit-text-fill-color:currentcolor!important}',
    ".ac{width:100%;max-width:720px;margin:0 auto;overflow:hidden;container-type:inline-size;font-family:Pretendard,'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif;word-break:keep-all;line-height:1.6;-webkit-text-size-adjust:100%;text-size-adjust:100%;color-scheme:only light}",
    '.ac .ci{color:#111216!important}.ac .cp{color:#f2f1ec!important}.ac .cb{color:#1E4FD6!important}.ac .cw{color:#ffffff!important}.ac .ck{color:#0c0c0e!important}',
    ".ac .mo{font-family:'D2Coding','Courier New',monospace}",
    '/* HERO */',
    '.ac .hr{position:relative;width:100%;aspect-ratio:430/550;background:#0c0c0e;background-image:radial-gradient(rgba(255,255,255,.06) 1px,transparent 1.4px);background-size:4px 4px}',
    '.ac .hr>*{position:absolute}',
    '.ac .sl{left:-9.3%;top:0;width:121%;height:100%;background:#1E4FD6;clip-path:polygon(62% 0,100% 0,100% 6%,88% 18%,95% 21%,72% 46%,78% 49%,44% 78%,50% 80%,22% 100%,0 100%,0 92%,14% 78%,8% 75%,36% 52%,30% 49%,58% 24%,52% 21%)}',
    '.ac .ht{left:-2.3%;top:10.5%;width:24%;height:14%;background-color:#f2f1ec;background-image:radial-gradient(#0c0c0e 1.1px,transparent 1.5px);background-size:5px 5px;clip-path:polygon(0 0,100% 0,96% 30%,100% 34%,92% 70%,97% 74%,85% 100%,0 100%)}',
    '.ac .mt{top:2.6%;font-size:8px;letter-spacing:.16em;font-weight:700;line-height:1.6;z-index:6}',
    '.ac .cut{right:-4%;top:9%;height:90%;width:auto;max-width:none;z-index:4}',
    '.ac .mk{z-index:6;font-weight:900;font-size:22px;line-height:.8;letter-spacing:-2px}',
    '.ac .ep{left:3.7%;top:27.5%;z-index:6;line-height:.95}',
    '.ac .ep div{font-size:clamp(34px,10.2cqw,62px);font-weight:900;letter-spacing:-.04em}',
    '.ac .ep .e2{display:inline-block;background:#f2f1ec;padding:0 6px;transform:rotate(-2deg);margin-top:4px}',
    '.ac .sc{z-index:6;background:#f2f1ec;padding:7px 10px;font-size:11.5px;line-height:1.45;clip-path:polygon(0 4%,8% 0,30% 3%,55% 0,80% 4%,100% 0,98% 96%,75% 100%,50% 97%,25% 100%,0 96%)}',
    '.ac .sc.dk{background:#0c0c0e;box-shadow:inset 0 0 0 1.5px #f2f1ec}',
    '.ac .tp{width:56px;height:16px;background:rgba(222,212,180,.7);z-index:7}',
    '.ac .qt{right:2.8%;top:60%;width:50%;text-align:right;font-size:clamp(13px,3.3cqw,19px);line-height:1.5;font-style:italic;font-weight:700;text-shadow:2px 2px 0 #0c0c0e;z-index:6}',
    '.ac .ol{border:2px solid #f2f1ec;border-radius:50%;padding:0 6px}',
    '.ac .nm{left:3%;right:3%;bottom:5.5%;display:flex;flex-wrap:wrap;justify-content:center;gap:2px;z-index:6}',
    '.ac .nm span{display:inline-block;font-weight:900;font-size:clamp(32px,10.2cqw,62px);line-height:1;padding:3px 5px 4px}',
    '.ac .nm span:nth-child(5n+1){background:#f2f1ec;color:#0c0c0e!important;transform:rotate(-4deg)}',
    '.ac .nm span:nth-child(5n+2){background:#0c0c0e;color:#f2f1ec!important;transform:rotate(3deg);box-shadow:inset 0 0 0 2px #f2f1ec}',
    '.ac .nm span:nth-child(5n+3){background:#1E4FD6;color:#f2f1ec!important;transform:rotate(-2deg);box-shadow:inset 0 0 0 2px #f2f1ec}',
    '.ac .nm span:nth-child(5n+4){background:#f2f1ec;color:#1E4FD6!important;transform:rotate(5deg)}',
    '.ac .nm span:nth-child(5n+5){background:#0c0c0e;color:#1E4FD6!important;transform:rotate(-3deg);box-shadow:inset 0 0 0 2px #1E4FD6}',
    '.ac .tr{left:0;right:0;bottom:-1px;height:22px;background:#EFEDE6;z-index:8;clip-path:polygon(0 60%,6% 30%,13% 70%,21% 25%,29% 65%,37% 35%,45% 75%,53% 30%,61% 68%,69% 28%,77% 70%,85% 35%,93% 72%,100% 40%,100% 100%,0 100%)}',
    '/* CLEAN */',
    '.ac .cl{background:#EFEDE6;padding-top:24px}',
    '.ac .sc2{padding:0 4.2%}',
    '.ac .lb{font-size:8.5px;font-weight:700;letter-spacing:.28em}',
    '.ac .st{border-top:1px solid rgba(17,18,22,.2);padding:8px 0;display:flex;justify-content:space-between;align-items:baseline}',
    '.ac .st b{font-size:22px;font-weight:300}',
    '.ac .pl{display:inline-block;border:1.2px solid #1E4FD6;border-radius:999px;padding:2px 12px;font-size:11px;font-weight:700;margin:0 4px 6px 0}',
    '.ac .bt{display:flex;justify-content:space-between;align-items:center;border:1.2px solid #1E4FD6;border-radius:999px;padding:9px 16px;font-size:12.5px;font-weight:800;text-decoration:none;flex:1}',
    '.ac .bt.f{background:#1E4FD6}',
    '.ac .sm span{display:inline-block}',
    '.ac .tk{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid rgba(17,18,22,.2);padding:10px 0;font-size:14px;font-weight:700;text-decoration:none}',
    '/* 비밀설정 */',
    '.ac .sx>summary{list-style:none;cursor:pointer;display:flex;gap:12px;align-items:stretch;border:1.2px solid #1E4FD6;border-radius:14px;padding:12px 12px 12px 16px}',
    '.ac .sx>summary::-webkit-details-marker{display:none}',
    '.ac .rd{background:#111216;color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 2px}',
    '.ac .sx[open] .rd{color:#111216!important;-webkit-text-fill-color:#111216!important;animation:acrv .9s steps(1,end) forwards}',
    '.ac .sx[open] .rd:nth-of-type(2){animation-delay:.12s}.ac .sx[open] .rd:nth-of-type(3){animation-delay:.24s}.ac .sx[open] .rd:nth-of-type(4){animation-delay:.36s}.ac .sx[open] .rd:nth-of-type(5){animation-delay:.48s}',
    '@keyframes acrv{0%{background:#111216}12%{background:#1E4FD6;transform:translateX(4px)}24%{background:#111216;transform:translateX(-3px)}36%{background:repeating-linear-gradient(0deg,#111216 0 2px,transparent 2px 4px);transform:translateX(2px)}50%{background:transparent;text-shadow:2px 0 #1E4FD6,-2px 0 #E2483A;transform:translateX(-2px)}64%{background:repeating-linear-gradient(0deg,rgba(17,18,22,.85) 0 1px,transparent 1px 5px);text-shadow:none;transform:none}78%{background:transparent;text-shadow:-2px 0 #1E4FD6}100%{background:transparent;text-shadow:none;transform:none}}',
    '.ac .ok{flex:none;width:58px;border-radius:10px;background:#1E4FD6;font-weight:900;font-size:12.5px;display:flex;align-items:center;justify-content:center;letter-spacing:.06em}',
    '.ac .ok .o2{display:none}.ac .sx[open] .ok .o1{display:none}.ac .sx[open] .ok .o2{display:inline}.ac .sx[open] .ok{background:#111216}'
  ].join('\n');

  // mode: 'preview' | 'code' | 'export'
  function buildIntro(mode) {
    var f = fac();
    var pm = mode === 'code' ? 'code' : 'preview';
    var rightPos = 'right:-4%;top:9%;height:90%'; // 원본 HTML과 같은 위치·크기

    var imgSrc = mode === 'code' ? safeUrl(state.cutoutUrl) : state.cutout;
    var cut;
    if (imgSrc) cut = '<img class="cut" src="' + esc(imgSrc) + '" alt="" style="' + rightPos + '"' + (mode === 'code' ? '' : ' crossorigin="anonymous"') + '>';
    else if (mode === 'code') cut = '<img class="cut" src="여기에_누끼_이미지_주소" alt="" style="' + rightPos + '">';
    else cut = '<div class="cut phd" style="right:4%;top:22%;width:40%;height:52%;outline:2px dashed #f2f1ec;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;color:#f2f1ec!important;opacity:.6">누끼 이미지<br>(배경 투명 PNG)</div>';

    var stats = [['AGE', 'age', '나이'], ['GENDER', 'gender', '성별'], ['HEIGHT', 'height', '키'], ['WEIGHT', 'weight', '몸무게']]
      .map(function (s) { return '   <div class="st"><span class="lb">' + s[0] + '</span><b>' + P(pm, s[1], s[2]) + '</b></div>'; }).join('\n');

    var kws = keywords();
    var kwHtml = kws.length ? kws.map(function (k) { return '<span class="pl cb">' + esc(k) + '</span>'; }).join('')
      : (pm === 'code' ? '<span class="pl cb">#키워드</span>' : '<span class="pl cb phd">#키워드1</span><span class="pl cb phd">#키워드2</span>');

    var blocks = val('secret') ? val('secret').split(/\r?\n\s*\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 5) : [];
    var secretHtml = blocks.length
      ? blocks.map(function (b) { return '     <span class="rd">' + nl(b) + '</span>'; }).join('<br>\n')
      : (pm === 'code'
        ? '     <span class="rd">비밀설정 제목</span><br>\n     <span class="rd">비밀 내용</span>'
        : '     <span class="rd">비밀설정 제목</span><br>\n     <span class="rd">빈 줄로 덩어리를 나눠 비밀 내용을 적어주세요 (최대 5덩어리)</span>');

    var tracks = val('playlist').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 6).map(function (l) {
      var i = l.lastIndexOf('|');
      return i >= 0 ? { t: l.slice(0, i).trim(), u: safeUrl(l.slice(i + 1)) } : { t: l, u: '' };
    });
    var trackHtml = (tracks.length ? tracks : [{ t: '가수 - 곡 제목', u: '', ph: true }, { t: '가수 - 곡 제목', u: '', ph: true }]).map(function (t, i) {
      var title = t.ph && pm !== 'code' ? '<span class="phd">' + esc(t.t) + '</span>' : esc(t.t);
      return '   <a class="tk ci" href="' + esc(t.u || '#') + '" target="_blank" rel="noopener noreferrer"><span><span class="mo cb" style="font-size:10px">A' + (i + 1) + '</span>&nbsp; ' + title + '</span><span class="cb">▶</span></a>';
    }).join('\n');

    var npc = safeUrl(state.npcUrl) || NPC_DEFAULT;
    var open = mode === 'export' && document.getElementById('open-secret').checked;

    return '' +
'<div style="max-width:720px;margin:0 auto"><div style="height:0;overflow:hidden">' + new Array(81).join('ㅡ ') + '</div>\n' +
'<style>\n' + INTRO_CSS + '\n</style>\n' +
'<div class="ac">\n\n' +
'<!-- ===================== 위: 콜라주 ===================== -->\n' +
'<div class="hr">\n' +
' <div class="ht"></div>\n' +
' <div class="sl"></div>\n' +
' <div class="mt mo cp" style="left:3.7%">' + (has('topLeft') ? nl(val('topLeft')) : 'THE ACCORD<br>PERSONNEL FILE') + '</div>\n' +
' <div class="mt mo cp" style="right:3.7%;text-align:right">' + esc(f.full) + '<br>' + P(pm, f.introKey, f.introLabel) + (f.tag ? ' · ' + esc(f.tag) : '') + '</div>\n\n' +
' ' + cut + '\n\n' +
' <div class="mk cb" style="right:38%;top:13%;transform:rotate(-20deg)"></div>\n' +
' <div class="mk cp" style="right:5.6%;top:34%;transform:rotate(25deg)">\\ \\</div>\n' +
' <div class="mk cb" style="left:40%;top:47%;transform:rotate(-30deg);font-size:30px">ϟ</div>\n\n' +
' <div class="ep">\n' +
'  <div class="cp" style="text-shadow:3px 3px 0 #0c0c0e">' + P(pm, 'nick1', '별명 1') + '</div>\n' +
'  <div class="e2 ck">' + P(pm, 'nick2', '별명 2') + '</div>\n' +
' </div>\n' +
' <div class="sc ck" style="left:5.1%;top:48%;transform:rotate(-3deg);font-weight:800;font-size:11px"><span style="text-decoration:line-through;opacity:.6">' + P(pm, 'nickStrike', '취소선 별명') + '</span></div>\n' +
' <div class="tp" style="left:13%;top:46%;transform:rotate(8deg)"></div>\n\n' +
' <div class="sc dk cp" style="left:' + num('hateX') + '%;top:' + num('hateY') + '%;transform:rotate(-4deg);width:27.4%"><b>✕ HATE</b><br>' + P(pm, 'hate', '싫어하는 것') + '</div>\n' +
' <div class="sc ck" style="left:' + num('likeX') + '%;top:' + num('likeY') + '%;transform:rotate(5deg);width:22.3%"><b class="cb">♥ LIKE</b><br>' + P(pm, 'like', '좋아하는 것') + '</div>\n\n' +
' <div class="qt cp">' + P(pm, 'quote', '"대표 대사"', emph) + '</div>\n\n' +
' <div class="nm">' + letters(pm) + '</div>\n\n' +
' <div class="tr"></div>\n' +
'</div>\n\n' +
'<!-- ===================== 아래: 설정 ===================== -->\n' +
'<div class="cl ci">\n' +
' <div class="sc2" style="display:flex;justify-content:space-between;font-size:8px;font-weight:700;letter-spacing:.2em"><span>THE ACCORD</span><span>PROFILE · DATA · CLASSIFIED</span><span>KR</span></div>\n\n' +
' <div class="sc2" style="margin-top:22px">\n' +
'  <div class="lb cb">00 · DATA</div>\n' +
'  <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:18px;margin-top:6px">\n' + stats + '\n  </div>\n' +
'  <div style="border-top:1px solid #111216;border-bottom:1px solid #111216;margin-top:6px;padding:10px 0;display:flex;gap:16px">\n' +
'   <div style="flex:1"><div class="lb cb">AFFILIATION</div><div style="font-weight:800;font-size:15px">' + P(pm, 'affil', '소속 부대') + '</div><div style="font-size:11px;opacity:.6">' + P(pm, 'affilSub', '소속 보충 설명') + '</div></div>\n' +
'   <div style="flex:1.2"><div class="lb cb">ABILITY ' + esc(val('abilityType')) + '</div><div style="font-weight:800;font-size:13px">' + P(pm, 'abilityName', '능력 이름') + ' · ' + P(pm, 'abilityGrade', '등급') + '</div><div style="font-size:11px;opacity:.6">' + P(pm, 'abilityDesc', '능력 설명', nl) + '</div></div>\n' +
'  </div>\n' +
' </div>\n\n' +
' <div class="sc2" style="margin-top:34px">\n' +
'  <div class="lb cb">01 · PERSONALITY</div>\n' +
'  <div class="sm cb" style="font-weight:900;font-size:clamp(16px,4cqw,24px);line-height:1.25;letter-spacing:-.01em;margin-top:8px">\n' +
'   <span style="padding-left:' + num('summary1Indent') + '%">' + P(pm, 'summary1', '성격 요약 첫 줄') + '</span><br>\n' +
'   <span>' + P(pm, 'summary2', '성격 요약 둘째 줄') + '</span>\n' +
'  </div>\n' +
'  <div style="font-size:12.5px;line-height:1.85;margin-top:12px">' + P(pm, 'personality', '성격 본문', nl) + '</div>\n' +
'  <div style="margin-top:12px">' + kwHtml + '</div>\n' +
' </div>\n\n' +
' <div class="sc2" style="margin-top:30px">\n' +
'  <div class="lb cb">02 · 과거/비밀설정</div>\n' +
'  <details class="sx" style="margin-top:8px"' + (open ? ' open' : '') + '>\n' +
'   <summary>\n' +
'    <div style="flex:1;font-size:12.5px;line-height:2.05">\n' + secretHtml + '\n    </div>\n' +
'    <div class="ok cw"><span class="o1">확인</span><span class="o2">닫기</span></div>\n' +
'   </summary>\n' +
'  </details>\n' +
'  <div class="mo cb" style="font-size:8px;letter-spacing:.14em;margin-top:5px;opacity:.7">SPOILER · 누르면 검열이 풀려요</div>\n' +
' </div>\n\n' +
' <div class="sc2" style="margin-top:32px">\n' +
'  <div class="lb cb">03 · SUB NPC</div>\n' +
'  <div style="display:flex;gap:6px;margin-top:10px">\n' +
'   <a class="bt cb" href="https://callsign.naru.pub/" target="_blank" rel="noopener noreferrer"><span>콜사인 생성기</span><span>→</span></a>\n' +
'   <a class="bt f cw" href="' + esc(npc) + '" target="_blank" rel="noopener noreferrer"><span>ACCORD 인물들</span><span>→</span></a>\n' +
'  </div>\n' +
' </div>\n\n' +
' <div class="sc2" style="margin-top:30px;padding-bottom:30px">\n' +
'  <div class="lb cb">04 · PLAYLIST</div>\n' +
'  <div style="margin-top:4px;border-bottom:1px solid rgba(17,18,22,.2)">\n' + trackHtml + '\n  </div>\n' +
' </div>\n\n' +
' <div class="cp" style="background:#111216;padding:16px 4.2%;display:flex;justify-content:space-between;align-items:center;border-radius:14px 14px 0 0">\n' +
'  <div><div class="cb" style="font-weight:900;font-size:14px">THE ACCORD</div><div style="font-size:8px;letter-spacing:.22em;opacity:.55">THE MANIFEST · 2201</div></div>\n' +
'  <div style="font-size:8px;letter-spacing:.22em;opacity:.55">' + esc(val('motto') || f.motto) + '</div>\n' +
' </div>\n' +
'</div>\n' +
'</div></div>';
  }

  /* ---------- 폼 ---------- */
  function fieldHtml(k, form) {
    var d = F[k], id = 'in-' + Math.random().toString(36).slice(2, 8);
    var h = '<label class="fld" for="' + id + '" data-wrap="' + k + '" data-form="' + form + '"><span data-lbl="' + k + '">' + esc(label(k, form)) + (d.type === 'range' ? ' <em data-rv="' + k + '"></em>' : '') + '</span>';
    if (d.type === 'select') {
      h += '<select id="' + id + '" data-k="' + k + '">' + d.opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    } else if (d.type === 'textarea') {
      h += '<textarea id="' + id + '" data-k="' + k + '" placeholder="' + esc(d.ph || '') + '"' + (d.tall ? ' class="tall"' : '') + (d.small ? ' style="min-height:56px"' : '') + '></textarea>';
    } else if (d.type === 'range') {
      h += '<input type="range" id="' + id + '" data-k="' + k + '" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '">';
    } else if (d.type === 'file') {
      h += '<div class="imgrow"><input type="file" accept="image/*" id="' + id + '" data-k="' + k + '"><button type="button" class="x" data-clear="' + k + '">지우기</button></div>';
    } else if (d.type === 'check') {
      h = '<label class="fld chk" for="' + id + '" data-wrap="' + k + '" data-form="' + form + '"><input type="checkbox" id="' + id + '" data-k="' + k + '"> <span>' + esc(d.label) + '</span>';
    } else {
      h += '<input type="' + (d.type === 'url' ? 'url' : 'text') + '" id="' + id + '" data-k="' + k + '" placeholder="' + esc(d.ph || '') + '">';
    }
    if (d.help) h += '<small>' + esc(d.help) + '</small>';
    return h + '</label>';
  }
  function renderForm(el, spec, form) {
    el.innerHTML = spec.map(function (it) {
      if (typeof it === 'string') return fieldHtml(it, form);
      if (it[0] === 'h') return '<div class="sec">' + esc(it[1]) + '</div>';
      if (it[0] === 'big') return '<div class="sec big">' + esc(it[1]) + '</div>';
      return '<div class="' + it[0] + '">' + it.slice(1).map(function (k) { return fieldHtml(k, form); }).join('') + '</div>';
    }).join('');
  }

  function syncInputs(except) {
    document.querySelectorAll('[data-k]').forEach(function (inp) {
      if (inp === except || inp.type === 'file') return;
      var k = inp.dataset.k;
      if (inp.type === 'checkbox') { inp.checked = !!state[k]; return; }
      var v = state[k] == null ? '' : state[k];
      if (inp.value !== String(v)) inp.value = v;
    });
    document.querySelectorAll('[data-rv]').forEach(function (e) { e.textContent = num(e.dataset.rv) + (F[e.dataset.rv].unit || ''); });
    document.querySelectorAll('[data-wrap]').forEach(function (w) {
      var k = w.dataset.wrap, form = w.dataset.form;
      w.hidden = hidden(k, form);
      var l = w.querySelector('[data-lbl]'); if (l) l.textContent = label(k, form);
    });
  }

  /* ---------- 미리보기 ---------- */
  var outCard = document.getElementById('out-card');
  var outIntro = document.getElementById('out-intro');
  var INTRO_W = 720;

  function render() {
    outCard.innerHTML = buildCard('preview');
    outIntro.innerHTML = '<div id="intro-cap" style="width:' + INTRO_W + 'px;background:#EFEDE6">' + buildIntro('preview') + '</div>';
    fit();
  }
  var rt;
  function scheduleRender() { clearTimeout(rt); rt = setTimeout(render, 80); }

  function fit() {
    ['card', 'intro'].forEach(function (t) {
      var stage = document.getElementById('stage-' + t);
      var sc = stage.querySelector('.scaler'), inner = sc.firstElementChild.firstElementChild;
      if (!inner || !stage.clientWidth) return;
      var w = inner.offsetWidth, s = Math.min(1, stage.clientWidth / w);
      sc.style.transform = 'scale(' + s + ')';
      stage.style.height = Math.ceil(inner.offsetHeight * s) + 'px';
    });
  }
  window.addEventListener('resize', fit);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(fit);
    ro.observe(document.getElementById('stage-card'));
    ro.observe(document.getElementById('stage-intro'));
  }

  /* ---------- 이벤트 ---------- */
  function onInput(e) {
    var inp = e.target, k = inp.dataset && inp.dataset.k;
    if (!k || inp.type === 'file') return;
    state[k] = F[k].type === 'range' ? Number(inp.value) : F[k].type === 'check' ? inp.checked : inp.value;
    syncInputs(inp); persist(); scheduleRender();
  }
  function readImage(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1600, w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var png = /png|webp|gif/i.test(file.type);
        cb(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.92));
      };
      img.onerror = function () { toast('이미지를 읽지 못했어요'); };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function onFile(e) {
    var inp = e.target, k = inp.dataset && inp.dataset.k;
    if (!k || inp.type !== 'file' || !inp.files[0]) return;
    readImage(inp.files[0], function (data) { state[k] = data; persist(); render(); });
  }
  ['form-card', 'form-intro'].forEach(function (id) {
    var f = document.getElementById(id);
    f.addEventListener('input', onInput);
    f.addEventListener('change', function (e) { if (e.target.type === 'file') onFile(e); else onInput(e); });
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    f.addEventListener('click', function (e) {
      var k = e.target.dataset && e.target.dataset.clear;
      if (!k) return;
      state[k] = ''; document.querySelectorAll('input[type=file][data-k="' + k + '"]').forEach(function (i) { i.value = ''; });
      persist(); render();
    });
  });

  function closeEdit() { document.body.classList.remove('editing'); }
  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x === b); });
      document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('on', p.id === 'tab-' + b.dataset.tab); });
      closeEdit(); fit();
    });
  });
  document.getElementById('editfab').addEventListener('click', function () { document.body.classList.add('editing'); });
  document.getElementById('backdrop').addEventListener('click', closeEdit);
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeEdit); });
  function headerVar() { document.documentElement.style.setProperty('--hh', document.querySelector('.top').offsetHeight + 'px'); }
  window.addEventListener('resize', headerVar); headerVar();

  document.querySelectorAll('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!confirm('입력한 내용과 사진을 모두 지울까요?')) return;
      state = {}; Object.keys(F).forEach(function (k) { if (F[k].def !== undefined) state[k] = F[k].def; }); state.idNo = newId();
      document.querySelectorAll('input[type=file]').forEach(function (i) { i.value = ''; });
      try { localStorage.removeItem(KEY); } catch (e) {}
      syncInputs(); render();
    });
  });

  /* ---------- 저장 ---------- */
  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2200);
  }
  var fontCSS = {};
  function getFontCSS(node, t) {
    if (fontCSS[t] != null) return Promise.resolve(fontCSS[t]);
    return htmlToImage.getFontEmbedCSS(node).then(function (c) { fontCSS[t] = c; return c; }).catch(function () { return ''; });
  }
  function fileName(t) {
    var n = val('nameEn').replace(/[^A-Za-z0-9_-]+/g, '') || 'accord';
    return n + (t === 'card' ? '_card' : '_intro') + '.png';
  }

  function capture(t) {
    var host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;z-index:-1;';
    host.innerHTML = t === 'card' ? buildCard('export') : '<div style="width:' + INTRO_W + 'px;background:#EFEDE6">' + buildIntro('export') + '</div>';
    // 저장 이미지에는 빈칸 점선 표시를 없앰
    host.querySelectorAll('.phd').forEach(function (e) { e.style.outline = 'none'; });
    var opened = host.querySelector('.sx[open]');
    host.querySelectorAll('.rd').forEach(function (e) { e.style.animation = 'none'; if (opened) e.style.background = 'transparent'; });
    document.body.appendChild(host);
    var node = host.firstElementChild;
    var imgs = Array.prototype.slice.call(node.querySelectorAll('img'));
    var ready = Promise.all(imgs.map(function (i) {
      return i.complete ? (i.decode ? i.decode().catch(function () {}) : 0) : new Promise(function (r) { i.onload = i.onerror = r; });
    }));
    var opts;
    return ready.then(function () { return document.fonts ? document.fonts.ready : 0; })
      .then(function () { return getFontCSS(node, t); })
      .then(function (css) {
        opts = { pixelRatio: 2, cacheBust: false, fontEmbedCSS: css, backgroundColor: t === 'card' ? null : '#EFEDE6' };
        return htmlToImage.toPng(node, opts);
      })
      .then(function (url) { // Safari 대비: 한 번 더 그려서 이미지 누락 방지
        return /^((?!chrome|android).)*safari/i.test(navigator.userAgent) ? htmlToImage.toPng(node, opts) : url;
      })
      .finally(function () { host.remove(); });
  }

  function showResults(list) {
    var box = document.getElementById('modal-list');
    box.innerHTML = '';
    list.forEach(function (it) {
      var d = document.createElement('div'); d.className = 'mitem';
      var img = document.createElement('img'); img.src = it.url; img.alt = it.name;
      var a = document.createElement('a'); a.className = 'btn pri'; a.href = it.url; a.download = it.name; a.textContent = it.label + ' 다운로드';
      d.appendChild(img); d.appendChild(a); box.appendChild(d);
      try { a.click(); } catch (e) {}
    });
    document.getElementById('modal').hidden = false;
  }
  var LABELS = { card: '인사표', intro: '소개글' };
  function toBlobUrl(dataUrl) {
    return fetch(dataUrl).then(function (r) { return r.blob(); }).then(function (b) { return URL.createObjectURL(b); }).catch(function () { return dataUrl; });
  }
  function runSave(btn, types) {
    var label = btn.textContent;
    btn.disabled = true; btn.textContent = '만드는 중...';
    var out = [];
    return types.reduce(function (p, t) {
      return p.then(function () { return capture(t).then(toBlobUrl).then(function (url) { out.push({ url: url, name: fileName(t), label: LABELS[t] }); }); });
    }, Promise.resolve()).then(function () { showResults(out); }).catch(function (err) {
      console.error(err);
      toast('이미지를 만들지 못했어요. 다시 시도해 주세요.');
      if (out.length) showResults(out);
    }).finally(function () { btn.disabled = false; btn.textContent = label; });
  }
  document.querySelectorAll('[data-save]').forEach(function (b) {
    b.addEventListener('click', function () { runSave(b, [b.dataset.save]); });
  });
  document.getElementById('save-both').addEventListener('click', function () { runSave(this, ['card', 'intro']); });
  document.getElementById('modal-close').addEventListener('click', function () { document.getElementById('modal').hidden = true; });
  document.getElementById('modal').addEventListener('click', function (e) { if (e.target.id === 'modal') e.target.hidden = true; });


  /* ---------- 시작 ---------- */
  renderForm(document.getElementById('form-card'), CARD_FORM, 'card');
  renderForm(document.getElementById('form-intro'), INTRO_FORM, 'intro');
  syncInputs();
  render();
})();
