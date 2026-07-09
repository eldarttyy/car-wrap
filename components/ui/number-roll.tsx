"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

/** Odometer-style animated count, used for live filter counts. */
export function NumberRoll({ value, className }: { value: number; className?: string }) {
  const spring = useSpring(value, { stiffness: 220, damping: 26, mass: 0.6 });
  const rounded = useTransform(spring, (v) => Math.round(v).toLocaleString("en-US"));

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return (
    <motion.span className={className} aria-live="polite">
      {rounded}
    </motion.span>
  );
}
