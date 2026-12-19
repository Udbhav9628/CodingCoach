'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import type { IntroScene, TourScene } from '@coding-coach/content';
import { AiCodeScene } from './AiCodeScene';
import { AskCoachScene } from './AskCoachScene';
import { FourPartsScene } from './FourPartsScene';
import { KnowsYouScene } from './KnowsYouScene';
import { LessonFlowScene } from './LessonFlowScene';
import { PartsInAppScene } from './PartsInAppScene';
import { PromiseScene } from './PromiseScene';
import { SCENE_FPS, SCENE_FRAMES, SCENE_HEIGHT, SCENE_WIDTH } from '../constants';
import type { SceneProps } from './sceneMotion';
import { StartScene } from './StartScene';
import { WhatYouLearnScene } from './WhatYouLearnScene';
import { RemoveCssScene } from '../../tour/scenes/RemoveCssScene';
import { MakeQuizPageScene } from '../../tour/scenes/MakeQuizPageScene';
import { ThisIsHtmlScene } from '../../tour/scenes/ThisIsHtmlScene';
import { FormArrivesScene } from '../../tour/scenes/FormArrivesScene';
import { FormStyledScene } from '../../tour/scenes/FormStyledScene';
import { TwoTypesScene } from '../../tour/scenes/TwoTypesScene';
import { LabelTiesScene } from '../../tour/scenes/LabelTiesScene';
import { AttributeScene } from '../../tour/scenes/AttributeScene';
import { FormMakeoverScene } from '../../tour/scenes/FormMakeoverScene';
import { MoveToFileScene } from '../../tour/scenes/MoveToFileScene';
import { ClassSplitScene } from '../../tour/scenes/ClassSplitScene';
import { CssLooksScene } from '../../tour/scenes/CssLooksScene';
import { RulePartsScene } from '../../tour/scenes/RulePartsScene';

const SCENES: Record<IntroScene | TourScene, ComponentType<SceneProps>> = {
  promise: PromiseScene,
  fourParts: FourPartsScene,
  partsInApp: PartsInAppScene,
  knowsYou: KnowsYouScene,
  start: StartScene,
  askCoach: AskCoachScene,
  lessonFlow: LessonFlowScene,
  aiCode: AiCodeScene,
  whatYouLearn: WhatYouLearnScene,
  makeQuizPage: MakeQuizPageScene,
  removeCss: RemoveCssScene,
  thisIsHtml: ThisIsHtmlScene,
  formArrives: FormArrivesScene,
  formStyled: FormStyledScene,
  twoTypes: TwoTypesScene,
  labelTies: LabelTiesScene,
  attribute: AttributeScene,
  cssLooks: CssLooksScene,
  ruleParts: RulePartsScene,
  classSplit: ClassSplitScene,
  formMakeover: FormMakeoverScene,
  moveToFile: MoveToFileScene,
};

interface Props {
  scene: IntroScene | TourScene;
  /** The run of the step: a new one starts the animation from its first frame. Null while paused, which holds
   *  the frame on screen. */
  run: string | null;
  /** How many of the step's cue words have been said. */
  cue: number;
  speed: number;
}

/** Plays an animation (the course intro's, or a lesson tour's) in step with the coach's voice. The voice is the clock: the animation runs at the
 *  coach's speed, and each part starts on the frame its cue word was reached, so it lands on the word whether
 *  the line is a recording or read silently. */
export function ScenePlayer({ scene, run, cue, speed }: Props) {
  const player = useRef<PlayerRef>(null);
  // The run on screen. Pausing keeps it, so the frame holds instead of jumping back to the start.
  const [shown, setShown] = useState(run);
  const [beats, setBeats] = useState<number[]>([]);
  if (run && run !== shown) {
    setShown(run);
    setBeats([]);
  }

  // The frame each newly said cue word lands on, read from the player as it plays.
  const said = useRef(cue);
  useEffect(() => {
    said.current = cue;
  }, [cue]);
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const onFrame = ({ detail }: { detail: { frame: number } }) =>
      setBeats((prev) =>
        said.current > prev.length
          ? [...prev, ...Array(said.current - prev.length).fill(detail.frame)]
          : prev,
      );
    p.addEventListener('frameupdate', onFrame);
    return () => p.removeEventListener('frameupdate', onFrame);
  }, [shown]);

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    if (run) p.play();
    else p.pause();
  }, [run, shown]);

  return (
    <Player
      key={shown ?? 'idle'}
      ref={player}
      component={SCENES[scene]}
      inputProps={{ beats }}
      durationInFrames={SCENE_FRAMES}
      fps={SCENE_FPS}
      compositionWidth={SCENE_WIDTH}
      compositionHeight={SCENE_HEIGHT}
      playbackRate={speed}
      autoPlay={!!run}
      moveToBeginningWhenEnded={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
      style={{ width: '100%', height: '100%' }}
    />
  );
}
