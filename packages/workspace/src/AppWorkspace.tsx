'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Editor, { type Monaco } from '@monaco-editor/react';
import { FOCUS_RING } from '@coding-coach/ui';
import {
  starterIssue,
  type CheckResult,
  type CoachingIssue,
  type OrderSpec,
  type PreviewFile,
  type StarterKeep,
} from '@coding-coach/sandbox';
import {
  CoachDock,
  ScenePlayer,
  TourPointer,
  useCoachHelp,
  useGoalShow,
  type CourseIntro,
  type ShownGoal,
  type TourView,
} from '@coding-coach/coach';
import type { PageChange } from '@coding-coach/content';
import type { FileMap } from './editor/codeMap';
import { autoCloseTags } from './editor/autoCloseTags';
import { AskAboutSelection } from './editor/AskAboutSelection';
import { EDITOR_OPTIONS, prepareMonaco } from './editor/editorOptions';
import { FileExplorer, IdeToolbar, NewFileInput } from './editor/FileNav';
import { useIdAssist } from './editor/useIdAssist';
import { useLineHover } from './editor/useLineHover';
import { useTourLanding } from './editor/useTourLanding';
import { ConsolePanel } from './preview/ConsolePanel';
import { mergeMaps } from './preview/pageSync';
import { PreviewPane } from './preview/PreviewPane';
import { previewStatus } from './preview/previewStatus';
import { usePreviewFrame } from './preview/usePreviewFrame';
import { saveDraft } from './project/drafts';
import { useFileEdits } from './project/useFileEdits';
import { useSavedFiles } from './project/useSavedFiles';
import { ReviewFeedbackPanel } from './review/ReviewFeedbackPanel';
import type { ReviewStatus } from './review/types';
import { useHiddenChecks } from './review/useHiddenChecks';
import { useCoachStrip } from './useCoachStrip';
import { WorkspaceHeader } from './WorkspaceHeader';
import { EDITOR_THEME, RELOAD_DEBOUNCE_MS } from './constants';

interface Props {
  /** Where the learner is, broadest first, for the header. */
  crumbs: string[];
  files: PreviewFile[];
  onFilesChange: (files: PreviewFile[]) => void;
  /** What a hint's fix goes back to. Empty for a project the learner authored. */
  originalFiles: PreviewFile[];
  keep?: StarterKeep;
  checkScript?: string;
  /** Grades Submit in place of `checkScript`: the coach reading the files. */
  grade?: (files: PreviewFile[]) => Promise<CheckResult[]>;
  reviewStatus: ReviewStatus;
  coachingIssues?: CoachingIssue[];
  onIssueFixed?: () => void;
  onSubmit: (results: CheckResult[]) => void;
  onBack?: () => void;
  onAppClick?: (id: string | null) => void;
  editorLocked?: boolean;
  editable?: 'fixed' | 'open';
  maxFiles?: number;
  pageSpots?: Record<string, string>;
  site?: { title: string; url: string };
  /** Absent means don't persist. */
  persistKey?: string;
  tour?: TourView;
  tourLeaveAt?: { file: string; line: string };
  onReplayTour?: () => void;
  onTourFileTap?: (file: string) => void;
  followTyping?: boolean;
  onGoals?: (results: CheckResult[]) => void;
  goalProgress?: { done: number; total: number };
  /** Which goals already pass, in checklist order. Task shows the first that doesn't. */
  goalDone?: boolean[];
  goals?: ShownGoal[];
  showBlank?: PageChange[];
  /** Goal labels the coach may hear about. Later goals stay out until they are on the page. */
  coachLabels?: string[];
  /** The coach just added a goal's page: play that goal now, then close by itself. */
  goalRequest?: { goal: number; run: number } | null;
  onGoalRequestDone?: () => void;
  orders?: OrderSpec;
  /** The coach showing the finished app before the lesson: it takes the preview across the workspace. */
  courseIntro?: CourseIntro;
  /** Bring the finished app back, offered from the coach's menus. */
  onShowApp?: () => void;
}

/** The workspace: file explorer, editor, preview and console, with the coach's strip and header.
 *  Each job lives in its own hook or pane (editor/, preview/, project/, review/); this wires them. */
