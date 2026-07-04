import { motion } from 'framer-motion';

export function Scene6() {
  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-bg-dark text-white"
      initial={{ scale: 1.2, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-10">
        {[...Array(36)].map((_, i) => (
          <div key={i} className="border-[0.5px] border-white/20" />
        ))}
      </div>

      <motion.div 
        className="relative z-10 text-center flex flex-col items-center gap-8"
      >
        <motion.h3 
          className="text-[12vw] font-black font-display text-primary leading-none"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.3 }}
        >
          $9<span className="text-[5vw] text-white/60">/mo</span>
        </motion.h3>

        <motion.div 
          className="bg-accent text-white font-bold text-[3vw] px-10 py-4 rounded-full"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.8 }}
        >
          UNLIMITED CONTENT
        </motion.div>
      </motion.div>
    </motion.div>
  );
}