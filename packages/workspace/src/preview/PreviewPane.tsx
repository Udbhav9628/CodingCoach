'use client';

import type { ReactNode, RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  DockIcon,
  ExpandIcon,
  ExternalLinkIcon,
  FloatIcon,
  FOCUS_RING,
  ReloadIcon,
  ShrinkIcon,
  Tooltip,
} from '@coding-coach/ui';
import { PANE_LABEL, PANE_SLIDE } from '../constants';

const PREVIEW_ICON = `grid size-7 place-items-center rounded-input text-code-text-muted transition-colors hover:bg-code-hover hover:text-code-text ${FOCUS_RING}`;

interface Props {
  frameRef: RefObject<HTMLIFrameElement | null>;
  srcDoc: string;
  /** Keys the iframe, so a reload of unchanged files still starts a fresh page. */
  reloads: number;
  title: string;
  status: string;
  statusDot: string;
  /** While the course intro runs, its finished app is drawn over the learner's page. */
  courseIntro?: { stage: ReactNode };
  /** A lesson tour's animation, drawn over the learner's page while its step plays. */
  scene?: ReactNode;
  wide: boolean;
  canWiden: boolean;
  /** Shown as a card over the editor's top-right rather than a pane beside it. */
  floating: boolean;
  /** The card folded down to its bar. Its page stays loaded underneath. */
  collapsed: boolean;
  /** Whether the learner may switch between the pane and the card: not while the coach is on. */
  canFloat: boolean;
  onToggleFloating: () => void;
  onToggleCollapsed: () => void;
  onToggleWide: () => void;
  onReload: () => void;
  onOpenInTab: () => void;
  /** Ring the page once after a reload, when the coach is pointing somewhere else. */
  flash: boolean;
  className: string;
  /** Which pages show: theirs, the goal page beside theirs, or the goal page alone (beside the editor). */
  pages: 'theirs' | 'both' | 'goal';
  /** The goal page, while the coach compares it with theirs. */
  goalSrcDoc?: string;
  goalFrameRef: RefObject<HTMLIFrameElement | null>;
}

const SIDE_LABEL = 'px-1 pb-1 text-micro font-medium text-code-text-muted';

