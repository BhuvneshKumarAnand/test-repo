import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Data ────────────────────────────────────────────────────────────────────

const DEFAULT_MESSAGES = [
  "Hey… I know you said you want to be alone right now. I'll respect that. Just wanted you to know I'm right here whenever you need me 💛",
  "You don't have to force a smile today. It's okay to feel everything you're feeling… I'm still here ❤️",
  "Whatever happened… it doesn't define you. You are still the same beautiful, strong person I know 💫",
  "Take your time. Breathe slowly. You don't have to figure everything out right now 🌿",
  "Even in your quiet moments… you are not alone. I'm just one thought away 💞",
  "I wish I could just sit next to you silently right now… no words, just presence 🤍",
  "You mean so much. On your good days, and especially on your difficult ones 💖",
  "Whenever you feel like talking… or even not talking… I'm here. Always 🌙",
  "Small steps count too. Even just breathing through this moment is enough 🕊️",
  "Your feelings are valid. Every single one of them 🌸",
];

const MOOD_MESSAGES = {
  sad: [
    "It's okay to cry. Tears are just feelings that needed somewhere to go 💧",
    "Sadness is not weakness. It means you feel deeply. And that's beautiful 🫧",
  ],
  anxious: [
    "One breath at a time. You don't have to solve everything right now 🍃",
    "Your nervous system is trying to protect you. You're safe right here 🌊",
  ],
  okay: [
    "Okay is enough. You don't need to feel amazing to deserve kindness 🌤️",
    "Just being here is something. I see you 💛",
  ],
  tender: [
    "Tender hearts feel things more fully. That's a gift, even when it hurts 🥀",
    "It's okay to be soft right now. You don't have to harden up 🌹",
  ],
  hopeful: [
    "Hold onto that little flicker. It knows something 🌱",
    "Hope is brave. Even a small one. Keep it close 🕯️",
  ],
};

const MOODS = [
  { key: "sad", emoji: "😔", label: "Sad" },
  { key: "anxious", emoji: "😟", label: "Anxious" },
  { key: "okay", emoji: "😐", label: "Okay" },
  { key: "tender", emoji: "🥺", label: "Tender" },
  { key: "hopeful", emoji: "🌱", label: "Hopeful" },
];

const QUOTES = [
  "It's okay to take space 🕊️",
  "Feel first. Heal later 🌧️",
  "You don't have to be strong all the time 🤍",
  "Silence can heal too 🌿",
  "Rest is not giving up 🌙",
  "Gentle with yourself, always 🌸",
  "You are more than this moment 💫",
  "Small steps are still steps 🐾",
];

// ─── Breathe phases ───────────────────────────────────────────────────────────

const BREATHE_PHASES = [
  { label: "inhale", duration: 4000, scale: 1.55 },
  { label: "hold", duration: 1500, scale: 1.55 },
  { label: "exhale", duration: 5000, scale: 1 },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function BackgroundBlobs() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute top-[-40px] left-[-40px] w-52 h-52 bg-pink-300 rounded-full blur-3xl opacity-35" />
      <div className="absolute bottom-[-60px] right-[-60px] w-64 h-64 bg-blue-300 rounded-full blur-3xl opacity-35" />
      <div className="absolute top-1/2 left-1/2 w-56 h-56 bg-rose-200 rounded-full blur-3xl opacity-35 -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
}

function FloatingHearts() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <motion.div
        animate={{ y: [0, -25, 0], opacity: [0.3, 0.8, 0.3] }}
        transition={{ repeat: Infinity, duration: 5 }}
        className="absolute top-5 right-6 text-pink-400/70 text-2xl"
      >
        💖
      </motion.div>
      <motion.div
        animate={{ y: [0, -20, 0], opacity: [0.2, 0.6, 0.2] }}
        transition={{ repeat: Infinity, duration: 6, delay: 1 }}
        className="absolute bottom-6 left-6 text-purple-400/60 text-xl"
      >
        💕
      </motion.div>
    </div>
  );
}

function VisitStreak({ count }) {
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mb-5">
      <span>You've been here</span>
      <span className="bg-amber-50 border border-amber-200 text-amber-700 rounded-full px-3 py-0.5 font-medium">
        ✨ {count} time{count !== 1 ? "s" : ""}
      </span>
      <span>today</span>
    </div>
  );
}

