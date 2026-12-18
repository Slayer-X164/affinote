"use client";

import { motion } from "motion/react";

const flowers = [
  {
    height: "70vmin",
    sway: [2, -2, 2],
    delay: 0.3,
    leaves: [1.6, 1.4, 1.2, 1, 1.8, 2],
  },
  {
    height: "60vmin",
    sway: [18, 14, 18],
    delay: 0.6,
    leaves: [1.9, 1.7, 1.5, 1.3],
  },
  {
    height: "55vmin",
    sway: [-18, -20, -18],
    delay: 0.9,
    leaves: [2.5, 2.3, 2.1, 1.9],
  },
];

const petals = [
  "[transform:translate(-10%,1%)_rotateY(40deg)_rotateX(-50deg)]",
  "[transform:translate(-50%,-4%)_rotateX(40deg)]",
  "[transform:translate(-90%,0)_rotateY(45deg)_rotateX(50deg)]",
];

const lights = [
  ["-left-[2vmin]", 1],
  ["left-[3vmin]", 0.5],
  ["-left-[6vmin]", 0.3],
  ["left-[6vmin]", 0.9],
  ["-left-[1vmin]", 1.5],
  ["-left-[4vmin]", 3],
  ["left-[3vmin]", 2],
  ["-left-[6vmin]", 3.5],
] as const;

function Blossom({ delay }: { delay: number }) {
  return (
    <motion.div
      className="relative after:absolute after:size-[8vmin] after:-translate-x-1/2 after:-translate-y-full after:bg-[#2b80ff] after:blur-[10vmin]"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 2, delay }}
    >
      {petals.map((angle) => (
        <span
          key={angle}
          className={`absolute bottom-0 left-1/2 h-[11vmin] w-[8vmin] origin-bottom rounded-[51%_49%_47%_53%/44%_45%_55%_69%] bg-[#2b80ff] opacity-90 shadow-[inset_0_0_2vmin_#ffffff80] ${angle}`}
        />
      ))}
      <span className="absolute bottom-0 left-1/2 z-1 size-[8vmin] origin-bottom-left rounded-[4vmin_10vmin_4vmin_4vmin] bg-linear-to-t from-[#39c6d6] to-[#2b80ff] opacity-80 shadow-[inset_0_0_2vmin_#ffffff80] [transform:translate(0,18%)_rotateX(70deg)_rotate(-43deg)]" />
      <span className="absolute -top-[3vmin] -left-[3.5vmin] h-[4vmin] w-[9vmin] rounded-[50%] bg-white after:absolute after:top-[45%] after:left-1/2 after:size-3/5 after:-translate-1/2 after:rounded-[50%] after:bg-linear-to-r after:from-[#ffeb12] after:to-[#ffce00]" />
      {lights.map(([left, start]) => (
        <motion.span
          key={start}
          className={`absolute bottom-0 size-[1vmin] rounded-full bg-[#fffb00] blur-[.2vmin] odd:bg-[#23f0ff] motion-reduce:hidden ${left}`}
          initial={{ opacity: 0 }}
          animate={{
            x: ["0vmin", "-2vmin", "2vmin", "-2vmin", "0vmin"],
            y: ["0vmin", "-5vmin", "-15vmin", "-20vmin", "-30vmin"],
            opacity: [0, 1, 1, 0.5, 0],
          }}
          transition={{
            duration: 4,
            delay: start,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </motion.div>
  );
}

const leafPositions = [
  "top-[20%]",
  "top-[45%]",
  "top-[12%]",
  "top-[40%]",
  "top-0",
  "-top-[2%]",
];
const grassBlades = [
  "-top-[6%] left-[30%] h-[6vmin] w-[12.6vmin] -rotate-20",
  "-top-[5%] -left-[110%] h-[6vmin] w-[12.6vmin] rotate-10",
  "top-[5%] left-[60%] h-[8vmin] w-[16.8vmin] -rotate-18",
  "top-[6%] -left-[135%] h-[8vmin] w-[16.8vmin] rotate-2",
  "top-[20%] left-[60%] h-[10vmin] w-[21vmin] -rotate-24",
  "top-[22%] -left-[180%] h-[10vmin] w-[21vmin] rotate-10",
  "top-[39%] left-[70%] h-[10vmin] w-[21vmin] -rotate-10",
  "top-[40%] -left-[215%] h-[11vmin] w-[23.1vmin] rotate-10",
];

function Grass({ right = false }: { right?: boolean }) {
  return (
    <motion.div
      className={`absolute flex origin-bottom flex-col items-end ${right ? "bottom-[10vmin] left-[2vmin] scale-50 opacity-80" : "bottom-[12vmin] -left-[7vmin] z-20"}`}
      animate={
        right
          ? { rotate: [75, 79, 75], rotateX: 10, rotateY: -200 }
          : { rotate: [-48, -50, -48], rotateY: 40 }
      }
      transition={{
        duration: right ? 1.5 : 2,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      <span className="h-[10vmin] w-[7vmin] origin-bottom -rotate-2 rounded-tr-full border-r-[1.5vmin] border-[#13940e]" />
      <span className="-mt-0.5 h-[25vmin] w-[1.5vmin] bg-linear-to-t from-transparent to-[#13940e]" />
      {grassBlades.map((blade, i) => (
        <motion.span
          key={blade}
          className={`absolute rounded-t-full bg-[linear-gradient(to_top,transparent_30%,#13940e)] odd:origin-bottom-left even:origin-bottom-right ${blade}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, delay: 2.6 - i * 0.2 }}
        />
      ))}
    </motion.div>
  );
}

export default function Flowers() {
  return (
    <div
      aria-hidden
      className="relative z-10 -mt-5 flex h-[250px] w-full scale-70 items-end justify-center overflow-visible pt-10 perspective-[1000px]"
    >
      <div className="relative scale-90">
        {flowers.map(({ height, sway, delay, leaves }) => (
          <motion.div
            key={height}
            className="absolute bottom-[10vmin] left-1/2 z-10 origin-bottom"
            animate={{ rotate: sway, rotateY: sway[0] < 0 ? [0, -10, 0] : 0 }}
            transition={{ duration: 4, ease: "linear", repeat: Infinity }}
          >
            <Blossom delay={delay + 0.8} />
            <motion.div
              className="w-[1.5vmin] bg-[linear-gradient(to_top,transparent_10%,#197a14,#39d650)] shadow-[inset_0_0_2px_#0008]"
              initial={{ height: "0vmin" }}
              animate={{ height }}
              transition={{ delay, duration: 4 }}
            >
              {leaves.map((start, i) => (
                <motion.span
                  key={start}
                  className={`absolute h-[9vmin] w-[7vmin] bg-linear-to-t from-[#14757a66] to-[#13940e] ${leafPositions[i]} ${i < 2 || i === 4 ? "left-[90%] origin-left rotate-70 rounded-tr-[9vmin] rounded-bl-[9vmin]" : "-left-[460%] origin-right -rotate-70 rounded-tl-[9vmin] rounded-br-[9vmin]"}`}
                  initial={{ scale: 0, rotateY: 30 }}
                  animate={{ scale: i < 4 ? 1 : 0.6 }}
                  transition={{ duration: 0.8, delay: start }}
                />
              ))}
            </motion.div>
          </motion.div>
        ))}
        <Grass />
        <Grass right />
      </div>
    </div>
  );
}
