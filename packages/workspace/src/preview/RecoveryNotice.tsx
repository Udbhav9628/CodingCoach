import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '@coding-coach/ui';

interface Props {
  show: boolean;
  title: string | undefined;
  detail: string | null;
  onUndo: () => void;
  /** The open file, when it has an authored original to restore. Otherwise Start over. */
  restoreName?: string;
  onRestore: () => void;
  onStartOver: () => void;
}

/** A way back when the app stops. Sits below the preview, never over it. */
export function RecoveryNotice({
  show,
  title,
  detail,
  onUndo,
  restoreName,
  onRestore,
  onStartOver,
}: Props) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="mx-4 mt-3 rounded-xl bg-surface/95 border border-rose-400/30 px-4 py-3"
        >
          <p className="text-[13px] text-text-high leading-snug">{title}</p>
          {detail && (
            <p className="mt-1 text-[12px] font-mono leading-snug text-rose-300/90">{detail}</p>
          )}
          <div className="mt-2.5 flex gap-2">
            <button
              onClick={onUndo}
              className="px-3 py-1.5 rounded-lg bg-primary/15 border border-primary/40 text-primary text-[12px] font-semibold hover:bg-primary/25 transition-colors"
            >
              Undo my last change
            </button>
            {restoreName ? (
              <button
                onClick={onRestore}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-border text-text-low text-[12px] font-semibold hover:text-text-high transition-colors"
              >
                Restore {restoreName}
              </button>
            ) : (
              <button
                onClick={onStartOver}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-border text-text-low text-[12px] font-semibold hover:text-text-high transition-colors"
              >
                Start over
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
