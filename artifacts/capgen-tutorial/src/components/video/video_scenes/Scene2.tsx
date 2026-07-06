import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 800),  // UI pops in
      setTimeout(() => setPhase(2), 2000), // Start typing
      setTimeout(() => setPhase(3), 4500), // Voice mic pulses
      setTimeout(() => setPhase(4), 7000), // exit
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const textToType = "A beautiful sunset at the beach...";
  
  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, x: '10vw' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '-10vw', filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="absolute top-[15vh] text-center w-full">
        <motion.h2 
          className="text-[4vw] font-display font-bold text-text-primary"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          1. Describe your post
        </motion.h2>
      </div>

      {/* Main UI Panel */}
      <motion.div 
        className="w-[60vw] bg-bg-panel rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        initial={{ y: 50, scale: 0.9, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, scale: 1, opacity: 1 } : { y: 50, scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <div className="p-8">
          <div className="flex gap-3 mb-6">
            <div className="w-4 h-4 rounded-full bg-slate-200" />
            <div className="w-16 h-4 rounded-full bg-slate-200" />
          </div>
          
          <div className="relative w-full h-[20vh] bg-slate-50 rounded-xl p-6 border border-slate-100 flex flex-col justify-between">
            <p className="text-[2vw] text-text-primary font-medium">
              {phase >= 2 ? (
                <motion.span>
                  {textToType.split('').map((char, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      {char}
                    </motion.span>
                  ))}
                  <motion.span 
                    className="inline-block w-[3px] h-[2vw] bg-primary ml-1 align-middle"
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                  />
                </motion.span>
              ) : (
                <span className="text-text-muted">What is your post about?</span>
              )}
            </p>

            <div className="self-end flex items-center gap-4">
              <motion.div 
                className="flex items-center gap-3 px-5 py-3 rounded-full bg-emerald/10 text-emerald font-semibold text-[1.2vw]"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={phase >= 3 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring' }}
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <svg width="1.5vw" height="1.5vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" x2="12" y1="19" y2="22"/>
                  </svg>
                </motion.div>
                Or use voice
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}