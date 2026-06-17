import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { LUXURY_EASING } from "../../lib/constants";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
}

export function GlassCard({ children, className, delay = 0, ...props }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.8, 
        delay, 
        ease: LUXURY_EASING 
      }}
      className={cn(
        "glass-panel p-6 weighted-transition hover:bg-white/10",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}

