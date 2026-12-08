'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Editor, { type Monaco } from '@monaco-editor/react';
import { motion } from 'framer-motion';
import { FOCUS_RING } from '@coding-coach/ui';
import { buildSrcDoc, type PreviewFile } from '@coding-coach/sandbox';
import {
  CoachDock,
  ScenePlayer,
  TourPointer,
  useCoachHelp,
  type CourseIntro,
  type TourView,
} from '@coding-coach/coach';
import type { FileMap } from './editor/codeMap';
import { autoCloseTags } from './editor/autoCloseTags';
import { AskAboutSelection } from './editor/AskAboutSelection';
import { EditorLoading } from './editor/EditorLoading';
import { EDITOR_OPTIONS, prepareMonaco } from './editor/editorOptions';
import { FileExplorer } from './editor/FileExplorer';
import { IdeToolbar } from './editor/IdeToolbar';
import { NewFileInput } from './editor/NewFileInput';
import { useFormatOnSave } from './editor/useFormatOnSave';
import { useIdAssist } from './editor/useIdAssist';
import { useLineHover } from './editor/useLineHover';
import { useUnlockEcho } from './editor/useUnlockEcho';
import { ConsolePanel } from './preview/ConsolePanel';
import { mergeMaps } from './preview/pageSync';
import { PreviewPane } from './preview/PreviewPane';
import { previewStatus } from './preview/previewStatus';
import { usePreviewLayout } from './preview/usePreviewLayout';
import { usePreviewFrame, type AppAct } from './preview/usePreviewFrame';
import { saveDraft } from './project/drafts';
import { useFileEdits } from './project/useFileEdits';
import { useSavedFiles } from './project/useSavedFiles';
import { useCoachStrip } from './useCoachStrip';
import { WorkspaceHeader } from './WorkspaceHeader';
import { EDITOR_THEME, NEW_FILE, PANE_SLIDE, RELOAD_DEBOUNCE_MS } from './constants';

interface Props {
  /** Where the learner is, broadest first, for the header. */
  crumbs: string[];
  files: PreviewFile[];
  onFilesChange: (files: PreviewFile[]) => void;
  /** What a hint's fix goes back to. Empty for a project the learner authored. */
  originalFiles: PreviewFile[];
  /** The task Submit sends to the coach. Absent when there is nothing to submit. */
  task?: { topicId: string; taskId: string };
  /** What the coach decided on Submit: true on a pass, false on a fail (it walks them through it in the
   *  strip), null when it couldn't be reached. */
  onReviewed: (pass: boolean | null) => void;
  /** The learner typed into a box on the page, or pressed something on it. */
  onAppAct?: (act: AppAct) => void;
  editorLocked?: boolean;
  editable?: 'fixed' | 'open';
  maxFiles?: number;
  /** Absent means don't persist. */
  persistKey?: string;
  tour?: TourView;
  onReplayTour?: () => void;
  /** The coach explains the task again: the tour's brief, over the learner's page. */
  onTask?: () => void;
  followTyping?: boolean;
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
  task,
  onReviewed,
  onAppAct,
  editorLocked = false,
  editable = 'fixed',
  maxFiles = 8,
  persistKey,
  tour,
  onReplayTour,
  onTask,
  followTyping = false,
  courseIntro,
  onShowApp,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tourLock = tour && !tour.editable ? 'pointer-events-none' : '';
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
  const {
    applied,
    unsaved,
    dirty,
    save: saveTyped,
    setSavedFiles,
  } = useSavedFiles(
    files,
    !tour?.holdPage && (followTyping || !!tour || (!!introWorkspace && !introWorkspace.typing)),
    filesRef,
  );
  const [checking, setChecking] = useState(false);
  const [editorReady, setEditorReady] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const save = useFormatOnSave({
    editorRef,
    filesRef,
    canFormat: !tour && !courseIntro && !editorLocked,
    save: saveTyped,
  });
  const preview = usePreviewFrame({
    applied,
    tourPreview: tour?.previewFiles,
    followTyping,
    onAppAct,
  });
  const { frameRef, logs, appError, settled } = preview;

  // Help uses the tour pointer, but never locks the editor or hides the app's own notices.
  const helpDisabled = !!tour || !!courseIntro;
  const help = useCoachHelp({
    frameRef,
    files: applied,
    draft: files,
    task,
    error: appError,
    console: logs.map((l) => l.text),
    disabled: helpDisabled,
    save,
    settled,
  });
  // The walkthrough in charge of the header and the strip: the finished app first, then the lesson's own.
  const lead = courseIntro?.tour ?? tour;
  const pointer = lead ?? help.view;
  // A step can show the goal page, to compare with: beside theirs across the workspace, or beside the editor
  // when the coach points at the lines behind the difference. Paused, or once the last step is said, it goes
  // and the editor comes back: that is when they want to change their code.
  const comparing = !!pointer?.compareFiles && !pointer.paused && !pointer.over;
  const goalFiles = comparing ? pointer!.compareFiles : undefined;
  const goalFrameRef = useRef<HTMLIFrameElement>(null);
  const goalSrcDoc = useMemo(() => goalFiles && buildSrcDoc(goalFiles), [goalFiles]);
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
  useEffect(() => {
    liveRef.current = { maps, file: current };
    filesRef.current = files;
    onFilesChangeRef.current = onFilesChange;
  }, [maps, current, files, onFilesChange]);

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

