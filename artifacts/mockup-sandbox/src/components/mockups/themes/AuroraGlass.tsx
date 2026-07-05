import React, { useState } from 'react';
import './aurora.css';
import { Sparkles, ArrowRight, Check, Mic, Crown, Copy } from 'lucide-react';

const AuroraGlass = () => {
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState("viral");

  return (
    <div className="aurora-theme">
      <div className="aurora-bg-mesh">
        <div className="aurora-blob aurora-blob-1"></div>
        <div className="aurora-blob aurora-blob-2"></div>
        <div className="aurora-blob aurora-blob-3"></div>
      </div>

      <nav className="fixed top-0 inset-x-0 z-50 px-6 py-4 flex items-center justify-between pointer-events-none">
        <div className="aurora-glass px-6 py-3 rounded-full flex items-center gap-3 pointer-events-auto">
          <div className="bg-white/50 p-2 rounded-xl text-[#8b5cf6] shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="aurora-display font-bold text-lg leading-none block text-[#1e293b]">CapGen</span>
            <span className="text-[10px] uppercase tracking-widest text-[#64748b] font-medium">Caption Atelier</span>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 aurora-glass px-3 py-2 rounded-full pointer-events-auto">
          <button className="px-4 py-2 text-sm font-medium text-[#64748b] hover:text-[#1e293b] transition-colors">Sign in</button>
          <button className="aurora-btn px-5 py-2 rounded-full text-sm font-medium">Get started free</button>
        </div>
      </nav>

      <main className="pt-32 pb-24 px-6 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-md border border-white/80 px-4 py-2 rounded-full shadow-sm text-sm font-medium text-[#6366f1]">
            <Sparkles className="w-4 h-4" />
            No signup to try
          </div>
          
          <h1 className="aurora-display text-6xl sm:text-7xl font-light tracking-tight leading-[1.1]">
            Captions that <br />
            <span className="font-semibold aurora-text-gradient">stop the scroll.</span>
          </h1>
          
          <p className="text-xl text-[#64748b] leading-relaxed max-w-lg">
            Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. Try it right now — free, no account needed.
          </p>

          <ul className="space-y-4 pt-4">
            {[
              "3 caption variants + 5 trending hashtags",
              "6 mood presets for any vibe",
              "AI thumbnails & voice-to-caption on Premium"
            ].map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-[#334155]">
                <div className="bg-[#e0e7ff] p-1.5 rounded-full text-[#6366f1] shadow-sm">
                  <Check className="w-4 h-4" />
                </div>
                <span className="font-medium text-[15px]">{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 lg:pl-10">
          <div className="aurora-glass p-8 space-y-8 relative">
            
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-[#1e293b] ml-1">What's your video about?</label>
              <textarea 
                className="w-full bg-white/50 border border-white/60 focus:border-[#a78bfa] focus:ring-4 focus:ring-[#8b5cf6]/20 rounded-2xl p-4 text-base resize-none outline-none transition-all placeholder-[#94a3b8] text-[#1e293b]"
                rows={3}
                placeholder="e.g. A 30-second recipe for spicy garlic noodles"
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-semibold text-[#1e293b] ml-1">Vibe</label>
              <div className="flex flex-wrap gap-2">
                {["energetic", "professional", "viral", "funny", "inspirational", "chill"].map(m => (
                  <button 
                    key={m}
                    onClick={() => setMood(m)}
                    className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all ${
                      mood === m 
                        ? "bg-white text-[#6366f1] shadow-sm border border-white" 
                        : "bg-white/30 text-[#64748b] border border-transparent hover:bg-white/50"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button className="aurora-btn w-full py-4 rounded-xl text-lg font-semibold flex items-center justify-center gap-2">
                Generate free caption <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-center text-xs text-[#64748b] mt-4 font-medium">One free preview — no account, no card.</p>
            </div>
            
            {/* Sample Result Overlay */}
            <div className="absolute -bottom-16 sm:-bottom-12 -left-8 sm:-left-16 w-[calc(100%+2rem)] sm:w-full sm:max-w-sm aurora-glass bg-white/80 p-6 shadow-2xl -rotate-2 hover:rotate-0 transition-transform duration-500 hover:z-20">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b5cf6] bg-[#8b5cf6]/10 px-2.5 py-1 rounded-md">Sample Result</span>
                <button className="text-[#94a3b8] hover:text-[#8b5cf6] transition-colors p-1 bg-white/50 rounded-md">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 mb-5">
                <p className="text-sm font-medium text-[#334155] border-l-2 border-[#8b5cf6] pl-3 py-1">POV: your kitchen just became the hottest spot in town 🔥</p>
                <p className="text-sm font-medium text-[#334155] border-l-2 border-[#a78bfa] pl-3 py-1">The garlic noodle recipe that broke my comment section</p>
                <p className="text-sm font-medium text-[#334155] border-l-2 border-[#c4b5fd] pl-3 py-1">60 seconds. One pan. Zero regrets.</p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-4 border-t border-[#e2e8f0]">
                {["#foodtok", "#recipe", "#garlicnoodles", "#easyrecipe", "#viral"].map(t => (
                  <span key={t} className="text-[11px] font-semibold text-[#6366f1] bg-[#e0e7ff] px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <section className="py-24 px-6 relative z-10">
        <div className="max-w-4xl mx-auto aurora-glass !bg-white/40 p-8 sm:p-16 text-center rounded-[3rem] border border-white/60">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] text-white shadow-lg shadow-[#8b5cf6]/30 mb-8">
            <Mic className="w-8 h-8" />
          </div>
          
          <div className="mb-6">
            <span className="inline-block bg-[#fce7f3] text-[#d946ef] font-bold text-xs px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">New — talk, don't type</span>
          </div>
          
          <h2 className="aurora-display text-4xl sm:text-5xl font-semibold mb-6 text-[#1e293b]">Voice to Caption</h2>
          <p className="text-xl text-[#64748b] max-w-2xl mx-auto mb-10 leading-relaxed">
            Just thinking out loud? Record your voice directly in CapGen Premium and let our AI translate your thoughts into perfect social media copy.
          </p>
          
          <button className="aurora-btn inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-lg font-semibold shadow-xl">
            <Crown className="w-5 h-5" /> Create a free account
          </button>
        </div>
      </section>
      
      <footer className="py-12 px-6 text-center text-[#94a3b8] text-sm relative z-10 border-t border-white/30">
        <div className="flex items-center justify-center gap-2 mb-4 text-[#1e293b]">
          <div className="bg-white/50 p-1.5 rounded-lg text-[#8b5cf6] shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="aurora-display font-bold">CapGen</span>
        </div>
        <p>© {new Date().getFullYear()} CapGen. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AuroraGlass;
