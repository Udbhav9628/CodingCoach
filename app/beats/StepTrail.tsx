'use client';

import { motion } from 'framer-motion';

// Each row's result is the value the next row starts from.
export function StepTrail({ rows }: { rows: { code: string; result: string }[] }) {
  return (
    <div className="grid gap-2.5">
      {rows.map((row, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.45, duration: 0.3 }}
          className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/[0.08] px-5 py-3"
        >
          <span className="w-12 shrink-0 text-[11px] font-semibold uppercase tracking-widest text-white/35">
            Step {i + 1}
          </span>
          <code className="flex-1 font-mono text-[15px] text-[#c0caf5] whitespace-pre">
            {row.code}
          </code>
          <span className="text-[#89ddff] text-[14px] shrink-0">→</span>
          {/* Quoted is text (sky), anything else a number (amber) — the reduce colours. */}
          <code
            className={`font-mono text-[15px] font-semibold whitespace-pre ${
              row.result.startsWith('"') ? 'text-sky-300' : 'text-amber-300'
            }`}
          >
            {row.result}
          </code>
        </motion.div>
      ))}
    </div>
  );
}
