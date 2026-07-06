import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const moods = ["Funny", "Professional", "Inspirational", "Edgy", "Educational"];

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),  // grid appears
      setTimeout(() => setPhase(2), 2500), // select "Inspirational"
      setTimeout(() => setPhase(3), 6000), // exit
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="absolute top-[15vh] text-center w-full">
        <motion.h2 
          className="text-[4vw] font-display font-bold text-text-primary"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          2. Pick a mood
        </motion.h2>
      </div>

      <div className="w-[60vw] max-w-4xl flex flex-wrap justify-center gap-4 mt-[5vh]">
        {moods.map((mood, i) => {
          const isSelected = phase >= 2 && mood === "Inspirational";
          return (
            <motion.div
              key={mood}
              className={`px-8 py-5 rounded-full border-2 text-[2vw] font-semibold flex items-center gap-3 transition-colors duration-300
                ${isSelected 
                  ? 'bg-primary border-primary text-white shadow-xl shadow-primary/30' 
                  : 'bg-white border-slate-200 text-text-secondary'}`}
              initial={{ opacity: 0, y: 30 }}
              animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ 
                type: 'spring', 
                stiffness: 400, 
                damping: 25, 
                delay: phase >= 1 ? i * 0.1 : 0 
              }}
              whileHover={{ scale: 1.05 }}
            >
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring' }}
                >
                  <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </motion.div>
              )}
              {mood}
            </motion.div>
          );
        })}
      </div>

      {/* Simulated cursor */}
      {phase >= 1 && (
        <motion.div 
          className="absolute w-[3vw] h-[3vw] z-50 pointer-events-none"
          initial={{ x: '50vw', y: '50vh', opacity: 0 }}
          animate={phase >= 2 
            ? { x: '10vw', y: '10vh', opacity: 0 } 
            : { x: '0vw', y: '5vh', opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        >
          <svg width="100%" height="100%" viewBox="0 0 24 24" fill="var(--color-secondary)" stroke="white" strokeWidth="2">
            <path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/>
            <path d="m13 13 6 6"/>
          </svg>
        </motion.div>
      )}
    </motion.div>
  );
}