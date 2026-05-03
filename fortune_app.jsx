import { useState, useEffect } from "react";

// ─────────────────────────────────────────────
// 천간 / 지지 상수
// ─────────────────────────────────────────────
const HEAVENLY_STEMS   = ["갑","을","병","정","무","기","경","신","임","계"];
const EARTHLY_BRANCHES = ["자","축","인","묘","진","사","오","미","신","유","술","해"];

// ─────────────────────────────────────────────
// 간이 음력 → 양력 변환
// 한국천문연구원 만세력 알고리즘 기반 (역술 사주 계산용)
// ─────────────────────────────────────────────
// 각 원소: [양력 1월1일 기준 음력1월1일까지의 오프셋(일), 월별 대소(big=30/small=29) 비트맵12비트, 윤달번호]
const LUNAR_TABLE = {
  1900:[31,0b100101011010,8],1901:[50,0b010010101101,0],1902:[39,0b010010101011,0],
  1903:[28,0b100100110101,5],1904:[47,0b011010010101,0],1905:[36,0b011011010010,0],
  1906:[25,0b101101001010,4],1907:[44,0b101101010101,0],1908:[34,0b001101010110,0],
  1909:[23,0b100010101110,2],1910:[42,0b100010011101,0],1911:[31,0b010101001101,0],
  1912:[50,0b010101010101,6],1913:[39,0b001001010111,0],1914:[28,0b001001010110,0],
  1915:[47,0b100100101011,5],1916:[37,0b010100100110,0],1917:[26,0b010101001010,0],
  1918:[44,0b101101001010,2],1919:[34,0b110101001010,0],1920:[23,0b110101010101,7],
  1921:[41,0b010101101010,0],1922:[31,0b010010110110,0],1923:[50,0b001001011011,5],
  1924:[39,0b001001001101,0],1925:[28,0b010100100101,0],1926:[47,0b011010010011,4],
  1927:[36,0b011010101001,0],1928:[25,0b011011010100,0],1929:[43,0b101101101010,8],
  1930:[33,0b010110101100,0],1931:[22,0b010101011010,0],1932:[40,0b101001011101,6],
  1933:[30,0b010100101101,0],1934:[49,0b010100101011,0],1935:[38,0b010010101011,4],
  1936:[28,0b100101010101,0],1937:[46,0b101100101010,0],1938:[36,0b110100110100,3],
  1939:[25,0b110101010100,0],1940:[44,0b011010101010,0],1941:[33,0b011011010101,8],
  1942:[22,0b001011010110,0],1943:[40,0b001010101110,0],1944:[30,0b100001011101,6],
  1945:[49,0b100010101011,0],1946:[38,0b010010101011,0],1947:[27,0b010110100101,5],
  1948:[46,0b011101001010,0],1949:[35,0b011101010101,0],1950:[24,0b010110110100,3],
  1951:[43,0b010101110101,0],1952:[32,0b001001110110,0],1953:[21,0b100001011011,8],
  1954:[40,0b100001001101,0],1955:[29,0b010010100101,0],1956:[47,0b101010010010,6],
  1957:[37,0b110101001010,0],1958:[26,0b110101010100,0],1959:[44,0b011010111010,4],
  1960:[34,0b010101101011,0],1961:[23,0b010010101011,0],1962:[42,0b100010100110,3],
  1963:[31,0b101001010110,0],1964:[20,0b101010101010,0],1965:[39,0b101101010110,7],
  1966:[28,0b010101101010,0],1967:[17,0b010100110110,0],1968:[36,0b011010010111,5],
  1969:[25,0b010101001011,0],1970:[44,0b010101010011,0],1971:[33,0b010101010101,3],
  1972:[52,0b010010101011,0],1973:[41,0b001010110101,0],1974:[30,0b010101101010,8],
  1975:[19,0b011010101010,0],1976:[38,0b011010101101,0],1977:[27,0b001010101110,6],
  1978:[46,0b100010011101,0],1979:[35,0b010010101011,0],1980:[24,0b010101010101,4],
  1981:[43,0b011001010110,0],1982:[32,0b011010010110,0],1983:[21,0b101101001011,9],
  1984:[40,0b010110100101,0],1985:[29,0b011011001010,0],1986:[47,0b011011010101,6],
  1987:[36,0b001101101010,0],1988:[25,0b001010110110,0],1989:[44,0b100100110111,5],
  1990:[34,0b010010010110,0],1991:[23,0b101001010101,0],1992:[41,0b101101001010,3],
  1993:[31,0b101110010101,0],1994:[20,0b010110101100,0],1995:[39,0b010101011101,8],
  1996:[28,0b010010101110,0],1997:[16,0b101001011010,0],1998:[35,0b110101001010,5],
  1999:[24,0b110101010101,0],2000:[43,0b010101101010,4],2001:[33,0b010010110110,0],
  2002:[22,0b001001011011,0],2003:[41,0b001001001101,2],2004:[29,0b010100100101,0],
  2005:[48,0b011010010011,0],2006:[37,0b011010100110,7],2007:[27,0b010101010110,0],
  2008:[46,0b010101010101,0],2009:[35,0b010010110101,5],2010:[24,0b011001011010,0],
  2011:[42,0b101010101010,0],2012:[32,0b101101010010,4],2013:[21,0b110101010101,0],
  2014:[40,0b010110101010,0],2015:[29,0b010110110101,9],2016:[17,0b001010110110,0],
  2017:[36,0b100100111011,0],2018:[25,0b010010010111,6],2019:[44,0b001001010101,0],
  2020:[33,0b010100101010,0],2021:[22,0b101101001010,11],2022:[40,0b010110100101,0],
  2023:[29,0b011011001010,0],2024:[48,0b011011010101,6],2025:[37,0b001101101010,0],
  2026:[26,0b001010110110,0],2027:[45,0b100100110111,5],2028:[34,0b010010010110,0],
  2029:[23,0b101001010101,0],2030:[41,0b101101001010,3],
};

