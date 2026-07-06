import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),  // button appears
      setTimeout(() => setPhase(2), 1500), // button clicked / loading
      setTimeout(() => setPhase(3), 3500), // caption reveals
      setTimeout(() => setPhase(4), 5500), // hashtags reveal
      setTimeout(() => setPhase(5), 9000), // exit
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const captionWords = "Chasing sunsets and catching waves! 🌊 Golden hour hits different when you're exactly where you're meant to be.".split(" ");
  const hashtags = ["#sunsetlovers", "#goldenhour", "#beachvibes", "#oceanbreeze", "#wanderlust"];

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, y: '10vh' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '-10vh', filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="absolute top-[10vh] text-center w-full">
        <motion.h2 
          className="text-[4vw] font-display font-bold text-text-primary"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          3. Generate in seconds
        </motion.h2>
      </div>

      <div className="w-[65vw] mt-[10vh]">
        {/* Generate Button / Loading State */}
        <div className="flex justify-center h-[10vh]">
          <AnimatePresence mode="wait">
            {phase === 1 && (
              <motion.div 
                key="btn"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <div className="px-10 py-5 bg-primary text-white rounded-2xl text-[2.5vw] font-bold shadow-xl flex items-center gap-4">
                  <svg width="3vw" height="3vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
                  </svg>
                  Generate Caption
                </div>
              </motion.div>
            )}

            {phase === 2 && (
              <motion.div 
                key="loading"
                className="flex items-center gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div 
                  className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <span className="text-[2.5vw] font-bold text-primary">Creating magic...</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Result Card */}
        {phase >= 3 && (
          <motion.div 
            className="w-full bg-white rounded-3xl p-8 shadow-2xl border border-slate-200 mt-6"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
              <div className="w-[4vw] h-[4vw] bg-emerald/10 text-emerald rounded-full flex items-center justify-center">
                <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <span className="text-[1.8vw] font-bold text-text-primary">Ready to post!</span>
            </div>

            <p className="text-[2.5vw] leading-relaxed text-text-primary font-medium flex flex-wrap gap-x-3 gap-y-2">
              {captionWords.map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, type: 'spring' }}
                >
                  {word}
                </motion.span>
              ))}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {hashtags.map((tag, i) => (
                <motion.span
                  key={tag}
                  className="px-4 py-2 bg-slate-100 text-primary font-semibold text-[1.5vw] rounded-lg"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={phase >= 4 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                  transition={{ delay: phase >= 4 ? i * 0.1 : 0, type: 'spring', stiffness: 400, damping: 20 }}
                >
                  {tag}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}