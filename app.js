(function(){
  'use strict';

  /* ────────────────────────── 음력→양력 표 (1928~2021, 한국 천문연구원 기준) ────────────────────────── */
  const LUNAR = [[1928,'0123',2,'0100100110111'],[1929,'0210',0,'010010010111'],[1930,'0130',6,'0110010010110'],[1931,'0217',0,'111001001010'],[1932,'0206',0,'111010100101'],[1933,'0126',5,'0110110101001'],[1934,'0214',0,'010110110101'],[1935,'0204',0,'001010110110'],[1936,'0124',3,'1001010101110'],[1937,'0211',0,'100100101110'],[1938,'0131',7,'1100100101101'],[1939,'0219',0,'110010010101'],[1940,'0208',0,'110101001010'],[1941,'0127',6,'1101101001010'],[1942,'0215',0,'101101101001'],[1943,'0205',0,'010101101101'],[1944,'0126',4,'0010101011011'],[1945,'0213',0,'001001011101'],[1946,'0202',0,'100100101101'],[1947,'0122',2,'1100100101011'],[1948,'0210',0,'101010010101'],[1949,'0129',7,'1101010010101'],[1950,'0217',0,'101101001010'],[1951,'0206',0,'101101010101'],[1952,'0127',5,'0101011010101'],[1953,'0214',0,'010011011011'],[1954,'0204',0,'001001011011'],[1955,'0124',3,'1001001010111'],[1956,'0212',0,'010100101011'],[1957,'0131',8,'1010100101011'],[1958,'0219',0,'011010010101'],[1959,'0208',0,'011010101010'],[1960,'0128',6,'1010110101010'],[1961,'0215',0,'101010110101'],[1962,'0205',0,'010010110110'],[1963,'0125',4,'1010010101110'],[1964,'0213',0,'101001010111'],[1965,'0202',0,'010100100111'],[1966,'0122',3,'0110100100110'],[1967,'0209',0,'110110010101'],[1968,'0130',7,'0110101010101'],[1969,'0217',0,'010101101010'],[1970,'0206',0,'100110101101'],[1971,'0127',5,'0100101011101'],[1972,'0215',0,'010010101110'],[1973,'0203',0,'101001001110'],[1974,'0123',4,'1101001001101'],[1975,'0211',0,'110100100101'],[1976,'0131',8,'1101010101001'],[1977,'0218',0,'101101010100'],[1978,'0207',0,'110101101010'],[1979,'0128',6,'1001011011010'],[1980,'0216',0,'100101011011'],[1981,'0205',0,'010010011011'],[1982,'0125',4,'1010010011011'],[1983,'0213',0,'101001001011'],[1984,'0202',10,'1011001001011'],[1985,'0220',0,'011010100101'],[1986,'0209',0,'011011010100'],[1987,'0129',6,'1011010110101'],[1988,'0218',0,'001010110110'],[1989,'0206',0,'100101011011'],[1990,'0127',5,'0100100110111'],[1991,'0215',0,'010010010111'],[1992,'0204',0,'011001001011'],[1993,'0123',3,'0110101001010'],[1994,'0210',0,'111010100101'],[1995,'0131',8,'0110110101001'],[1996,'0219',0,'010110101101'],[1997,'0208',0,'001010110110'],[1998,'0128',5,'1001001101110'],[1999,'0216',0,'100100101110'],[2000,'0205',0,'110010010110'],[2001,'0124',4,'1110010010101'],[2002,'0212',0,'110101001010'],[2003,'0201',0,'110110100101'],[2004,'0122',2,'0101101010101'],[2005,'0209',0,'010101101100'],[2006,'0129',7,'1010101011011'],[2007,'0218',0,'001001011101'],[2008,'0207',0,'100100101101'],[2009,'0126',5,'1100100101011'],[2010,'0214',0,'101010010101'],[2011,'0203',0,'101101001010'],[2012,'0123',3,'1011101001010'],[2013,'0210',0,'101101010101'],[2014,'0131',9,'0101010110101'],[2015,'0219',0,'010010111010'],[2016,'0208',0,'101001011011'],[2017,'0128',5,'0101001010111'],[2018,'0216',0,'010100101011'],[2019,'0205',0,'101010010101'],[2020,'0125',4,'1011010010101'],[2021,'0212',0,'011010101010']];
  const LUNAR_MAP = {};
  LUNAR.forEach(function(e){ LUNAR_MAP[e[0]] = e; });

  /* ────────────────────────── 기본 상수 ────────────────────────── */
  const STEMS = '甲乙丙丁戊己庚辛壬癸'.split('');
  const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'.split('');
  const STEM_KO = '갑을병정무기경신임계'.split('');
  const BRANCH_KO = '자축인묘진사오미신유술해'.split('');
  const EL_HANJA = ['木','火','土','金','水'];
  const EL_KO = ['목','화','토','금','수'];
  const STEM_EL = [0,0,1,1,2,2,3,3,4,4];
  const STEM_YANG = [1,0,1,0,1,0,1,0,1,0];
  const BRANCH_EL = [4,2,0,0,2,1,1,2,3,3,2,4];
  const BRANCH_MAIN = [9,5,0,1,4,2,3,5,6,7,4,8]; // 지지 본기(本氣) 천간

  function mod(n,m){ return ((n % m) + m) % m; }
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function deg(d){ return d * Math.PI / 180; }

  /* ────────────────────────── 절기(입춘 등) 계산 ────────────────────────── */
  function jdFromKST(y,m,d,h,mi){
    const ms = Date.UTC(y, m-1, d, h||0, mi||0) - 9*3600000; // KST → UT
    return ms / 86400000 + 2440587.5;
  }
  function sunLongitude(jd){
    const T = (jd - 2451545) / 36525;
    const L0 = (280.46646 + T*(36000.76983 + T*0.0003032)) % 360;
    const M = deg(357.52911 + T*(35999.05029 - 0.0001537));
    const C = Math.sin(M)*(1.914602 - T*(0.004817 + 0.000014*T))
            + Math.sin(2*M)*(0.019993 - 0.000101*T)
            + Math.sin(3*M)*0.000289;
    const om = deg(125.04 - 1934.136*T);
    return mod(L0 + C - 0.00569 - 0.00478*Math.sin(om), 360);
  }
  // [달, 태양황경(도), 그 절기부터의 월지 index] — 소한→축월, 입춘→인월 …
  const TERM_DEFS = [
    [1,285,1],[2,315,2],[3,345,3],[4,15,4],[5,45,5],[6,75,6],
    [7,105,7],[8,135,8],[9,165,9],[10,195,10],[11,225,11],[12,255,0]
  ];
  const termCache = {};
  function getTerms(y){
    if(termCache[y]) return termCache[y];
    const arr = [];
    for(let i=0;i<TERM_DEFS.length;i++){
      const mo = TERM_DEFS[i][0], target = TERM_DEFS[i][1], br = TERM_DEFS[i][2];
      const diff = function(jd){ return mod(sunLongitude(jd) - target + 180, 360) - 180; };
      let lo = jdFromKST(y, mo, 1, 0, 0) - 4;
      let hi = lo + 14;
      if(diff(lo) >= 0) lo -= 12;
      if(diff(hi) <= 0) hi += 12;
      for(let k=0;k<46;k++){
        const mid = (lo + hi) / 2;
        if(diff(mid) < 0) lo = mid; else hi = mid;
      }
      arr.push({ jd:(lo+hi)/2, br:br });
    }
    termCache[y] = arr;
    return arr;
  }

  function julianDayNumber(y,m,d){
    const a = Math.floor((14 - m) / 12);
    const yy = y + 4800 - a;
    const mm = m + 12*a - 3;
    return d + Math.floor((153*mm + 2)/5) + 365*yy + Math.floor(yy/4) - Math.floor(yy/100) + Math.floor(yy/400) - 32045;
  }

  /* ────────────────────────── 사주 원국 계산 ────────────────────────── */
  function tenGodIdx(dayStem, targetStem){
    const de = STEM_EL[dayStem], te = STEM_EL[targetStem];
    const same = STEM_YANG[dayStem] === STEM_YANG[targetStem];
    if(de === te) return same ? 0 : 1;               // 비견 / 겁재
    if((de + 1) % 5 === te) return same ? 2 : 3;     // 식신 / 상관 (내가 생함)
    if((de + 2) % 5 === te) return same ? 4 : 5;     // 편재 / 정재 (내가 극함)
    if((te + 2) % 5 === de) return same ? 6 : 7;     // 편관 / 정관 (나를 극함)
    return same ? 8 : 9;                             // 편인 / 정인 (나를 생함)
  }
  const TG_GROUP = ['비겁','비겁','식상','식상','재성','재성','관성','관성','인성','인성'];

  function computeChart(solar, hourIdx){
    const hasHour = hourIdx >= 0;
    const clockH = hasHour ? (hourIdx === 0 ? 0 : hourIdx*2) + 0.5 : 12; // 시진 가운데 시각
    const hh = Math.floor(clockH), mi2 = Math.round((clockH - hh) * 60);
    const birthJD = jdFromKST(solar.y, solar.m, solar.d, hh, mi2);

    const tY = getTerms(solar.y);
    const sajuYear = birthJD >= tY[1].jd ? solar.y : solar.y - 1; // 입춘 기준
    const yIdx = mod(sajuYear - 4, 60);
    const yS = yIdx % 10, yB = yIdx % 12;

    const cands = getTerms(solar.y - 1).concat(tY);
    let term = cands[0];
    for(let i=0;i<cands.length;i++){ if(cands[i].jd <= birthJD) term = cands[i]; else break; }
    const mB = term.br;
    const mStart = ((yS % 5) * 2 + 2) % 10;
    const mS = (mStart + mod(mB - 2, 12)) % 10;

    const dIdx = mod(julianDayNumber(solar.y, solar.m, solar.d) + 49, 60);
    const dS = dIdx % 10, dB = dIdx % 12;

    let hS = null;
    if(hasHour){ hS = (((dS % 5) * 2) + hourIdx) % 10; }

    const pillars = [
      { s:yS, b:yB, label:'년주' },
      { s:mS, b:mB, label:'월주' },
      { s:dS, b:dB, label:'일주' }
    ];
    if(hasHour) pillars.push({ s:hS, b:hourIdx, label:'시주' });
    return { pillars:pillars, dayStem:dS, hasHour:hasHour, sajuYear:sajuYear };
  }

  /* ────────────────────────── 음력 변환 ────────────────────────── */
  function lunarLeapMonth(y){ const e = LUNAR_MAP[y]; return e ? e[2] : 0; }
  function lunarMonthLen(y, m, isLeap){
    const e = LUNAR_MAP[y]; if(!e) return 0;
    const lp = e[2], bits = e[3];
    if(isLeap && lp !== m) return 0;
    let idx;
    if(isLeap) idx = m;                                   // 정상 m월 다음에 윤m월
    else idx = (m - 1) + (lp && m > lp ? 1 : 0);
    return bits.charAt(idx) === '1' ? 30 : 29;
  }
  function lunarToSolar(y, m, d, isLeap){
    const e = LUNAR_MAP[y]; if(!e) return null;
    const md = e[1], lp = e[2];
    if(isLeap && lp !== m) return null;
    let off = 0, idx = 0;
    for(let k=1;k<m;k++){
      off += e[3].charAt(idx++) === '1' ? 30 : 29;
      if(lp && k === lp) off += e[3].charAt(idx++) === '1' ? 30 : 29;
    }
    if(isLeap) off += e[3].charAt(idx) === '1' ? 30 : 29;
    const dt = new Date(Date.UTC(y, parseInt(md.slice(0,2),10)-1, parseInt(md.slice(2,4),10) + off + d - 1));
    return { y:dt.getUTCFullYear(), m:dt.getUTCMonth()+1, d:dt.getUTCDate() };
  }

  /* ────────────────────────── 해설 문장 ────────────────────────── */
  const DAY_INFO = [
    { name:'갑목(甲木)', long:'하늘을 향해 곧게 뻗는 큰 나무', kw:'뻗침', kwDesc:'한번 정한 방향은 곧게 밀고 나가는 추진력' },
    { name:'을목(乙木)', long:'바람을 타고 부드럽게 뻗는 덩굴', kw:'유연함', kwDesc:'어떤 환경에도 스며들어 자기 자리를 만드는 힘' },
    { name:'병화(丙火)', long:'세상을 환하게 비추는 한낮의 해', kw:'햇살', kwDesc:'주변을 밝히고 분위기를 이끄는 환한 기운' },
    { name:'정화(丁火)', long:'어둠을 밝히는 촛불', kw:'등불', kwDesc:'작지만 오래, 곁을 따뜻하게 비추는 힘' },
    { name:'무토(戊土)', long:'우직하게 자리를 지키는 큰 산', kw:'묵직함', kwDesc:'흔들려도 중심을 지키는 넓은 그릇' },
    { name:'기토(己土)', long:'만물을 길러 내는 기름진 밭', kw:'포용', kwDesc:'사람과 일을 곁에서 키워 내는 부드러운 힘' },
    { name:'경금(庚金)', long:'불에 단련된 단단한 쇠', kw:'결단', kwDesc:'옳다고 본 것은 깔끔하게 끊고 밀어붙이는 힘' },
    { name:'신금(辛金)', long:'빛을 품은 보석', kw:'섬세함', kwDesc:'작은 결까지 알아보는 예리한 감각' },
    { name:'임수(壬水)', long:'넓게 흐르는 큰 강', kw:'흐름', kwDesc:'막히면 돌아가고 넘치면 나누는 큰 그릇' },
    { name:'계수(癸水)', long:'조용히 스며드는 이슬비', kw:'스밈', kwDesc:'조용히 스며들어 사람 마음을 여는 힘' }
  ];

  const TEN_GODS = [
    { name:'비견', hanja:'比肩', kw:'주체', desc:'내 뜻과 내 페이스로 다시 서는 해',
      headline:'내 중심으로 다시 서는 해',
      top:'내 목소리와 선택이 또렷해지는 해예요. 남의 속도에 맞추기보다 내 페이스를 찾는 편이 좋아요.',
      bottom:'곁에 내 편이 늘고, 동시에 경쟁의 자리에도 서게 돼요.',
      tip:'오늘은 내 페이스를 지키기 좋은 날이에요. 남과 비교하는 순간 힘이 빠져요.' },
    { name:'겁재', hanja:'劫財', kw:'경쟁', desc:'배움과 나눔, 씀씀이를 함께 살피는 해',
      headline:'나눔과 경쟁 사이에서 단단해지는 해',
      top:'나서는 일이 늘어나는 해예요. 동료와 함께하면 커지지만, 성급한 승부는 손해가 돼요.',
      bottom:'지출이 새는 곳(모임·충동·동업)을 한 번 점검해 보세요.',
      tip:'오늘은 지갑을 한 번 더 열기 전에 잠깐 멈춰 보세요.' },
    { name:'식신', hanja:'食神', kw:'재능', desc:'타고난 재능이 부드럽게 드러나는 해',
      headline:'재능이 환하게 드러나는 해',
      top:'하고 싶은 일에 몰입이 잘 되고, 결과물이 자연스럽게 사람들에게 보여요.',
      bottom:'먹고 즐기고 나누는 여유가 생기고, 그 여유가 운을 불러요.',
      tip:'오늘은 좋아하는 일을 천천히 해보세요. 맛있는 걸 먹으면 기운이 더 잘 돌아요.' },
    { name:'상관', hanja:'傷官', kw:'표현', desc:'말과 재주가 밖으로 뻗는 해',
      headline:'말과 재주로 길을 트는 해',
      top:'표현력과 아이디어가 살아나요. 다만 말이 세지지 않게 한 박자 쉬어 가는 게 좋아요.',
      bottom:'하고 싶은 일이 막힌 곳을 뚫는 유연함이 생겨요.',
      tip:'오늘은 하고 싶은 말을 조금만 부드럽게 돌려 말해 보세요.' },
    { name:'편재', hanja:'偏財', kw:'기회', desc:'뜻밖의 기회와 씀씀이가 함께 오는 해',
      headline:'기회가 굴러 들어오는 해',
      top:'새로운 인연과 기회가 자주 눈에 띄어요. 잡되, 벌리는 만큼 관리도 함께 해요.',
      bottom:'큰돈보다 굴러들어 오는 작은 기회에 강해요. 손익을 적어 두면 더 좋아요.',
      tip:'오늘은 눈에 띄는 기회 하나를 메모해 두면 좋아요.' },
    { name:'정재', hanja:'正財', kw:'수확', desc:'안정된 수입과 문서운이 살아나는 해',
      headline:'쌓아 온 것이 수확이 되는 해',
      top:'성실히 쌓아 온 것이 차곡차곡 눈에 보이는 해예요. 꾸준함이 곧 재산이 돼요.',
      bottom:'문서·계약·자격처럼 손에 남는 것들이 정리돼요.',
      tip:'오늘은 미뤄 둔 정리나 필기 한 장이 재물운을 깨워요.' },
    { name:'편관', hanja:'偏官', kw:'단련', desc:'도전과 압박 속에서 단단해지는 해',
      headline:'압박을 지나 한 단계 오르는 해',
      top:'어깨가 무거워질 만큼 책임이 들어오지만, 통과하면 한 단계 올라서요.',
      bottom:'나를 밀어붙이는 사람이나 상황을 만나기 쉬워요. 호흡부터 고르면 돼요.',
      tip:'오늘은 급한 일 하나만 먼저 끝내면 나머지가 풀려요.' },
    { name:'정관', hanja:'正官', kw:'자리', desc:'책임과 자리가 정돈되는 해',
      headline:'책임이 자리로 바뀌는 해',
      top:'내가 서 있는 자리와 맡은 역할이 또렷해져요. 격식과 신뢰가 무기가 돼요.',
      bottom:'규칙을 지키는 일이 나를 지켜 줘요. 시험·승진·문서에 좋은 바람이 들어요.',
      tip:'오늘은 예정된 일을 한 가지 더 또박또박 끝내 보세요.' },
    { name:'편인', hanja:'偏印', kw:'직감', desc:'새로운 관심과 재정비가 필요한 해',
      headline:'생각을 갈무리하고 방향을 바꾸는 해',
      top:'남들과 다른 관심사로 생각이 깊어져요. 혼자만의 시간이 약이 돼요.',
      bottom:'틀을 바꿔 볼 신호가 들어와요. 급하게 판을 뒤집기보다 준비하는 해예요.',
      tip:'오늘은 조용히 혼자만의 시간을 십 분만 내어 보세요.' },
    { name:'정인', hanja:'正印', kw:'배움', desc:'배움과 보살핌이 들어오는 해',
      headline:'배움과 도움이 들어오는 해',
      top:'자격·공부·문서처럼 나를 단단하게 해 주는 것들에 좋은 바람이 불어요.',
      bottom:'주변의 도움이 들어오는 해예요. 부탁을 조금 더 편하게 해보세요.',
      tip:'오늘은 배우고 싶었던 것을 십 분만 들여다보세요.' }
  ];

  const EL_INFO = [
    { trait:'성장과 시작, 기획의 기운', excess:'생각이 앞서다 지치기 쉬워요', tip:'새로운 시작을 작게라도 매일 한 가지씩 해보세요',
      colorName:'청록·초록', hex:'#4E8B6A', dir:'동쪽', time:'아침 7~9시', nums:'3, 8',
      kw:'새싹', kwDesc:'작은 시작 하나를 매일 반복하기' },
    { trait:'표현과 열정, 드러남의 기운', excess:'감정의 온도가 오르내리기 쉬워요', tip:'말과 행동으로 하나씩 표현해 보세요',
      colorName:'주홍빛 빨강', hex:'#C04A32', dir:'남쪽', time:'낮 11~13시', nums:'2, 7',
      kw:'온기', kwDesc:'마음을 말로 꺼내 드러내기' },
    { trait:'안정과 중재, 기반의 기운', excess:'걱정이 많아지고 제자리를 맴돌기 쉬워요', tip:'규칙적인 생활 리듬을 먼저 잡아 보세요',
      colorName:'황토빛 골드', hex:'#B58A34', dir:'중앙', time:'오후 1~3시', nums:'5, 10',
      kw:'기반', kwDesc:'흔들리지 않게 하루의 리듬 다지기' },
    { trait:'결단과 정리, 원칙의 기운', excess:'너무 날카로워지거나 마음이 굳기 쉬워요', tip:'미뤄 둔 정리와 끊어내기를 한 가지 해보세요',
      colorName:'아이보리·흰색', hex:'#DDD7C8', dir:'서쪽', time:'저녁 5~7시', nums:'4, 9',
      kw:'비움', kwDesc:'미뤄 둔 것을 끊고 정리하기' },
    { trait:'지혜와 유연, 흐름의 기운', excess:'생각이 많아져 잠이 얕아지기 쉬워요', tip:'혼자만의 조용한 시간으로 머리를 식혀 보세요',
      colorName:'짙은 남색·검정', hex:'#24486E', dir:'북쪽', time:'밤 9~11시', nums:'1, 6',
      kw:'쉼표', kwDesc:'혼자만의 조용한 십 분 만들기' }
  ];

  const TOPIC_LABEL = { love:'연애', reunion:'재회', money:'금전', work:'직장', total:'2027 총운' };
  const TOPIC_TITLE = {
    love:'2027 연애 한 조각', reunion:'2027 재회 한 조각', money:'2027 금전 한 조각',
    work:'2027 직장 한 조각', total:'2027 총운 한 조각'
  };

  function buildInteractions(pillars){
    const out = [];
    const stems = pillars.map(function(p){ return p.s; });
    const branches = pillars.map(function(p){ return p.b; });
    const hasS = function(v){ return stems.indexOf(v) !== -1; };
    const hasB = function(v){ return branches.indexOf(v) !== -1; };

    if(hasS(8)) out.push({ h:'丁壬合', t:'천간이 합해요. 인연·계약·연결의 합이 들어와 새로운 사람이나 문서에 좋은 신호예요.' });
    if(hasS(9)) out.push({ h:'丁癸沖', t:'천간이 부딪혀요. 속마음과 겉이 어긋나기 쉬우니 말보다 행동으로 보여 주세요.' });
    if(hasB(3) && hasB(11)) out.push({ h:'亥卯未 三合', t:'목(木) 기운이 온전히 모여 시작과 성장의 힘이 커지는 해예요.' });
    else if(hasB(3)) out.push({ h:'卯未半合', t:'반합으로 목(木) 기운이 보태져 시작하는 힘이 커져요.' });
    else if(hasB(11)) out.push({ h:'亥未拱合', t:'목(木) 기운이 모여 아이디어와 시작의 결이 살아나요.' });
    if(hasB(1)) out.push({ h:'丑未沖', t:'생활의 기반이 흔들리는 자리예요. 큰 이동·계약은 한 박자 쉬어 가면 좋아요.' });
    if(hasB(6)) out.push({ h:'午未合', t:'사람과의 인연이 부드럽게 이어지는 결이에요.' });
    if(hasB(0)) out.push({ h:'子未害', t:'가까운 사이의 서운함이 생기기 쉬워요. 말 한마디를 다정하게.' });
    if(hasB(10)) out.push({ h:'未戌刑', t:'마음이 조급해지기 쉬워요. 결정은 하루 묵혔다가 해요.' });
    if(!out.length) out.push({ h:'잔잔한 흐름', t:'원국과 특별한 충·합 없이 잔잔하게 흐르는 해예요. 매달의 작은 리듬이 큰 차이를 만들어요.' });
    return out;
  }

  function buildTopicAdvice(topic, dayStem, gender, topTG, botTG, flags){
    const grp = {};
    grp[TG_GROUP[topTG]] = true; grp[TG_GROUP[botTG]] = true;
    const has = function(g){ return !!grp[g]; };
    const loveGroup = gender === 'M' ? '재성' : '관성';
    const s = [];

    if(topic === 'love'){
      if(has(loveGroup)){
        s.push('2027년은 인연의 기운이 사주 안으로 들어오는 해예요. 눈에 띄는 사람이 생기거나, 이미 곁에 있는 관계가 한 걸음 가까워지기 좋아요. 마음이 급해질수록 상대를 재촉하기 쉬우니, 만남의 속도는 천천히 가져가세요.');
        if(flags.stemHap) s.push('특히 천간에 합(丁壬合)이 들어와, 오래 눈여겨보던 인연과 연결되는 신호가 보여요.');
        if(flags.dayHap) s.push('일지에 합이 들어와 가까운 사이의 마음이 더 가까워지는 결이에요.');
        if(flags.dayChong) s.push('다만 일지에 충이 있어 가까운 사이에 작은 오해가 생기기 쉬워요. 연락의 온도를 일정하게 유지해 주세요.');
      } else if(has('식상') || has('인성')){
        s.push('2027년은 사랑의 기운이 직접 들어오기보다, 나를 가꾸는 데 힘이 실리는 해예요. 그렇다고 인연이 멀어지는 건 아니에요. 내 일상이 정돈될수록 좋은 사람이 자연스럽게 눈에 들어와요. 억지로 자리를 늘리기보다 나가는 모임은 골라서 가 보세요.');
      } else {
        s.push('2027년은 관계의 속도보다 내 중심을 잡는 데 힘이 실리는 해예요. 마음에 드는 사람이 생겨도 서두르지 말고, 대화의 결을 맞춰 가는 편이 좋아요. 내가 편한 자리에서 만난 인연이 오래가요.');
      }
    } else if(topic === 'reunion'){
      if(has(loveGroup) && (flags.stemHap || flags.dayHap)){
        s.push('다시 이어질 문이 완전히 닫히지는 않은 해예요. 합의 기운이 들어와 먼저 연락이 오거나, 오래된 기억이 유독 자주 떠오르기 쉬워요. 다만 그리움인지 진심인지 확인하기 전에, 한 번 더 만나 이야기를 나눠 보는 편이 좋아요.');
      } else if(has(loveGroup)){
        s.push('인연의 기운은 살아 있지만, 다시 이어짐은 서로의 변화에 달려 있어요. 연락의 타이밍보다 내가 어떤 마음으로 돌아가는지가 더 중요해요. 먼저 서운했던 마음을 내려놓고 가벼운 안부로 시작해 보세요.');
      } else {
        s.push('2027년은 지난 인연을 정리하고 나를 돌보는 데 힘이 실리는 해예요. 재회를 서두르기보다 내 마음이 정리된 다음에 연락해도 늦지 않아요. 지금은 그 사람과의 기억을 탓하기보다 내 일상부터 채워 보세요.');
      }
      if(flags.dayChong) s.push('다만 일지에 충이 있어, 연락이 오간다 해도 말이 엇갈리기 쉬워요. 중요한 이야기는 글로 한 번 정리해서 전해 보세요.');
    } else if(topic === 'money'){
      if(has('재성')){
        s.push('재물의 기운이 사주 안으로 들어오는 해예요. 수입이 늘거나, 미뤄 둔 수익이 눈에 보이기 시작해요. 들어오는 만큼 새는 곳(구독·습관적 지출·충동구매)을 함께 적어 두면 남는 돈이 커져요.');
      } else if(has('식상')){
        s.push('재능을 살려 돈으로 잇는 해예요. 큰돈이 한 번에 들어오기보다, 아이디어가 작게 벌어들이는 결이에요. 작게라도 시도해서 기록해 두고, 큰 지출은 하루 묵혔다가 결정하세요.');
      } else if(has('인성')){
        s.push('재물은 크게 움직이기보다 지키는 데 힘이 실리는 해예요. 자격·문서·배움에 쓰는 돈은 씨앗이 되지만, 무리한 투자나 빌린 돈으로 하는 승부는 피하세요. 새는 지출을 막고 작은 저축부터 해두면 마음이 편해요.');
      } else {
        s.push('재물운은 크게 출렁이지 않고 잔잔한 해예요. 수입을 크게 불리기보다, 지출을 정리하고 모으는 데 힘이 실려요. 무리한 투자나 빌린 돈으로 하는 승부는 피하고, 새는 지출부터 막아 보세요.');
      }
      if(has('비겁')) s.push('겁재가 함께 들어와 씀씀이가 커지기 쉬워요. 모임·동업·공동 결제는 미리 나눠 정해 두세요.');
      if(has('관성')) s.push('관성이 함께 들어와 일과 재물이 얽혀요. 성실히 쌓은 평가가 수입으로 이어지기 좋은 해예요.');
    } else if(topic === 'work'){
      if(has('관성')){
        s.push('직장에서는 맡은 역할과 자리가 또렷해지는 해예요. 승진·이직·시험·문서에 좋은 바람이 들어요. 윗사람에게 보여 주는 것보다, 맡은 일을 끝까지 해내는 모습이 더 큰 힘이 돼요.');
      } else if(has('인성')){
        s.push('배움과 자격, 문서운이 들어오는 해예요. 자격증·교육·이직 준비처럼 나를 한 단계 올려 줄 일에 쓰기 좋아요. 선배나 동료의 조언에서 힌트를 얻어요.');
      } else if(has('식상')){
        s.push('내 재주를 직장 안에서 보여 주기 좋은 해예요. 새 업무나 발표, 사이드 프로젝트를 맡기면 빛을 봐요. 말이 앞서지 않게 결과로 보여 주면 평가가 따라와요.');
      } else {
        s.push('동료·팀과의 관계가 한 해의 열쇠예요. 함께하는 일에서 내 몫을 또박또박 챙기고, 경쟁보다 협업에 힘을 실으면 자리가 잡혀요.');
      }
      if(flags.dayChong) s.push('다만 변동의 기운이 있어, 갑작스러운 발령·이동은 한두 달 지켜본 뒤 결정하세요.');
    } else if(topic === 'total'){
      if(has('관성')){
        s.push('2027년은 책임과 자리가 또렷해지는 해예요. 맡은 일을 끝까지 해내는 모습이 평가로 이어지니, 무리하게 벌리기보다 하나를 깊게 파 보세요.');
      } else if(has('재성')){
        s.push('2027년은 기회와 결실이 눈에 보이기 시작하는 해예요. 들어오는 만큼 새는 곳을 막고, 한 해의 목표를 숫자로 적어 두면 좋아요.');
      } else if(has('식상')){
        s.push('2027년은 내 재능과 표현이 밖으로 드러나는 해예요. 작더라도 결과물을 만들어 보여 주는 일이 운을 키워요.');
      } else if(has('인성')){
        s.push('2027년은 배움과 정비로 안쪽을 채우는 해예요. 자격·공부·문서에 좋은 바람이 들어오니, 조급해하기보다 실력을 쌓는 데 쓰면 좋아요.');
      } else {
        s.push('2027년은 나를 중심으로 다시 서는 해예요. 남의 속도보다 내 페이스를 지키고, 올해 꼭 이루고 싶은 한 가지를 작게 정해 보세요.');
      }
      const botGod = TEN_GODS[botTG];
      s.push('한 해의 바탕에는 ' + botGod.name + '의 기운이 자리해요. ' + botGod.bottom);
      if(flags.stemHap) s.push('천간에 합이 들어와 새로운 인연이나 문서로 이어지는 연결의 운이 함께해요.');
      if(flags.dayChong) s.push('변동의 기운이 있어 큰 이동이나 계약은 한 박자 쉬어 가며 결정하세요.');
    }
    return s.join(' ');
  }

  /* ────────────────────────── KST 오늘 날짜 & 일진 ────────────────────────── */
  function kstNow(){
    const d = new Date(Date.now() + 9*3600000);
    return { y:d.getUTCFullYear(), m:d.getUTCMonth()+1, d:d.getUTCDate(), dow:d.getUTCDay() };
  }
  const DOW = ['일','월','화','수','목','금','토'];

  /* ────────────────────────── 7일 특가 (날짜에 따라 자동 표시/종료) ────────────────────────── */
  const OFFER_START = new Date('2026-12-27T00:00:00+09:00').getTime();
  const OFFER_END = new Date('2027-01-04T00:00:00+09:00').getTime(); // 2027-01-03 23:59:59 KST까지
  function offerActive(nowMs){
    const t = nowMs === undefined ? Date.now() : nowMs;
    return t >= OFFER_START && t < OFFER_END;
  }
  function applyOffer(nowMs){
    const on = offerActive(nowMs);
    $('stickyBadge').hidden = !on;
    $('stickyWas').hidden = !on;
    $('stickyPrice').textContent = on ? '1,900원' : '2,900원';
    $('ctaDeal').hidden = !on;
    $('ctaPrice').textContent = on ? '1,900원' : '2,900원';
    $('ctaOriginal').hidden = !on;
    $('ctaPriceNote').textContent = on ? '정가 2,900원에서 34.5% 할인' : '아이스 아메리카노 한 잔 값';
    $('ctaBtn').textContent = on
      ? '전체 2027 신년운세 PDF 받기 — 1,900원'
      : '전체 2027 신년운세 PDF 받기 (2,900원)';
    $('ctaSub').innerHTML = on
      ? '크몽에서도 보기 — <b>STANDARD 5,000원~</b> (수수료 별도) · 선착순 3명 <b>월별 흐름 요약 1장</b> 추가 증정 (1.3까지)'
      : '크몽에서도 보기 — <b>STANDARD 5,000원~</b> (수수료 별도 · 패키지 3종)';
    return on;
  }

  /* ────────────────────────── 화면 그리기 ────────────────────────── */
  const $ = function(id){ return document.getElementById(id); };
  const state = { cal:'solar', gender:null, topic:null };
  const DEFAULT_TITLE = '2027 1분 사주 맛보기 — 정미년 무료 사주 | 유노랩';
  let lastInput = null;
  let toastTimer = null;

  function esc(s){ return String(s).replace(/[&<>\"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]; }); }
  function josaI(word){ const c = word.charCodeAt(word.length - 1); return word + ((c - 0xAC00) % 28 !== 0 ? '이' : '가'); }

  function renderResult(input){
    // input: { name, solar:{y,m,d}, hourIdx, gender, topic, lunarInfo? }
    lastInput = input;
    const chart = computeChart(input.solar, input.hourIdx);
    const dayStem = chart.dayStem;
    const dayInfo = DAY_INFO[dayStem];
    const topTG = tenGodIdx(dayStem, 3);   // 丁
    const botTG = tenGodIdx(dayStem, 5);   // 未의 본기 己
    const top = TEN_GODS[topTG], bot = TEN_GODS[botTG];

    // 오행 분포
    const counts = [0,0,0,0,0];
    chart.pillars.forEach(function(p){ counts[STEM_EL[p.s]]++; counts[BRANCH_EL[p.b]]++; });
    const total = chart.pillars.length * 2;
    let maxEl = 0, minEl = 0;
    for(let i=1;i<5;i++){
      if(counts[i] > counts[maxEl]) maxEl = i;
      if(counts[i] < counts[minEl]) minEl = i;
    }

    // 상호작용
    const inter = buildInteractions(chart.pillars);
    const dayBranch = chart.pillars[2].b;
    const flags = {
      stemHap: chart.pillars.some(function(p){ return p.s === 8; }),
      dayHap: [6,3,11].indexOf(dayBranch) !== -1,
      dayChong: dayBranch === 1
    };

    // 이름 (없어도 자연스럽게)
    const name = (input.name || '').trim().slice(0, 12);

    // 머리글
    const s = input.solar;
    const tLabel = TOPIC_LABEL[input.topic];
    const gLabel = input.gender === 'M' ? '남성' : '여성';
    let meta = '';
    if(input.lunarInfo){
      meta = '음력 ' + input.lunarInfo.y + '년 ' + input.lunarInfo.m + '월 ' + input.lunarInfo.d + '일'
        + (input.lunarInfo.leap ? ' (윤달)' : '') + ' → 양력 ' + s.y + '.' + pad2(s.m) + '.' + pad2(s.d) + ' · ' + gLabel + ' · ' + tLabel;
    } else {
      meta = s.y + '.' + pad2(s.m) + '.' + pad2(s.d) + ' (양력) · ' + gLabel + ' · ' + tLabel;
    }
    $('resMeta').textContent = meta;
    $('resName').textContent = name
      ? name + '님의 2027 정미년 한 조각'
      : s.y + '년 ' + s.m + '월 ' + s.d + '일생의 2027 정미년 한 조각';
    document.title = (name ? name + '님의 ' : '') + '2027 정미년 한 조각 · 1분 사주 맛보기';

    // 원국
    const caps = ['년주','월주','일주','시주'];
    let chartHtml = '';
    for(let i=0;i<4;i++){
      const p = chart.pillars[i];
      const isDay = i === 2;
      if(p){
        chartHtml += '<div class="pillar-col' + (isDay ? ' is-day' : '') + '">'
          + '<span class="pcap">' + caps[i] + (isDay ? ' · 나' : '') + '</span>'
          + '<span class="pch el-' + STEM_EL[p.s] + '">' + STEMS[p.s] + '</span>'
          + '<span class="pch el-' + BRANCH_EL[p.b] + '">' + BRANCHES[p.b] + '</span>'
          + '<span class="pko">' + STEM_KO[p.s] + BRANCH_KO[p.b] + '</span></div>';
      } else {
        chartHtml += '<div class="pillar-col is-empty"><span class="pcap">시주</span>'
          + '<span class="pch pch-empty">—</span><span class="pch pch-empty">—</span>'
          + '<span class="pko">시간 모름</span></div>';
      }
    }
    $('chart').innerHTML = chartHtml;

    $('ilganLine').innerHTML = '<b>' + esc(dayInfo.name) + ' 일간</b> · ' + esc(dayInfo.long);
    $('chartNote').textContent = chart.hasHour
      ? '절기(입춘 등) 기준으로 연·월·일·시 네 기둥을 계산했어요.'
      : '시간을 몰라 연·월·일 3주(6글자) 기준으로 계산했어요.';
    $('chartNote').hidden = false;

    // 한 줄 총운
    $('headline').textContent = top.headline;
    $('summary').textContent = '2027 정미년, ' + dayInfo.name + '인 당신에게는 ' + top.name + '의 기운이 들어와요. ' + top.top + ' 한 해의 바탕에는 ' + josaI(bot.name) + ' 자리해요. ' + bot.bottom;
    $('tenGodChips').innerHTML =
      '<span class="tchip"><b>丁</b>' + top.name + ' · 겉으로 드러나는 기운</span>' +
      '<span class="tchip"><b>未</b>' + bot.name + ' · 바탕의 결</span>';
    let interHtml = '';
    for(let i=0;i<inter.length;i++){
      interHtml += '<li><span><b>' + esc(inter[i].h) + '</b> — ' + esc(inter[i].t) + '</span></li>';
    }
    $('interactions').innerHTML = interHtml;

    // 오행
    let ohHtml = '';
    for(let i=0;i<5;i++){
      const pct = total ? Math.round(counts[i] / total * 100) : 0;
      const w = counts[i] > 0 ? Math.max(pct, 7) : 0;
      ohHtml += '<div class="oh-row"><span class="oh-name el-' + i + '">' + EL_HANJA[i] + '<i>' + EL_KO[i] + '</i></span>'
        + '<div class="oh-track"><div class="oh-fill oh-' + i + '" style="width:' + w + '%"></div></div>'
        + '<span class="oh-count">' + counts[i] + '</span></div>';
    }
    $('ohaeng').innerHTML = ohHtml;
    const maxInfo = EL_INFO[maxEl], minInfo = EL_INFO[minEl];
    let maxTail = EL_HANJA[maxEl] + ' ' + EL_KO[maxEl] + '(' + counts[maxEl] + '개) — ' + maxInfo.trait;
    if(counts[maxEl] >= 4) maxTail += '. 지나치면 ' + maxInfo.excess;
    $('ohaengNote').innerHTML =
      '<span><b>가장 강한 기운</b> ' + esc(maxTail) + '</span>' +
      '<span><b>보완할 기운</b> ' + esc(EL_HANJA[minEl] + ' ' + EL_KO[minEl] + '(' + counts[minEl] + '개) — ' + minInfo.tip) + '</span>';

    // 키워드
    const kws = [
      { no:'一', w:dayInfo.kw, d:dayInfo.kwDesc },
      { no:'二', w:top.kw, d:top.desc },
      { no:'三', w:minInfo.kw, d:minInfo.kwDesc }
    ];
    let kwHtml = '';
    kws.forEach(function(k){
      kwHtml += '<div class="kw"><span class="kw-no">' + k.no + '</span><strong class="kw-word">' + esc(k.w) + '</strong><span class="kw-desc">' + esc(k.d) + '</span></div>';
    });
    $('keywords').innerHTML = kwHtml;

    // 관심 분야
    $('topicLabelOut').textContent = TOPIC_TITLE[input.topic];
    $('topicText').textContent = buildTopicAdvice(input.topic, dayStem, input.gender, topTG, botTG, flags);

    // 오늘의 행운 포인트
    const today = kstNow();
    const tIdx = mod(julianDayNumber(today.y, today.m, today.d) + 49, 60);
    const tS = tIdx % 10, tB = tIdx % 12;
    const todayTG = tenGodIdx(dayStem, tS);
    $('luckDate').innerHTML = '오늘은 <b>' + today.m + '월 ' + today.d + '일 ' + DOW[today.dow] + '요일</b> · 일진은 <b>'
      + STEMS[tS] + BRANCHES[tB] + '(' + STEM_KO[tS] + BRANCH_KO[tB] + ')일</b> — ' + esc(josaI(TEN_GODS[todayTG].name)) + ' 들어오는 날이에요.';

    const luckItems = [
      { k:'행운의 색', v:minInfo.colorName, sw:minInfo.hex },
      { k:'행운의 숫자', v:minInfo.nums },
      { k:'행운의 방위', v:minInfo.dir },
      { k:'행운의 시간', v:minInfo.time }
    ];
    let luckHtml = '';
    luckItems.forEach(function(it){
      luckHtml += '<div class="luck"><span class="luck-k">' + it.k + '</span><strong class="luck-v">'
        + (it.sw ? '<i class="sw" style="background:' + it.sw + '"></i>' : '') + esc(it.v) + '</strong></div>';
    });
    $('luckGrid').innerHTML = luckHtml;
    $('luckTip').innerHTML = '<b>오늘의 한마디</b> ' + esc(TEN_GODS[todayTG].tip);

    // 가격·CTA(날짜에 따라 특가/정가) + 주소 갱신
    applyOffer();
    syncURL(input);

    // 표시 전환 + 도장 애니메이션 다시 재생
    $('view-form').hidden = true;
    $('view-result').hidden = false;
    const stamp = $('stamp');
    stamp.style.animation = 'none';
    void stamp.offsetWidth;
    stamp.style.animation = '';
    window.scrollTo(0, 0);
  }

  /* ────────────────────────── 주소(공유 링크) ────────────────────────── */
  function buildParams(input){
    const p = new URLSearchParams();
    const name = (input.name || '').trim().slice(0, 12);
    if(name) p.set('n', name);
    const s = input.solar;
    p.set('birth', s.y + '-' + pad2(s.m) + '-' + pad2(s.d));
    if(input.lunarInfo){
      p.set('cal', 'lunar');
      if(input.lunarInfo.leap) p.set('leap', '1');
    } else {
      p.set('cal', 'solar');
    }
    p.set('hour', String(input.hourIdx));
    p.set('gender', input.gender);
    p.set('topic', input.topic);
    return p.toString();
  }
  function baseUrl(){
    if(location.protocol === 'file:') return location.href.split('?')[0].split('#')[0];
    return location.origin + location.pathname;
  }
  function buildShareURL(input){
    if(!input) return baseUrl();
    return baseUrl() + '?' + buildParams(input);
  }
  function syncURL(input){
    try{ history.replaceState(null, '', '?' + buildParams(input)); }catch(e){}
  }
  function clearURL(){
    try{ history.replaceState(null, '', baseUrl()); }catch(e){}
  }

  function parseQuery(){
    const q = new URLSearchParams(location.search);
    const birth = q.get('birth');
    if(!birth) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth);
    if(!m) return null;
    const y = parseInt(m[1], 10), mo = parseInt(m[2], 10), d = parseInt(m[3], 10);
    if(y < 1935 || y > 2015) return null;
    const cal = q.get('cal') === 'lunar' ? 'lunar' : 'solar';
    const leap = q.get('leap') === '1';
    const hourIdx = parseInt(q.get('hour'), 10);
    const hourVal = isNaN(hourIdx) ? -1 : hourIdx;
    if(hourVal < -1 || hourVal > 11) return null;
    const gender = q.get('gender');
    if(gender !== 'M' && gender !== 'F') return null;
    const topic = q.get('topic');
    if(!TOPIC_LABEL[topic]) return null;
    const name = (q.get('n') || '').trim().slice(0, 12);

    let solar, lunarInfo = null;
    if(cal === 'lunar'){
      if(!LUNAR_MAP[y]) return null;
      const lp = lunarLeapMonth(y);
      if(leap && lp !== mo) return null;
      const isLeap = leap && lp === mo;
      const len = lunarMonthLen(y, mo, isLeap);
      if(cpInvalidDay(d, len)) return null;
      solar = lunarToSolar(y, mo, d, isLeap);
      if(!solar) return null;
      lunarInfo = { y:y, m:mo, d:d, leap:isLeap };
    } else {
      if(mo < 1 || mo > 12 || cpInvalidDay(d, new Date(Date.UTC(y, mo, 0)).getUTCDate())) return null;
      solar = { y:y, m:mo, d:d };
    }
    return {
      name:name, cal:cal, leap:leap, birthVal:birth, hourVal:String(hourVal),
      solar:solar, hourIdx:hourVal, gender:gender, topic:topic, lunarInfo:lunarInfo
    };
  }
  function hydrateForm(q){
    $('name').value = q.name;
    $('birth').value = q.birthVal;
    $('hour').value = q.hourVal;
    state.cal = q.cal;
    state.gender = q.gender;
    state.topic = q.topic;
    syncCalButtons();
    if(q.cal === 'lunar' && q.leap && !$('leapWrap').hidden) $('leap').checked = true;
    syncChoiceButtons();
  }

  /* ────────────────────────── 링크 복사·토스트 ────────────────────────── */
  function showToast(msg){
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('is-on'); }, 2800);
  }
  async function copyToClipboard(text){
    if(navigator.clipboard && window.isSecureContext){
      try{ await navigator.clipboard.writeText(text); return true; }catch(e){}
    }
    try{
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    }catch(e){ return false; }
  }

  /* ────────────────────────── 입력 상태·저장 ────────────────────────── */
  function saveDraft(){
    try{
      sessionStorage.setItem('saju2027.input', JSON.stringify({
        name: $('name').value, cal: state.cal, birth: $('birth').value, hour: $('hour').value,
        leap: $('leap').checked, gender: state.gender, topic: state.topic, view: $('view-result').hidden ? 'form' : 'result'
      }));
    }catch(e){}
  }
  function loadDraft(){
    try{
      const raw = sessionStorage.getItem('saju2027.input');
      if(!raw) return null;
      return JSON.parse(raw);
    }catch(e){ return null; }
  }

  function syncCalButtons(){
    document.querySelectorAll('.cal-btn').forEach(function(b){
      b.setAttribute('aria-pressed', b.dataset.cal === state.cal ? 'true' : 'false');
    });
    updateLeapUI();
  }
  function updateLeapUI(){
    const wrap = $('leapWrap');
    const val = $('birth').value;
    if(state.cal !== 'lunar' || !val){ wrap.hidden = true; $('leap').checked = false; return; }
    const parts = val.split('-').map(Number);
    const lp = lunarLeapMonth(parts[0]);
    if(lp && lp === parts[1]){ wrap.hidden = false; }
    else { wrap.hidden = true; $('leap').checked = false; }
  }
  function syncChoiceButtons(){
    document.querySelectorAll('.seg-btn').forEach(function(b){
      b.setAttribute('aria-pressed', b.dataset.gender === state.gender ? 'true' : 'false');
    });
    document.querySelectorAll('.topic').forEach(function(b){
      b.setAttribute('aria-pressed', b.dataset.topic === state.topic ? 'true' : 'false');
    });
  }

  function showError(msg, focusEl){
    const el = $('formErr');
    el.textContent = msg;
    el.hidden = false;
    el.classList.remove('is-shake');
    void el.offsetWidth;
    el.classList.add('is-shake');
    if(focusEl && focusEl.focus) focusEl.focus();
  }
  function clearError(){ $('formErr').hidden = true; }

  function handleSubmit(ev){
    ev.preventDefault();
    clearError();
    const birthVal = $('birth').value;
    if(!birthVal){ showError('생년월일을 먼저 골라 주세요.', $('birth')); return; }
    const parts = birthVal.split('-').map(Number);
    const y = parts[0], m = parts[1], d = parts[2];
    if(y < 1935 || y > 2015){ showError('1935년~2015년 사이 생년월일로 넣어 주세요.', $('birth')); return; }

    let solar = { y:y, m:m, d:d };
    let lunarInfo = null;
    if(state.cal === 'lunar'){
      const lp = lunarLeapMonth(y);
      if(!LUNAR_MAP[y]){ showError('이 해의 음력 자료가 없어요. 양력으로 바꿔 넣어 주세요.', $('birth')); return; }
      const isLeap = $('leap').checked && lp === m;
      const len = lunarMonthLen(y, m, isLeap);
      if(cpInvalidDay(d, len)){ showError('음력으로는 그 달에 ' + len + '일까지만 있어요. 날짜를 다시 확인해 주세요.', $('birth')); return; }
      solar = lunarToSolar(y, m, d, isLeap);
      if(!solar){ showError('음력 날짜를 양력으로 바꾸지 못했어요. 날짜를 다시 확인해 주세요.', $('birth')); return; }
      lunarInfo = { y:y, m:m, d:d, leap:isLeap };
    }
    if(!state.gender){ showError('성별을 골라 주세요.', document.querySelector('.seg-btn')); return; }
    if(!state.topic){ showError('올해 가장 궁금한 고민을 하나 골라 주세요.', document.querySelector('.topic')); return; }

    const hourIdx = parseInt($('hour').value, 10);
    const name = $('name').value.trim().slice(0, 12);
    renderResult({ name:name, solar:solar, hourIdx:hourIdx, gender:state.gender, topic:state.topic, lunarInfo:lunarInfo });
    saveDraft();
  }
  function cpInvalidDay(d, len){ return d < 1 || d > len; }

  /* ────────────────────────── 이벤트 연결 ────────────────────────── */
  document.querySelectorAll('.cal-btn').forEach(function(b){
    b.addEventListener('click', function(){
      state.cal = b.dataset.cal; syncCalButtons(); clearError(); saveDraft();
    });
  });
  $('birth').addEventListener('change', function(){ updateLeapUI(); clearError(); saveDraft(); });
  $('leap').addEventListener('change', function(){ saveDraft(); });
  $('hour').addEventListener('change', function(){ saveDraft(); });
  $('name').addEventListener('input', function(){ saveDraft(); });
  document.querySelectorAll('.seg-btn').forEach(function(b){
    b.addEventListener('click', function(){
      state.gender = b.dataset.gender; syncChoiceButtons(); clearError(); saveDraft();
    });
  });
  document.querySelectorAll('.topic').forEach(function(b){
    b.addEventListener('click', function(){
      state.topic = b.dataset.topic; syncChoiceButtons(); clearError(); saveDraft();
    });
  });
  $('form').addEventListener('submit', handleSubmit);
  $('backBtn').addEventListener('click', function(){
    $('view-result').hidden = true;
    $('view-form').hidden = false;
    document.title = DEFAULT_TITLE;
    clearURL();
    window.scrollTo(0, 0);
    $('birth').focus();
    saveDraft();
  });
  $('shareBtn').addEventListener('click', async function(){
    if(!lastInput) return;
    const url = buildShareURL(lastInput);
    const ok = await copyToClipboard(url);
    showToast(ok
      ? '결과 링크를 복사했어요. 카톡·문자에 붙여넣어 공유해 보세요.'
      : '복사가 안 됐어요. 주소창의 링크를 길게 눌러 복사해 주세요.');
  });

  // 시작: 주소에 결과 값이 있으면 그대로 결과를, 아니면 이번 세션에 남은 입력을 되살린다
  (function init(){
    applyOffer();
    const q = parseQuery();
    if(q){
      hydrateForm(q);
      renderResult({ name:q.name, solar:q.solar, hourIdx:q.hourIdx, gender:q.gender, topic:q.topic, lunarInfo:q.lunarInfo });
      saveDraft();
      return;
    }
    // 결과 값이 붙은 주소인데 형식이 잘못됐다면 지난 결과를 되살리지 않고 폼부터 보여 준다
    if(/[?&](birth|cal|hour|gender|topic|n)=/.test(location.search)) return;
    const d = loadDraft();
    if(d){
      if(d.name) $('name').value = String(d.name).slice(0, 12);
      state.cal = d.cal === 'lunar' ? 'lunar' : 'solar';
      if(d.birth) $('birth').value = d.birth;
      if(d.hour !== undefined) $('hour').value = d.hour;
      state.gender = d.gender || null;
      state.topic = d.topic || null;
      syncCalButtons();
      if(state.cal === 'lunar' && d.leap && !$('leapWrap').hidden) $('leap').checked = true;
      syncChoiceButtons();
      if(d.view === 'result'){ $('form').dispatchEvent(new Event('submit', { cancelable:true, bubbles:true })); }
    }
  })();

  /* ────────────────────────── 검증용 노출(앱 동작에는 영향 없음) ────────────────────────── */
  window.__saju = {
    computeChart: computeChart,
    tenGodIdx: tenGodIdx,
    lunarToSolar: lunarToSolar,
    lunarMonthLen: lunarMonthLen,
    lunarLeapMonth: lunarLeapMonth,
    buildInteractions: buildInteractions,
    buildTopicAdvice: buildTopicAdvice,
    getTerms: getTerms,
    julianDayNumber: julianDayNumber,
    renderResult: renderResult,
    kstNow: kstNow,
    offerActive: offerActive,
    applyOffer: applyOffer,
    buildParams: buildParams,
    buildShareURL: buildShareURL,
    parseQuery: parseQuery,
    OFFER_START: OFFER_START,
    OFFER_END: OFFER_END
  };
})();