  const blockEcho = useUnlockEcho({ tour, editorLocked, activeFile, editorReady, currentContent });

  const handleSubmit = useCallback(async () => {
    if (checking) return;
    // A forgotten save must never fail a submit: what is typed is what is graded. Saving rebuilds the page,
    // so it is done only when something is unsaved: the wait below can't see a rebuild of the same files.
    if (dirty) setSavedFiles(files);
    setChecking(true);
    try {
      // The coach reads the page, so it waits for the one built from these files.
      await settled(files);
      onReviewed(await help.submit(files));
    } finally {
      setChecking(false);
    }
  }, [checking, dirty, help, onReviewed, files, setSavedFiles, settled]);

  const { deleteFile, newFile } = useFileEdits({
    files,
    maxFiles,
    onFilesChange,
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

  useIdAssist({ files, current, editorRef, monacoRef, editorReady });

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
  const wide = courseIntro
    ? courseIntro.wide
    : !!tour?.wide || (comparing && !!pointer!.wide) || (previewWide && !touring);
  // Never all three: the goal page beside theirs, or beside the editor in place of theirs.
  const pages = !goalSrcDoc ? 'theirs' : wide ? 'both' : 'goal';
  // The learner may float the page as a card over the editor. The coach always talks over the docked layout
  // (the lesson tour, the course intro, a help or Submit walkthrough, paused or not), so it never points
  // into a small card; their choice comes back once its last line is said, when they turn to their code.
  const previewLayout = usePreviewLayout();
  const coachOn = !!courseIntro || (!!tour && !tour.over) || (touring && !pointer!.over);
  const floating = previewLayout.floating && !coachOn && !wide && !comparing;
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
      courseIntro={courseIntro}
      tour={tour}
      onTask={onTask}
      coach={{
        state: strip.dismissed ? 'resume' : preview.struggling ? 'nudge' : 'idle',
        shortcut,
        onClick: strip.dismissed ? strip.resume : strip.ask,
      }}
      submit={{
        onClick: handleSubmit,
        checking,
        disabled: checking || !!tour || !!courseIntro || !task,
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
        <TourPointer
          tour={pointer}
          rootRef={rootRef}
          frameRef={frameRef}
          goalFrameRef={goalFrameRef}
          editorRef={editorRef}
        />
      )}
      {header}
      <div className="min-h-0 flex-1">
        <div className="flex h-full flex-col overflow-hidden bg-code-bg">
          <div className="relative flex min-h-0 flex-1 flex-row overflow-hidden">
            {/* Slid shut rather than removed, so the editor keeps its state and undo history. */}
            <motion.div
              className="flex shrink-0 overflow-hidden"
              initial={false}
              animate={{ width: wide ? 0 : 'auto' }}
              transition={PANE_SLIDE}
              inert={wide}
            >
              <FileExplorer
                files={files}
                unsaved={unsaved}
                activeName={activeFile}
                canAdd={
                  (open && canManageFiles && files.length < maxFiles) || creating !== undefined
                }
                canDelete={open && canManageFiles}
                newFile={newFileInput}
                className={dim('explorer')}
                onSelect={setActiveFile}
                onNewFile={creating !== undefined ? () => {} : newFile.start}
                onDelete={deleteFile}
              />
            </motion.div>
            <motion.div
              className="flex min-w-0 basis-0 flex-col overflow-hidden"
              initial={false}
              animate={{ flexGrow: wide ? 0 : 1 }}
              transition={PANE_SLIDE}
              inert={wide}
            >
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
                        {NEW_FILE}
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
                    loading={<EditorLoading />}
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
                      if (!target || target.readOnly || editorLocked) return;
                      onFilesChange(
                        latest.map((f) =>
                          f.name === target.name ? { ...f, content: value ?? '' } : f,
                        ),
                      );
                    }}
                    options={{
                      ...EDITOR_OPTIONS,
                      readOnly: current?.readOnly || editorLocked,
                    }}
                  />
                )}
                {courseIntro?.overEditor}
                <AskAboutSelection
                  editorRef={editorRef}
                  editorReady={editorReady}
                  enabled={!helpDisabled}
                  onAsk={help.attach}
                />
              </div>
            </motion.div>

            <PreviewPane
              frameRef={frameRef}
              srcDoc={preview.srcDoc}
              reloads={preview.reloads}
              title="App preview"
              status={status}
              statusDot={statusDot}
              pages={pages}
              goalSrcDoc={goalSrcDoc}
              goalFrameRef={goalFrameRef}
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
              floating={floating}
              collapsed={previewLayout.collapsed}
              canFloat={!coachOn}
              onToggleFloating={previewLayout.toggleFloating}
              onToggleCollapsed={previewLayout.toggleCollapsed}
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
            />
            {courseIntro?.overWorkspace}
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
    </div>
  );
}
