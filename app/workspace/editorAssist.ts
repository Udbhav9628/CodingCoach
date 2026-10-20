import type { Monaco } from '@monaco-editor/react';
import { closest, selectorUses, type IdProblem, type PageId } from './idAssist';

// Monaco has one registry for the page, so each provider is registered once and reads the project on screen through the setters below.

export function registerEditorAssist(monaco: Monaco) {
  registerIdSuggestions(monaco);
  registerIdFixes(monaco);
}

export function setSuggestedIds(ids: PageId[]) {
  idsForSuggest = ids;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function showIdProblems(monaco: Monaco, model: any, problems: IdProblem[]) {
  const uri = model.uri.toString();
  for (const key of [...idFixes.keys()]) if (key.startsWith(uri + ':')) idFixes.delete(key);
  for (const p of problems) if (p.fix) idFixes.set(`${uri}:${p.use.line}:${p.use.start}`, p.fix);
  monaco.editor.setModelMarkers(
    model,
    'page-ids',
    problems.map((p) => ({
      severity: monaco.MarkerSeverity.Error,
      message: p.message,
      source: 'page-ids',
      startLineNumber: p.use.line,
      endLineNumber: p.use.line,
      startColumn: p.use.start,
      endColumn: Math.max(p.use.end, p.use.start + 1),
    })),
  );
}

// Inside querySelector("#…") / getElementById("…"): the ids that exist in
// index.html, the ones not used yet first. Ids only, never JavaScript.
let idsForSuggest: PageId[] = [];
let idSuggestRegistered = false;
function registerIdSuggestions(monaco: Monaco) {
  if (idSuggestRegistered) return;
  idSuggestRegistered = true;
  monaco.languages.registerCompletionItemProvider('javascript', {
    triggerCharacters: ['#', '"', "'", '`'],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    provideCompletionItems(model: any, position: any) {
      const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
      const typed = before.match(/(querySelector|getElementById)\(\s*["'`](#?)([\w-]*)$/);
      if (!typed || !idsForSuggest.length) return { suggestions: [] };
      const byId = typed[1] === 'getElementById';
      const hash = byId ? '' : '#';
      // Replace what they typed, including a # they already have.
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: position.column - typed[3].length - typed[2].length,
        endColumn: position.column,
      };
      const used = new Set(
        selectorUses(model.getValue())
          .filter((u) => !(u.line === position.lineNumber))
          .map((u) => u.text.replace(/^#/, '')),
      );
      // The closest guess to what they typed first, then unused ids, then used.
      const guess = typed[3]
        ? closest(
            typed[3],
            idsForSuggest.map((p) => p.id),
            [...used],
          )
        : null;
      const ordered = [
        ...idsForSuggest.filter((p) => p.id === guess),
        ...idsForSuggest.filter((p) => p.id !== guess && !used.has(p.id)),
        ...idsForSuggest.filter((p) => p.id !== guess && used.has(p.id)),
      ];
      // Whatever they've typed, keep every id in the list: the editor filters
      // by `filterText`, so each item carries the typed text itself.
      const typedText = typed[2] + typed[3];
      return {
        incomplete: true,
        suggestions: ordered.map((spot, i) => ({
          label: {
            label: hash + spot.id,
            description: used.has(spot.id) ? 'already used' : spot.about,
          },
          kind: used.has(spot.id)
            ? monaco.languages.CompletionItemKind.Text
            : monaco.languages.CompletionItemKind.Field,
          detail: spot.about,
          documentation: `The element with id="${spot.id}" in index.html.`,
          insertText: hash + spot.id,
          filterText: typedText || hash + spot.id,
          sortText: String(i).padStart(3, '0'),
          preselect: i === 0,
          range,
        })),
      };
    },
  });
}

// One-click fixes for the id squiggles, keyed by model, line and column.
const idFixes = new Map<string, string>();
let idFixRegistered = false;
function registerIdFixes(monaco: Monaco) {
  if (idFixRegistered) return;
  idFixRegistered = true;
  monaco.languages.registerCodeActionProvider('javascript', {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    provideCodeActions(model: any, _range: any, context: any) {
      const actions = context.markers
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .filter((m: any) => m.owner === 'page-ids' || m.source === 'page-ids')
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .flatMap((m: any) => {
          const fix = idFixes.get(`${model.uri.toString()}:${m.startLineNumber}:${m.startColumn}`);
          if (!fix) return [];
          return [
            {
              title: `Change to "${fix}"`,
              kind: 'quickfix',
              diagnostics: [m],
              isPreferred: true,
              edit: {
                edits: [
                  {
                    resource: model.uri,
                    versionId: model.getVersionId(),
                    textEdit: {
                      range: {
                        startLineNumber: m.startLineNumber,
                        endLineNumber: m.endLineNumber,
                        startColumn: m.startColumn,
                        endColumn: m.endColumn,
                      },
                      text: fix,
                    },
                  },
                ],
              },
            },
          ];
        });
      return { actions, dispose() {} };
    },
  });
}
