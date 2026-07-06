import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene6() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),  // cards appear
      setTimeout(() => setPhase(2), 2500), // highlight premium
      setTimeout(() => setPhase(3), 6000), // cards collapse, final logo
      setTimeout(() => setPhase(4), 11000),// exit
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      transition={{ duration: 0.8 }}
    >
      {phase < 3 && (
        <motion.div 
          className="flex justify-center gap-8 w-full max-w-6xl px-[10vw]"
          exit={{ opacity: 0, y: 50 }}
        >
          {/* Free Tier */}
          <motion.div 
            className="flex-1 bg-white rounded-3xl p-8 border-2 border-slate-100 shadow-xl"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <h3 className="text-[2.5vw] font-display font-bold text-text-primary">Free Tier</h3>
            <p className="text-[1.5vw] text-text-secondary mt-2 mb-8">Perfect for starting out.</p>
            <ul className="space-y-4 text-[1.4vw] font-medium text-text-secondary">
              <li className="flex items-center gap-3">
                <Check /> Limited generations
              </li>
              <li className="flex items-center gap-3">
                <Check /> Core moods
              </li>
              <li className="flex items-center gap-3 opacity-50">
                <XIcon /> Voice Input
              </li>
            </ul>
          </motion.div>

          {/* Premium Tier */}
          <motion.div 
            className="flex-1 bg-slate-900 rounded-3xl p-8 border-2 border-primary shadow-2xl relative overflow-hidden"
            initial={{ opacity: 0, y: 50 }}
            animate={phase >= 2 ? { scale: 1.05, y: -10 } : { opacity: 1, y: 0 }}
            transition={{ type: 'spring', delay: 0.4 }}
          >
            {/* Glossy highlight */}
            <div className="absolute top-0 right-0 w-[20vw] h-[20vw] bg-primary/20 blur-[50px] rounded-full pointer-events-none" />
            
            <h3 className="text-[2.5vw] font-display font-bold text-white">Premium</h3>
            <p className="text-[1.5vw] text-slate-400 mt-2 mb-8">For serious creators.</p>
            <ul className="space-y-4 text-[1.4vw] font-medium text-white">
              <li className="flex items-center gap-3">
                <Check className="text-primary" /> Unlimited generations
              </li>
              <li className="flex items-center gap-3">
                <Check className="text-primary" /> All custom moods
              </li>
              <li className="flex items-center gap-3">
                <Check className="text-primary" /> Voice Input Unlock
              </li>
            </ul>
          </motion.div>
        </motion.div>
      )}

      {/* Final Logo Resolve */}
      {phase >= 3 && (
        <motion.div 
          className="flex flex-col items-center justify-center absolute inset-0"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', duration: 1.5 }}
        >
          <div className="w-[10vw] h-[10vw] bg-primary rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/40 mb-6">
            <svg width="5vw" height="5vw" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
              <path d="M5 3v4M3 5h4"/>
            </svg>
          </div>
          <h1 className="text-[8vw] font-display font-black tracking-tighter text-text-primary leading-none">
            CapGen
          </h1>
          <p className="text-[2vw] text-text-secondary font-medium mt-4">
            kumaon-nexusai.com
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

function Check({ className = "text-text-primary" }) {
  return (
    <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  );
}