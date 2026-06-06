import { pickStatusWord } from "./statusVocabulary.js";

const SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const TICK_MS = 80;
const PHRASE_MS = 3000;

export function formatElapsed(ms) {
  const sec = ms / 1000;
  if (sec < 60) {
    return sec < 10 ? `${sec.toFixed(1)}s` : `${Math.floor(sec)}s`;
  }
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function formatTokenCount(tokens) {
  if (tokens < 1000) return `${tokens} tokens`;
  const k = tokens / 1000;
  return `${k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, "")}k tokens`;
}

export function createProgress({ onUpdate } = {}) {
  let spinTimer = null;
  let phraseTimer = null;
  let phase = "idle";
  let text = pickStatusWord("stop");
  let frame = 0;
  let t0 = 0;
  let chars = 0;
  let usageTokens = 0;

  const stopSpinTimer = () => {
    if (spinTimer) {
      clearInterval(spinTimer);
      spinTimer = null;
    }
  };

  const stopPhraseTimer = () => {
    if (phraseTimer) {
      clearInterval(phraseTimer);
      phraseTimer = null;
    }
  };

  const stopTimers = () => {
    stopSpinTimer();
    stopPhraseTimer();
  };

  const notify = () => {
    onUpdate?.();
  };

  const setPhrase = (category) => {
    text = pickStatusWord(category);
  };

  const beginPhraseRotation = () => {
    stopPhraseTimer();
    phraseTimer = setInterval(() => {
      if (phase !== "spin") return;
      text = pickStatusWord("start", text);
      notify();
    }, PHRASE_MS);
  };

  const progress = {
    start() {
      phase = "spin";
      setPhrase("start");
      frame = 0;
      t0 = Date.now();
      chars = 0;
      usageTokens = 0;
      stopTimers();
      spinTimer = setInterval(() => {
        frame += 1;
        notify();
      }, TICK_MS);
      beginPhraseRotation();
      notify();
      return progress;
    },

    succeed() {
      phase = "success";
      setPhrase("succeed");
      stopTimers();
      notify();
      return progress;
    },

    fail() {
      phase = "fail";
      setPhrase("fail");
      stopTimers();
      notify();
      return progress;
    },

    stop() {
      phase = "idle";
      setPhrase("stop");
      t0 = 0;
      chars = 0;
      usageTokens = 0;
      stopTimers();
      notify();
      return progress;
    },

    addTokens(chunk) {
      chars += String(chunk).length;
      notify();
      return progress;
    },

    addUsage(usage) {
      const n = usage?.completion_tokens ?? 0;
      if (n > 0) {
        usageTokens += n;
        chars = 0;
      }
      notify();
      return progress;
    },

    getState() {
      return {
        phase,
        text,
        frame,
        t0,
        tokenCount: usageTokens + Math.ceil(chars / 4),
      };
    },
  };

  return progress;
}

export { SPIN };
