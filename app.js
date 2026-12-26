(function () {
  'use strict';

  /* ---------- 진영 ---------- */
  var FACTIONS = {
    RF:    { full: 'RECLAMATION FORCE',   short: 'RF',    rankLabel: '계급', tag: 'SWORN, NOT SIGNED',  motto: 'WE HOLD THE LINE.' },
    BFS:   { full: 'BLACK FLAG SECURITY', short: 'BFS',   rankLabel: '등급', tag: 'SIGNED, NOT SWORN',  motto: 'WE DELIVER.' },
    BURST: { full: 'BURST',               short: 'BURST', rankLabel: '역할', tag: 'DOOM IS A VERDICT.', motto: 'WE BREAK THE RESISTANCE.' }
  };
  var NPC_DEFAULT = 'https://acprofile.naru.pub/#49b6e4347d76f487~project-7145588395314163373-default-rtdb.firebaseio.com';

  /* ---------- 입력 항목 ---------- */
  // 같은 k를 쓰는 칸은 두 탭에서 함께 바뀜
  var F = {
    faction: { label: '진영', type: 'select', opts: [['RF', 'RF · RECLAMATION FORCE'], ['BFS', 'BFS · BLACK FLAG SECURITY'], ['BURST', 'BURST']], def: 'RF' },
    rank: { label: '계급', ph: '예: Warrant Officer', help: '오른쪽 위 소속 줄에 "○○ · SWORN, NOT SIGNED" 형태로 들어가요. 영문 추천.' },
    name: { label: '이름 (한글)', ph: '캐릭터 이름' },
    nameEn: { label: '영문 이름 · 콜사인', ph: '예: CALLSIGN-1', help: '한 글자씩 색 스티커로 붙어요. 대문자 추천, 8~10자 이내가 예뻐요.' },
    age: { label: 'AGE', ph: '나이' },
    gender: { label: 'GENDER', ph: '성별' },
    height: { label: 'HEIGHT', ph: '키' },
    weight: { label: 'WEIGHT', ph: '몸무게' },
    affil: { label: '소속 (부대)', ph: '예: 진영 · 부대명' },
    affilSub: { label: '소속 보충 설명', ph: '예: 입대 ○년차, 직책' },
    abilityType: { label: '능력 분류 표기', ph: '[O]', def: '[O]', help: 'ABILITY 옆 괄호 표기' },
    abilityName: { label: '능력 이름', ph: '능력 이름 (한글 + 영문)' },
    abilityGrade: { label: '능력 등급', ph: '예: E' },
    abilityDesc: { label: '능력 설명', ph: '능력을 한두 문장으로', type: 'textarea' },
    like: { label: '♥ 좋아하는 것', ph: '예: 무엇 · 무엇 · 무엇', help: '가운뎃점(·)으로 구분하면 깔끔해요.' },
    hate: { label: '✕ 싫어하는 것', ph: '예: 무엇 · 무엇 · 무엇' },
    quote: { label: '대사', type: 'textarea', ph: '"캐릭터의 대표 대사\n줄바꿈은 그대로 들어가요\n*강조할 부분*은 별표로 감싸기"', help: '*별표*로 감싼 부분에 동그라미 강조가 들어가요. 2~3줄 추천.' },
    summary1: { label: '성격 요약 1줄', ph: '큰 글씨 첫 줄 (짧게)' },
    summary1Indent: { label: '1줄 들여쓰기', type: 'range', min: 0, max: 50, step: 1, def: 20, unit: '%' },
    summary2: { label: '성격 요약 2줄', ph: '큰 글씨 둘째 줄' },
    personality: { label: '성격 본문', type: 'textarea', tall: true, ph: '성격·외모·배경 등 자유롭게. 줄바꿈 그대로 반영돼요.' },
    keywords: { label: '키워드', ph: '예: 군인, 저격수, 통제벽', help: '쉼표로 구분. #은 자동으로 붙어요.' },
    owner: { label: '작성자 (선택)', ph: '닉네임', help: '카드 맨 아래 오른쪽에 작게 들어가요.' },
    motto: { label: '표어', ph: '비워두면 진영 표어 자동', help: 'RF: WE HOLD THE LINE. / BFS: WE DELIVER. / BURST: WE BREAK THE RESISTANCE.' },

    photo: { label: '캐릭터 사진', type: 'file', help: '세로 사진이 잘 맞아요 (4:5 정도).' },
    photoX: { label: '좌우 위치', type: 'range', min: 0, max: 100, step: 1, def: 50, unit: '%' },
    photoY: { label: '상하 위치', type: 'range', min: 0, max: 100, step: 1, def: 30, unit: '%' },
    photoZoom: { label: '확대', type: 'range', min: 100, max: 250, step: 1, def: 100, unit: '%' },

    cutout: { label: '누끼(배경 투명) 이미지', type: 'file', help: '배경을 지운 PNG. 이미지 저장에 쓰여요.' },
    cutoutUrl: { label: '누끼 이미지 주소 (HTML 코드용)', type: 'url', ph: 'https://i.imgur.com/....png', help: 'HTML 코드에는 업로드한 파일이 들어갈 수 없어요. 코드를 쓸 거라면 이미지 호스팅 주소를 넣어주세요. 파일을 안 올리면 미리보기도 이 주소로 보여줘요.' },
    cutoutRight: { label: '좌우 위치', type: 'range', min: -40, max: 40, step: 1, def: -4, unit: '%' },
    cutoutTop: { label: '상하 위치', type: 'range', min: -10, max: 40, step: 1, def: 9, unit: '%' },
    cutoutH: { label: '크기 (높이)', type: 'range', min: 40, max: 130, step: 1, def: 90, unit: '%' },
    topLeft: { label: '왼쪽 위 작은 글씨', type: 'textarea', def: 'THE ACCORD\nPERSONNEL FILE', ph: 'THE ACCORD\nPERSONNEL FILE', small: true },
    nick1: { label: '별명 첫 줄', ph: '흰 글씨 큰 별명' },
    nick2: { label: '별명 둘째 줄', ph: '종이 띠 위 별명' },
    nickStrike: { label: '취소선 별명', ph: '줄 그어진 별명' },
    secret: { label: '과거 · 비밀설정', type: 'textarea', tall: true, ph: '첫 덩어리: 제목\n\n둘째 덩어리: 비밀 내용 1\n\n셋째 덩어리: 비밀 내용 2', help: '빈 줄 하나로 덩어리를 나눠요 (최대 5개). 덩어리마다 검게 가려지고, 누르면 열려요.' },
    npcUrl: { label: '"ACCORD 인물들" 버튼 링크', type: 'url', def: NPC_DEFAULT, ph: NPC_DEFAULT },
    playlist: { label: '플레이리스트', type: 'textarea', ph: '가수 - 곡 제목 | https://youtu.be/...\n가수 - 곡 제목 | https://youtu.be/...', help: '한 줄에 한 곡, "제목 | 링크" 형식. 최대 6곡.' }
  };

  var CARD_FORM = [
    ['h', '사진'], 'photo', ['row', 'photoX', 'photoY'], 'photoZoom',
    ['h', '기본 정보'], 'faction', 'rank', 'name', 'nameEn',
    ['row4', 'age', 'gender', 'height', 'weight'],
    ['h', '소속 · 능력'], 'affil', 'affilSub', ['row', 'abilityName', 'abilityGrade'], 'abilityType', 'abilityDesc',
    ['h', '취향 · 대사'], 'like', 'hate', 'quote',
    ['h', '성격'], 'summary1', 'summary2', 'personality', 'keywords',
    ['h', '마무리'], 'motto', 'owner'
  ];
  var INTRO_FORM = [
    ['h', '위: 콜라주'], 'cutout', 'cutoutUrl', ['row', 'cutoutRight', 'cutoutTop'], 'cutoutH',
    'topLeft', 'faction', 'rank',
    ['row', 'nick1', 'nick2'], 'nickStrike', 'like', 'hate', 'quote', 'nameEn',
    ['h', '00 · DATA'], ['row4', 'age', 'gender', 'height', 'weight'], 'affil', 'affilSub',
    ['row', 'abilityName', 'abilityGrade'], 'abilityType', 'abilityDesc',
    ['h', '01 · PERSONALITY'], 'summary1', 'summary1Indent', 'summary2', 'personality', 'keywords',
    ['h', '02 · 과거/비밀설정'], 'secret',
    ['h', '03 · SUB NPC  ·  04 · PLAYLIST'], 'npcUrl', 'playlist',
    ['h', '맨 아래'], 'motto'
  ];

  /* ---------- 상태 ---------- */
  var KEY = 'accord-maker-v1';
  var state = {};
  Object.keys(F).forEach(function (k) { if (F[k].def !== undefined) state[k] = F[k].def; });
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    Object.keys(saved).forEach(function (k) { if (k in F) state[k] = saved[k]; });
  } catch (e) {}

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

  /* ---------- 인물 카드 ---------- */
  function buildCard() {
    var f = fac(), m = 'preview';
    var photo = state.photo
      ? '<img src="' + state.photo + '" alt="" style="object-position:' + num('photoX') + '% ' + num('photoY') + '%;transform:scale(' + (num('photoZoom') / 100) + ')">'
      : '<div class="none">캐릭터 사진을<br>올려주세요</div>';
    var kws = keywords();
    var stats = [['AGE', 'age', '나이'], ['GENDER', 'gender', '성별'], ['HEIGHT', 'height', '키'], ['WEIGHT', 'weight', '몸무게']]
      .map(function (s) { return '<div class="st"><span class="k">' + s[0] + '</span><b>' + P(m, s[1], s[2]) + '</b></div>'; }).join('');
    return '' +
      '<div class="pc">' +
        '<div class="bar mo"><span><b>THE ACCORD</b> · PERSONNEL FILE</span><span>' + esc(f.short) + ' · CLASSIFIED</span></div>' +
        '<div class="hero">' +
          '<div class="slash"></div>' +
          '<div class="ph">' + photo + '</div>' +
          '<div class="stamp">' + esc(f.short) + '<small>' + esc(f.tag) + '</small></div>' +
          '<div class="hi">' +
            '<div class="fac mo">' + esc(f.full) + '<br>' + P(m, 'rank', f.rankLabel) + ' · ' + esc(f.tag) + '</div>' +
            '<div class="nmk">' + P(m, 'name', '이름') + '</div>' +
            '<div class="nme">' + letters(m) + '</div>' +
            '<div class="qt">' + P(m, 'quote', '"대표 대사를 적어주세요"', emph) + '</div>' +
          '</div>' +
          '<div class="tear"></div>' +
        '</div>' +
        '<div class="body">' +
          '<div class="lb">00 · DATA</div>' +
          '<div class="grid4">' + stats + '</div>' +
          '<div class="two">' +
            '<div><div class="lb">AFFILIATION</div><div class="t">' + P(m, 'affil', '소속 부대') + '</div><div class="s">' + P(m, 'affilSub', '소속 보충 설명') + '</div></div>' +
            '<div style="flex:1.3"><div class="lb">ABILITY ' + esc(val('abilityType')) + '</div><div class="t">' + P(m, 'abilityName', '능력 이름') + ' · ' + P(m, 'abilityGrade', '등급') + '</div><div class="s">' + P(m, 'abilityDesc', '능력 설명') + '</div></div>' +
          '</div>' +
          '<div class="lh">' +
            '<div class="tag lk"><b>♥ LIKE</b>' + P(m, 'like', '좋아하는 것') + '</div>' +
            '<div class="tag ht"><b>✕ HATE</b>' + P(m, 'hate', '싫어하는 것') + '</div>' +
          '</div>' +
          '<div class="sum">' +
            '<div class="lb">01 · PERSONALITY</div>' +
            '<div class="big">' + P(m, 'summary1', '성격 요약 첫 줄') + '<br>' + P(m, 'summary2', '성격 요약 둘째 줄') + '</div>' +
            '<div class="txt">' + P(m, 'personality', '성격 본문을 적어주세요') + '</div>' +
            '<div class="pls">' + (kws.length ? kws.map(function (k) { return '<span class="pl">' + esc(k) + '</span>'; }).join('') : '<span class="pl phd">#키워드</span>') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="foot"><div><b>THE ACCORD</b><span class="o">' + esc(f.full) + '</span></div><div class="o">' + esc(val('motto') || f.motto) + '</div><div class="o">' + (has('owner') ? 'FILED BY ' + esc(val('owner')) : '&nbsp;') + '</div></div>' +
      '</div>';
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
    var rightPos = 'right:' + num('cutoutRight') + '%;top:' + num('cutoutTop') + '%;height:' + num('cutoutH') + '%';

    var imgSrc = mode === 'code' ? safeUrl(state.cutoutUrl) : (state.cutout || safeUrl(state.cutoutUrl));
    var cut;
    if (imgSrc) cut = '<img class="cut" src="' + esc(imgSrc) + '" alt="" style="' + rightPos + '"' + (mode === 'code' ? '' : ' crossorigin="anonymous"') + '>';
    else if (mode === 'code') cut = '<img class="cut" src="여기에_누끼_이미지_주소" alt="" style="' + rightPos + '">';
    else cut = '<div class="cut phd" style="' + rightPos + ';aspect-ratio:3/5;outline:2px dashed #f2f1ec;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;color:#f2f1ec!important;opacity:.6">누끼 이미지<br>(배경 투명 PNG)</div>';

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
' <div class="mt mo cp" style="right:3.7%;text-align:right">' + esc(f.full) + '<br>' + P(pm, 'rank', f.rankLabel) + ' · ' + esc(f.tag) + '</div>\n\n' +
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
' <div class="sc dk cp" style="left:4.7%;top:58%;transform:rotate(-4deg);width:27.4%"><b>✕ HATE</b><br>' + P(pm, 'hate', '싫어하는 것') + '</div>\n' +
' <div class="sc ck" style="left:30.3%;top:10%;transform:rotate(5deg);width:22.3%"><b class="cb">♥ LIKE</b><br>' + P(pm, 'like', '좋아하는 것') + '</div>\n\n' +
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
  function fieldHtml(k) {
    var d = F[k], id = 'in-' + Math.random().toString(36).slice(2, 8), label = d.label;
    if (k === 'rank') label = fac().rankLabel;
    var h = '<label class="fld" for="' + id + '"><span data-lbl="' + k + '">' + esc(label) + (d.type === 'range' ? ' <em data-rv="' + k + '"></em>' : '') + '</span>';
    if (d.type === 'select') {
      h += '<select id="' + id + '" data-k="' + k + '">' + d.opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    } else if (d.type === 'textarea') {
      h += '<textarea id="' + id + '" data-k="' + k + '" placeholder="' + esc(d.ph || '') + '"' + (d.tall ? ' class="tall"' : '') + (d.small ? ' style="min-height:56px"' : '') + '></textarea>';
    } else if (d.type === 'range') {
      h += '<input type="range" id="' + id + '" data-k="' + k + '" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '">';
    } else if (d.type === 'file') {
      h += '<div class="imgrow"><input type="file" accept="image/*" id="' + id + '" data-k="' + k + '"><button type="button" class="x" data-clear="' + k + '">지우기</button></div>';
    } else {
      h += '<input type="' + (d.type === 'url' ? 'url' : 'text') + '" id="' + id + '" data-k="' + k + '" placeholder="' + esc(d.ph || '') + '">';
    }
    if (d.help) h += '<small' + (k === 'rank' ? ' data-help="rank"' : '') + '>' + esc(d.help) + '</small>';
    return h + '</label>';
  }
  function renderForm(el, spec) {
    el.innerHTML = spec.map(function (it) {
      if (typeof it === 'string') return fieldHtml(it);
      if (it[0] === 'h') return '<div class="sec">' + esc(it[1]) + '</div>';
      return '<div class="' + it[0] + '">' + it.slice(1).map(fieldHtml).join('') + '</div>';
    }).join('');
  }

  function syncInputs(except) {
    document.querySelectorAll('[data-k]').forEach(function (inp) {
      if (inp === except || inp.type === 'file') return;
      var k = inp.dataset.k, v = state[k] == null ? '' : state[k];
      if (inp.value !== String(v)) inp.value = v;
    });
    document.querySelectorAll('[data-rv]').forEach(function (e) { e.textContent = num(e.dataset.rv) + (F[e.dataset.rv].unit || ''); });
    var f = fac();
    document.querySelectorAll('[data-lbl="rank"]').forEach(function (e) { e.textContent = f.rankLabel; });
    document.querySelectorAll('[data-help="rank"]').forEach(function (e) { e.textContent = '오른쪽 위 소속 줄에 "' + f.rankLabel + ' · ' + f.tag + '" 형태로 들어가요. 영문 추천.'; });
    document.querySelectorAll('[data-k="rank"]').forEach(function (e) { e.placeholder = f.rankLabel + ' (예: ' + (state.faction === 'BURST' ? 'Breacher' : state.faction === 'BFS' ? 'Contractor A' : 'Warrant Officer') + ')'; });
  }

  /* ---------- 미리보기 ---------- */
  var outCard = document.getElementById('out-card');
  var outIntro = document.getElementById('out-intro');
  var codeEl = document.getElementById('code');
  var INTRO_W = 720;

  function render() {
    outCard.innerHTML = buildCard();
    outIntro.innerHTML = '<div id="intro-cap" style="width:' + INTRO_W + 'px;background:#EFEDE6">' + buildIntro('preview') + '</div>';
    codeEl.value = buildIntro('code');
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
    state[k] = F[k].type === 'range' ? Number(inp.value) : inp.value;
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

  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x === b); });
      document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('on', p.id === 'tab-' + b.dataset.tab); });
      fit();
    });
  });

  document.querySelectorAll('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!confirm('입력한 내용과 사진을 모두 지울까요?')) return;
      state = {}; Object.keys(F).forEach(function (k) { if (F[k].def !== undefined) state[k] = F[k].def; });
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
  var fontCSS = null;
  function getFontCSS(node) {
    if (fontCSS !== null) return Promise.resolve(fontCSS);
    return htmlToImage.getFontEmbedCSS(node).then(function (c) { fontCSS = c; return c; }).catch(function () { fontCSS = ''; return ''; });
  }
  function fileName(t) {
    var n = (val('nameEn') || val('name') || 'accord').replace(/[\\/:*?"<>|\s]+/g, '_');
    return n + (t === 'card' ? '_카드' : '_소개글') + '.png';
  }

  function capture(t) {
    var host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;z-index:-1;';
    host.innerHTML = t === 'card' ? buildCard() : '<div style="width:' + INTRO_W + 'px;background:#EFEDE6">' + buildIntro('export') + '</div>';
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
      .then(function () { return getFontCSS(node); })
      .then(function (css) {
        opts = { pixelRatio: 2, cacheBust: false, fontEmbedCSS: css, backgroundColor: '#EFEDE6' };
        return htmlToImage.toPng(node, opts);
      })
      .then(function (url) { // Safari 대비: 한 번 더 그려서 이미지 누락 방지
        return /^((?!chrome|android).)*safari/i.test(navigator.userAgent) ? htmlToImage.toPng(node, opts) : url;
      })
      .finally(function () { host.remove(); });
  }

  document.querySelectorAll('[data-save]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.save, label = b.textContent;
      b.disabled = true; b.textContent = '만드는 중...';
      capture(t).then(function (url) {
        var a = document.getElementById('modal-dl');
        a.href = url; a.download = fileName(t);
        document.getElementById('modal-img').src = url;
        document.getElementById('modal').hidden = false;
        try { a.click(); } catch (e) {}
      }).catch(function (err) {
        console.error(err);
        toast(t === 'intro' && !state.cutout && has('cutoutUrl')
          ? '이미지 주소를 불러오지 못했어요. 누끼 이미지를 파일로 올려주세요.'
          : '이미지를 만들지 못했어요. 다시 시도해 주세요.');
      }).finally(function () { b.disabled = false; b.textContent = label; });
    });
  });
  document.getElementById('modal-close').addEventListener('click', function () { document.getElementById('modal').hidden = true; });
  document.getElementById('modal').addEventListener('click', function (e) { if (e.target.id === 'modal') e.target.hidden = true; });

  document.getElementById('copy-html').addEventListener('click', function () {
    var txt = buildIntro('code');
    var done = function () { toast(state.cutout && !has('cutoutUrl') ? '복사했어요 · 누끼 이미지 주소를 꼭 넣어주세요' : 'HTML 코드를 복사했어요'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback);
    else fallback();
    function fallback() { codeEl.value = txt; codeEl.closest('details').open = true; codeEl.focus(); codeEl.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('코드 칸에서 직접 복사해 주세요'); } }
  });

  /* ---------- 시작 ---------- */
  renderForm(document.getElementById('form-card'), CARD_FORM);
  renderForm(document.getElementById('form-intro'), INTRO_FORM);
  syncInputs();
  render();
})();
