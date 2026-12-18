import { motion } from "motion/react";

const sizes = ["size-3", "size-5", "size-4", "size-6", "size-3.5"];

export default function HeartRain() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
    >
      {Array.from({ length: 14 }, (_, i) => (
        <motion.svg
          key={i}
          className={`absolute top-0 fill-none stroke-[#9B6CFF] stroke-2 ${sizes[i % sizes.length]}`}
          viewBox="0 0 24 24"
          initial={{ left: `${(i * 31.6) % 100}%`, y: "-40px", opacity: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 6 + ((i * 0.7) % 6),
            delay: (i * 0.39) % 2,
            ease: "linear",
            repeat: Infinity,
            times: [0, 0.15, 0.85, 1],
          }}
        >
          <path d="M20.8 4.6c-1.4-1.4-3.6-1.4-5 0L12 8.4 8.2 4.6c-1.4-1.4-3.6-1.4-5 0s-1.4 3.6 0 5l8.8 8.8 8.8-8.8c1.4-1.4 1.4-3.6 0-5z" />
        </motion.svg>
      ))}
    </div>
  );
}
