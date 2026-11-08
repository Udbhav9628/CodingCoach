'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { defineEditorTheme } from './editor/editorTheme';
import { motion } from 'framer-motion';
import { Button } from '@coding-coach/ui';
import { ReviewStatus } from './types';
import {
  repairFile,
  starterIssue,
  type CoachingIssue,
  type SourceFix,
  type StarterKeep,
} from '@coding-coach/sandbox';
import { ReviewFeedbackPanel } from './ReviewFeedbackPanel';
import { buildSrcDoc, type PreviewFile } from '@coding-coach/sandbox';
import { BrowserChrome } from './preview/BrowserChrome';
import { CoachCard, TourPointer, type TourView } from '@coding-coach/coach';
import { type FileMap } from './editor/codeMap';
import { explainNullError, idProblems, pageIds } from './editor/idAssist';
import { autoCloseTags } from './editor/autoCloseTags';
import { registerEditorAssist, setSuggestedIds, showIdProblems } from './editor/editorAssist';
import { makeFile } from '@coding-coach/sandbox';
import { useHiddenChecks } from './project/useHiddenChecks';
import { ConsolePanel, type ConsoleLine } from './preview/ConsolePanel';
import { useErrorStreak } from './preview/useErrorStreak';
import { FileExplorer, IdeToolbar, NewFileInput } from './editor/FileNav';
import type { CheckResult, OrderSpec } from '@coding-coach/sandbox';
import { saveDraft } from './project/drafts';
import { useCoachHelp } from '@coding-coach/coach';
import { GoalList } from '@coding-coach/coach';
import { useGoalShow, type ShownGoal } from '@coding-coach/coach';
import type { PageChange } from '@coding-coach/content';
import { lineInFile, mergeMaps } from './preview/pageSync';
import {
  EDITOR_THEME,
  PAGE_RENDERED_NOTHING,
  RELOAD_DEBOUNCE_MS,
  TOUR_RELOAD_MS,
  UNDO_TIP_MAC,
  UNDO_TIP_OTHER,
} from './constants';

// The preview is the learner's own HTML, CSS, and JS. Edits apply on save, not on each keystroke; the tour follows what is typed because the learner isn't the one typing.
// `console.log` is shown here, not in devtools. Hover rings come from the learner's own code, so a rename still works.

interface Props {
  /** May be empty: a scratch project the learner creates from nothing. */
  files: PreviewFile[];
  onFilesChange: (files: PreviewFile[]) => void;
  /** What a hint's fix goes back to. Empty for a project the learner authored. */
  originalFiles: PreviewFile[];
  /** The starter lines a hint's fix puts back without touching the learner's own. */
  keep?: StarterKeep;
  checkScript: string;
  reviewStatus: ReviewStatus;
  coachingIssues?: CoachingIssue[];
  /** A coaching issue's fix was applied, so that issue no longer describes the page. */
  onIssueFixed?: () => void;
  onSubmit: (results: CheckResult[]) => void;
  onBack?: () => void;
  onAppClick?: (id: string | null) => void;
  editorLocked?: boolean;
  /** `'open'` lets the learner add and delete files; an empty project is a normal state, and work survives a reload. `'fixed'` is an authored repo. */
  editable?: 'fixed' | 'open';
  /** Ceiling on an `'open'` project, so a capstone can't turn into file admin. */
  maxFiles?: number;
  pageSpots?: Record<string, string>;
  site?: { title: string; url: string };
  /** Absent means don't persist. */
  persistKey?: string;
  tour?: TourView;
  /** Line the editor rests on once the intro closes. */
  tourLeaveAt?: { file: string; line: string };
  /** Lessons the coach may offer come from before this exercise. */
  exerciseId: string;
  onReplayTour?: () => void;
  onTourFileTap?: (file: string) => void;
  /** Scroll the open file to the end while the coach types into it. */
  followTyping?: boolean;
  /** `checkScript` run against a hidden copy after each reload. */
  onGoals?: (results: CheckResult[]) => void;
  goalProgress?: { done: number; total: number };
  /** Which goals already pass, in checklist order. Task shows the first that doesn't. */
  goalDone?: boolean[];
  /** The current goal, played on the learner's page. */
  goals?: ShownGoal[];
  /** The page before any goal, so the walkthrough starts from the dashes. */
  showBlank?: PageChange[];
  /** Goal labels the coach may hear about. Later goals stay out until they are on the page. */
  coachLabels?: string[];
  /** The coach just added a goal's page: play that goal now, then close by itself. */
  goalRequest?: { goal: number; run: number } | null;
  onGoalRequestDone?: () => void;
  /** Each order is swapped into `file`, its inputs found by value, and `check` receives it as `__order`. */
  orders?: OrderSpec;
}

