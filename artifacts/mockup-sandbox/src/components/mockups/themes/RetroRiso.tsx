import React, { useState } from 'react';
import { Sparkles, Zap, ArrowRight, Mic, Copy, CheckCircle2 } from 'lucide-react';
import './retro-riso.css';

export default function RetroRiso() {
  const [copied, setCopied] = useState<number | null>(null);

  const sampleCaptions = [
    "POV: your kitchen just became the hottest spot in town 🔥",
    "The garlic noodle recipe that broke my comment section",
    "60 seconds. One pan. Zero regrets."
  ];

  const hashtags = ["#foodtok", "#recipe", "#garlicnoodles", "#easyrecipe", "#viral"];

  return (
    <div className="retro-riso-theme relative overflow-hidden">
      <div className="retro-riso-noise"></div>
      
      {/* Navbar */}
      <header className="border-b-4 border-[--riso-dark] bg-[#F4F1EA] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[--riso-blue] border-2 border-[--riso-dark] rounded-full flex items-center justify-center -rotate-6 shadow-[2px_2px_0_var(--riso-red)]">
              <Sparkles className="w-5 h-5 text-[#F4F1EA]" />
            </div>
            <div>
              <h1 className="text-2xl font-[--font-display] font-black tracking-tight leading-none text-[--riso-dark] uppercase">CapGen</h1>
              <p className="text-[10px] font-bold text-[--riso-red] uppercase tracking-widest leading-none mt-1">Caption Atelier</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-[--riso-blue] font-bold uppercase text-sm hover:underline decoration-2 underline-offset-4">Sign in</button>
            <button className="riso-btn px-5 py-2 text-sm">Get started free</button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full border-4 border-[--riso-red] opacity-20 -z-10"></div>
        <div className="absolute top-40 right-20 w-48 h-48 bg-[--riso-blue] rounded-full mix-blend-multiply opacity-20 -z-10 retro-riso-halftone"></div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 relative z-10">
            <div className="inline-flex items-center border-2 border-[--riso-dark] bg-[#F4F1EA] px-3 py-1 shadow-[3px_3px_0_var(--riso-blue)] -rotate-2">
              <Zap className="w-4 h-4 text-[--riso-red] mr-2 fill-current" />
              <span className="text-xs font-bold uppercase tracking-wider text-[--riso-dark]">No signup to try</span>
            </div>

            <h2 className="text-5xl sm:text-7xl font-[--font-display] font-black text-[--riso-dark] leading-[0.95] uppercase tracking-tighter">
              Captions that <br/>
              <span className="text-[--riso-bg] riso-text-offset">stop the scroll.</span>
            </h2>

            <p className="text-lg sm:text-xl font-bold text-[--riso-dark] max-w-md leading-relaxed border-l-4 border-[--riso-red] pl-4">
              Drop your video idea and get 3 scroll-stopping captions plus trending hashtags in seconds. Try it right now — free, no account needed.
            </p>

            <ul className="space-y-4 font-bold text-sm sm:text-base">
              {[
                "3 caption variants + 5 trending hashtags",
                "6 mood presets for any vibe",
                "AI thumbnails & voice-to-caption on Premium"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="mt-1 w-5 h-5 bg-[--riso-blue] text-[#F4F1EA] flex items-center justify-center border-2 border-[--riso-dark] rounded-sm flex-shrink-0 rotate-3">
                    <CheckCircle2 className="w-3 h-3" strokeWidth={4} />
                  </div>
                  <span className="text-[--riso-dark]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Generator Card */}
          <div className="relative z-10 mt-10 lg:mt-0">
            <div className="absolute inset-0 bg-[--riso-red] translate-x-4 translate-y-4 border-4 border-[--riso-dark]"></div>
            <div className="relative bg-[#F4F1EA] border-4 border-[--riso-dark] p-6 sm:p-8">
              
              <div className="flex items-center justify-between mb-6 pb-4 border-b-4 border-dashed border-[--riso-blue]">
                <h3 className="font-[--font-display] text-2xl font-black uppercase tracking-tight text-[--riso-dark]">Try it live</h3>
                <div className="w-3 h-3 bg-[--riso-red] rounded-full animate-pulse border-2 border-[--riso-dark]"></div>
              </div>

              <div className="space-y-5 mb-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold uppercase tracking-wider text-[--riso-dark]">What's your video about?</label>
                  <textarea 
                    className="w-full h-24 p-3 bg-white border-2 border-[--riso-dark] shadow-[inset_4px_4px_0_rgba(0,0,0,0.05)] resize-none font-mono text-sm focus:outline-none focus:border-[--riso-blue]"
                    placeholder="e.g. A 30-second recipe for spicy garlic noodles"
                  ></textarea>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold uppercase tracking-wider text-[--riso-dark]">Vibe</label>
                  <div className="relative">
                    <select className="w-full p-3 bg-white border-2 border-[--riso-dark] shadow-[inset_4px_4px_0_rgba(0,0,0,0.05)] appearance-none font-bold text-sm focus:outline-none focus:border-[--riso-blue]">
                      <option>Energetic</option>
                      <option>Professional</option>
                      <option>Viral</option>
                      <option>Funny</option>
                      <option>Inspirational</option>
                      <option>Chill</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-[--riso-dark]"></div>
                    </div>
                  </div>
                </div>

                <button className="riso-btn w-full py-4 text-lg flex items-center justify-center gap-2">
                  Generate free caption
                  <ArrowRight className="w-5 h-5" />
                </button>

                <p className="text-center text-xs font-bold text-[--riso-dark] opacity-70">
                  One free preview — no account, no card.
                </p>
              </div>

              {/* Sample Result Overlay for Desktop */}
              <div className="absolute top-1/2 left-[-15%] w-[130%] -translate-y-1/2 rotate-2 pointer-events-none z-20 hidden lg:block">
                <div className="bg-[#F4F1EA] border-4 border-[--riso-dark] shadow-[8px_8px_0_var(--riso-blue)] p-5 pointer-events-auto transition-transform hover:rotate-0 hover:scale-[1.02]">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="bg-[--riso-red] text-[#F4F1EA] text-[10px] font-black px-2 py-1 uppercase tracking-widest border-2 border-[--riso-dark]">Sample Result</div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    {sampleCaptions.map((cap, idx) => (
                      <div key={idx} className="flex gap-3 bg-white border-2 border-[--riso-dark] p-3 hover:bg-[--riso-blue] hover:text-[#F4F1EA] transition-colors group cursor-pointer" onClick={() => setCopied(idx)}>
                        <span className="font-bold opacity-50 text-xs mt-0.5">0{idx + 1}</span>
                        <p className="text-sm font-medium flex-1">{cap}</p>
                        {copied === idx ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 opacity-0 group-hover:opacity-100" />}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {hashtags.map((tag, idx) => (
                      <span key={idx} className="text-xs font-bold text-[--riso-blue] bg-[--riso-blue] bg-opacity-10 px-2 py-1 border border-[--riso-blue]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sample Result for Mobile */}
              <div className="lg:hidden mt-8 border-t-4 border-dashed border-[--riso-blue] pt-8">
                 <div className="bg-[#F4F1EA] border-4 border-[--riso-dark] shadow-[4px_4px_0_var(--riso-blue)] p-5 pointer-events-auto">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="bg-[--riso-red] text-[#F4F1EA] text-[10px] font-black px-2 py-1 uppercase tracking-widest border-2 border-[--riso-dark]">Sample Result</div>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    {sampleCaptions.map((cap, idx) => (
                      <div key={idx} className="flex gap-3 bg-white border-2 border-[--riso-dark] p-3 hover:bg-[--riso-blue] hover:text-[#F4F1EA] transition-colors group cursor-pointer" onClick={() => setCopied(idx)}>
                        <span className="font-bold opacity-50 text-xs mt-0.5">0{idx + 1}</span>
                        <p className="text-sm font-medium flex-1">{cap}</p>
                        {copied === idx ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {hashtags.map((tag, idx) => (
                      <span key={idx} className="text-xs font-bold text-[--riso-blue] bg-[--riso-blue] bg-opacity-10 px-2 py-1 border border-[--riso-blue]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Talk, don't type section */}
      <section className="border-t-4 border-[--riso-dark] bg-[--riso-red] text-[#F4F1EA] py-20 relative z-10 overflow-hidden">
        <div className="absolute inset-0 retro-riso-halftone opacity-30"></div>
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center bg-[--riso-blue] border-2 border-[--riso-dark] px-4 py-2 shadow-[4px_4px_0_var(--riso-dark)] -rotate-2 mb-10">
            <Mic className="w-5 h-5 mr-2" />
            <span className="font-bold uppercase tracking-wider text-sm">New — talk, don't type</span>
          </div>
          
          <h2 className="text-5xl sm:text-6xl font-[--font-display] font-black uppercase tracking-tighter mb-8 text-[--riso-bg]" style={{ textShadow: "4px 4px 0 var(--riso-dark)"}}>
            Dictate your ideas.
          </h2>
          <p className="text-xl font-bold max-w-2xl mx-auto mb-10 opacity-90 border-b-4 border-dashed border-[--riso-dark] pb-10">
            Premium users can skip the keyboard. Just talk into your phone, and we'll spin it into 3 perfect hooks.
          </p>

          <button className="riso-btn-alt px-8 py-4 text-xl inline-flex items-center gap-3">
            Create a free account
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#F4F1EA] border-t-4 border-[--riso-dark] py-10 relative z-20">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[--riso-dark]" />
            <span className="text-xl font-[--font-display] font-black text-[--riso-dark] uppercase">CapGen</span>
          </div>
          <div className="text-sm font-bold text-[--riso-dark] opacity-60">
            © {new Date().getFullYear()} CapGen. Made with analog love.
          </div>
        </div>
      </footer>
    </div>
  );
}
