"use client";

import {motion} from "framer-motion";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  x?: number;
  y?: number;
};

/** Fades and slides its children in when they scroll into view. */
export default function Reveal({children, className, delay = 0, x = 0, y = 24}: RevealProps) {
  return (
    <motion.div
      initial={{opacity: 0, x, y}}
      whileInView={{opacity: 1, x: 0, y: 0}}
      viewport={{once: true, amount: 0.2}}
      transition={{duration: 0.6, delay, ease: [0.22, 1, 0.36, 1]}}
      className={className}
    >
      {children}
    </motion.div>
  );
}