export function AppWorkspace({
  files,
  onFilesChange,
  originalFiles,
  keep,
  checkScript,
  reviewStatus,
  coachingIssues = [],
  onIssueFixed,
  onSubmit,
  onBack,
  onAppClick,
  editorLocked = false,
  editable = 'fixed',
  maxFiles = 8,
  pageSpots,
  site,
  persistKey,
  tour,
  tourLeaveAt,
  exerciseId,
  onReplayTour,
  onTourFileTap,
  followTyping = false,
  onGoals,
  goalProgress,
  goalDone,
  goals,
  showBlank,
  orders,
  coachLabels,
  goalRequest = null,
  onGoalRequestDone,
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const [goalRun, setGoalRun] = useState<{
    goal: number;
    run: number;
    done: boolean[];
  } | null>(null);
  // A coach-opened walkthrough closes itself; one opened with Task stays until dismissed.
  const [autoRun, setAutoRun] = useState<number | null>(null);
  if (goalRequest && goalRequest.run !== autoRun) {
    setAutoRun(goalRequest.run);
    setGoalRun({
      goal: goalRequest.goal,
      run: goalRequest.run,
      done: (goals ?? []).map((_, i) => !!goalDone?.[i]),
    });
  }
  const goal = useGoalShow({
    goals: goals ?? [],
    blank: showBlank ?? [],
    goalIndex: goalRun?.goal ?? null,
    run: goalRun?.run ?? 0,
    onDone: () => {
      setGoalRun(null);
      onGoalRequestDone?.();
    },
    autoClose: !!goalRequest && goalRun?.run === goalRequest.run,
  });
  const goalOn = !!goal.view && !tour;
  const tourLock = (tour && !tour.editable) || goalOn ? 'pointer-events-none' : '';
  // Task on a page that lost its starter would point at parts that are gone, so it says that first.
  const [taskAsked, setTaskAsked] = useState(false);
  const taskIssue = taskAsked ? starterIssue({ files, originalFiles, keep }) : null;
  if (taskAsked && !taskIssue) setTaskAsked(false);
  const openGoal = () => {
    if (tour || !goals?.length) return;
    if (starterIssue({ files, originalFiles, keep })) {
      setTaskAsked(true);
      return;
    }
    const done = goals.map((_, i) => !!goalDone?.[i]);
    const next = done.findIndex((ok) => !ok);
    setGoalRun({ goal: next, run: Date.now(), done });
  };
  const [reloads, setReloads] = useState(0);
  const canManageFiles = !editorLocked;
  const open = editable === 'open';
  const [activeFile, setActiveFile] = useState<string | undefined>(
    () => files.find((f) => !f.readOnly)?.name ?? files[0]?.name,
  );
  // Creating a file, or deleting the open one, changes which tab should be
  // showing. Derived from the previous render rather than fixed up in an effect
  // — an effect here trips the React Compiler's set-state-in-effect rule, and
  // would render one frame with the wrong file open.
  const [tabsFor, setTabsFor] = useState(files);
  if (tabsFor !== files) {
    setTabsFor(files);
    if (files.length && !files.some((f) => f.name === activeFile)) {
      // A newly added file is always appended, so the last one is the new one;
      // when the active file was deleted instead, the last file is as good a
      // landing place as any.
      setActiveFile(files[files.length - 1].name);
    }
  }
  const [draftName, setDraftName] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  // What the page is built from. `files` is what is typed; `savedFiles` is the
  // last thing the learner saved. During the tour the page follows what is typed.
  const autoApply = followTyping || !!tour;
  const [savedFiles, setSavedFiles] = useState(files);
  // When the tour ends, what it wrote counts as saved. Derived from the previous
  // render rather than synced in an effect (React Compiler set-state-in-effect).
  const [wasAutoApply, setWasAutoApply] = useState(autoApply);
  const leavingLiveApply = wasAutoApply && !autoApply;
  if (wasAutoApply !== autoApply) {
    setWasAutoApply(autoApply);
    if (!autoApply) setSavedFiles(files);
  }
  // Same render the tour ends, `savedFiles` is still stale; use live `files` once.
  const applied = autoApply || leavingLiveApply ? files : savedFiles;
  const unsaved = new Set(
    autoApply
      ? []
      : files
          .filter((f) => savedFiles.find((s) => s.name === f.name)?.content !== f.content)
          .map((f) => f.name),
  );
  const dirty = unsaved.size > 0;
  // Address-bar reload rebuilds from the files as they stand, not a browser reload of the iframe.
  const [reloadNonce, setReloadNonce] = useState(0);
  const [logs, setLogs] = useState<ConsoleLine[]>([]);
  const [appError, setAppError] = useState<{
    message: string;
    line: number | null;
    file?: string;
  } | null>(null);
  const [blank, setBlank] = useState(false);
  const [checking, setChecking] = useState(false);
  const { struggling, loadStarted, errorSeen, loadReady } = useErrorStreak();

  // Rebuilt when the saved files change, not on every keystroke.
  const [srcDoc, setSrcDoc] = useState(() => buildSrcDoc(applied));
  const srcDocRef = useRef(srcDoc);
  useEffect(() => {
    srcDocRef.current = srcDoc;
  }, [srcDoc]);
  const [editorReady, setEditorReady] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const picture = goalOn ? goal.picture : null;
  const pictureRef = useRef(picture);
  const checkFrameRef = useRef<HTMLIFrameElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const logIdRef = useRef(0);
  const { runChecks, resolveCheck, goalFrameRef, goalsRef } = useHiddenChecks({
    checkScript,
    orders,
    files: applied,
    onGoals,
    coachLabels,
  });

  // Help uses the tour pointer, but never locks the editor or hides the app's own notices.
  const help = useCoachHelp({
    frameRef,
    files: applied,
    pageSpots,
    error: appError,
    console: logs.map((l) => l.text),
    goals: goalsRef,
    exerciseId,
    disabled: !!tour || goalOn,
    nudge: struggling,
  });
  const pointer = tour ?? (goalOn ? goal.view : undefined) ?? help.view;
  const touring = !!pointer?.started;
  // Everything but what the coach is on fades slightly. The browser less so:
  // it is where the reaction to the code shows up, and not at all on the learner's turn.
  const dim = (r: 'explorer' | 'editor' | 'browser' | 'console' | 'task' | 'submit') =>
    !touring ||
    pointer!.focus === 'none' ||
    pointer!.focus === r ||
    (r === 'browser' && pointer!.yourTurn)
      ? 'transition-[opacity,filter] duration-300'
      : `transition-[opacity,filter] duration-300 ${r === 'browser' ? 'opacity-75' : 'opacity-50 saturate-[.6]'}`;

  const tourFile = pointer?.openFile ?? help.lineAnswer?.file;
  const [openedFor, setOpenedFor] = useState<string | undefined>(undefined);
  if (tourFile !== openedFor) {
    setOpenedFor(tourFile);
    if (tourFile) setActiveFile(tourFile);
  }
  const current = files.find((f) => f.name === activeFile) ?? files[0];

  // Monaco reports setValue as an edit. While the intro has the editor locked
  // those echoes are ignored; the one that arrives as the lock lifts can be an
  // empty document, and it would wipe the open file back to line 1. The flag is
  // raised in a layout effect so it is already set before Monaco's own effects.
  const blockEcho = useRef(false);
  const wasLocked = useRef(false);
  const pendingLand = useRef<{ file: string; line: string } | null>(null);
  const handledLeave = useRef(0);
  const [sawIntro, setSawIntro] = useState(false);
  const [leave, setLeave] = useState<{
    n: number;
    at: { file: string; line: string } | null;
  }>({ n: 0, at: null });
  if (tour?.kind === 'intro' && !sawIntro) setSawIntro(true);
  if (sawIntro && !tour) {
    setSawIntro(false);
    setLeave({ n: leave.n + 1, at: tourLeaveAt ?? null });
    if (
      tourLeaveAt &&
      files.some((f) => f.name === tourLeaveAt.file) &&
      activeFile !== tourLeaveAt.file
    ) {
      setActiveFile(tourLeaveAt.file);
    }
  }
  useLayoutEffect(() => {
    const leaving = leave.n !== handledLeave.current;
    if (editorLocked || wasLocked.current || leaving) blockEcho.current = true;
    if (leaving) {
      pendingLand.current = leave.at;
      handledLeave.current = leave.n;
    }
    wasLocked.current = editorLocked;
  }, [editorLocked, leave]);

  // A file that doesn't parse mid-keystroke keeps its last good map, so hovering doesn't flicker. Derived during render (an effect trips set-state-in-effect). Built from the saved page, so a ring never points at an unsaved line.
  const [maps, setMaps] = useState<Record<string, FileMap>>(() => mergeMaps({}, applied));
  const [mapsFor, setMapsFor] = useState(applied);
  if (mapsFor !== applied) {
    setMapsFor(applied);
    setMaps((prev) => mergeMaps(prev, applied));
  }

  // Handlers registered on the editor are created once per mount; these refs keep
  // them reading the current file and map rather than stale ones.
  const liveRef = useRef({ maps, file: current });
  const filesRef = useRef(files);
  const onFilesChangeRef = useRef(onFilesChange);
  const originalRef = useRef(originalFiles);
  useEffect(() => {
    liveRef.current = { maps, file: current };
    filesRef.current = files;
    onFilesChangeRef.current = onFilesChange;
    originalRef.current = originalFiles;
  }, [maps, current, files, onFilesChange, originalFiles]);

  const save = () => setSavedFiles(filesRef.current);

  // Typing alone does not rebuild the page. The draft is written on every edit, saved or not, so a refresh loses no work.
  useEffect(() => {
    if (!persistKey) return;
    const t = setTimeout(() => saveDraft(persistKey, files), RELOAD_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [files, persistKey]);

  useEffect(() => {
    const t = setTimeout(
      () => {
        setLogs([]);
        setAppError(null);
        setBlank(false);
        loadStarted();
        setSrcDoc(buildSrcDoc(applied));
        setReloads((n) => n + 1);
      },
      followTyping ? TOUR_RELOAD_MS : 0,
    );
    return () => clearTimeout(t);
  }, [applied, reloadNonce, followTyping, loadStarted]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (!d || !d.__coach) return;

      // Submit runs a second, hidden copy of the app and clicks its buttons.
      // Everything except the check result has to be ignored from that copy, or
      // its synthetic clicks would reach the workspace and its logs would appear
      // in the learner's console.
      const fromLearnersApp = e.source === frameRef.current?.contentWindow;

      if (d.type === 'check-result') {
        resolveCheck(d.id, d.results ?? []);
        return;
      }
      if (!fromLearnersApp) return;

      if (d.type === 'console') {
        setLogs((prev) => [
          ...prev.slice(-80),
          { level: d.level, text: d.text, id: logIdRef.current++ },
        ]);
      }
      if (d.type === 'error') {
        // A script run with a source name (logic.js) already counts its own
        // lines; an inline one counts the whole page's, so map it back.
        const named =
          typeof d.file === 'string' && d.file && !d.file.includes('srcdoc')
            ? d.file.split('/').pop()
            : null;
        const mapped = !named && d.line ? lineInFile(srcDocRef.current, d.line) : null;
        setAppError({
          message: d.message,
          line: mapped?.line ?? d.line ?? null,
          file: named ?? mapped?.file,
        });
        errorSeen(d.message);
      }
      if (d.type === 'ready') {
        loadReady();
        setBlank(!d.hasContent);
        const shot = pictureRef.current;
        if (shot) {
          frameRef.current?.contentWindow?.postMessage(
            { __coachCmd: true, type: 'set', changes: shot.changes },
            '*',
          );
        }
      }
      if (d.type === 'click') {
        onAppClick?.(d.id);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onAppClick, resolveCheck, errorSeen, loadReady]);

  const postToApp = useCallback((msg: Record<string, unknown>) => {
    frameRef.current?.contentWindow?.postMessage({ __coachCmd: true, ...msg }, '*');
  }, []);

  // The goal walkthrough paints the target onto the live page, then a reload
  // puts the learner's own page back.
  const painted = useRef(false);
  useEffect(() => {
    pictureRef.current = picture;
    if (!picture) {
      if (painted.current) {
        painted.current = false;
        setReloadNonce((n) => n + 1);
      }
      return;
    }
    painted.current = true;
    postToApp({ type: 'set', changes: picture.changes });
    if (picture.flash.length) postToApp({ type: 'flash', selectors: picture.flash });
  }, [picture, postToApp]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const hoverDecorations = useRef<any>(null);
  const hoveredLine = useRef<number | null>(null);
  const clearHover = useCallback(() => {
    hoveredLine.current = null;
    hoverDecorations.current?.clear();
    postToApp({ type: 'highlight', selectors: [] });
  }, [postToApp]);

  const lineAnswer = help.lineAnswer;
  const lineAnswerRef = useRef(lineAnswer);
  useEffect(() => {
    lineAnswerRef.current = lineAnswer;
  }, [lineAnswer]);
  const answerFor = (line: number | undefined) => {
    const a = lineAnswerRef.current;
    return a && line && a.file === liveRef.current.file?.name && line >= a.from && line <= a.to
      ? a
      : undefined;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const answerDecorations = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const answerHover = useRef<any>(null);
  const answerFile = lineAnswer?.file;
  const answerFrom = lineAnswer?.from;
  const answerTo = lineAnswer?.to;
  const openName = current?.name;
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    answerDecorations.current?.clear();
    answerHover.current?.clear();
    const on = !!answerFrom && !!answerTo && answerFile === openName;
    editor.getDomNode()?.classList.toggle('answer-mode', on);
    if (!on) return;
    const decos = [];
    for (let l = answerFrom!; l <= answerTo!; l++)
      decos.push({
        range: new monaco.Range(l, 1, l, 1),
        options: { isWholeLine: true, className: 'answer-line' },
      });
    answerDecorations.current = editor.createDecorationsCollection(decos);
    answerHover.current = editor.createDecorationsCollection([]);
    editor.revealLinesInCenterIfOutsideViewport(answerFrom, answerTo);
  }, [answerFile, answerFrom, answerTo, openName, editorReady]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wireHover = (editor: any, monaco: Monaco) => {
    hoverDecorations.current = editor.createDecorationsCollection([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    editor.onMouseDown((e: any) => {
      const line: number | undefined = e.target?.position?.lineNumber;
      const a = answerFor(line);
      if (a && line) a.onPick(line, editor.getModel()?.getLineContent(line) ?? '');
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    editor.onMouseMove((e: any) => {
      const { maps: m, file } = liveRef.current;
      const line: number | undefined = e.target?.position?.lineNumber;
      answerHover.current?.set(
        answerFor(line)
          ? [
              {
                range: new monaco.Range(line, 1, line, 1),
                options: { isWholeLine: true, className: 'answer-line-hover' },
              },
            ]
          : [],
      );
      if (!line || line === hoveredLine.current) return;
      hoveredLine.current = line;
      const selectors = m[file?.name]?.selectorsForLine(line) ?? [];
      postToApp({ type: 'highlight', selectors });
      hoverDecorations.current?.set(
        selectors.length
          ? [
              {
                range: new monaco.Range(line, 1, line, 1),
                options: { isWholeLine: true, className: 'hover-line' },
              },
            ]
          : [],
      );
    });
    editor.onMouseLeave(() => clearHover());
  };

  const currentContent = current?.content;
  useEffect(() => {
    const editor = editorRef.current;
    if (!followTyping || !editor) return;
    const model = editor.getModel();
    if (!model) return;
    const last = model.getLineCount();
    editor.revealLine(last);
    editor.setPosition({ lineNumber: last, column: model.getLineMaxColumn(last) });
  }, [followTyping, currentContent, editorReady]);

  // After the intro, rest the cursor on the line the tour names. If the
  // unlock echo already cleared the model, put the plan back first.
  useEffect(() => {
    const spot = pendingLand.current;
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (spot && editor && model) {
      const open = model.uri.path.replace(/^\//, '');
      if (open === spot.file) {
        const live = filesRef.current.find((f) => f.name === spot.file);
        const planned = originalRef.current.find((f) => f.name === spot.file)?.content ?? '';
        const wanted = live?.content.trim() ? live.content : planned;
        if (wanted && model.getValue() !== wanted) {
          blockEcho.current = true;
          editor.setValue(wanted);
        }
        if (live && wanted && live.content !== wanted) {
          onFilesChangeRef.current(
            filesRef.current.map((f) => (f.name === spot.file ? { ...f, content: wanted } : f)),
          );
        }
        const at = (wanted || model.getValue())
          .split('\n')
          .findIndex((line: string) => line.includes(spot.line));
        if (at >= 0) {
          const line = at + 1;
          editor.revealLineInCenter(line);
          editor.setPosition({ lineNumber: line, column: 1 });
          editor.focus();
        }
        pendingLand.current = null;
      }
    }
    // Clear after the echo Monaco queues from setValue, not before it.
    queueMicrotask(() => {
      blockEcho.current = false;
    });
  }, [editorLocked, tour, activeFile, editorReady, currentContent]);

  useEffect(() => {
    clearHover();
  }, [activeFile, clearHover]);

  const handleSubmit = useCallback(() => {
    if (checking) return;
    const frame = checkFrameRef.current;
    if (!frame) return;
    // A forgotten save must never fail a submit: what is typed is what is graded.
    setSavedFiles(files);
    setChecking(true);
    runChecks(frame, files).then((results) => {
      setChecking(false);
      onSubmit(results);
    });
  }, [checking, runChecks, onSubmit, files]);

  const openInTab = () => {
    const url = URL.createObjectURL(new Blob([buildSrcDoc(applied)], { type: 'text/html' }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  /** In the open file the change goes through Monaco as an edit, so Cmd+Z takes it back like any
   *  change of the learner's own. A starter file that was deleted is added back. */
  const writeFile = (name: string, content: string) => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    const exists = files.some((f) => f.name === name);
    if (exists && model && model.uri.path.replace(/^\//, '') === name) {
      editor.pushUndoStop();
      editor.executeEdits('repair', [{ range: model.getFullModelRange(), text: content }]);
      editor.pushUndoStop();
    } else if (exists) {
      onFilesChange(files.map((f) => (f.name === name ? { ...f, content } : f)));
    } else {
      const base = originalFiles.find((f) => f.name === name);
      if (!base) return;
      onFilesChange([...files, { ...base, content }]);
      setActiveFile(name);
    }
    setSavedFiles((prev) =>
      prev.some((f) => f.name === name)
        ? prev.map((f) => (f.name === name ? { ...f, content } : f))
        : [...prev, { ...originalFiles.find((f) => f.name === name)!, content }],
    );
  };
  // Where the exercise knows its starter lines, a hint's fix only puts those back, so the
  // learner's own lines survive.
  /** The file with its missing starter lines put back, from the file as it is now. */
  const repaired = (name: string) => {
    const live = files.find((f) => f.name === name);
    const fileKeep = keep?.files[name];
    return live && fileKeep ? repairFile(live, fileKeep)?.content : undefined;
  };
  // Worked out when pressed, so typing done since Submit is never undone.
  const applyFix = (fix: SourceFix) => {
    const exists = files.some((f) => f.name === fix.file);
    const content = exists
      ? repaired(fix.file)
      : originalFiles.find((f) => f.name === fix.file)?.content;
    if (content !== undefined) writeFile(fix.file, content);
    onIssueFixed?.();
  };
  const commitNewFile = () => {
    const made = makeFile(draftName ?? '', files, maxFiles);
    if ('error' in made) {
      setNameError(made.error);
      return;
    }
    onFilesChange([...files, made.file]);
    setSavedFiles((prev) => [...prev, made.file]);
    setDraftName(null);
    setNameError(null);
  };

  const deleteFile = (name: string) => {
    if (!confirm(`Delete ${name}? This can't be undone.`)) return;
    onFilesChange(files.filter((f) => f.name !== name));
    setSavedFiles((prev) => prev.filter((f) => f.name !== name));
  };

  // On a project the learner is building from nothing, "rendered nothing" is
  // simply true until the first tag. `empty` stays quiet. A crash or a blank
  // page after that is a real stop. A project that lost one of its starter files is
  // not being built from nothing, so it stops.
  const lostStarter = originalFiles.some((o) => !files.some((f) => f.name === o.name));
  const empty = open && !lostStarter && files.every((f) => !f.content.trim());
  // While the coach is building the page, a blank or half-typed page is the
  // point, not a fault: nothing is reported until the intro is over.
  const stopped = !tour && !empty && (!!appError || blank);
  const status = empty ? 'empty' : stopped ? 'stopped' : 'live';
  const statusDot = empty ? 'bg-text-low/40' : stopped ? 'bg-rose-400' : 'bg-emerald-400';
  // A stop is told in the Console, where a developer looks, with the shortcut that takes the
  // last change back. No banner and no button: undo is what they will use in any editor.
  const stoppedLines: ConsoleLine[] = [];
  if (stopped) {
    const spot = appError
      ? explainNullError(
          appError.message,
          appError.line
            ? applied.find((f) => f.name === appError.file)?.content.split('\n')[appError.line - 1]
            : undefined,
        )
      : null;
    const where = appError?.line
      ? ` (${appError.file ? `${appError.file}, ` : ''}line ${appError.line})`
      : '';
    stoppedLines.push(
      {
        level: 'error',
        text: appError ? `${spot ?? appError.message}${where}` : PAGE_RENDERED_NOTHING,
        id: -1,
      },
      {
        level: 'tip',
        text: /Mac|iPhone|iPad/.test(navigator.userAgent) ? UNDO_TIP_MAC : UNDO_TIP_OTHER,
        id: -2,
      },
    );
  }

  const handleEditorWillMount = (monaco: Monaco) => {
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });
    defineEditorTheme(monaco);
    registerEditorAssist(monaco);
  };

  const htmlText = files
    .filter((f) => f.language === 'html')
    .map((f) => f.content)
    .join('\n');
  const ids = useMemo(
    () => pageIds([{ name: 'index.html', language: 'html', content: htmlText }], pageSpots),
    [htmlText, pageSpots],
  );
  useEffect(() => {
    setSuggestedIds(ids);
    return () => setSuggestedIds([]);
  }, [ids]);

  const currentJs = current?.language === 'javascript' ? current.content : null;
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel?.();
    if (!monaco || !model) return;
    showIdProblems(monaco, model, currentJs === null ? [] : idProblems(currentJs, ids, htmlText));
  }, [currentJs, ids, htmlText, editorReady]);

  const monacoLanguage = useMemo(
    () => (current?.language === 'javascript' ? 'javascript' : current?.language),
    [current?.language],
  );

  const startNewFile = () => {
    setDraftName('');
    setNameError(null);
  };
  const cancelNewFile = () => {
    setDraftName(null);
    setNameError(null);
  };
  const newFileInput = draftName !== null && (
    <NewFileInput
      value={draftName}
      error={nameError}
      onChange={(value) => {
        setDraftName(value);
        setNameError(null);
      }}
      onCommit={commitNewFile}
      onCancel={cancelNewFile}
    />
  );

  return (
    <section
      ref={rootRef}
      onKeyDown={(e) => {
        // ⌘S / Ctrl+S saves from anywhere in the workspace, not only the editor,
        // and keeps the browser's own "Save page" dialog from opening.
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          save();
        }
      }}
      className="flex-1 flex flex-col bg-background relative h-full overflow-hidden min-h-0 min-w-0"
    >
      {pointer && (
        <TourPointer tour={pointer} rootRef={rootRef} frameRef={frameRef} editorRef={editorRef} />
      )}
      {goalOn && goalRun && goals && (
        <GoalList
          items={goals.map((g, i) => ({
            label: g.label,
            done: !!goalRun.done[i],
            now: i === goalRun.goal,
            selected: goal.picked === i,
          }))}
          onPick={goal.pick}
        />
      )}
      <div
        className={`flex-1 relative flex flex-row overflow-hidden ${goalOn ? 'pointer-events-none' : ''}`}
      >
        <FileExplorer
          files={files}
          unsaved={unsaved}
          activeName={activeFile}
          canAdd={open && canManageFiles && files.length < maxFiles}
          canDelete={open && canManageFiles}
          newFile={newFileInput}
          className={dim('explorer')}
          onSelect={(name) => {
            setActiveFile(name);
            onTourFileTap?.(name);
          }}
          onNewFile={startNewFile}
          onDelete={deleteFile}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <IdeToolbar
            current={current}
            unsaved={dirty && !!current && unsaved.has(current.name)}
            onSave={dirty ? save : undefined}
            className={dim('task')}
            onBack={onBack}
            onReplayTour={onReplayTour}
            onOpenTask={goals?.length ? openGoal : undefined}
            goalProgress={goalProgress}
          />

          <div
            data-tour="editor"
            className={`flex-1 min-h-0 relative ${tourLock} ${dim('editor')}`}
          >
            {/* A project with no files has no editor to show. It must NOT name
                the files to create — that is the answer to the exercise, and
                this panel is always visible. Which file a browser opens first
                belongs in the coach's tour. */}
            {files.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-8">
                <p className="text-[13.5px] text-text-low">This project has no files yet.</p>
                {canManageFiles && (
                  <button
                    onClick={startNewFile}
                    className="px-3 py-1.5 rounded-md border border-border bg-white/[0.03] text-[12.5px] text-text-high hover:bg-white/[0.06] transition-colors"
                  >
                    New file
                  </button>
                )}
              </div>
            ) : (
              <Editor
                // No `key`: @monaco-editor/react keeps a model per `path`, so
                // switching tabs keeps each file's undo history. Remounting threw
                // it away, and on a project with no authored original, undo is the
                // only way back.
                path={current?.name}
                language={monacoLanguage}
                value={current?.content ?? ''}
                theme={EDITOR_THEME}
                beforeMount={handleEditorWillMount}
                onMount={(editor, monaco) => {
                  editorRef.current = editor;
                  monacoRef.current = monaco;
                  wireHover(editor, monaco);
                  autoCloseTags(editor);
                  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, save);
                  setEditorReady((n) => n + 1);
                }}
                onChange={(value) => {
                  if (blockEcho.current) return;
                  // Save into the file whose text actually changed, never the one
                  // this render thinks is open: switching to a read-only file fires
                  // a change through the previous file's handler.
                  const changed = editorRef.current?.getModel()?.uri?.path?.replace(/^\//, '');
                  const latest = filesRef.current;
                  const target = latest.find((f) => f.name === changed);
                  if (!target || target.readOnly || editorLocked || goalOn) return;
                  onFilesChange(
                    latest.map((f) =>
                      f.name === target.name ? { ...f, content: value ?? '' } : f,
                    ),
                  );
                }}
                options={{
                  readOnly: current?.readOnly || editorLocked || goalOn,
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: '"SF Mono", "Menlo", "Monaco", monospace',
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  padding: { top: 16 },
                  automaticLayout: true,
                  tabSize: 2,
                }}
              />
            )}
          </div>

          <ConsolePanel logs={[...logs, ...stoppedLines]} className={dim('console')} />
        </div>

        <div className="w-[42%] min-w-[380px] shrink-0 border-l border-border bg-background flex flex-col overflow-y-auto">
          <div data-tour="browser" className={`flex-1 flex flex-col relative ${dim('browser')}`}>
            {/* A dimmed browser still shows that something just changed in it. */}
            {touring &&
              pointer!.focus !== 'browser' &&
              pointer!.focus !== 'none' &&
              reloads > 0 && (
                <motion.div
                  key={reloads}
                  className="absolute inset-0 z-10 pointer-events-none rounded-sm ring-2 ring-inset ring-primary/60"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                />
              )}
            {site ? (
              <BrowserChrome
                tabs={[{ title: site.title, dot: statusDot }]}
                activeIndex={0}
                url={site.url}
                light
                onOpen={openInTab}
                onReload={() => setReloadNonce((n) => n + 1)}
              />
            ) : (
              <div className="px-4 h-11 flex items-center justify-between border-b border-border shrink-0">
                <span className="text-[11px] font-bold uppercase tracking-widest text-text-low">
                  Preview
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-text-low">
                  <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                  {status}
                </span>
              </div>
            )}

            <div className="relative flex-1 min-h-[320px] bg-white">
              {/* Keyed so a reload of unchanged files still starts a fresh page, wiping what the goal walkthrough painted on it. */}
              <iframe
                key={reloads}
                ref={frameRef}
                title="App preview"
                srcDoc={srcDoc}
                sandbox="allow-scripts"
                className="w-full h-full border-0 bg-white"
              />
            </div>
          </div>

          {touring && <CoachCard tour={pointer!} />}

          {taskIssue ? (
            <div className="p-4">
              <ReviewFeedbackPanel
                heading="Before your task"
                issues={[
                  {
                    what: taskIssue.title,
                    why: taskIssue.text,
                    nudge: taskIssue.next,
                    fix: taskIssue.fix,
                  },
                ]}
                onFix={applyFix}
              />
            </div>
          ) : (
            reviewStatus === 'failed' &&
            coachingIssues.length > 0 && (
              <div className="p-4">
                <ReviewFeedbackPanel issues={coachingIssues} onFix={applyFix} />
              </div>
            )
          )}
        </div>
      </div>

      <div
        data-tour="submit"
        className={`h-16 shrink-0 border-t border-border flex items-center justify-between px-6 ${tour || goalOn ? 'pointer-events-none' : ''} ${dim('submit')}`}
      >
        {help.entry}
        {help.detour}
        <Button onClick={handleSubmit} disabled={checking}>
          {checking ? 'Checking…' : 'Submit for Review'}
        </Button>
      </div>

      {/* The check's own copy of the app — loaded fresh on every submit so a
          learner who has been clicking around can't skew their own result. */}
      <iframe
        ref={checkFrameRef}
        title="Verification sandbox"
        sandbox="allow-scripts"
        aria-hidden
        className="absolute w-px h-px opacity-0 pointer-events-none -z-10"
      />
      <iframe
        ref={goalFrameRef}
        title="Goal check"
        sandbox="allow-scripts"
        aria-hidden
        className="absolute w-px h-px opacity-0 pointer-events-none -z-10"
      />
    </section>
  );
}
