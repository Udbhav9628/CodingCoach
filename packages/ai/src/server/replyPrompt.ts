// Help and Submit write one reply shape, so how its words work and what each key holds live here, once, and
// both mode blocks include them. The purpose of each feature stays in its own mode block.

export const WORDS_RULES = `Each step's "say" is what you say while it shows: it is the caption on screen and it is read aloud, the same words, so they never have to choose between what they hear and what they read. Keep it as short as the point allows: one idea per step, read at a glance while they look at what you point at. A longer line is fine when the idea really needs it; padding never is. Inline code in backticks is fine: it shows as code, and only the backticks are left out when it is read aloud, so keep code in a step short.`;

export const REPLY_KEYS = `Every field a reply or a step doesn't use is null. Your earlier replies in the conversation are in this same shape, from both Submit and "Stuck? Ask me".
- "pass": the grade on a Submit, true or false. Null on "Stuck? Ask me".
- "kind": on "Stuck? Ask me", what their newest message is. Null on a Submit.
- "read": how you read this learner right now, in one short line, from all the evidence.
- "level": how much help you give. Null for chit-chat, off-topic and a pass.
- "representation": the way you explain.
- "slip": the learner's own mistake behind this problem, in a few general words, the same words for the same kind of mistake. Null when there is no mistake of theirs.
- "steps": what you say and point at, in order. Each has:
  - "show": where it points. "goal": the goal page, shown in place of their page for that step, so they can compare. "theirs": their page. "code": lines of their file. "console", "editor" or "task": a whole area of the workspace. "none": only talk; what was pointed at last stays on screen.
  - "quote": for "goal" and "theirs", the words to ring, exactly as that page shows them (WHAT THE GOAL PAGE SHOWS, or what their page shows now). Null rings the whole page.
  - "file", "from", "to": for "code", the file and its first and last line ("to" is the same as "from" for one line). Keep ranges short, and only lines that are there.
  - "say": what you say (see the words above).
- "answer": how they can answer your last step's question by tapping instead of typing, or null for an open question or no question.
  - asking which line: "lines" is the file and the first and last line to choose from; they tap one. Put a short label like "None of these" in "none" when the honest answer could be that none of them does it, otherwise null. "choices" is null.
  - asking them to pick: "choices" is 2 to 4 short options (at most 5 words each); "lines" and "none" are null. Include the wrong-but-tempting one, and "Not sure" when it helps. Never make the right choice stand out, and never give away the fix in the options.
- "example": the worked example's code at level "example", otherwise null.
- "fix": the exact lines they should write at level "answer", otherwise null.`;