function MoodSelector({ activeMood, onSelect }) {
  return (
    <div className="flex justify-center gap-2.5 mb-5">
      {MOODS.map(({ key, emoji, label }) => (
        <motion.button
          key={key}
          whileHover={{ scale: 1.18 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => onSelect(key)}
          title={label}
          className={`w-11 h-11 rounded-full flex items-center justify-center text-xl border-2 transition-colors
            ${activeMood === key
              ? "border-pink-400 bg-white/95 shadow-md"
              : "border-transparent bg-white/60 hover:bg-white/90"
            }`}
        >
          {emoji}
        </motion.button>
      ))}
    </div>
  );
}

function QuoteBar({ quote }) {
  return (
    <div className="bg-gradient-to-r from-pink-50/80 to-purple-50/80 border border-pink-100 rounded-2xl px-4 py-2.5 text-center min-h-[44px] flex items-center justify-center mb-5">
      <AnimatePresence mode="wait">
        <motion.p
          key={quote}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.45 }}
          className="text-sm text-rose-600 italic"
        >
          {quote}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function MessageBox({ message, showHug }) {
  return (
    <div className="relative bg-white/55 border border-pink-100 rounded-2xl px-6 py-6 min-h-[140px] flex items-center justify-center mb-4">
      <AnimatePresence mode="wait">
        <motion.p
          key={message}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.35 }}
          className="text-gray-700 text-base text-center leading-relaxed"
        >
          {message}
        </motion.p>
      </AnimatePresence>

      <AnimatePresence>
        {showHug && (
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1.4 }}
            exit={{ opacity: 0, scale: 0.4 }}
            className="absolute inset-0 flex items-center justify-center text-7xl pointer-events-none bg-white/20 rounded-2xl"
          >
            🤗
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProgressDots({ total, current, onSelect }) {
  return (
    <div className="flex justify-center gap-1.5 mb-5">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          onClick={() => onSelect(i)}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i === current ? "w-5 bg-pink-400" : "w-1.5 bg-pink-200"
          }`}
        />
      ))}
    </div>
  );
}

function ActionRow({ onNext, onHug, liked, onToggleHeart }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onNext}
        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full bg-gradient-to-r from-rose-400 to-pink-500 text-white text-sm font-medium shadow-md"
      >
        Next message 💌
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onHug}
        className="px-4 py-2.5 rounded-full border border-pink-200 bg-white/70 text-rose-500 text-sm hover:bg-pink-50 transition-colors"
      >
        Send hug 🤗
      </motion.button>

      <motion.button
        whileTap={{ scale: 1.3 }}
        onClick={onToggleHeart}
        className={`w-10 h-10 rounded-full flex items-center justify-center text-xl border transition-colors
          ${liked ? "border-pink-300 bg-pink-50" : "border-pink-100 bg-white/70"}`}
      >
        {liked ? "💖" : "🤍"}
      </motion.button>
    </div>
  );
}

function BreatheSection({ active, phase, scale, onToggle }) {
  return (
    <div className="text-center mb-5">
      <button
        onClick={onToggle}
        className="border border-dashed border-purple-300 text-purple-600 rounded-full px-4 py-2 text-sm hover:bg-purple-50 hover:border-solid transition-all"
      >
        {active ? "✕ Stop breathing" : "🌬️ Try a breathing moment"}
      </button>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mt-3 flex flex-col items-center gap-1"
          >
            <motion.div
              animate={{ scale }}
              transition={{ duration: BREATHE_PHASES[phase].duration / 1000, ease: "easeInOut" }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-purple-200 flex items-center justify-center text-sm text-purple-600 font-medium"
            >
              {BREATHE_PHASES[phase].label}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function JournalSection() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);

  const save = () => {
    if (!text.trim()) return;
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full border border-dashed border-pink-200 text-rose-400 rounded-xl py-2 text-sm hover:bg-pink-50 hover:border-solid transition-all"
      >
        ✏️ Write how you're feeling…
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 flex flex-col gap-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Whatever's on your mind… no judgment here 💞"
                rows={4}
                autoFocus
                className="w-full border border-pink-100 rounded-2xl p-3 text-sm text-gray-700 bg-white/70 resize-none outline-none focus:border-pink-300 leading-relaxed placeholder-pink-200"
              />
              <div className="flex items-center justify-between">
                {saved && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs text-emerald-500"
                  >
                    Saved ✓ It's safe here.
                  </motion.span>
                )}
                <button
                  onClick={save}
                  className="ml-auto px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-400 to-pink-500 text-white text-xs font-medium"
                >
                  Save quietly
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [msgIndex, setMsgIndex] = useState(0);
  const [currentMessage, setCurrentMessage] = useState(DEFAULT_MESSAGES[0]);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const [showHug, setShowHug] = useState(false);
  const [activeMood, setActiveMood] = useState(null);
  const [visitCount, setVisitCount] = useState(1);
  const [breatheActive, setBreatheActive] = useState(false);
  const [breathePhase, setBreathePhase] = useState(0);
  const [breatheScale, setBreatheScale] = useState(1);
  const breatheTimer = useRef(null);

  // Rotate quotes
  useEffect(() => {
    const id = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % QUOTES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  // Breathing cycle
  const runBreatheCycle = useCallback((phaseIdx = 0) => {
    const phase = BREATHE_PHASES[phaseIdx];
    setBreathePhase(phaseIdx);
    setBreatheScale(phase.scale);
    breatheTimer.current = setTimeout(() => {
      runBreatheCycle((phaseIdx + 1) % BREATHE_PHASES.length);
    }, phase.duration);
  }, []);

  const startBreathe = useCallback(() => {
    setBreatheActive(true);
    setBreathePhase(0);
    runBreatheCycle(0);
  }, [runBreatheCycle]);

  const stopBreathe = useCallback(() => {
    setBreatheActive(false);
    setBreatheScale(1);
    clearTimeout(breatheTimer.current);
  }, []);

  const toggleBreathe = () => (breatheActive ? stopBreathe() : startBreathe());

  useEffect(() => () => clearTimeout(breatheTimer.current), []);

  // Message helpers
  const goToMsg = (i) => {
    setMsgIndex(i);
    setCurrentMessage(DEFAULT_MESSAGES[i]);
  };

  const nextMsg = () => {
    setVisitCount((c) => c + 1);
    if (activeMood) {
      const pool = MOOD_MESSAGES[activeMood];
      setCurrentMessage(pool[Math.floor(Math.random() * pool.length)]);
    } else {
      const next = (msgIndex + 1) % DEFAULT_MESSAGES.length;
      setMsgIndex(next);
      setCurrentMessage(DEFAULT_MESSAGES[next]);
    }
  };

  const pickMood = (key) => {
    setActiveMood(key);
    const pool = MOOD_MESSAGES[key];
    setCurrentMessage(pool[Math.floor(Math.random() * pool.length)]);
  };

  const sendHug = () => {
    setShowHug(true);
    setTimeout(() => setShowHug(false), 1200);
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdf2f8] via-[#fce7f3] to-[#e0f2fe] flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <BackgroundBlobs />

      <div className="w-full max-w-md relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="bg-white/70 backdrop-blur-2xl shadow-[0_20px_60px_rgba(255,105,180,0.2)] rounded-[2rem] p-8 relative overflow-hidden border border-white/30"
        >
          <FloatingHearts />

          {/* Header */}
          <h1 className="text-3xl font-semibold text-center bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 bg-clip-text text-transparent mb-1">
            Hey Love 🤍
          </h1>
          <p className="text-center text-xs text-gray-500 mb-4 tracking-wide">
            No pressure. Just presence.
          </p>

          <MoodSelector activeMood={activeMood} onSelect={pickMood} />
          <QuoteBar quote={QUOTES[quoteIndex]} />
          <MessageBox message={currentMessage} showHug={showHug} />
          <ProgressDots
            total={DEFAULT_MESSAGES.length}
            current={msgIndex}
            onSelect={goToMsg}
          />
          <ActionRow
            onNext={nextMsg}
            onHug={sendHug}
            liked={liked}
            onToggleHeart={() => setLiked((v) => !v)}
          />
          <BreatheSection
            active={breatheActive}
            phase={breathePhase}
            scale={breatheScale}
            onToggle={toggleBreathe}
          />
        </motion.div>

        <p className="text-center text-xs text-gray-400 mt-5">
          I meant it… I'm not going anywhere 💞
        </p>
        <p className="text-center text-xs text-gray-400 mt-5">
          Made with ❤️ by Bhuvnesh
        </p>
      </div>
    </div>
  );
}