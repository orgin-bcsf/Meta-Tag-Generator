import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 800),
      setTimeout(() => setPhase(2), 2000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-bg-light"
      initial={{ scale: 0.5, opacity: 0, borderRadius: '50%' }}
      animate={{ scale: 1, opacity: 1, borderRadius: '0%' }}
      exit={{ opacity: 0, filter: 'blur(20px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div 
        className="text-[10vw] font-black font-display text-primary leading-none tracking-tighter"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: phase >= 1 ? -100 : 0, opacity: 1 }}
        transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
      >
        JUST SPEAK.
      </motion.div>

      {phase >= 1 && (
        <div className="absolute top-[60%] flex items-end gap-2 h-32">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="w-4 bg-accent rounded-full"
              initial={{ height: 4 }}
              animate={{ height: ['10%', '100%', '20%', '80%', '10%'] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
                delay: i * 0.05
              }}
            />
          ))}
        </div>
      )}

      {phase >= 2 && (
        <motion.p
          className="absolute bottom-[15vh] text-[3vw] font-bold text-text-secondary bg-white px-8 py-4 rounded-full shadow-xl"
          initial={{ y: 50, opacity: 0, scale: 0.5 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          "We transcribe it instantly."
        </motion.p>
      )}
    </motion.div>
  );
}