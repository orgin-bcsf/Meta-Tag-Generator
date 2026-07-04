import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-bg-light"
      initial={{ clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)' }}
      animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
      exit={{ y: '-100%' }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.img 
        src={`${import.meta.env.BASE_URL}images/shapes.png`}
        className="absolute left-[-10vw] top-[10vh] h-[80vh] object-contain opacity-80 mix-blend-multiply"
        initial={{ x: -100, rotate: -20 }}
        animate={{ x: 0, rotate: 10 }}
        transition={{ duration: 2, ease: 'easeOut' }}
      />

      <div className="relative z-10 w-[70vw] ml-[20vw] flex flex-col gap-6">
        <motion.div 
          className="bg-primary text-white font-bold text-[3vw] px-8 py-4 rounded-2xl w-fit font-display shadow-lg"
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.2 }}
        >
          1-CLICK MAGIC
        </motion.div>

        <motion.h3 
          className="text-[6.5vw] font-black text-text-primary leading-[1.1] tracking-tight font-display"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          PERFECT CAPTIONS
          <br />
          <motion.span 
            className="text-secondary inline-block"
            animate={phase >= 2 ? { rotate: [-2, 2, -2], scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
          >
            + HASHTAGS
          </motion.span>
        </motion.h3>
      </div>
    </motion.div>
  );
}