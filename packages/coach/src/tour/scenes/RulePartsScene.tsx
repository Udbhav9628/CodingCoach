import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { rise, sceneText, useArrive, type SceneProps } from '../../courseIntro/scenes/sceneMotion';
import { SceneLegend } from './SceneLegend';

// Beats: "selector" (h1 lit: which element), "property" (color lit: what to change), "value" (orange lit:
// what it becomes), "The colon" and "the semicolon" (each lit, and named in a second row). Each part is lit in
// the code, and named under it as its word is said.

/** A piece of the rule, lit as `p` comes in. */
function Lit({ p, children }: { p: number; children: ReactNode }) {
  return (
    <span
      style={{
        borderRadius: 8,
        padding: '0 6px',
        background: `color-mix(in srgb, var(--color-coach) ${p * 28}%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}

export function RulePartsScene({ beats }: SceneProps) {
  const code = useArrive(beats, -1);
  const selector = useArrive(beats, 0);
  const property = useArrive(beats, 1);
  const value = useArrive(beats, 2);
  const colon = useArrive(beats, 3);
  const semicolon = useArrive(beats, 4);

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 90,
          display: 'flex',
          justifyContent: 'center',
          ...rise(code, 20),
        }}
      >
        <pre
          style={{
            margin: 0,
            padding: '44px 64px',
            borderRadius: 20,
            background: 'var(--color-code-bg)',
            boxShadow: 'var(--shadow-panel)',
            fontFamily: 'var(--font-mono)',
            fontSize: 40,
            lineHeight: 1.5,
            color: 'var(--color-code-text)',
          }}
        >
          <Lit p={selector}>
            <span style={{ color: 'var(--color-code-keyword)' }}>h1</span>
          </Lit>{' '}
          {'{'}
          {'\n  '}
          <Lit p={property}>color</Lit>
          <Lit p={colon}>:</Lit> <Lit p={value}>orange</Lit>
          <Lit p={semicolon}>;</Lit>
          {'\n'}
          {'}'}
        </pre>
      </div>
      <SceneLegend
        top={400}
        items={[
          { name: 'selector', says: 'picks the element', p: selector },
          { name: 'property', says: 'what to change', p: property },
          { name: 'value', says: 'what it becomes', p: value },
        ]}
      />
      <SceneLegend
        top={510}
        items={[
          { name: ':', says: 'between property and value', p: colon },
          { name: ';', says: 'ends the line', p: semicolon },
        ]}
      />
    </AbsoluteFill>
  );
}
