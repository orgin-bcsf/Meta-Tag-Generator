import { motion } from 'framer-motion';

export function Scene2() {
  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-bg-dark text-white"
      initial={{ x: '100%', skewX: -10 }}
      animate={{ x: 0, skewX: 0 }}
      exit={{ x: '-100%', skewX: 10 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative z-10 flex flex-col items-center">
        <motion.h2 
          className="text-[6vw] font-display font-bold text-center leading-tight mb-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          Thinking of hashtags...
        </motion.h2>

        <div className="flex gap-4">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-4xl text-text-primary"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: [0, -20, 0], opacity: 1 }}
              transition={{ 
                opacity: { duration: 0.4, delay: 0.4 + i * 0.1 },
                y: { repeat: Infinity, duration: 1.5, ease: 'easeInOut', delay: i * 0.2 }
              }}
            >
              💤
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}