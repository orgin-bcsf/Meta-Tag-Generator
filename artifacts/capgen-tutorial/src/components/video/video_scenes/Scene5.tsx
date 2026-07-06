import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),  // initial layout
      setTimeout(() => setPhase(2), 2000), // click copy -> toast
      setTimeout(() => setPhase(3), 4000), // slide layout left to show history
      setTimeout(() => setPhase(4), 8000), // exit
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute top-[10vh] text-center w-full">
        <motion.h2 
          className="text-[4vw] font-display font-bold text-text-primary"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {phase < 3 ? "4. One-click copy" : "5. Always saved to History"}
        </motion.h2>
      </div>

      <div className="flex items-center gap-[4vw] mt-[10vh] w-[80vw] mx-auto relative">
        {/* Main Editor Card */}
        <motion.div 
          className="bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 flex-1 relative"
          animate={{ 
            x: phase >= 3 ? '-10vw' : '10vw',
            scale: phase >= 3 ? 0.9 : 1
          }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="h-[25vh] bg-slate-50 rounded-xl p-6 mb-6">
            <p className="text-[1.8vw] font-medium text-text-primary">
              Chasing sunsets and catching waves! 🌊 Golden hour hits different...
            </p>
            <p className="text-[1.5vw] text-primary mt-4 font-semibold">
              #sunsetlovers #goldenhour #beachvibes
            </p>
          </div>
          
          <motion.div 
            className={`w-full py-4 rounded-xl flex justify-center items-center gap-3 text-[1.8vw] font-bold transition-colors ${phase >= 2 ? 'bg-emerald text-white' : 'bg-primary text-white'}`}
            animate={phase === 2 ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.4 }}
          >
            {phase >= 2 ? (
              <>
                <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Copied to clipboard!
              </>
            ) : (
              <>
                <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
                </svg>
                Copy to Social
              </>
            )}
          </motion.div>
        </motion.div>

        {/* History Sidebar */}
        <motion.div 
          className="w-[30vw] flex flex-col gap-4 absolute right-0"
          initial={{ opacity: 0, x: 50 }}
          animate={phase >= 3 ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {[
            { t: "Coffee shop morning vibes ☕️", h: "#morningcoffee" },
            { t: "New gear setup for 2025! 💻", h: "#workspace" },
            { t: "Quick workout routine 💪", h: "#fitness" }
          ].map((item, i) => (
            <motion.div 
              key={i}
              className="bg-white/80 backdrop-blur border border-slate-200 p-5 rounded-2xl shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ delay: phase >= 3 ? i * 0.15 : 0 }}
            >
              <p className="text-[1.2vw] font-medium truncate">{item.t}</p>
              <p className="text-[1vw] text-primary mt-1">{item.h}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}