import { useState, useEffect, useCallback, useRef } from "react";
import { SUNEUNG, IDIOM, toSimple } from "../data/words";
import { speakEnglish, initVoices } from "../utils/tts";

// 공유 데이터에서 테스트용 단순 형식 추출
const SUNEUNG_SIMPLE = toSimple(SUNEUNG);
const IDIOM_SIMPLE = toSimple(IDIOM);

const C = { card:"#12121a", hover:"#1a1a28", bdr:"#2a2a3a", acc:"#6c5ce7", ok:"#00b894", no:"#d63031", txt:"#e8e8f0", dim:"#8888aa", mut:"#555570", warn:"#fdcb6e" };
const F = `'Pretendard',-apple-system,BlinkMacSystemFont,system-ui,sans-serif`;

function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function genChoices(w, all){const o=all.filter(x=>x.ko!==w.ko);return shuffle([w,...shuffle(o).slice(0,3)]);}

function SB({w,sz=18}){const[p,setP]=useState(false);return<button onClick={e=>{e.stopPropagation();setP(true);speakEnglish(w);setTimeout(()=>setP(false),700);}} style={{background:"transparent",border:"none",cursor:"pointer",fontSize:sz,padding:3,opacity:p?1:0.55,transform:p?"scale(1.15)":"scale(1)",transition:"all .2s",lineHeight:1}}>🔊</button>;}

function loadLS(k,fb){try{const v=localStorage.getItem(k);return v?JSON.parse(v):fb;}catch{return fb;}}
function saveLS(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}

