import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 1800),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ scale: 1.2, opacity: 0, filter: 'blur(20px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.img 
        src={`${import.meta.env.BASE_URL}images/creator.png`}
        className="absolute bottom-0 right-[-10%] h-[90vh] object-contain opacity-90"
        initial={{ x: '100%', rotate: 15 }}
        animate={{ x: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 20, delay: 0.2 }}
      />

      <div className="absolute left-[10vw] flex flex-col justify-center h-full z-10 w-[60vw]">
        <motion.div 
          className="bg-secondary text-white font-display font-bold text-[3vw] px-6 py-2 rounded-xl w-fit mb-4 -rotate-3"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: -3 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.5 }}
        >
          TIRED OF
        </motion.div>
        
        <motion.h1 
          className="text-[8vw] font-black text-text-primary leading-[0.85] tracking-tight uppercase font-display"
        >
          {'WRITING'.split('').map((char, i) => (
            <motion.span 
              key={i} 
              className="inline-block"
              initial={{ y: 100, opacity: 0 }}
              animate={phase >= 1 ? { y: 0, opacity: 1 } : { y: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30, delay: phase >= 1 ? i * 0.05 : 0 }}
            >
              {char}
            </motion.span>
          ))}
          <br />
          {'CAPTIONS?'.split('').map((char, i) => (
            <motion.span 
              key={i} 
              className="inline-block text-primary"
              initial={{ y: 100, opacity: 0 }}
              animate={phase >= 2 ? { y: 0, opacity: 1 } : { y: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30, delay: phase >= 2 ? i * 0.05 : 0 }}
            >
              {char}
            </motion.span>
          ))}
        </motion.h1>
      </div>
    </motion.div>
  );
}