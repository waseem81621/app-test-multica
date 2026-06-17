import { motion } from "framer-motion";
import { LUXURY_EASING } from "../lib/constants";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Zap, Globe } from "lucide-react";

interface LandingProps {
  onLogin: () => void;
  signingIn: boolean;
}

export function Landing({ onLogin, signingIn }: LandingProps) {
  return (
    <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-gold/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/5 blur-[120px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: LUXURY_EASING }}
        className="text-center z-10 max-w-3xl"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: LUXURY_EASING }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
        >
          <ShieldCheck className="w-4 h-4 text-gold" />
          <span className="text-[10px] uppercase tracking-[0.3em] font-medium text-white/60">Platinum SME Standard</span>
        </motion.div>

        <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold platinum-gradient tracking-tighter leading-[0.9] mb-8">
          ARCHITECTING THE SULTANATE'S FUTURE.
        </h1>

        <p className="text-white/60 text-base md:text-xl font-light max-w-2xl mx-auto mb-12 leading-relaxed">
          The definitive business management suite for Omani enterprises. 
          Precision accounting, staff management, and compliance tracking—all in one obsidian-grade interface.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button 
            onClick={onLogin}
            disabled={signingIn}
            className="h-14 md:h-16 w-full sm:w-auto px-8 md:px-12 bg-white text-obsidian hover:bg-platinum font-bold text-base md:text-lg rounded-full weighted-transition group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {signingIn ? "Authorizing..." : "Enter Workspace"}
            {!signingIn && <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
          </Button>
          <Button 
            variant="ghost"
            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            className="h-14 md:h-16 w-full sm:w-auto px-8 md:px-12 border border-white/20 hover:bg-white/10 text-white font-medium text-base md:text-lg rounded-full weighted-transition"
          >
            View Demo
          </Button>
        </div>
      </motion.div>

      {/* Features Grid */}
      <motion.div 
        id="features"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-32 max-w-5xl w-full"
      >
        {[
          { icon: Zap, title: "Quantum Speed", desc: "Real-time financial insights with zero latency." },
          { icon: ShieldCheck, title: "Vision 2040 Ready", desc: "Built to align with the Sultanate's digital transformation." },
          { icon: Globe, title: "Local Expertise", desc: "Tailored specifically for the Omani market dynamics." },
        ].map((f, i) => (
          <div key={i} className="flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
              <f.icon className="w-6 h-6 text-gold" />
            </div>
            <h3 className="text-lg font-medium text-white">{f.title}</h3>
            <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </motion.div>

      <footer className="mt-32 text-[10px] uppercase tracking-[0.4em] text-white/40">
        © 2026 ZAM-TECH • Platinum Tier Solution
      </footer>
    </div>
  );
}
