"use client";

import { motion } from "framer-motion";
import { getScoreColor, getScoreBg } from "@/lib/utils";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export default function ScoreRing({ score, size = 140, strokeWidth = 10 }: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const center = size / 2;

  // Gradient ID unique per instance
  const gradientId = `score-gradient-${size}-${score}`;

  return (
    <div className="relative flex items-center justify-center group" style={{ width: size, height: size }}>
      {/* Outer glow ring */}
      <div
        className="absolute inset-0 rounded-full opacity-20 blur-xl transition-opacity duration-500 group-hover:opacity-30"
        style={{ background: getScoreBg(score) }}
      />

      {/* Background decorative ring */}
      <div
        className="absolute rounded-full border opacity-[0.06]"
        style={{
          inset: -4,
          borderColor: getScoreBg(score),
          borderWidth: 1,
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90 drop-shadow-sm"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(217 91% 60%)" />
            <stop offset="50%" stopColor="hsl(264 80% 60%)" />
            <stop offset="100%" stopColor="hsl(172 66% 50%)" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="hsl(225 12% 13%)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Subtle tick marks */}
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const innerR = radius - strokeWidth / 2 - 2;
          const outerR = radius - strokeWidth / 2 + 2;
          return (
            <line
              key={i}
              x1={center + innerR * Math.cos(angle)}
              y1={center + innerR * Math.sin(angle)}
              x2={center + outerR * Math.cos(angle)}
              y2={center + outerR * Math.sin(angle)}
              stroke="hsl(225 12% 18%)"
              strokeWidth={1}
              strokeLinecap="round"
            />
          );
        })}

        {/* Progress arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          style={{
            filter: `drop-shadow(0 0 6px ${getScoreBg(score)})`,
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.8, type: "spring", stiffness: 120 }}
          className="font-bold font-mono tracking-tight leading-none"
          style={{ fontSize: size * 0.28 }}
        >
          {score}
        </motion.span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-muted-foreground font-medium leading-none mt-1"
          style={{ fontSize: size * 0.09 }}
        >
          out of 100
        </motion.span>
      </div>
    </div>
  );
}