export function PreviewPane({
  frameRef,
  srcDoc,
  reloads,
  title,
  status,
  statusDot,
  courseIntro,
  scene,
  wide,
  canWiden,
  floating,
  collapsed,
  canFloat,
  onToggleFloating,
  onToggleCollapsed,
  onToggleWide,
  onReload,
  onOpenInTab,
  flash,
  className,
  pages,
  goalSrcDoc,
  goalFrameRef,
}: Props) {
  const intro = !!courseIntro;
  // What a browser tab shows: the page's title, or the file's name when it has none.
  const tab = /<title>([^<]*)<\/title>/i.exec(srcDoc)?.[1]?.trim() || 'index.html';
  const goalOnly = pages === 'goal';
  const folded = floating && collapsed;
  return (
    // Restyled in place, never moved elsewhere in the page: moving an iframe reloads it, and wipes what the
    // learner or the coach left on it. Only its position animates; animating its size would squash the page.
    <motion.div
      layout="position"
      layoutDependency={`${floating}-${collapsed}`}
      transition={PANE_SLIDE}
      className={
        floating
          ? `absolute right-4 top-12 z-20 flex flex-col overflow-hidden rounded-panel border border-code-line bg-code-bg shadow-float ${folded ? '' : 'h-75 w-100'}`
          : `scroll-quiet flex min-w-0 flex-1 flex-col overflow-y-auto ${wide ? '' : 'border-l border-code-line'}`
      }
    >
      <div
        className={`flex h-10 shrink-0 items-center gap-2 px-3 ${folded ? '' : 'border-b border-code-line'}`}
      >
        <span className={PANE_LABEL}>Preview</span>
        {intro ? (
          <span className="text-micro text-code-text-muted">The finished app</span>
        ) : (
          <>
            {goalOnly ? (
              <span className="text-micro text-code-text-muted">What you&apos;re building</span>
            ) : (
              // The card has no room for the words; the dot still says when the page breaks.
              <span
                title={floating ? status : undefined}
                className="flex items-center gap-1.5 text-micro text-code-text-muted"
              >
                <span className={`size-1.5 rounded-full ${statusDot}`} />
                {!floating && status}
              </span>
            )}
            {!folded && (
              <span
                data-tour="tab"
                title={
                  goalOnly
                    ? 'The goal page, not yours'
                    : "The page's title, as a browser tab shows it"
                }
                className="ml-2 min-w-0 max-w-[200px] truncate rounded-t-input border border-b-0 border-code-line bg-code-hover px-3 py-1 text-micro text-code-text"
              >
                {goalOnly ? 'Goal' : tab}
              </span>
            )}
          </>
        )}
        <span className="flex-1" />
        {folded ? (
          <Tooltip label="Show the page" side="bottom" align="end">
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label="Show the page"
              className={PREVIEW_ICON}
            >
              <ChevronDownIcon className="size-3.5" />
            </button>
          </Tooltip>
        ) : (
          !intro && (
            <>
              <Tooltip label="Reload the page" side="bottom">
                <button
                  type="button"
                  onClick={onReload}
                  aria-label="Reload the page"
                  className={PREVIEW_ICON}
                >
                  <ReloadIcon className="size-3.5" />
                </button>
              </Tooltip>
              <Tooltip label="Open in a new tab" side="bottom">
                <button
                  type="button"
                  onClick={onOpenInTab}
                  aria-label="Open the page in a new tab"
                  className={PREVIEW_ICON}
                >
                  <ExternalLinkIcon className="size-3.5" />
                </button>
              </Tooltip>
              {canWiden && (
                <Tooltip
                  label={wide ? 'Back to the code (Esc)' : 'Expand the preview'}
                  side="bottom"
                  align="end"
                >
                  <button
                    type="button"
                    onClick={onToggleWide}
                    aria-pressed={wide}
                    aria-label={wide ? 'Back to the code' : 'Show the page across the workspace'}
                    className={PREVIEW_ICON}
                  >
                    {wide ? (
                      <ShrinkIcon className="size-3.5" />
                    ) : (
                      <ExpandIcon className="size-3.5" />
                    )}
                  </button>
                </Tooltip>
              )}
              {canFloat && !wide && (
                <Tooltip
                  label={
                    floating ? 'Put the page back beside the code' : 'Float the page over the code'
                  }
                  side="bottom"
                  align="end"
                >
                  <button
                    type="button"
                    onClick={onToggleFloating}
                    aria-pressed={floating}
                    aria-label={floating ? 'Dock the preview' : 'Float the preview'}
                    className={PREVIEW_ICON}
                  >
                    {floating ? (
                      <DockIcon className="size-3.5" />
                    ) : (
                      <FloatIcon className="size-3.5" />
                    )}
                  </button>
                </Tooltip>
              )}
              {floating && (
                <Tooltip label="Fold the page away" side="bottom" align="end">
                  <button
                    type="button"
                    onClick={onToggleCollapsed}
                    aria-label="Fold the page away"
                    className={PREVIEW_ICON}
                  >
                    <ChevronUpIcon className="size-3.5" />
                  </button>
                </Tooltip>
              )}
            </>
          )
        )}
      </div>

      <div
        data-tour="browser"
        className={`relative flex flex-1 flex-col p-2 ${floating ? 'min-h-0' : 'min-h-[320px]'} ${folded ? 'hidden' : ''} ${className}`}
      >
        {flash && (
          <motion.div
            key={reloads}
            className="pointer-events-none absolute inset-2 z-10 rounded-card ring-1 ring-coach/70"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        )}
        {/* The goal page goes in front of theirs. Theirs slides shut rather than unmounting when the goal page
            takes its place, so it is never reloaded by it. */}
        <div className="flex min-h-0 flex-1">
          <AnimatePresence initial={false}>
            {goalSrcDoc !== undefined && (
              <motion.div
                key="goal"
                className="flex min-w-0 basis-0 flex-col overflow-hidden"
                initial={{ flexGrow: 0 }}
                animate={{ flexGrow: 1 }}
                exit={{ flexGrow: 0 }}
                transition={PANE_SLIDE}
              >
                <span className={SIDE_LABEL}>Goal</span>
                <div className="relative min-h-0 flex-1 overflow-hidden rounded-card bg-paper">
                  <iframe
                    ref={goalFrameRef}
                    title="The goal page"
                    srcDoc={goalSrcDoc}
                    sandbox="allow-scripts"
                    className="absolute inset-0 h-full w-full border-0 bg-paper"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            className={`flex min-w-0 basis-0 flex-col overflow-hidden ${pages === 'both' ? 'pl-2' : ''}`}
            initial={false}
            animate={{ flexGrow: goalOnly ? 0 : 1 }}
            transition={PANE_SLIDE}
          >
            {pages === 'both' && <span className={SIDE_LABEL}>Yours</span>}
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-card bg-paper">
              {/* Keyed so a reload of unchanged files still starts a fresh page, wiping what a tour or a course intro demo left on it. */}
              <iframe
                key={reloads}
                ref={frameRef}
                title={title}
                srcDoc={srcDoc}
                sandbox="allow-scripts"
                className="absolute inset-0 h-full w-full border-0 bg-paper"
              />
              {/* Over the learner's page, which stays loaded underneath for the moment the lesson starts. */}
              {courseIntro && <div className="absolute inset-0 bg-paper">{courseIntro.stage}</div>}
              {scene && <div className="absolute inset-0 bg-ivory">{scene}</div>}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
