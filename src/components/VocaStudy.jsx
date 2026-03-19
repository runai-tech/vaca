import { useState, useEffect, useRef } from "react";
import { SUNEUNG, IDIOM } from "../data/words";
import { speakEnglish, initVoices } from "../utils/tts";

const C = { card:"#12121a", hover:"#1a1a28", bdr:"#2a2a3a", acc:"#6c5ce7", ok:"#00b894", no:"#d63031", txt:"#e8e8f0", dim:"#8888aa", mut:"#555570", warn:"#fdcb6e" };
const F = `'Pretendard',-apple-system,BlinkMacSystemFont,system-ui,sans-serif`;

function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function SB({w,sz=18}){const[p,setP]=useState(false);return<button onClick={e=>{e.stopPropagation();setP(true);speakEnglish(w);setTimeout(()=>setP(false),700);}} style={{background:"transparent",border:"none",cursor:"pointer",fontSize:sz,padding:3,opacity:p?1:0.55,transform:p?"scale(1.15)":"scale(1)",transition:"all .2s",lineHeight:1}}>🔊</button>;}

export default function VocaStudy() {
  const [screen, setScreen] = useState("home");
  const [dataType, setDataType] = useState("word");
  const [selDay, setSelDay] = useState(null);
  const [words, setWords] = useState([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mode, setMode] = useState("flash");
  const [dictInput, setDictInput] = useState("");
  const [dictResult, setDictResult] = useState(null);
  const [mastery, setMastery] = useState({});
  const inputRef = useRef(null);

  useEffect(()=>{initVoices();},[]);

  const pool = dataType === "word" ? SUNEUNG : IDIOM;
  const allDays = Object.keys(pool);

  const startStudy = (day, m) => {
    const ws = pool[day] || [];
    setSelDay(day); setWords(m === "flash" ? shuffle(ws) : ws);
    setIdx(0); setFlipped(false); setMode(m);
    setDictInput(""); setDictResult(null); setScreen("study");
    if (m === "dict" && ws[0]) setTimeout(() => speakEnglish(ws[0].en), 300);
  };

  const nextCard = (status) => {
    if (words[idx]) { setMastery(p => ({...p, [`${selDay}-${words[idx].en}`]: status})); }
    if (idx + 1 < words.length) {
      setIdx(i => i + 1); setFlipped(false);
      if (mode === "dict") { setDictInput(""); setDictResult(null); setTimeout(() => speakEnglish(words[idx+1]?.en), 300); }
    } else { setScreen("done"); }
  };

  const checkDict = () => {
    if (!words[idx]) return;
    setDictResult(dictInput.toLowerCase().trim() === words[idx].en.toLowerCase().trim() ? "correct" : "wrong");
  };

  const s = {
    btn:(v="p")=>({display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"11px 20px",borderRadius:10,border:v==="o"?`1px solid ${C.bdr}`:"none",background:v==="p"?C.acc:"transparent",color:v==="p"?"#fff":C.dim,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F,transition:"all .2s"}),
    card:{background:C.card,borderRadius:16,border:`1px solid ${C.bdr}`,overflow:"hidden"},
    tag:(c)=>({display:"inline-block",padding:"2px 8px",borderRadius:5,fontSize:11,fontWeight:700,background:c+"20",color:c}),
  };

  // HOME
  if (screen === "home") return (<div>
    <div style={{textAlign:"center",padding:"16px 0 8px"}}>
      <div style={{fontSize:24,fontWeight:800,background:`linear-gradient(135deg,${C.acc},#a29bfe)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>VOCA STUDY</div>
    </div>
    <div style={{display:"flex",gap:8,margin:"12px 0 16px"}}>
      <button style={{flex:1,padding:"9px 0",border:`1px solid ${dataType==="word"?C.acc:C.bdr}`,borderRadius:10,background:dataType==="word"?C.acc:"transparent",color:dataType==="word"?"#fff":C.dim,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F}} onClick={()=>setDataType("word")}>📖 수능 2000</button>
      <button style={{flex:1,padding:"9px 0",border:`1px solid ${dataType==="idiom"?C.acc:C.bdr}`,borderRadius:10,background:dataType==="idiom"?C.acc:"transparent",color:dataType==="idiom"?"#fff":C.dim,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F}} onClick={()=>setDataType("idiom")}>💬 고등 숙어</button>
    </div>
    {allDays.map(day => {
      const ws = pool[day] || [];
      let k=0,m=0,n=0;
      ws.forEach(w => {const st=mastery[`${day}-${w.en}`];if(st==="know")k++;else if(st==="maybe")m++;else if(st==="no")n++;});
      const studied=k+m+n;
      return (<div key={day} style={{background:C.card,border:`1px solid ${studied>0?C.acc+"40":C.bdr}`,borderRadius:12,padding:"14px 16px",marginBottom:10}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <div><div style={{fontWeight:700,fontSize:15}}>{day}</div><div style={{fontSize:12,color:C.dim,marginTop:2}}>{ws.length}개</div></div>
          {studied>0&&<div><span style={s.tag(C.ok)}>{k}✓</span>{" "}<span style={s.tag(C.warn)}>{m}△</span>{" "}<span style={s.tag(C.no)}>{n}✗</span></div>}
        </div>
        <div style={{display:"flex",gap:6}}>
          <button style={{...s.btn(),flex:1,fontSize:13,padding:"8px 0"}} onClick={()=>startStudy(day,"flash")}>🃏 플래시카드</button>
          <button style={{...s.btn("o"),flex:1,fontSize:13,padding:"8px 0"}} onClick={()=>startStudy(day,"list")}>📋 리스트</button>
          <button style={{...s.btn("o"),flex:1,fontSize:13,padding:"8px 0"}} onClick={()=>startStudy(day,"dict")}>✏️ 받아쓰기</button>
        </div>
      </div>);
    })}
  </div>);

  // FLASHCARD
  if (screen === "study" && mode === "flash") {
    const w = words[idx]; if (!w) return null;
    return (<div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <button style={{...s.btn("o"),padding:"6px 12px",fontSize:12}} onClick={()=>setScreen("home")}>← 뒤로</button>
        <div style={{fontSize:13,color:C.dim,fontWeight:600}}>{idx+1}/{words.length}</div>
        <div style={{fontSize:12,color:C.dim}}>{selDay}</div>
      </div>
      <div style={{height:4,borderRadius:2,background:C.bdr,marginBottom:16,overflow:"hidden"}}><div style={{height:"100%",width:`${((idx+1)/words.length)*100}%`,background:C.acc,borderRadius:2,transition:"width .3s"}}/></div>
      <div style={{...s.card,padding:"24px 20px",minHeight:300,cursor:"pointer"}} onClick={()=>{if(!flipped){setFlipped(true);speakEnglish(w.en);}}}>
        {!flipped?(
          <div style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:260}}>
            <div style={{fontSize:11,color:C.dim,background:C.acc+"20",padding:"2px 10px",borderRadius:6,marginBottom:12}}>영어 → 한국어</div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{fontSize:32,fontWeight:800}}>{w.en}</div><SB w={w.en} sz={22}/>
            </div>
            {w.pr&&<div style={{fontSize:13,color:C.dim,marginTop:6}}>{w.pr}</div>}
            <div style={{marginTop:32,fontSize:12,color:C.mut}}>탭하여 뜻 보기</div>
          </div>
        ):(
          <div>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:12}}>
              <span style={{fontSize:22,fontWeight:700}}>{w.en}</span><SB w={w.en} sz={18}/>
              {w.pr&&<span style={{fontSize:12,color:C.mut}}>{w.pr}</span>}
            </div>
            {w.m.map((mg,i)=>(
              <div key={i} style={{borderTop:i>0?`1px solid ${C.bdr}`:"none",paddingTop:i>0?10:0,marginTop:i>0?10:0}}>
                <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:4}}>
                  {mg.p&&<span style={{fontSize:10,background:C.acc+"25",color:C.acc,padding:"1px 6px",borderRadius:4}}>{mg.p}</span>}
                  <span style={{fontSize:15,fontWeight:600}}>{mg.k}</span>
                </div>
                {mg.ee&&<p style={{fontSize:12,color:C.dim,margin:"4px 0 2px",lineHeight:1.5}}>{mg.ee}</p>}
                {mg.ek&&<p style={{fontSize:11,color:C.mut,margin:0}}>{mg.ek}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
      {flipped&&<div style={{display:"flex",gap:8,marginTop:16}}>
        <button style={{flex:1,padding:"12px",borderRadius:10,border:"none",background:C.no+"20",color:C.no,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F}} onClick={()=>nextCard("no")}>모르겠어요</button>
        <button style={{flex:1,padding:"12px",borderRadius:10,border:"none",background:C.warn+"20",color:C.warn,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F}} onClick={()=>nextCard("maybe")}>애매해요</button>
        <button style={{flex:1,padding:"12px",borderRadius:10,border:"none",background:C.ok+"20",color:C.ok,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F}} onClick={()=>nextCard("know")}>알아요!</button>
      </div>}
    </div>);
  }

  // LIST
  if (screen === "study" && mode === "list") return (<div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
      <button style={{...s.btn("o"),padding:"6px 12px",fontSize:12}} onClick={()=>setScreen("home")}>← 뒤로</button>
      <div style={{fontWeight:700,fontSize:16}}>{selDay}</div>
      <div style={{fontSize:12,color:C.dim}}>{words.length}개</div>
    </div>
    {words.map((w,i)=><div key={i} style={{...s.card,padding:"14px 16px",marginBottom:8}}>
      <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
        <span style={{fontSize:16,fontWeight:700}}>{w.en}</span><SB w={w.en} sz={16}/>
        {w.pr&&<span style={{fontSize:11,color:C.mut}}>{w.pr}</span>}
      </div>
      {w.m.map((mg,j)=><div key={j} style={{marginTop:j>0?8:0}}>
        <div style={{display:"flex",alignItems:"baseline",gap:4}}>
          {mg.p&&<span style={{fontSize:10,color:C.acc,background:C.acc+"15",padding:"0 5px",borderRadius:3}}>{mg.p}</span>}
          <span style={{fontSize:14,fontWeight:500}}>{mg.k}</span>
        </div>
        {mg.ee&&<p style={{fontSize:11,color:C.dim,margin:"3px 0 1px",lineHeight:1.5}}>{mg.ee}</p>}
        {mg.ek&&<p style={{fontSize:10,color:C.mut,margin:0}}>{mg.ek}</p>}
      </div>)}
    </div>)}
  </div>);

  // DICTATION
  if (screen === "study" && mode === "dict") {
    const w = words[idx]; if (!w) return null;
    return (<div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <button style={{...s.btn("o"),padding:"6px 12px",fontSize:12}} onClick={()=>setScreen("home")}>← 뒤로</button>
        <div style={{fontSize:13,color:C.dim,fontWeight:600}}>{idx+1}/{words.length}</div>
        <div style={{fontSize:12,color:C.dim}}>받아쓰기</div>
      </div>
      <div style={{height:4,borderRadius:2,background:C.bdr,marginBottom:16,overflow:"hidden"}}><div style={{height:"100%",width:`${((idx+1)/words.length)*100}%`,background:C.acc,borderRadius:2,transition:"width .3s"}}/></div>
      <div style={{...s.card,padding:"24px 20px",textAlign:"center",marginBottom:16}}>
        <div style={{fontSize:12,color:C.dim,marginBottom:8}}>발음을 듣고 영어를 입력하세요</div>
        <button onClick={()=>speakEnglish(w.en)} style={{fontSize:48,background:"transparent",border:"none",cursor:"pointer",padding:8,opacity:0.7}}>🔊</button>
        <div style={{fontSize:13,color:C.mut,marginTop:4}}>뜻: {w.m.map(x=>x.k).join(", ")}</div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        <input ref={inputRef} value={dictInput} onChange={e=>setDictInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")checkDict();}}
          placeholder="영어 단어 입력..." autoFocus autoComplete="off" autoCapitalize="off"
          style={{flex:1,padding:"12px 16px",borderRadius:10,border:`1px solid ${dictResult==="correct"?C.ok:dictResult==="wrong"?C.no:C.bdr}`,background:C.card,color:C.txt,fontSize:16,fontFamily:F,outline:"none"}}/>
        <button style={s.btn()} onClick={checkDict}>확인</button>
      </div>
      {dictResult&&<div style={{...s.card,padding:"16px",marginBottom:12,borderColor:dictResult==="correct"?C.ok:C.no}}>
        {dictResult==="correct"?<div style={{color:C.ok,fontWeight:700,fontSize:15}}>✓ 정답!</div>
        :<div><div style={{color:C.no,fontWeight:700,fontSize:15,marginBottom:6}}>✗ 오답</div>
          <div style={{fontSize:14}}>정답: <b style={{color:C.ok}}>{w.en}</b></div>
          <div style={{fontSize:13,color:C.dim,marginTop:2}}>내 답: <span style={{color:C.no}}>{dictInput}</span></div></div>}
      </div>}
      {dictResult&&<button style={{...s.btn(),width:"100%"}} onClick={()=>nextCard(dictResult==="correct"?"know":"no")}>다음 →</button>}
    </div>);
  }

  // DONE
  if (screen === "done") {
    const ws = pool[selDay] || [];
    let k=0,m=0,n=0;
    ws.forEach(w => {const st=mastery[`${selDay}-${w.en}`];if(st==="know")k++;else if(st==="maybe")m++;else if(st==="no")n++;});
    return (<div style={{textAlign:"center"}}>
      <div style={{fontSize:52,marginTop:30}}>🎓</div>
      <div style={{fontSize:22,fontWeight:800,marginTop:8}}>학습 완료!</div>
      <div style={{fontSize:14,color:C.dim,marginTop:4}}>{selDay}</div>
      <div style={{display:"flex",justifyContent:"center",gap:16,marginTop:24}}>
        <div><div style={{fontSize:28,fontWeight:700,color:C.ok}}>{k}</div><div style={{fontSize:11,color:C.dim}}>알아요</div></div>
        <div><div style={{fontSize:28,fontWeight:700,color:C.warn}}>{m}</div><div style={{fontSize:11,color:C.dim}}>애매해요</div></div>
        <div><div style={{fontSize:28,fontWeight:700,color:C.no}}>{n}</div><div style={{fontSize:11,color:C.dim}}>모르겠어요</div></div>
      </div>
      <div style={{display:"flex",gap:8,marginTop:24}}>
        <button style={{...s.btn(),flex:1}} onClick={()=>setScreen("home")}>🏠 홈으로</button>
        <button style={{...s.btn("o"),flex:1}} onClick={()=>startStudy(selDay,mode)}>🔄 다시</button>
      </div>
    </div>);
  }

  return null;
}