function lunarToSolar(ly, lm, ld) {
  const entry = LUNAR_TABLE[ly];
  if (!entry) return null;
  const [jan1Offset, monthBits, leapMonth] = entry;

  // 음력 각 월의 일수 계산
  const getMonthDays = (m, isLeap) => {
    const idx = isLeap ? leapMonth : m;
    const bit = isLeap ? (monthBits >> (12 - leapMonth - 0.5 | 0)) & 1
                       : (monthBits >> (12 - m)) & 1;
    return bit ? 30 : 29;
  };

  let totalDays = jan1Offset - 1; // 양력 1월 1일로부터의 오프셋
  for (let m = 1; m < lm; m++) {
    totalDays += (monthBits >> (12 - m)) & 1 ? 30 : 29;
  }
  totalDays += ld - 1;

  const base = new Date(ly, 0, 1);
  base.setDate(base.getDate() + totalDays);
  return { year: base.getFullYear(), month: base.getMonth() + 1, day: base.getDate() };
}

// ─────────────────────────────────────────────
// 사주 계산
// ─────────────────────────────────────────────
function getStemBranch(year, month, day) {
  // 1900-01-01 = 경진일 (경=6번째, 진=4번째)
  const base   = new Date(1900, 0, 1);
  const target = new Date(year, month - 1, day);
  const diff   = Math.floor((target - base) / 86400000);
  return {
    stem:   HEAVENLY_STEMS[  ((6 + diff) % 10 + 10) % 10],
    branch: EARTHLY_BRANCHES[((4 + diff) % 12 + 12) % 12],
  };
}
function calcYearPillar(y)    { return { stem: HEAVENLY_STEMS[((y-4)%10+10)%10], branch: EARTHLY_BRANCHES[((y-4)%12+12)%12] }; }
function calcMonthPillar(y,m) {
  const base = (y-1900)*12+(m-1)+14;
  return { stem: HEAVENLY_STEMS[(base%10+10)%10], branch: EARTHLY_BRANCHES[((m+1)%12+12)%12] };
}
function calcHourPillar(dp) {
  const h   = new Date().getHours();
  const bi  = Math.floor(((h+1)%24)/2);
  const si  = (HEAVENLY_STEMS.indexOf(dp.stem)%5*2 + bi) % 10;
  return { stem: HEAVENLY_STEMS[si], branch: EARTHLY_BRANCHES[bi] };
}
const isMujin = (s,b) => s==="무" && b==="진";

