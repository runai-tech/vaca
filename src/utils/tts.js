// 🔊 Text-to-Speech 유틸리티
export function speakEnglish(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.82;
  const voices = window.speechSynthesis.getVoices();
  const v = voices.find(x => x.lang === "en-US" && x.name.includes("Samantha"))
    || voices.find(x => x.lang === "en-US")
    || voices.find(x => x.lang.startsWith("en"));
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
}

export function initVoices() {
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }
}
