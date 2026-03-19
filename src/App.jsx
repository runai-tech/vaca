import { useState } from "react";
import VocaTest from "./components/VocaTest";
import VocaStudy from "./components/VocaStudy";

const C = { bg:"#0a0a0f", card:"#12121a", bdr:"#2a2a3a", acc:"#6c5ce7", txt:"#e8e8f0", dim:"#8888aa" };
const F = `'Pretendard',-apple-system,BlinkMacSystemFont,system-ui,sans-serif`;

export default function App() {
  const [mode, setMode] = useState("test"); // "test" | "study"

  return (
    <div style={{ fontFamily: F, background: C.bg, minHeight: "100vh", color: C.txt }}>
      {/* Top Mode Tabs */}
      <div style={{
        position: "sticky", top: 0, zIndex: 100,
        background: C.bg, borderBottom: `1px solid ${C.bdr}`,
        padding: "10px 16px 0", maxWidth: 480, margin: "0 auto",
      }}>
        <div style={{ display: "flex", gap: 0 }}>
          {[
            { key: "test", label: "📝 테스트", desc: "4지선다 퀴즈" },
            { key: "study", label: "📖 학습", desc: "플래시카드·리스트·받아쓰기" },
          ].map(tab => (
            <button key={tab.key} onClick={() => setMode(tab.key)} style={{
              flex: 1, padding: "10px 0 8px", border: "none", cursor: "pointer",
              background: "transparent", fontFamily: F,
              borderBottom: mode === tab.key ? `2px solid ${C.acc}` : "2px solid transparent",
              color: mode === tab.key ? C.txt : C.dim,
              fontSize: 14, fontWeight: mode === tab.key ? 700 : 500,
              transition: "all 0.2s",
            }}>
              <div>{tab.label}</div>
              <div style={{ fontSize: 10, marginTop: 2, opacity: 0.7 }}>{tab.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* App Content */}
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 16px 16px" }}>
        {mode === "test" ? <VocaTest /> : <VocaStudy />}
      </div>
    </div>
  );
}
