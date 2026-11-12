'use client';

import { useState } from 'react';
import { BottomPanel, DeployPanel, Editor, Explorer, TopBar } from './AppParts';
import { Scrubber, SoundButton } from './DemoControls';
import { COMMENTS, GEO, HERO_END, HERO_STILL, heroFrame, type HeroFrame } from './heroScript';
import { ChecksPanel, Subtitle, TaskCard } from './LessonParts';
import { CoachChip, CoachCursor, CommentCard, ReviewCard, StudentMouse } from './Overlay';
import { PathStrip } from './PathStrip';
import { BrowserBar, ShopPage } from './ShopPreview';
import { useCaptionVoice } from './useCaptionVoice';
import { useDemoClock } from './useDemoClock';

const DESCRIPTION =
  "A student builds a shop in Coding Coach, one lesson at a time. Each lesson goes Learn, Build, Check: the coach teaches by typing and talking like a video instructor, the student builds the next part themselves, then runs the checks and they turn green. In the JavaScript lesson the cart total comes out as ₹01240890 and the student gets stuck. The coach reads their console, remembers they hit this on Tuesday, logs typeof price to show it's text, and asks what turned text into a number last time. The student adds Number(), the total becomes ₹2,130, and the checks pass. The mistake comes back later as a quick review question. The shop is rebuilt in React, gets a Node and MongoDB server for orders, and is deployed to a live link.";

// Fade at the loop's seam so the live shop doesn't snap back to an empty editor.
export const SEAM = 300;

/** The demo's height: the app alone, since the laptop's screen is its frame. */
export const WINDOW_H = GEO.appH;

/** The demo's clock, the frame it is on, and the coach's voice. It holds still while inactive. */
export function useHeroDemo(active = true) {
  const clock = useDemoClock(HERO_END, HERO_STILL, active);
  const [sound, setSound] = useState(false);
  const frame = heroFrame(clock.t);
  const voiceLine =
    frame.subtitle ??
    frame.comment ??
    (frame.review ? { id: 'review', text: COMMENTS.review } : null);
  useCaptionVoice(voiceLine, sound && clock.playing);
  const atSeam = clock.playing && (clock.t < SEAM || clock.t > HERO_END - SEAM);
  return { clock, frame, sound, toggleSound: () => setSound((on) => !on), atSeam };
}

/** The app with the coach in it. `faded` hides the app while it changes. */
export function DemoWindow({ frame, faded }: { frame: HeroFrame; faded: boolean }) {
  return (
    <div role="img" aria-label={DESCRIPTION} className="overflow-hidden rounded-xl">
      <div
        className={`relative flex flex-col bg-background transition-opacity duration-300 ${
          faded ? 'opacity-0' : 'opacity-100'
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
  );
}

/** The demo's controls: play, the timeline, and the coach's voice. */
export function DemoControlBar({
  demo,
  always,
}: {
  demo: ReturnType<typeof useHeroDemo>;
  always?: boolean;
}) {
  const { clock, frame, sound, toggleSound } = demo;
  return (
    <div className="flex items-center gap-2">
      <Scrubber
        t={clock.t}
        end={HERO_END}
        playing={clock.playing}
        onTogglePlaying={clock.togglePlaying}
        onSeek={clock.seek}
        always={always}
      />
      {!sound && frame.subtitle && (
        <span className="text-[11.5px] text-site-muted">Turn on sound to hear the lesson</span>
      )}
      <SoundButton on={sound} onClick={toggleSound} />
    </div>
  );
}

/** The demo laid flat and still, for visitors who asked for less motion. */
export function HeroDemo() {
  const demo = useHeroDemo();
  return (
    <div className="group space-y-1">
      <div className="rounded-2xl bg-mac-bezel p-2">
        <DemoWindow frame={demo.frame} faded={demo.atSeam} />
      </div>
      <DemoControlBar demo={demo} />
      <PathStrip stage={demo.frame.stage} done={demo.frame.preview.live} />
    </div>
  );
}
