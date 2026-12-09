import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { QUIZME_NAME } from '@coding-coach/content';
import { rise, sceneText, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';

// Beats: "Paired tags" (the paired card), "like QuizMe here" (what is between its tags, lit), "Void tags" (the
// void card), "wrap nothing" (the empty place where something would go), "no closing tag" (a closing tag that
// isn't there, struck out).

const TAG = 'var(--color-code-keyword)';

function Card({ title, p, children }: { title: string; p: number; children: ReactNode }) {
  return (
    <div
      style={{
        width: 520,
        padding: '34px 36px 44px',
        borderRadius: 20,
        background: 'var(--color-code-bg)',
        boxShadow: 'var(--shadow-panel)',
        ...rise(p),
      }}
    >
      <div
        style={{
          marginBottom: 40,
          fontFamily: 'var(--font-sans)',
          fontSize: 26,
          fontWeight: 700,
          color: 'var(--color-code-text)',
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          minHeight: 80,
          fontFamily: 'var(--font-mono)',
          fontSize: 38,
          color: 'var(--color-code-text)',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** A label under a piece of a tag line. */
function Under({ text, p, children }: { text: string; p: number; children: ReactNode }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span
        style={{
          position: 'absolute',
          left: '50%',
          top: '100%',
          marginTop: 14,
          transform: `translateX(-50%) translateY(${(1 - p) * -6}px)`,
          opacity: p,
          whiteSpace: 'nowrap',
          fontFamily: 'var(--font-sans)',
          fontSize: 20,
          fontWeight: 600,
          color: 'var(--color-coach)',
        }}
      >
        {text}
      </span>
    </span>
  );
}

/** HTML's two types of tags side by side: a pair around something, and one tag with nothing inside. */
export function TwoTypesScene({ beats }: SceneProps) {
  const paired = useArrive(beats, 0);
  const inside = useArrive(beats, 1);
  const lone = useArrive(beats, 2);
  const nothing = useArrive(beats, 3);
  const noClose = useArrive(beats, 4);

  return (
    <AbsoluteFill
      style={{
        ...sceneText,
        background: 'var(--color-ivory)',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 60,
      }}
    >
      <Card title="Paired tag" p={paired}>
        <span style={{ color: TAG }}>&lt;title&gt;</span>
        <Under text="something inside" p={inside}>
          <span
            style={{
              padding: '2px 10px',
              borderRadius: 10,
              outline: `3px solid color-mix(in srgb, var(--color-coach) ${inside * 100}%, transparent)`,
              color: inside > 0.5 ? 'var(--color-coach)' : undefined,
            }}
          >
            {QUIZME_NAME}
          </span>
        </Under>
        <span style={{ color: TAG }}>&lt;/title&gt;</span>
      </Card>

      <Card title="Void tag" p={lone}>
        <span style={{ color: TAG }}>&lt;input&gt;</span>
        <Under text="nothing inside" p={nothing}>
          <span
            style={{
              display: 'inline-block',
              width: 120,
              height: 48,
              borderRadius: 10,
              border: '3px dashed var(--color-coach)',
              opacity: nothing,
            }}
          />
        </Under>
        <Under text="no closing tag" p={noClose}>
          <span
            style={{
              position: 'relative',
              color: 'var(--color-code-text-muted)',
              opacity: noClose * 0.8,
            }}
          >
            &lt;/input&gt;
            <span
              style={{
                position: 'absolute',
                left: -4,
                right: -4,
                top: '52%',
                height: 4,
                borderRadius: 2,
                background: 'var(--color-coach)',
              }}
            />
          </span>
        </Under>
      </Card>
    </AbsoluteFill>
  );
}
