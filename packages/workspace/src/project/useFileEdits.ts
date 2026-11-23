import { useState, type Dispatch, type RefObject, type SetStateAction } from 'react';
import {
  makeFile,
  repairFile,
  type PreviewFile,
  type SourceFix,
  type StarterKeep,
} from '@coding-coach/sandbox';

interface Args {
  files: PreviewFile[];
  originalFiles: PreviewFile[];
  keep?: StarterKeep;
  maxFiles: number;
  onFilesChange: (files: PreviewFile[]) => void;
  onIssueFixed?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editorRef: RefObject<any>;
  setActiveFile: (name: string) => void;
  setSavedFiles: Dispatch<SetStateAction<PreviewFile[]>>;
}

/** Changes to the project's files that don't come from typing: a new file, a delete, a hint's fix. */
export function useFileEdits({
  files,
  originalFiles,
  keep,
  maxFiles,
  onFilesChange,
  onIssueFixed,
  editorRef,
  setActiveFile,
  setSavedFiles,
}: Args) {
  const [draftName, setDraftName] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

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

  const deleteFile = (name: string) => {
    if (!confirm(`Delete ${name}? This can't be undone.`)) return;
    onFilesChange(files.filter((f) => f.name !== name));
    setSavedFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const newFile = {
    name: draftName,
    error: nameError,
    start: () => {
      setDraftName('');
      setNameError(null);
    },
    cancel: () => {
      setDraftName(null);
      setNameError(null);
    },
    change: (value: string) => {
      setDraftName(value);
      setNameError(null);
    },
    commit: () => {
      const made = makeFile(draftName ?? '', files, maxFiles);
      if ('error' in made) {
        setNameError(made.error);
        return;
      }
      onFilesChange([...files, made.file]);
      setSavedFiles((prev) => [...prev, made.file]);
      setDraftName(null);
      setNameError(null);
    },
  };

  return { applyFix, deleteFile, newFile };
}