export default function VocaTest() {
  const [screen, setScreen] = useState("home");
  const [tab, setTab] = useState("suneung");
  const [quizType, setQuizType] = useState("suneung");
  const [selectedDay, setSelectedDay] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timerSec, setTimerSec] = useState(15);
  const [timeLeft, setTimeLeft] = useState(15);
  const [timerActive, setTimerActive] = useState(false);
  const [wrongNotes, setWrongNotes] = useState(()=>loadLS("vocaWrongNotes",[]));
  const [stats, setStats] = useState(()=>loadLS("vocaStats",{}));
  const [wrongOnlyMode, setWrongOnlyMode] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [quizStartTime, setQuizStartTime] = useState(null);
  const timerRef = useRef(null);
  const prevIdxRef = useRef(-1);

  const pool = tab==="suneung"?SUNEUNG_SIMPLE:IDIOM_SIMPLE;
  const allFlat = Object.values(tab==="suneung"?SUNEUNG_SIMPLE:IDIOM_SIMPLE).flat();
  const allWords = [...Object.values(SUNEUNG_SIMPLE).flat(),...Object.values(IDIOM_SIMPLE).flat()];
  const days = Object.keys(pool);

  useEffect(()=>{initVoices();},[]);
  useEffect(()=>{
    if(screen==="quiz"&&autoSpeak&&questions[currentIdx]&&prevIdxRef.current!==currentIdx){
      prevIdxRef.current=currentIdx;
      setTimeout(()=>speakEnglish(questions[currentIdx].word.en),250);
    }
  },[screen,currentIdx,autoSpeak,questions]);
  useEffect(()=>{
    if(timerActive&&timeLeft>0){timerRef.current=setTimeout(()=>setTimeLeft(t=>t-1),1000);}
    else if(timerActive&&timeLeft===0){handleAnswer(null);}
    return()=>clearTimeout(timerRef.current);
  },[timerActive,timeLeft]);
  useEffect(()=>{saveLS("vocaWrongNotes",wrongNotes);},[wrongNotes]);
  useEffect(()=>{saveLS("vocaStats",stats);},[stats]);

  const startQuiz=(type,day)=>{
    const p=type==="suneung"?SUNEUNG_SIMPLE:IDIOM_SIMPLE;
    const words=p[day];if(!words||!words.length)return;
    const ap=Object.values(p).flat();
    const qs=shuffle(words).map(w=>({word:w,choices:genChoices(w,ap.length>=4?ap:allWords)}));
    prevIdxRef.current=-1;setQuizType(type);setSelectedDay(day);setQuestions(qs);
    setCurrentIdx(0);setScore(0);setAnswers([]);setSelectedAnswer(null);setShowFeedback(false);
    setTimeLeft(timerSec);setTimerActive(true);setQuizStartTime(Date.now());setScreen("quiz");
  };

  const startWrongQuiz=()=>{
    if(wrongNotes.length<4)return;
    const qs=shuffle(wrongNotes).map(w=>({word:w,choices:genChoices(w,allWords)}));
    prevIdxRef.current=-1;setWrongOnlyMode(true);setQuestions(qs);setCurrentIdx(0);setScore(0);
    setAnswers([]);setSelectedAnswer(null);setShowFeedback(false);setTimeLeft(timerSec);
    setTimerActive(true);setQuizStartTime(Date.now());setScreen("quiz");
  };

  const handleAnswer=useCallback((choice)=>{
    if(showFeedback)return;setTimerActive(false);
    const cur=questions[currentIdx];const ok=choice&&choice.ko===cur.word.ko;
    setSelectedAnswer(choice);setShowFeedback(true);setScore(s=>ok?s+1:s);
    setAnswers(a=>[...a,{word:cur.word,chosen:choice,correct:ok}]);
    if(!ok){setWrongNotes(p=>{if(p.some(w=>w.en===cur.word.en&&w.ko===cur.word.ko))return p;return[...p,cur.word];});}
    else if(wrongOnlyMode){setWrongNotes(p=>p.filter(w=>w.en!==cur.word.en));}
    setTimeout(()=>{
      if(currentIdx+1<questions.length){setCurrentIdx(i=>i+1);setSelectedAnswer(null);setShowFeedback(false);setTimeLeft(timerSec);setTimerActive(true);}
      else{const fs=score+(ok?1:0);const el=Math.round((Date.now()-quizStartTime)/1000);
        if(!wrongOnlyMode&&selectedDay){const k=`${quizType}-${selectedDay}`;setStats(p=>({...p,[k]:{lastScore:fs,total:questions.length,lastDate:new Date().toLocaleDateString("ko-KR"),elapsed:el,attempts:(p[k]?.attempts||0)+1,bestScore:Math.max(p[k]?.bestScore||0,fs)}}));}
        setTimerActive(false);setWrongOnlyMode(false);setScreen("result");}
    },1200);
  },[showFeedback,questions,currentIdx,timerSec,wrongOnlyMode,score,quizStartTime,quizType,selectedDay]);

  const s={
    btn:(v="p")=>({display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"12px 24px",borderRadius:10,border:v==="o"?`1px solid ${C.bdr}`:"none",background:v==="p"?C.acc:"transparent",color:v==="p"?"#fff":C.dim,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F,transition:"all .2s"}),
    badge:(c)=>({display:"inline-block",padding:"2px 8px",borderRadius:6,fontSize:11,fontWeight:700,background:c+"20",color:c}),
    tog:(on)=>({padding:"4px 10px",borderRadius:6,fontSize:12,fontWeight:600,border:`1px solid ${on?C.acc:C.bdr}`,background:on?C.acc:"transparent",color:on?"#fff":C.dim,cursor:"pointer",fontFamily:F}),
    row:{background:C.card,borderRadius:12,padding:"12px 16px",marginBottom:10,border:`1px solid ${C.bdr}`,display:"flex",alignItems:"center",justifyContent:"space-between"},
    choiceBtn:(st)=>({width:"100%",padding:"14px 16px",marginBottom:10,borderRadius:12,border:`1.5px solid ${st==="correct"?C.ok:st==="wrong"?C.no:C.bdr}`,background:st==="correct"?C.ok+"18":st==="wrong"?C.no+"18":"transparent",color:st==="dim"?C.mut:C.txt,fontSize:15,fontWeight:500,cursor:st?"default":"pointer",textAlign:"left",transition:"all .2s",fontFamily:F}),
  };

  // HOME
  if(screen==="home"){
    const totalWords=Object.values(pool).flat().length;
    const studiedDays=days.filter(d=>stats[`${tab}-${d}`]).length;
    return(<div>
      <div style={{textAlign:"center",padding:"16px 0 8px"}}>
        <div style={{fontSize:24,fontWeight:800,background:`linear-gradient(135deg,${C.acc},#a29bfe)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>VOCA TEST</div>
      </div>
      <div style={{display:"flex",gap:8,margin:"12px 0 16px"}}>
        <button style={{flex:1,padding:"9px 0",border:`1px solid ${tab==="suneung"?C.acc:C.bdr}`,borderRadius:10,background:tab==="suneung"?C.acc:"transparent",color:tab==="suneung"?"#fff":C.dim,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F}} onClick={()=>setTab("suneung")}>📖 수능 2000</button>
        <button style={{flex:1,padding:"9px 0",border:`1px solid ${tab==="idiom"?C.acc:C.bdr}`,borderRadius:10,background:tab==="idiom"?C.acc:"transparent",color:tab==="idiom"?"#fff":C.dim,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F}} onClick={()=>setTab("idiom")}>💬 고등 숙어</button>
      </div>
      <div style={{...s.row,marginBottom:16}}>
        <div><div style={{fontSize:10,color:C.dim}}>총 단어</div><div style={{fontSize:18,fontWeight:700}}>{totalWords}개</div></div>
        <div style={{textAlign:"center"}}><div style={{fontSize:10,color:C.dim}}>학습한 Day</div><div style={{fontSize:18,fontWeight:700}}>{studiedDays}/{days.length}</div></div>
        <div style={{textAlign:"right"}}><div style={{fontSize:10,color:C.dim}}>오답</div><div style={{fontSize:18,fontWeight:700,color:wrongNotes.length>0?C.no:C.ok}}>{wrongNotes.length}</div></div>
      </div>
      <div style={s.row}><span style={{fontSize:13,color:C.dim}}>⏱ 타이머</span><div style={{display:"flex",gap:6}}>{[5,10,15,20,30].map(t=><button key={t} onClick={()=>setTimerSec(t)} style={s.tog(t===timerSec)}>{t}초</button>)}</div></div>
      <div style={{...s.row,marginBottom:16}}><span style={{fontSize:13,color:C.dim}}>🔊 자동발음</span><div style={{display:"flex",gap:6}}><button onClick={()=>setAutoSpeak(true)} style={s.tog(autoSpeak)}>ON</button><button onClick={()=>setAutoSpeak(false)} style={s.tog(!autoSpeak)}>OFF</button></div></div>
      {days.map(day=>{const k=`${tab}-${day}`;const st=stats[k];const cnt=pool[day].length;return(
        <div key={day} style={{background:C.card,border:`1px solid ${st?C.acc+"40":C.bdr}`,borderRadius:12,padding:"14px 16px",marginBottom:10,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}} onClick={()=>startQuiz(tab,day)}>
          <div><div style={{fontWeight:700,fontSize:15}}>{day}</div><div style={{fontSize:12,color:C.dim,marginTop:2}}>{cnt}개</div></div>
          <div style={{textAlign:"right"}}>{st?<><span style={s.badge(st.lastScore/st.total>=0.8?C.ok:C.warn)}>{st.lastScore}/{st.total} ({Math.round(st.lastScore/st.total*100)}%)</span><div style={{fontSize:11,color:C.mut,marginTop:3}}>{st.attempts}회 · 최고 {st.bestScore}/{st.total}</div></>:<span style={s.badge(C.mut)}>미학습</span>}</div>
        </div>);
      })}
      <div style={{display:"flex",gap:8,marginTop:16,flexWrap:"wrap"}}>
        {wrongNotes.length>=4&&<button style={{...s.btn(),flex:1,minWidth:120,background:C.no}} onClick={startWrongQuiz}>🔥 오답 풀기 ({wrongNotes.length})</button>}
        <button style={{...s.btn("o"),flex:1,minWidth:80}} onClick={()=>setScreen("wrong")}>📋 오답노트</button>
      </div>
    </div>);
  }

  // QUIZ
  if(screen==="quiz"){
    const q=questions[currentIdx];if(!q)return null;
    const pct=(timeLeft/timerSec)*100;
    const gs=(c)=>{if(!showFeedback)return null;if(c.ko===q.word.ko)return"correct";if(selectedAnswer&&c.ko===selectedAnswer.ko&&c.ko!==q.word.ko)return"wrong";return"dim";};
    return(<div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <button style={{...s.btn("o"),padding:"6px 12px",fontSize:12}} onClick={()=>{setTimerActive(false);setWrongOnlyMode(false);setScreen("home");}}>✕ 그만두기</button>
        <div style={{fontSize:13,color:C.dim,fontWeight:600}}>{currentIdx+1}/{questions.length}</div>
        <div style={{fontSize:13,fontWeight:700,color:C.ok}}>{score}점</div>
      </div>
      <div style={{display:"flex",gap:3,marginBottom:12,justifyContent:"center",flexWrap:"wrap"}}>{questions.map((_,i)=><div key={i} style={{width:8,height:8,borderRadius:4,background:i===currentIdx?C.acc:i<answers.length?(answers[i]?.correct?C.ok:C.no):C.bdr,transition:"all .3s"}}/>)}</div>
      <div style={{height:4,borderRadius:2,background:C.bdr,marginBottom:20,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:pct>30?C.acc:pct>15?C.warn:C.no,borderRadius:2,transition:"width 1s linear"}}/></div>
      <div style={{background:C.card,borderRadius:16,padding:"28px 20px",textAlign:"center",border:`1px solid ${C.bdr}`,marginBottom:16}}>
        <div style={{fontSize:12,color:C.dim,marginBottom:6}}>영어 → 한국어</div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
          <div style={{fontSize:28,fontWeight:800,color:showFeedback&&!selectedAnswer?C.no:C.txt}}>{q.word.en}</div>
          <SB w={q.word.en} sz={22}/>
        </div>
        {showFeedback&&!selectedAnswer&&<div style={{color:C.no,fontSize:13,marginTop:8}}>⏰ 시간 초과!</div>}
      </div>
      {q.choices.map((c,i)=><button key={i} style={s.choiceBtn(gs(c))} onClick={()=>!showFeedback&&handleAnswer(c)} disabled={showFeedback}><span style={{marginRight:10,color:C.mut,fontSize:13}}>{["A","B","C","D"][i]}</span>{c.ko}</button>)}
    </div>);
  }

  // RESULT
  if(screen==="result"){
    const total=questions.length;const fs=answers.filter(a=>a.correct).length;const pct=Math.round(fs/total*100);const wrongs=answers.filter(a=>!a.correct);
    const emoji=pct===100?"🎉":pct>=80?"👏":pct>=60?"💪":"📚";const msg=pct===100?"완벽해요!":pct>=80?"잘했어요!":pct>=60?"조금만 더!":"복습이 필요해요";
    return(<div style={{textAlign:"center"}}>
      <div style={{fontSize:64,marginTop:20}}>{emoji}</div><div style={{fontSize:24,fontWeight:800,marginTop:8}}>{msg}</div>
      <div style={{fontSize:48,fontWeight:800,marginTop:12}}><span style={{color:C.ok}}>{fs}</span><span style={{color:C.mut}}> / {total}</span></div>
      <div style={{fontSize:14,color:C.dim,marginTop:4}}>{pct}% 정답률</div>
      {wrongs.length>0&&<div style={{textAlign:"left",marginTop:24}}>
        <div style={{fontSize:14,fontWeight:700,color:C.no,marginBottom:10}}>❌ 틀린 단어 ({wrongs.length}개)</div>
        {wrongs.map((a,i)=><div key={i} style={{background:C.card,borderRadius:10,padding:"12px 14px",marginBottom:8,border:`1px solid ${C.no}20`}}>
          <div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontWeight:700,fontSize:15}}>{a.word.en}</span><SB w={a.word.en} sz={16}/></div>
          <div style={{fontSize:13,color:C.ok,marginTop:3}}>✓ {a.word.ko}</div>
          {a.chosen?<div style={{fontSize:12,color:C.no,marginTop:2}}>✗ 내 답: {a.chosen.ko}</div>:<div style={{fontSize:12,color:C.mut,marginTop:2}}>⏰ 시간 초과</div>}
        </div>)}
      </div>}
      <div style={{display:"flex",gap:8,marginTop:24}}>
        <button style={{...s.btn(),flex:1}} onClick={()=>setScreen("home")}>🏠 홈으로</button>
        {selectedDay&&<button style={{...s.btn("o"),flex:1}} onClick={()=>startQuiz(quizType,selectedDay)}>🔄 다시 풀기</button>}
      </div>
    </div>);
  }

  // WRONG NOTES
  if(screen==="wrong"){return(<div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
      <button style={{...s.btn("o"),padding:"6px 12px",fontSize:12}} onClick={()=>setScreen("home")}>← 뒤로</button>
      <div style={{fontWeight:700,fontSize:16}}>📋 오답 노트</div><div style={{width:60}}/>
    </div>
    {wrongNotes.length===0?<div style={{textAlign:"center",padding:40,color:C.dim}}><div style={{fontSize:40,marginBottom:12}}>🎉</div>오답이 없어요!</div>
    :<>{wrongNotes.map((w,i)=><div key={i} style={{background:C.card,borderRadius:10,padding:"12px 14px",marginBottom:8,border:`1px solid ${C.bdr}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:6}}><SB w={w.en} sz={16}/><span style={{fontWeight:700,fontSize:15}}>{w.en}</span><span style={{color:C.dim,fontSize:14,marginLeft:4}}>{w.ko}</span></div>
      <button style={{background:"transparent",border:"none",color:C.mut,cursor:"pointer",fontSize:16,padding:4}} onClick={()=>setWrongNotes(p=>p.filter((_,j)=>j!==i))}>✕</button>
    </div>)}
    <div style={{display:"flex",gap:8,marginTop:16}}>
      {wrongNotes.length>=4&&<button style={{...s.btn(),flex:1,background:C.no}} onClick={startWrongQuiz}>🔥 오답만 풀기</button>}
      <button style={{...s.btn("o"),flex:1}} onClick={()=>setWrongNotes([])}>🗑 전체 삭제</button>
    </div></>}
  </div>);}

  return null;
}
