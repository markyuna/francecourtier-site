"use client";

import {motion, useReducedMotion} from "framer-motion";

type WordRevealProps = {
  text: string;
  className?: string;
  delay?: number;
};

/** Animates a sentence word by word when it scrolls into view. */
export default function WordReveal({text, className, delay = 0}: WordRevealProps) {
  const reduce = useReducedMotion();
  const words = text.split(" ");

  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.12em]">
          <motion.span
            className="inline-block"
            initial={reduce ? false : {y: "110%", opacity: 0}}
            whileInView={{y: 0, opacity: 1}}
            viewport={{once: true, amount: 0.6}}
            transition={{duration: 0.55, delay: delay + i * 0.06, ease: [0.22, 1, 0.36, 1]}}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
