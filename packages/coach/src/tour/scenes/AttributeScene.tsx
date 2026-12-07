import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import {
  rise,
  sceneText,
  useArrive,
  useBeatAge,
  type SceneProps,
} from '../../courseIntro/scenes/sceneMotion';

// Beats: "called an attribute" (the attribute inside the tag, ringed), "a name" and "a value" (each part lit
// and named), "shows faint" (the field on the page with the value in it, faint), "goes away" (someone types,
// and it is gone).

const VALUE = 'Type the question';
const TYPED = 'What is a primary key?';

/** A piece of the tag, lit and named under it as `p` comes in. */
function Part({ label, p, children }: { label: string; p: number; children: ReactNode }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span
        style={{
          borderRadius: 8,
          background: `color-mix(in srgb, var(--color-coach) ${p * 28}%, transparent)`,
        }}
      >
        {children}
      </span>
      <span
        style={{
          position: 'absolute',
          left: '50%',
          top: '100%',
          marginTop: 12,
          transform: `translateX(-50%) translateY(${(1 - p) * -6}px)`,
          opacity: p,
          whiteSpace: 'nowrap',
          fontFamily: 'var(--font-sans)',
          fontSize: 20,
          fontWeight: 600,
          color: 'var(--color-coach)',
        }}
      >
        {label}
      </span>
    </span>
  );
}

/** An attribute: extra information inside a tag, a name and a value, and what this one does on the page. */
export function AttributeScene({ beats }: SceneProps) {
  const line = useArrive(beats, -1);
  const attribute = useArrive(beats, 0);
  const name = useArrive(beats, 1);
  const value = useArrive(beats, 2);
  const page = useArrive(beats, 3);
  const typingAge = useBeatAge(beats, 4);
  const typed =
    typingAge === null ? 0 : Math.min(TYPED.length, Math.max(0, Math.floor(typingAge / 2)));

  return (
    <AbsoluteFill style={{ ...sceneText, background: 'var(--color-ivory)' }}>
      <div
        style={{
          position: 'absolute',
          left: 140,
          right: 140,
          top: 110,
          padding: '44px 40px 70px',
          borderRadius: 20,
          background: 'var(--color-code-bg)',
          boxShadow: 'var(--shadow-panel)',
          textAlign: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: 36,
          color: 'var(--color-code-text)',
          ...rise(line, 20),
        }}
      >
        <span style={{ color: 'var(--color-code-keyword)' }}>&lt;input </span>
        <span
          style={{
            position: 'relative',
            display: 'inline-block',
            padding: '4px 8px',
            borderRadius: 10,
            outline: `3px solid color-mix(in srgb, var(--color-coach) ${attribute * 100}%, transparent)`,
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: '50%',
              bottom: '100%',
              marginBottom: 12,
              transform: 'translateX(-50%)',
              opacity: attribute,
              fontFamily: 'var(--font-sans)',
              fontSize: 20,
              fontWeight: 700,
              color: 'var(--color-coach)',
            }}
          >
            attribute
          </span>
          <Part label="name" p={name}>
            placeholder
          </Part>
          =
          <Part label="value" p={value}>
            {`"${VALUE}"`}
          </Part>
        </span>
        <span style={{ color: 'var(--color-code-keyword)' }}>&gt;</span>
      </div>

      {/* The field on the page: the value faint in it, until someone types. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 430,
          display: 'flex',
          justifyContent: 'center',
          ...rise(page, 16),
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            width: 520,
            height: 64,
            padding: '0 16px',
            borderRadius: 6,
            border: `${typed ? 3 : 2}px solid ${typed ? '#1a73e8' : '#767676'}`,
            background: '#ffffff',
            fontFamily: 'var(--font-sans)',
            fontSize: 28,
            color: typed ? '#000000' : '#8a8a8a',
          }}
        >
          {typed ? TYPED.slice(0, typed) : VALUE}
        </span>
      </div>
    </AbsoluteFill>
  );
}
