import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 4000), // start exiting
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
      <motion.div 
        className="flex items-center gap-6"
        initial={{ y: 50, opacity: 0, scale: 0.8 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}
      >
        <div className="w-[8vw] h-[8vw] bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/30">
          {/* Sparkles Icon */}
          <svg width="4vw" height="4vw" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
            <path d="M5 3v4M3 5h4"/>
          </svg>
        </div>
        <h1 className="text-[7vw] font-display font-bold tracking-tight text-text-primary">
          CapGen
        </h1>
      </motion.div>

      <motion.p 
        className="text-[2.2vw] text-text-secondary mt-8 font-medium max-w-[60vw] text-center"
        initial={{ y: 20, opacity: 0 }}
        animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        The AI Caption & Hashtag Generator for Creators
      </motion.p>
      
      {/* Decorative pulse ring */}
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30vw] h-[30vw] rounded-full border-2 border-primary/20 pointer-events-none"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={phase >= 1 ? { scale: 2, opacity: 0 } : { scale: 0.5, opacity: 0.5 }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
      />
    </motion.div>
  );
}