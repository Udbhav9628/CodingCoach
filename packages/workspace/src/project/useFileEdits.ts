import { useState, type Dispatch, type SetStateAction } from 'react';
import { makeFile, type PreviewFile } from '@coding-coach/sandbox';

interface Args {
  files: PreviewFile[];
  maxFiles: number;
  onFilesChange: (files: PreviewFile[]) => void;
  setSavedFiles: Dispatch<SetStateAction<PreviewFile[]>>;
}

/** Changes to the project's files that don't come from typing: a new file, a delete. */
export function useFileEdits({ files, maxFiles, onFilesChange, setSavedFiles }: Args) {
  const [draftName, setDraftName] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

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

  return { deleteFile, newFile };
}
