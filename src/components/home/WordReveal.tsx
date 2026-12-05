"use client";

import {useRef} from "react";
import {motion, useInView, useReducedMotion} from "framer-motion";

type WordRevealProps = {
  text: string;
  className?: string;
  delay?: number;
};

/** Animates a sentence word by word when it scrolls into view. */
export default function WordReveal({text, className, delay = 0}: WordRevealProps) {
  const reduce = useReducedMotion();
  // Observe the outer wrapper: the words sit inside overflow-hidden boxes and
  // start translated out of them, so observing a word itself would never fire.
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, {once: true, margin: "0px 0px -8% 0px"});
  const show = reduce || inView;
  const words = text.split(" ");

  return (
    <span ref={ref} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.12em]">
          <motion.span
            className={`inline-block ${className ?? ""}`}
            initial={false}
            animate={show ? {y: 0, opacity: 1} : {y: "110%", opacity: 0}}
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