// ─────────────────────────────────────────────
// 운세 생성
// ─────────────────────────────────────────────
function generateFortune(name, ly, lm, ld) {
  const solar = lunarToSolar(ly, lm, ld);
  const sy = solar?.year  ?? ly;
  const sm = solar?.month ?? lm;
  const sd = solar?.day   ?? ld;

  const today        = new Date();
  const todayP       = getStemBranch(today.getFullYear(), today.getMonth()+1, today.getDate());
  const birthP       = getStemBranch(sy, sm, sd);
  const yearP        = calcYearPillar(sy);
  const monthP       = calcMonthPillar(sy, sm);
  const hourP        = calcHourPillar(todayP);
  const mujin        = isMujin(todayP.stem, todayP.branch);
  const specialDay   = birthP.stem===todayP.stem || birthP.branch===todayP.branch;

  const ns  = name.split("").reduce((a,c)=>a+c.charCodeAt(0),0);
  const ds  = ly + lm*31 + ld*7 + today.getDate()*13;
  const seed= (ns*37+ds) % 100;

  const mBonus = mujin ? 15 : 0;
  const sBonus = specialDay ? 10 : 0;
  const total  = Math.min(99, 40+(seed%40)+mBonus+sBonus);

  const scores = {
    재물:    Math.min(99, 30+(seed*3)%50+mBonus),
    건강:    Math.min(99, 40+(seed*7)%40+Math.floor(mBonus/2)),
    인간관계: Math.min(99, 35+(seed*11)%45+sBonus),
    직업:    Math.min(99, 45+(seed*5)%35+mBonus),
    애정:    Math.min(99, 25+(seed*9)%55),
  };

  const msgs = [
    `${name}님, 오늘은 ${todayP.stem}${todayP.branch}일로 ${mujin ? "✦ 무진일주(戊辰日柱)의 강력한 기운이 흐르는 특별한 날" : "새로운 기운이 펼쳐지는 날"}입니다.`,
    `${name}님의 생일주(${birthP.stem}${birthP.branch})와 오늘의 일지(${todayP.stem}${todayP.branch})가 ${specialDay ? "공명(共鳴)하여 귀인을 만날 수 있는" : "조화를 이루는"} 날입니다.`,
    `연주 ${yearP.stem}${yearP.branch}, 월주 ${monthP.stem}${monthP.branch}의 기운이 어우러져 ${total>=70 ? "길한 기운이 가득한":"신중함이 필요한"} 하루가 예상됩니다.`,
  ];

  const details = {
    재물:     scores.재물>=70     ? "재물운이 강하게 흐릅니다. 새로운 수입원이나 예상치 못한 이익이 기대됩니다."
              : scores.재물>=50   ? "재물운이 보통입니다. 큰 지출은 삼가고 안정적인 자산 관리에 집중하세요."
              :                     "재물에 주의가 필요합니다. 충동 구매나 보증은 피하고 절약하는 자세가 필요합니다.",
    건강:     scores.건강>=70     ? "건강 기운이 충만합니다. 활동적인 운동이나 새 루틴을 시작하기 좋은 날입니다."
              : scores.건강>=50   ? "건강 상태가 평탄합니다. 과로를 피하고 규칙적인 식사와 수면을 챙기세요."
              :                     "건강에 각별히 신경 쓰세요. 몸의 신호에 귀를 기울이고 충분한 휴식이 필요합니다.",
    인간관계: scores.인간관계>=70 ? "인연의 기운이 강합니다. 귀인을 만나거나 오래된 인연이 깊어질 수 있습니다."
              : scores.인간관계>=50? "인간관계가 무난합니다. 먼저 연락하면 좋은 결과가 생길 수 있습니다."
              :                     "오해나 갈등이 생길 수 있습니다. 말을 아끼고 타인의 입장을 먼저 헤아려 보세요.",
    직업:     scores.직업>=70     ? "직업운이 빛납니다. 업무에서 인정받거나 중요한 기회가 찾아올 수 있습니다."
              : scores.직업>=50   ? "직업운이 안정적입니다. 맡은 임무에 충실하면 서서히 인정받을 것입니다."
              :                     "직업적으로 인내가 필요한 시기입니다. 성급한 결정보다 현상 유지가 유리합니다.",
    애정:     scores.애정>=70     ? "애정운이 활발합니다. 솔직한 감정 표현이 관계를 한 단계 발전시킵니다."
              : scores.애정>=50   ? "애정운이 잔잔합니다. 일상의 작은 배려가 큰 의미를 만듭니다."
              :                     "애정 관계에서 오해가 생길 수 있습니다. 감정보다 이성적인 대화를 우선시하세요.",
  };

  const lucky = {
    색상: ["붉은색","황금색","청색","흰색","에메랄드","분홍색"][seed%6],
    방향: ["동","서","남","북","동남","서북"][seed%6],
    숫자: [1,3,5,7,9][seed%5],
    시간: ["오전 9-11시","오후 1-3시","오후 3-5시","오후 7-9시"][seed%4],
  };

  const advice = mujin
    ? `오늘은 무진일주(戊辰日柱)의 날입니다. 무토(戊土)의 산 같은 안정감과 진토(辰土)의 용(龍) 기운이 합쳐져 강력한 추진력이 생깁니다. ${name}님, 중요한 결정과 새 시작에 매우 유리한 에너지가 흐르는 하루입니다.`
    : `오늘의 일주 ${todayP.stem}${todayP.branch}은(는) ${name}님에게 ${total>=65?"길한":"신중한"} 기운을 전달합니다. 사주의 흐름에 순응하며 내면에 귀를 기울이는 하루가 되시길 바랍니다.`;

  return {
    todayP, birthP, yearP, monthP, hourP, mujin, specialDay,
    total, scores, msg: msgs[seed%3], details, lucky, advice,
    solarDate: solar ? `${solar.year}.${solar.month}.${solar.day}` : "변환 오류",
    date: today.toLocaleDateString("ko-KR"),
    time: today.toLocaleTimeString("ko-KR"),
  };
}

