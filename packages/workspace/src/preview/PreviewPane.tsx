'use client';

import type { ReactNode, RefObject } from 'react';
import { motion } from 'framer-motion';
import {
  ExpandIcon,
  ExternalLinkIcon,
  FOCUS_RING,
  ReloadIcon,
  ShrinkIcon,
  Tooltip,
} from '@coding-coach/ui';
import { PANE_LABEL } from '../constants';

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
  onToggleWide: () => void;
  onReload: () => void;
  onOpenInTab: () => void;
  /** Ring the page once after a reload, when the coach is pointing somewhere else. */
  flash: boolean;
  className: string;
  /** The coach is showing the goal page in place of theirs, so the tab says so. */
  goal?: boolean;
}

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
  onToggleWide,
  onReload,
  onOpenInTab,
  flash,
  className,
  goal = false,
}: Props) {
  const intro = !!courseIntro;
  // What a browser tab shows: the page's title, or the file's name when it has none.
  const tab = /<title>([^<]*)<\/title>/i.exec(srcDoc)?.[1]?.trim() || 'index.html';
  return (
    <div
      className={`scroll-quiet flex min-w-0 flex-1 flex-col overflow-y-auto ${wide ? '' : 'border-l border-code-line'}`}
    >
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-code-line px-3">
        <span className={PANE_LABEL}>Preview</span>
        {intro ? (
          <span className="text-micro text-code-text-muted">The finished app</span>
        ) : (
          <>
            {goal ? (
              <span className="text-micro text-code-text-muted">What you&apos;re building</span>
            ) : (
              <span className="flex items-center gap-1.5 text-micro text-code-text-muted">
                <span className={`size-1.5 rounded-full ${statusDot}`} />
                {status}
              </span>
            )}
            <span
              data-tour="tab"
              title={
                goal ? 'The goal page, not yours' : "The page's title, as a browser tab shows it"
              }
              className="ml-2 max-w-[200px] truncate rounded-t-input border border-b-0 border-code-line bg-code-hover px-3 py-1 text-micro text-code-text"
            >
              {goal ? 'Goal' : tab}
            </span>
          </>
        )}
        <span className="flex-1" />
        {!intro && (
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
                  {wide ? <ShrinkIcon className="size-3.5" /> : <ExpandIcon className="size-3.5" />}
                </button>
              </Tooltip>
            )}
          </>
        )}
      </div>

      <div
        data-tour="browser"
        className={`relative flex min-h-[320px] flex-1 flex-col p-2 ${className}`}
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
      </div>
    </div>
  );
}
