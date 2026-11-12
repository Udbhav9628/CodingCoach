'use client';

import { useState } from 'react';
import { BottomPanel, DeployPanel, Editor, Explorer, TopBar } from './AppParts';
import { Scrubber, SoundButton } from './DemoControls';
import { COMMENTS, GEO, HERO_END, HERO_STILL, heroFrame } from './heroScript';
import { ChecksPanel, Subtitle, TaskCard } from './LessonParts';
import { CoachChip, CoachCursor, CommentCard, ReviewCard, StudentMouse } from './Overlay';
import { PathStrip } from './PathStrip';
import { BrowserBar, ShopPage } from './ShopPreview';
import { useCaptionVoice } from './useCaptionVoice';
import { useDemoClock } from './useDemoClock';

const DESCRIPTION =
  "A student builds a shop in Coding Coach, one lesson at a time. Each lesson goes Learn, Build, Check: the coach teaches by typing and talking like a video instructor, the student builds the next part themselves, then runs the checks and they turn green. In the JavaScript lesson the cart total comes out as ₹01240890 and the student gets stuck. The coach reads their console, remembers they hit this on Tuesday, logs typeof price to show it's text, and asks what turned text into a number last time. The student adds Number(), the total becomes ₹2,130, and the checks pass. The mistake comes back later as a quick review question. The shop is rebuilt in React, gets a Node and MongoDB server for orders, and is deployed to a live link.";

// Fade at the loop's seam so the live shop doesn't snap back to an empty editor.
const SEAM = 300;

/** Desktop: the app with the coach in it, building one shop from first line to live link. */
export function HeroDemo() {
  const clock = useDemoClock(HERO_END, HERO_STILL);
  const [sound, setSound] = useState(false);
  const frame = heroFrame(clock.t);
  const voiceLine =
    frame.subtitle ??
    frame.comment ??
    (frame.review ? { id: 'review', text: COMMENTS.review } : null);
  useCaptionVoice(voiceLine, sound && clock.playing);
  const atSeam = clock.playing && (clock.t < SEAM || clock.t > HERO_END - SEAM);

  return (
    <div className="group space-y-1">
      <div className="relative">
        <div
          role="img"
          aria-label={DESCRIPTION}
          className="overflow-hidden rounded-lg border border-site-line"
        >
          <div className="flex h-9 items-center gap-3 border-b border-site-line bg-site-subtle px-3">
            <span className="flex gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-site-line" />
              <span className="size-2.5 rounded-full bg-site-line" />
              <span className="size-2.5 rounded-full bg-site-line" />
            </span>
            <span className="mx-auto rounded-md bg-site-bg px-16 py-0.5 text-[11.5px] text-site-muted">
              codingcoach.dev/learn
            </span>
            <span className="w-7" />
          </div>

          <div
            className={`relative flex flex-col bg-background transition-opacity duration-300 ${
              atSeam ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ height: GEO.appH }}
          >
            <TopBar
              deployPressed={frame.deployPressed}
              runPressed={frame.runPressed}
              stepper={frame.stepper}
            />
            <div className="flex min-h-0 flex-1">
              <Explorer entries={frame.explorer} active={frame.file} />
              <div className="flex min-w-0 flex-1 flex-col">
                <Editor
                  file={frame.file}
                  lines={frame.lines}
                  caret={frame.caret}
                  toast={frame.toast}
                  coachHere={frame.coachIn === 'editor'}
                />
                <BottomPanel panel={frame.panel} coachHere={frame.coachIn === 'panel'} />
              </div>
              <div
                className="flex shrink-0 flex-col border-l border-border"
                style={{ width: GEO.previewW }}
              >
                <BrowserBar url={frame.preview.url} live={frame.preview.live} />
                <ShopPage frame={frame.preview} />
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0">
              <CoachChip chip={frame.chip} pressed={frame.chipPressed} />
              {frame.subtitle && <Subtitle key={frame.subtitle.id} text={frame.subtitle.text} />}
              {frame.task && <TaskCard text={frame.task.text} checks={frame.task.checks} />}
              {frame.checks && <ChecksPanel checks={frame.checks} />}
              {frame.deploy && <DeployPanel deploy={frame.deploy} />}
              {frame.comment && <CommentCard key={frame.comment.id} comment={frame.comment} />}
              {frame.review && (
                <ReviewCard answered={frame.review.answered} question={COMMENTS.review} />
              )}
              {frame.coach && <CoachCursor at={frame.coach} />}
              {frame.mouse && <StudentMouse at={frame.mouse} />}
            </div>
          </div>
        </div>
        <div className="absolute right-2 top-1 flex items-center gap-2">
          {!sound && frame.subtitle && (
            <span className="text-[11.5px] text-site-muted">Turn on sound to hear the lesson</span>
          )}
          <SoundButton on={sound} onClick={() => setSound((on) => !on)} />
        </div>
      </div>

      <Scrubber
        t={clock.t}
        end={HERO_END}
        playing={clock.playing}
        onTogglePlaying={clock.togglePlaying}
        onSeek={clock.seek}
      />
      <PathStrip stage={frame.stage} done={frame.preview.live} />
    </div>
  );
}