export function AppWorkspace({
  crumbs,
  files,
  onFilesChange,
  originalFiles,
  keep,
  checkScript,
  grade,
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
  courseIntro,
  onShowApp,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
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
  const goalOn = !!goal.view && !tour && !courseIntro;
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
  const canManageFiles = !editorLocked;
  const open = editable === 'open';
  const [activeFile, setActiveFile] = useState<string | undefined>(
    () => files.find((f) => !f.readOnly)?.name ?? files[0]?.name,
  );
  // Derived from the previous render, not an effect, so no frame shows the wrong file.
  const [tabsFor, setTabsFor] = useState(files);
  if (tabsFor !== files) {
    setTabsFor(files);
    if (files.length && !files.some((f) => f.name === activeFile)) {
      // A new file is always appended, so the last one is the new one.
      setActiveFile(files[files.length - 1].name);
    }
  }
  const filesRef = useRef(files);
  // On the lesson screen, the course intro runs its scratch code as it changes, but not halfway through a line
  // the coach is typing, which would not parse yet.
  const introWorkspace = courseIntro?.workspace;
  const { applied, unsaved, dirty, save, setSavedFiles } = useSavedFiles(
    files,
    !tour?.holdPage && (followTyping || !!tour || (!!introWorkspace && !introWorkspace.typing)),
    filesRef,
  );
  const [checking, setChecking] = useState(false);
  const [editorReady, setEditorReady] = useState(0);
  const picture = goalOn ? goal.picture : null;
  const checkFrameRef = useRef<HTMLIFrameElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const { runChecks, resolveCheck, goalFrameRef, goalsRef } = useHiddenChecks({
    checkScript,
    orders,
    files: applied,
    onGoals,
    coachLabels,
  });
  const preview = usePreviewFrame({
    applied,
    tourPreview: tour?.previewFiles,
    followTyping,
    picture,
    onAppClick,
    resolveCheck,
  });
  const { frameRef, logs, appError } = preview;

  // Help uses the tour pointer, but never locks the editor or hides the app's own notices.
  const helpDisabled = !!tour || goalOn || !!courseIntro;
  const help = useCoachHelp({
    frameRef,
    files: applied,
    pageSpots,
    error: appError,
    console: logs.map((l) => l.text),
    goals: goalsRef,
    disabled: helpDisabled,
  });
  // The walkthrough in charge of the header and the strip: the finished app first, then the lesson's own.
  const lead = courseIntro?.tour ?? tour;
  const pointer = lead ?? (goalOn ? goal.view : undefined) ?? help.view;
  const touring = !!pointer?.started;
  // Everything but what the coach is on fades a little. Never the page: it is where the reaction to the
  // code shows up, and greying it out made the white preview look broken.
  const dim = (r: 'explorer' | 'editor' | 'browser' | 'console' | 'task' | 'submit') =>
    !touring || pointer!.focus === 'none' || pointer!.focus === r || r === 'browser'
      ? 'transition-opacity duration-300'
      : 'transition-opacity duration-300 opacity-60';

  const tourFile = pointer?.openFile ?? help.lineAnswer?.file;
  const [openedFor, setOpenedFor] = useState<string | undefined>(undefined);
  if (tourFile !== openedFor) {
    setOpenedFor(tourFile);
    if (tourFile) setActiveFile(tourFile);
  }
  const current = files.find((f) => f.name === activeFile) ?? files[0];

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
  const onFilesChangeRef = useRef(onFilesChange);
  const originalRef = useRef(originalFiles);
  useEffect(() => {
    liveRef.current = { maps, file: current };
    filesRef.current = files;
    onFilesChangeRef.current = onFilesChange;
    originalRef.current = originalFiles;
  }, [maps, current, files, onFilesChange, originalFiles]);

  // Typing alone does not rebuild the page. The draft is written on every edit, saved or not, so a refresh loses no work.
  useEffect(() => {
    if (!persistKey) return;
    const t = setTimeout(() => saveDraft(persistKey, files), RELOAD_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [files, persistKey]);

  const wireHover = useLineHover({
    editorRef,
    monacoRef,
    editorReady,
    liveRef,
    postToApp: preview.postToApp,
    lineAnswer: help.lineAnswer,
    openName: current?.name,
    activeFile,
  });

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

  const blockEcho = useTourLanding({
    tour,
    tourLeaveAt,
    editorLocked,
    files,
    activeFile,
    setActiveFile,
    editorRef,
    filesRef,
    originalRef,
    onFilesChangeRef,
    editorReady,
    currentContent,
  });

  const handleSubmit = useCallback(() => {
    if (checking) return;
    const frame = checkFrameRef.current;
    if (!frame) return;
    // A forgotten save must never fail a submit: what is typed is what is graded.
    setSavedFiles(files);
    setChecking(true);
    (grade ? grade(files) : runChecks(frame, files)).then((results) => {
      setChecking(false);
      onSubmit(results);
    });
  }, [checking, grade, runChecks, onSubmit, files, setSavedFiles]);

  const { applyFix, deleteFile, newFile } = useFileEdits({
    files,
    originalFiles,
    keep,
    maxFiles,
    onFilesChange,
    onIssueFixed,
    editorRef,
    setActiveFile,
    setSavedFiles,
  });

  const { status, statusDot, stoppedLines } = previewStatus({
    tourOn: !!tour,
    open,
    files,
    originalFiles,
    applied,
    appError,
    blank: preview.blank,
  });

  useIdAssist({ files, current, pageSpots, editorRef, monacoRef, editorReady });

  const monacoLanguage = useMemo(
    () => (current?.language === 'javascript' ? 'javascript' : current?.language),
    [current?.language],
  );

  // The coach naming a new file shows in the same box the learner would use.
  const creating = tour?.creating;
  const newFileInput = creating ? (
    <NewFileInput
      shown
      value={creating}
      error={null}
      onChange={() => {}}
      onCommit={() => {}}
      onCancel={() => {}}
    />
  ) : (
    newFile.name !== null && (
      <NewFileInput
        value={newFile.name}
        error={newFile.error}
        onChange={newFile.change}
        onCommit={newFile.commit}
        onCancel={newFile.cancel}
      />
    )
  );

  const [consoleOpen, setConsoleOpen] = useState(false);
  // The page on its own, across the whole workspace. Never while the coach walks through: it may
  // point at the code at any step.
  const [previewWide, setPreviewWide] = useState(false);
  const wide = courseIntro ? courseIntro.wide : !!tour?.wide || (previewWide && !touring);
  useEffect(() => {
    if (!wide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewWide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [wide]);

  const strip = useCoachStrip({ pointer, courseIntro, help, onReplayTour, onShowApp });
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);
  const shortcut = mac ? '⌘K' : 'Ctrl K';
  const saveShortcut = mac ? '⌘S' : 'Ctrl S';

  const header = (
    <WorkspaceHeader
      crumbs={crumbs}
      onBack={onBack}
      courseIntro={courseIntro}
      tour={tour}
      goals={goals}
      goalProgress={goalProgress}
      onOpenGoal={openGoal}
      goalList={
        goalOn && goalRun
          ? { goal: goalRun.goal, done: goalRun.done, picked: goal.picked, onPick: goal.pick }
          : null
      }
      coach={{
        state: strip.dismissed ? 'resume' : preview.struggling ? 'nudge' : 'idle',
        shortcut,
        onClick: strip.dismissed ? strip.resume : strip.ask,
      }}
      submit={{
        onClick: handleSubmit,
        checking,
        disabled: checking || !!tour || goalOn || !!courseIntro,
        className: dim('submit'),
      }}
    />
  );

  return (
    <div
      ref={rootRef}
      onKeyDown={(e) => {
        // ⌘S / Ctrl+S saves from anywhere in the workspace, not only the editor,
        // and keeps the browser's own "Save page" dialog from opening.
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          save();
        }
      }}
      className="relative flex h-full w-full flex-col bg-ivory text-ink"
    >
      {/* The finished app draws the coach's hand itself, inside its own frame. On the lesson screen the intro
          points like any tour. */}
      {pointer && (pointer.kind !== 'courseIntro' || introWorkspace) && (
        <TourPointer tour={pointer} rootRef={rootRef} frameRef={frameRef} editorRef={editorRef} />
      )}
      {header}
      <div className="min-h-0 flex-1">
        <div className="flex h-full flex-col overflow-hidden bg-code-bg">
          <div
            className={`relative flex min-h-0 flex-1 flex-row overflow-hidden ${goalOn ? 'pointer-events-none' : ''}`}
          >
            <FileExplorer
              files={files}
              unsaved={unsaved}
              activeName={activeFile}
              canAdd={(open && canManageFiles && files.length < maxFiles) || creating !== undefined}
              canDelete={open && canManageFiles}
              newFile={newFileInput}
              // Hidden rather than removed, so the editor keeps its state and undo history.
              className={`${dim('explorer')} ${wide ? 'hidden' : ''}`}
              onSelect={(name) => {
                setActiveFile(name);
                onTourFileTap?.(name);
              }}
              onNewFile={creating !== undefined ? () => {} : newFile.start}
              onDelete={deleteFile}
            />
            <div className={`flex min-w-0 flex-1 flex-col overflow-hidden ${wide ? 'hidden' : ''}`}>
              <IdeToolbar
                current={current}
                unsaved={dirty && !!current && unsaved.has(current.name)}
                onSave={save}
                saveShortcut={saveShortcut}
                className={dim('editor')}
              />
              <div
                data-tour="editor"
                className={`relative min-h-0 flex-1 ${tourLock} ${dim('editor')}`}
              >
                {files.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
                    <p className="text-small text-code-text-muted">
                      This project has no files yet.
                    </p>
                    {canManageFiles && (
                      <button
                        type="button"
                        onClick={newFile.start}
                        className={`rounded-input border border-code-line px-3 py-1.5 text-caption text-code-text transition-colors hover:bg-code-hover ${FOCUS_RING}`}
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
                    beforeMount={prepareMonaco}
                    onMount={(editor, monaco) => {
                      editorRef.current = editor;
                      monacoRef.current = monaco;
                      wireHover(editor, monaco);
                      autoCloseTags(editor);
                      // Monaco measures character widths once. If JetBrains Mono arrives after that, lines come
                      // out wider than measured and the editor scrolls sideways, so measure again once it is in.
                      void document.fonts.ready.then(() => monaco.editor.remeasureFonts());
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
                      ...EDITOR_OPTIONS,
                      readOnly: current?.readOnly || editorLocked || goalOn,
                    }}
                  />
                )}
                <AskAboutSelection
                  editorRef={editorRef}
                  editorReady={editorReady}
                  enabled={!helpDisabled}
                  onAsk={help.attach}
                />
              </div>
            </div>

            <PreviewPane
              frameRef={frameRef}
              srcDoc={preview.srcDoc}
              reloads={preview.reloads}
              title={site?.title ?? 'App preview'}
              status={status}
              statusDot={statusDot}
              courseIntro={courseIntro?.stage ? { stage: courseIntro.stage } : undefined}
              scene={
                tour?.scene && (
                  <ScenePlayer
                    scene={tour.scene.id}
                    run={tour.scene.run}
                    cue={tour.cue ?? 0}
                    speed={tour.rate}
                  />
                )
              }
              wide={wide}
              canWiden={!touring}
              onToggleWide={() => setPreviewWide((w) => !w)}
              onReload={preview.reload}
              onOpenInTab={preview.openInTab}
              flash={
                touring &&
                pointer!.focus !== 'browser' &&
                pointer!.focus !== 'none' &&
                preview.reloads > 0
              }
              className={dim('browser')}
            >
              {courseIntro ? null : taskIssue ? (
                <div className="p-3">
                  <ReviewFeedbackPanel
                    heading="Before your task"
                    tone="before"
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
                  <div className="p-3">
                    <ReviewFeedbackPanel issues={coachingIssues} onFix={applyFix} />
                  </div>
                )
              )}
            </PreviewPane>
          </div>

          {strip.moment && (
            <CoachDock
              moment={strip.moment}
              captions={strip.captions}
              onCaptions={strip.toggleCaptions}
              typingFile={pointer?.openFile ?? current?.name}
              onSave={save}
              saveShortcut={saveShortcut}
              onDismiss={strip.dismiss}
              panel={strip.panel}
              onShowApp={onShowApp}
            />
          )}

          {/* The coach pointing at the Console opens it, so there is something to see. */}
          <ConsolePanel
            logs={[...logs, ...stoppedLines]}
            open={consoleOpen || (touring && pointer?.focus === 'console')}
            onToggle={() => setConsoleOpen((o) => !o)}
            className={dim('console')}
          />
        </div>
      </div>
      {help.detour}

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
    </div>
  );
}
