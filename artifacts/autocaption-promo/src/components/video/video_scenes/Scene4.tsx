import { motion } from 'framer-motion';

export function Scene4() {
  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ scale: 1.5, opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <video 
        src={`${import.meta.env.BASE_URL}videos/bg-gold.mp4`}
        autoPlay
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      <div className="absolute inset-0 bg-black/30" />

      <div className="relative z-10 text-center">
        <motion.div
          className="text-white font-display font-bold text-[4vw] tracking-wider uppercase mb-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Watch the magic happen
        </motion.div>
        
        <motion.h2 
          className="text-[9vw] font-black text-white leading-none tracking-tighter drop-shadow-2xl"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.8 }}
        >
          AI DOES
          <br />
          THE REST.
        </motion.h2>
      </div>
    </motion.div>
  );
}