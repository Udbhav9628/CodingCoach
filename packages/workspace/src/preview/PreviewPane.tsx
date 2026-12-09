'use client';

import type { ReactNode, RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CloseIcon,
  DockIcon,
  ExpandIcon,
  ExternalLinkIcon,
  FloatIcon,
  FOCUS_RING,
  ReloadIcon,
  ShrinkIcon,
  IconButton,
} from '@coding-coach/ui';
import { PANE_BAR, PANE_SLIDE } from '../constants';
import { PreviewMoreMenu } from './PreviewMoreMenu';

const PREVIEW_ICON = `grid size-6 place-items-center rounded-input text-code-text-muted transition-colors hover:bg-code-hover hover:text-code-text ${FOCUS_RING}`;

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
  /** Whether the learner may switch between the pane and the card: not while the coach is on. */
  canFloat: boolean;
  onToggleFloating: () => void;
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
  /** Closes the goal page, when it is the task the learner opened. */
  onCloseGoal?: () => void;
  /** The HTML file the page is built from, shown as its address. */
  pageFile: string;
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
  canFloat,
  onToggleFloating,
  onToggleWide,
  onReload,
  onOpenInTab,
  flash,
  className,
  pages,
  goalSrcDoc,
  goalFrameRef,
  onCloseGoal,
  pageFile,
}: Props) {
  const intro = !!courseIntro;
  // What a browser tab shows: the page's title, or the file's name when it has none.
  const tab = /<title>([^<]*)<\/title>/i.exec(srcDoc)?.[1]?.trim() || 'index.html';
  const goalOnly = pages === 'goal';
  return (
    // Restyled in place, never moved elsewhere in the page: moving an iframe reloads it, and wipes what the
    // learner or the coach left on it. Only its position animates; animating its size would squash the page.
    <motion.div
      layout="position"
      layoutDependency={floating}
      transition={PANE_SLIDE}
      className={
        floating
          ? `absolute right-4 top-12 z-20 flex flex-col overflow-hidden rounded-panel border border-code-line bg-code-bg shadow-float h-75 w-100`
          : `scroll-quiet flex min-w-0 flex-1 flex-col overflow-y-auto ${wide ? '' : 'border-l border-code-line'}`
      }
    >
      <div className={`${PANE_BAR} items-center gap-2 px-2`}>
        {intro ? (
          <span className="px-1 text-micro text-code-text-muted">The finished app</span>
        ) : (
          <>
            {/* The page's state as a dot alone; its word is in the tooltip. */}
            <span
              role="img"
              aria-label={goalOnly ? 'The goal page' : `The page is ${status}`}
              title={goalOnly ? 'The goal page, not yours' : status}
              className={`ml-1 size-1.5 shrink-0 rounded-full ${goalOnly ? 'bg-code-text-muted' : statusDot}`}
            />
            {/* Where the page's <title> shows, as a browser tab: the lessons point at it. */}
            <span
              data-tour="tab"
              title={
                goalOnly
                  ? 'The goal page, not yours'
                  : "The page's title, as a browser tab shows it"
              }
              className="min-w-0 max-w-40 shrink-0 truncate rounded-input bg-code-hover px-2 py-0.5 text-micro text-code-text"
            >
              {goalOnly ? 'Goal' : tab}
            </span>
            {/* Which file the page is: a path only, no site or padlock, so it never reads as the browser's own
                address bar. */}
            <span
              title="The file this page is"
              className="min-w-0 flex-1 truncate font-mono text-micro text-code-text-muted"
            >
              /{pageFile}
            </span>
          </>
        )}
        {intro && <span className="flex-1" />}
        {!intro && (
          <>
            <IconButton
              label="Reload the page"
              side="bottom"
              onClick={onReload}
              className={PREVIEW_ICON}
            >
              <ReloadIcon className="size-3.5" />
            </IconButton>
            {/* Back to the code stays one click away while the page fills the workspace (Esc works too). */}
            {wide && canWiden && (
              <IconButton
                label="Back to the code (Esc)"
                side="bottom"
                align="end"
                onClick={onToggleWide}
                className={PREVIEW_ICON}
              >
                <ShrinkIcon className="size-3.5" />
              </IconButton>
            )}
            <PreviewMoreMenu
              className={PREVIEW_ICON}
              options={[
                {
                  label: 'Open in a new tab',
                  icon: <ExternalLinkIcon className="size-3.5" />,
                  onClick: onOpenInTab,
                },
                ...(canWiden && !wide
                  ? [
                      {
                        label: 'Expand the preview',
                        icon: <ExpandIcon className="size-3.5" />,
                        onClick: onToggleWide,
                      },
                    ]
                  : []),
                ...(canFloat && !wide
                  ? [
                      {
                        label: floating
                          ? 'Put the page back beside the code'
                          : 'Float the page over the code',
                        icon: floating ? (
                          <DockIcon className="size-3.5" />
                        ) : (
                          <FloatIcon className="size-3.5" />
                        ),
                        onClick: onToggleFloating,
                      },
                    ]
                  : []),
              ]}
            />
          </>
        )}
      </div>

      <div
        data-tour="browser"
        className={`relative flex flex-1 flex-col p-2 ${floating ? 'min-h-0' : 'min-h-[320px]'} ${className}`}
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
                <div className="flex items-center">
                  <span className={SIDE_LABEL}>Goal</span>
                  {onCloseGoal && (
                    <IconButton
                      label="Close the task (Esc)"
                      onClick={onCloseGoal}
                      side="bottom"
                      className={`mb-1 grid size-5 place-items-center rounded-input text-code-text-muted transition-colors hover:bg-code-hover hover:text-code-text ${FOCUS_RING}`}
                    >
                      <CloseIcon className="size-3" />
                    </IconButton>
                  )}
                </div>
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