// ─────────────────────────────────────────────
// 점수 유틸
// ─────────────────────────────────────────────
const grade = s => s>=85?"대길":s>=70?"길":s>=55?"평":s>=40?"주의":"흉";
const gColor= s => s>=85?"#c47c1e":s>=70?"#2a9d5c":s>=55?"#2980b9":s>=40?"#e67e22":"#c0392b";

const GaugeBar = ({ score, label }) => (
  <div style={{ marginBottom:"12px" }}>
    <div style={{ display:"flex", justifyContent:"space-between", fontSize:"13px", marginBottom:"5px" }}>
      <span style={{ fontWeight:600, color:"#3a2e20" }}>{label}</span>
      <span style={{ color:gColor(score), fontWeight:700 }}>{grade(score)} ({score})</span>
    </div>
    <div style={{ background:"#e8ddd0", borderRadius:"6px", height:"10px", overflow:"hidden" }}>
      <div style={{ width:`${score}%`, height:"100%", borderRadius:"6px",
        background:`linear-gradient(90deg,${gColor(score)}99,${gColor(score)})`,
        transition:"width 1.2s cubic-bezier(.4,0,.2,1)" }} />
    </div>
  </div>
);

// ─────────────────────────────────────────────
// 메인
// ─────────────────────────────────────────────
export default function FortuneApp() {
  const years  = Array.from({length:100}, (_,i)=>2010-i);
  const months = Array.from({length:12},  (_,i)=>i+1);
  const days   = Array.from({length:30},  (_,i)=>i+1);

  const [name,       setName]       = useState("");
  const [year,       setYear]       = useState(1990);
  const [month,      setMonth]      = useState(1);
  const [day,        setDay]        = useState(1);
  const [fortune,    setFortune]    = useState(null);
  const [history,    setHistory]    = useState([]);
  const [tab,        setTab]        = useState("input");
  const [apiLoading, setApiLoading] = useState(false);
  const [apiMsg,     setApiMsg]     = useState("");

  useEffect(()=>{
    try { const s=localStorage.getItem("fortune_v3"); if(s) setHistory(JSON.parse(s)); } catch{}
  },[]);

  const save = (f,n,y,m,d,ai) => {
    const r={id:Date.now(),name:n,year:y,month:m,day:d,fortune:f,aiMessage:ai,savedAt:new Date().toLocaleString("ko-KR")};
    const u=[r,...history].slice(0,50);
    setHistory(u);
    try{localStorage.setItem("fortune_v3",JSON.stringify(u));}catch{}
  };

  const callAI = async (f,n) => {
    setApiLoading(true); setApiMsg("");
    try {
      const prompt=`당신은 한국 전통 역술의 대가입니다. 무진일주(戊辰日柱)를 중심으로 사주를 해석합니다.
사용자: ${n} / 생일주: ${f.birthP.stem}${f.birthP.branch} / 연주: ${f.yearP.stem}${f.yearP.branch} / 월주: ${f.monthP.stem}${f.monthP.branch} / 오늘일주: ${f.todayP.stem}${f.todayP.branch} / 무진일 여부: ${f.mujin?"예":"아니오"} / 총운: ${f.total}/99
위 정보로 ${n}님에게 오늘 하루 역술 조언을 3-4문장으로 해주세요. 무진일주 특성(戊土 산 같은 안정감, 辰 용 기운)을 반영하고 전통 역술 용어를 자연스럽게 섞어 작성하세요.`;
      const res  = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]}),
      });
      const data = await res.json();
      const msg  = data.content?.map(b=>b.text||"").join("")||"";
      setApiMsg(msg); return msg;
    } catch{ return ""; } finally{ setApiLoading(false); }
  };

  const handleFortune = async () => {
    if(!name.trim()) return;
    setTab("result");
    const f = generateFortune(name, year, month, day);
    setFortune(f);
    const ai = await callAI(f, name);
    save(f, name, year, month, day, ai);
  };

  const selectRecord = r => {
    setFortune(r.fortune); setApiMsg(r.aiMessage||"");
    setName(r.name); setYear(r.year); setMonth(r.month); setDay(r.day);
    setTab("result");
  };

  // ── 컬러 팔레트 (밝은 한지/오방색 톤)
  const C = { bg:"#fdf8f0", card:"#ffffff", border:"#e8ddd0", accent:"#c47c1e", accentL:"#f0a83a",
              text:"#3a2e20", sub:"#7a6a50", faint:"#b8a888", tabBg:"#f5ede0" };

  const S = {
    app:  { minHeight:"100vh", background:"linear-gradient(160deg,#fdf8f0 0%,#f7f0e4 60%,#f0e8d8 100%)",
            fontFamily:"'Noto Serif KR','Noto Serif',serif", color:C.text },
    wrap: { maxWidth:"660px", margin:"0 auto", padding:"24px 16px 56px" },
    hdr:  { textAlign:"center", marginBottom:"26px", paddingTop:"12px" },
    embl: { width:"76px",height:"76px",margin:"0 auto 14px",borderRadius:"50%",
            border:`2px solid ${C.accentL}88`,background:"radial-gradient(circle,#fff8ee,#fdf0dc)",
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:"34px",
            boxShadow:`0 4px 24px ${C.accentL}44` },
    ttl:  { fontSize:"26px",fontWeight:700,letterSpacing:"5px",marginBottom:"5px",
            background:`linear-gradient(135deg,${C.accent},#8b5a0a,${C.accent})`,
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" },
    sub:  { fontSize:"12px",color:C.faint,letterSpacing:"3px" },
    tabs: { display:"flex",gap:"3px",marginBottom:"20px",background:C.tabBg,borderRadius:"14px",
            padding:"4px",border:`1px solid ${C.border}` },
    tab:  a => ({ flex:1,padding:"10px",textAlign:"center",borderRadius:"10px",cursor:"pointer",
                  fontSize:"13px",letterSpacing:"1px",transition:"all .25s",fontWeight:a?700:400,
                  background:a?C.card:"transparent", color:a?C.accent:C.faint,
                  boxShadow:a?`0 2px 8px ${C.accent}22`:"none",
                  border:a?`1px solid ${C.border}`:"1px solid transparent" }),
    card: { background:C.card,border:`1px solid ${C.border}`,borderRadius:"16px",
            padding:"22px",marginBottom:"14px",boxShadow:"0 2px 16px #c8a86822" },
    lbl:  { fontSize:"11px",letterSpacing:"2px",color:C.faint,marginBottom:"8px",display:"block" },
    sel:  { background:C.bg,border:`1.5px solid ${C.border}`,borderRadius:"9px",color:C.text,
            padding:"10px 12px",fontSize:"14px",outline:"none",appearance:"none",cursor:"pointer",
            width:"100%",fontFamily:"'Noto Serif KR',serif" },
    inp:  { background:C.bg,border:`1.5px solid ${C.border}`,borderRadius:"9px",color:C.text,
            padding:"12px 16px",fontSize:"15px",outline:"none",width:"100%",boxSizing:"border-box",
            letterSpacing:"1px",fontFamily:"'Noto Serif KR',serif" },
    ntc:  { background:"#fff8e8",border:"1px solid #f0c84088",borderRadius:"10px",
            padding:"13px 16px",marginBottom:"16px" },
    btn:  { width:"100%",padding:"15px",borderRadius:"12px",border:"none",
            background:`linear-gradient(135deg,${C.accentL},${C.accent})`,color:"#fff",
            fontSize:"15px",fontWeight:700,letterSpacing:"3px",cursor:"pointer",marginTop:"4px",
            boxShadow:`0 4px 20px ${C.accent}44`,fontFamily:"'Noto Serif KR',serif" },
    pill: { background:C.bg,border:`1px solid ${C.border}`,borderRadius:"10px",
            padding:"12px 8px",textAlign:"center",flex:1 },
    sc:   sc => ({ width:"90px",height:"90px",borderRadius:"50%",flexShrink:0,
                   border:`2.5px solid ${gColor(sc)}66`,
                   background:`radial-gradient(circle,${gColor(sc)}18,#fff8ee)`,
                   display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
                   boxShadow:`0 4px 20px ${gColor(sc)}22` }),
    div:  { border:"none",borderTop:`1px solid ${C.border}`,margin:"14px 0" },
    hi:   { background:C.bg,border:`1px solid ${C.border}`,borderRadius:"10px",
            padding:"14px 16px",marginBottom:"8px",cursor:"pointer",transition:"all .2s",
            display:"flex",justifyContent:"space-between",alignItems:"center" },
    mbadge:{ display:"inline-flex",alignItems:"center",gap:"5px",background:"#e8f4fd",
             border:"1px solid #a8d4f0",borderRadius:"20px",padding:"4px 12px",
             fontSize:"12px",color:"#1a6a9a",fontWeight:600 },
    hint: { background:"#f9f4ec",borderRadius:"9px",padding:"12px 14px",
            margin:"14px 0",border:`1px solid ${C.border}` },
  };

  return (
    <div style={S.app}>
      <div style={S.wrap}>

        {/* HEADER */}
        <div style={S.hdr}>
          <div style={S.embl}>☯</div>
          <div style={S.ttl}>오늘의 운세</div>
          <div style={S.sub}>무진일주(戊辰日柱) 역술 예측</div>
        </div>

        {/* TABS */}
        <div style={S.tabs}>
          {[["input","✦ 운세 보기"],["result","✦ 결과"],["history","✦ 열람"]].map(([k,l])=>(
            <div key={k} style={S.tab(tab===k)} onClick={()=>setTab(k)}>{l}</div>
          ))}
        </div>

        {/* ══ INPUT ══ */}
        {tab==="input" && (
          <div style={S.card}>

            {/* 이름 */}
            <div style={{marginBottom:"18px"}}>
              <label style={S.lbl}>이 름</label>
              <input style={S.inp} placeholder="성함을 입력하세요" value={name}
                onChange={e=>setName(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&name.trim()&&handleFortune()} />
            </div>

            {/* 음력 생년월일 */}
            <div style={{marginBottom:"6px"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"10px"}}>
                <label style={{...S.lbl,margin:0}}>생 년 월 일</label>
                {/* ── 음력 기준 배지 ── */}
                <span style={S.mbadge}>🌙 음력 기준</span>
              </div>

              {/* ── 음력 입력 안내 주석 (사용자에게 명확히 표시) ── */}
              <div style={S.ntc}>
                <div style={{fontSize:"13px",color:"#7a5500",lineHeight:"1.9",fontWeight:500}}>
                  📌 <strong>아래 날짜는 음력(陰曆) 기준으로 입력하세요.</strong>
                </div>
                <div style={{fontSize:"12px",color:"#9a7520",lineHeight:"1.8",marginTop:"4px"}}>
                  예) 음력 1990년 5월 15일생 → <code style={{background:"#fff3cc",padding:"2px 6px",borderRadius:"4px",fontSize:"12px"}}>1990 / 5 / 15</code> 입력<br/>
                  👉 모르시는 경우, 포털에서 <strong>"양력 음력 변환"</strong>을 검색하시면 확인하실 수 있습니다.<br/>
                  ✦ 입력하신 음력 날짜는 자동으로 양력으로 변환되어 사주가 산출됩니다.
                </div>
              </div>

              <div style={{display:"flex",gap:"8px"}}>
                <div style={{flex:2}}>
                  <select style={S.sel} value={year} onChange={e=>setYear(+e.target.value)}>
                    {years.map(y=><option key={y} value={y}>{y}년</option>)}
                  </select>
                </div>
                <div style={{flex:1}}>
                  <select style={S.sel} value={month} onChange={e=>setMonth(+e.target.value)}>
                    {months.map(m=><option key={m} value={m}>{m}월</option>)}
                  </select>
                </div>
                <div style={{flex:1}}>
                  <select style={S.sel} value={day} onChange={e=>setDay(+e.target.value)}>
                    {days.map(d=><option key={d} value={d}>{d}일</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* 앱 안내 */}
            <div style={S.hint}>
              <div style={{fontSize:"11px",color:C.faint,lineHeight:"1.9"}}>
                ✦ 무진일주(戊辰日柱)를 기반으로 사주 팔자를 해석합니다<br/>
                ✦ 음력 생년월일은 자동으로 양력 변환 후 일주를 산출합니다<br/>
                ✦ 입력된 정보와 운세는 자동 저장되어 언제든 열람 가능합니다
              </div>
            </div>

            <button
              style={{...S.btn, opacity:name.trim()?1:0.45, cursor:name.trim()?"pointer":"not-allowed"}}
              onClick={handleFortune} disabled={!name.trim()}
            >
              운 세 보 기
            </button>
          </div>
        )}

        {/* ══ RESULT 비어있음 ══ */}
        {tab==="result" && !fortune && (
          <div style={{...S.card,textAlign:"center",padding:"48px",color:C.faint}}>
            <div style={{fontSize:"36px",marginBottom:"12px"}}>☯</div>
            <div style={{letterSpacing:"2px"}}>운세 보기 탭에서 정보를 입력하세요</div>
          </div>
        )}

        {/* ══ RESULT ══ */}
        {tab==="result" && fortune && (<>

          {/* 사주 팔자 */}
          <div style={S.card}>
            <label style={S.lbl}>사 주 팔 자 (四柱八字)</label>
            {/* 음력 → 양력 변환 결과 표시 */}
            <div style={{display:"inline-flex",alignItems:"center",gap:"6px",
              background:"#e8f4fd",border:"1px solid #a8d4f0",borderRadius:"20px",
              padding:"4px 13px",fontSize:"12px",color:"#1a6a9a",marginBottom:"12px"}}>
              🌙 음력 {year}.{month}.{day} → ☀️ 양력 {fortune.solarDate}
            </div>
            <div style={{display:"flex",gap:"8px",marginBottom:"12px"}}>
              {[{label:"연주",...fortune.yearP},{label:"월주",...fortune.monthP},
                {label:"일주(생)",...fortune.birthP},{label:"시주",...fortune.hourP}
              ].map(({label,stem,branch})=>(
                <div key={label} style={S.pill}>
                  <div style={{fontSize:"10px",color:C.faint,marginBottom:"5px"}}>{label}</div>
                  <div style={{fontSize:"21px",color:C.accent,fontWeight:700}}>{stem}</div>
                  <div style={{fontSize:"21px",color:C.text}}>{branch}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
              <div style={{padding:"7px 12px",background:C.bg,borderRadius:"8px",fontSize:"12px",
                color:C.sub,border:`1px solid ${C.border}`}}>
                오늘 일주: <strong style={{color:C.accent}}>{fortune.todayP.stem}{fortune.todayP.branch}</strong>
                {fortune.mujin&&<span style={{color:"#c47c1e",marginLeft:"6px",fontWeight:700}}>✦ 무진일주!</span>}
              </div>
              {fortune.specialDay&&(
                <div style={{padding:"7px 12px",background:"#fffbe8",borderRadius:"8px",
                  fontSize:"12px",color:"#8b6000",border:"1px solid #f0d060",fontWeight:600}}>
                  ✦ 생일주 공명
                </div>
              )}
            </div>
          </div>

          {/* 총운 */}
          <div style={S.card}>
            <label style={S.lbl}>총 운 (總運)</label>
            <div style={{display:"flex",alignItems:"center",gap:"18px",marginBottom:"14px"}}>
              <div style={S.sc(fortune.total)}>
                <div style={{fontSize:"22px",fontWeight:700,color:gColor(fortune.total)}}>{fortune.total}</div>
                <div style={{fontSize:"12px",color:gColor(fortune.total),fontWeight:600}}>{grade(fortune.total)}</div>
              </div>
              <div style={{flex:1,fontSize:"14px",lineHeight:"1.9",color:C.sub}}>{fortune.msg}</div>
            </div>
            <hr style={S.div}/>
            <div style={{fontSize:"13px",color:C.faint,lineHeight:"1.9",fontStyle:"italic"}}>{fortune.advice}</div>
          </div>

          {/* 세부 운세 */}
          <div style={S.card}>
            <label style={S.lbl}>세 부 운 세</label>
            {Object.entries(fortune.scores).map(([k,v])=>(
              <div key={k} style={{marginBottom:"14px"}}>
                <GaugeBar score={v} label={k+"운"} />
                <div style={{fontSize:"12px",color:C.faint,paddingLeft:"4px",lineHeight:"1.7"}}>{fortune.details[k]}</div>
              </div>
            ))}
          </div>

          {/* 오늘의 길흉 */}
          <div style={S.card}>
            <label style={S.lbl}>오 늘 의 길 흉</label>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
              {Object.entries(fortune.lucky).map(([k,v])=>(
                <div key={k} style={{background:C.bg,borderRadius:"9px",padding:"12px",
                  border:`1px solid ${C.border}`,textAlign:"center"}}>
                  <div style={{fontSize:"11px",color:C.faint,marginBottom:"5px"}}>행운의 {k}</div>
                  <div style={{fontSize:"17px",color:C.accent,fontWeight:700}}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* AI 역술사 */}
          <div style={S.card}>
            <label style={S.lbl}>✦ AI 역술사 해석</label>
            {apiLoading ? (
              <div style={{textAlign:"center",padding:"28px",color:C.faint}}>
                <div style={{fontSize:"28px",marginBottom:"10px",display:"inline-block",animation:"spin 2s linear infinite"}}>☯</div>
                <div style={{letterSpacing:"1px"}}>역술의 기운을 분석 중...</div>
              </div>
            ) : apiMsg ? (
              <div style={{fontSize:"14px",lineHeight:"2",color:C.sub,fontStyle:"italic"}}>{apiMsg}</div>
            ) : (
              <div style={{fontSize:"13px",color:C.faint}}>역술 해석을 불러올 수 없습니다.</div>
            )}
          </div>

          <div style={{textAlign:"center",fontSize:"11px",color:C.faint,marginBottom:"4px"}}>
            🌙 음력 {year}.{month}.{day} 기준 &nbsp;|&nbsp; {fortune.date} {fortune.time} 자동 저장됨
          </div>
        </>)}

        {/* ══ HISTORY ══ */}
        {tab==="history" && (
          <div style={S.card}>
            <label style={S.lbl}>저 장 된 운 세 내 역</label>
            {history.length===0 ? (
              <div style={{textAlign:"center",padding:"36px",color:C.faint,letterSpacing:"2px"}}>저장된 운세가 없습니다</div>
            ) : history.map(r=>(
              <div key={r.id} style={S.hi} onClick={()=>selectRecord(r)}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=C.accentL;e.currentTarget.style.background="#fffbf4";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.bg;}}>
                <div>
                  <div style={{fontSize:"15px",color:C.text,marginBottom:"3px",fontWeight:600}}>
                    {r.name}님 <span style={{fontSize:"12px",color:C.faint,fontWeight:400}}>🌙 음력 {r.year}.{r.month}.{r.day}</span>
                  </div>
                  <div style={{fontSize:"11px",color:C.faint}}>{r.savedAt}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{color:gColor(r.fortune.total),fontWeight:700,fontSize:"20px"}}>{r.fortune.total}</div>
                  <div style={{fontSize:"11px",color:gColor(r.fortune.total),fontWeight:600}}>{grade(r.fortune.total)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap');
        *{box-sizing:border-box;}
        select option{background:#fdf8f0;color:#3a2e20;}
        input::placeholder{color:#c8b898;}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        button:hover{filter:brightness(1.06);transform:translateY(-1px);}
        button:active{transform:translateY(0);}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:#f5ede0;}
        ::-webkit-scrollbar-thumb{background:#c8a86888;border-radius:3px;}
      `}</style>
    </div>
  );
}
