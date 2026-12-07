import { AbsoluteFill } from 'remotion';
import { useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { FormPage } from './FormPage';

// Beats: "what we have now" (Lesson 1's page, its words marked), "the form" (the marker goes, the page opens
// between the line under the heading and the hints, and the form comes in), "input fields" and "buttons to
// press" (each one ringed in turn; the fields' rings go when the buttons' start). Plain HTML, the way the
// learner's page will look.

/** How many frames apart the rings in one group come. */
const STAGGER = 9;

/** The learner's page from Lesson 1, then the form arriving between its lines: what this lesson adds. */
export function FormArrivesScene({ beats }: SceneProps) {
  const form = useArrive(beats, 1);
  const buttonsStart = useArrive(beats, 3);
  const fieldRings = [
    useArrive(beats, 2),
    useArrive(beats, 2, STAGGER),
    useArrive(beats, 2, STAGGER * 2),
  ].map((p) => p * (1 - buttonsStart));
  const buttonRings = [
    useArrive(beats, 3),
    useArrive(beats, 3, STAGGER),
    useArrive(beats, 3, STAGGER * 2),
  ];
  return (
    <AbsoluteFill style={{ background: 'var(--color-ivory)' }}>
      <FormPage
        page={useArrive(beats, -1)}
        marked={useArrive(beats, 0) * (1 - form)}
        form={form}
        shown={useArrive(beats, 1, 10)}
        fieldRings={fieldRings}
        buttonRings={buttonRings}
      />
    </AbsoluteFill>
  );
}
