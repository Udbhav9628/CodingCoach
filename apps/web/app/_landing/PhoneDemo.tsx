'use client';

import { useState } from 'react';
import { Scrubber, SoundButton } from './DemoControls';
import { COMMENTS, HERO_END, HERO_STILL, PHONE_COMMENTS, heroFrame } from './heroScript';
import { Stepper, Subtitle } from './LessonParts';
import { CoachChip, CommentCard, ReviewCard } from './Overlay';
import { PathStrip } from './PathStrip';
import { BrowserBar, ShopPage } from './ShopPreview';
import { useCaptionVoice } from './useCaptionVoice';
import { useDemoClock } from './useDemoClock';

const DESCRIPTION =
  'A shop is built one lesson at a time, each going Learn, Build, Check. In the JavaScript lesson the cart total shows ₹01240890 and the student gets stuck; the coach notices the prices are being glued together and remembers they hit this on Tuesday. The total is fixed to ₹2,130, the checks pass, and the mistake comes back later as a quick review question. The shop ends live online.';

const CARD_PLACE = { left: 12, right: 12, bottom: 64 };

/** Phones have no room for code: the shop changes through the stages and the coach speaks. */
export function PhoneDemo() {
  const clock = useDemoClock(HERO_END, HERO_STILL);
  const [sound, setSound] = useState(false);
  const frame = heroFrame(clock.t);
  const comment =
    frame.comment && PHONE_COMMENTS.includes(frame.comment.id as (typeof PHONE_COMMENTS)[number])
      ? frame.comment
      : null;
  const voiceLine =
    frame.subtitle ?? comment ?? (frame.review ? { id: 'review', text: COMMENTS.review } : null);
  useCaptionVoice(voiceLine, sound && clock.playing);
  // The phone shows no editor or console, so the chip says what the coach is doing, not where.
  const chip =
    frame.chip.state === 'working' || frame.chip.state === 'reading'
      ? { state: frame.chip.state, label: 'Coach · checking your code' }
      : frame.chip;

  return (
    <div className="group space-y-2">
      <div className="relative mx-auto w-full max-w-[340px]">
        <div
          role="img"
          aria-label={DESCRIPTION}
          className="relative flex h-[520px] flex-col overflow-hidden rounded-lg border border-site-line bg-white"
        >
          <BrowserBar url={frame.preview.url} live={frame.preview.live} />
          <div className="flex h-9 shrink-0 items-center bg-background px-3">
            {frame.stepper ? (
              <Stepper stepper={frame.stepper} compact />
            ) : (
              <span className="text-[12px] text-text-low">Deploying your shop</span>
            )}
          </div>
          <ShopPage frame={frame.preview} />

          {frame.subtitle && (
            <Subtitle
              key={frame.subtitle.id}
              text={frame.subtitle.text}
              style={{ left: 0, right: 0, bottom: 56 }}
            />
          )}
          {comment && <CommentCard key={comment.id} comment={comment} style={CARD_PLACE} />}
          {frame.review && (
            <ReviewCard
              answered={frame.review.answered}
              question={COMMENTS.review}
              style={CARD_PLACE}
            />
          )}
          <div className="absolute bottom-3 left-3 rounded-full bg-background">
            <CoachChip chip={chip} pressed={frame.chipPressed} style={{ position: 'relative' }} />
          </div>
        </div>
        <div className="absolute right-1.5 top-0.5">
          <SoundButton on={sound} onClick={() => setSound((on) => !on)} />
        </div>
      </div>

      <div className="mx-auto max-w-[340px]">
        <Scrubber
          t={clock.t}
          end={HERO_END}
          playing={clock.playing}
          onTogglePlaying={clock.togglePlaying}
          onSeek={clock.seek}
        />
      </div>
      <div className="flex justify-center">
        <PathStrip stage={frame.stage} done={frame.preview.live} wrap />
      </div>
    </div>
  );
}
