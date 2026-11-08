import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { withInputs } from '@coding-coach/sandbox';
import { mergeRuns, type CheckResult, type OrderSpec } from '@coding-coach/sandbox';
import { buildSrcDoc, type PreviewFile } from '@coding-coach/sandbox';

// Checks run in hidden iframes, never the learner's preview, so clicking around can't skew the result. Live goals use a copy of their own.

interface Args {
  checkScript: string;
  orders?: OrderSpec;
  files: PreviewFile[];
  onGoals?: (results: CheckResult[]) => void;
  /** When set, the coach only hears about these goals. `onGoals` still gets every result. */
  coachLabels?: string[];
}

export function useHiddenChecks({ checkScript, orders, files, onGoals, coachLabels }: Args): {
  runChecks: (frame: HTMLIFrameElement, source?: PreviewFile[]) => Promise<CheckResult[]>;
  resolveCheck: (id: string, results: CheckResult[]) => void;
  goalFrameRef: RefObject<HTMLIFrameElement | null>;
  goalsRef: RefObject<CheckResult[]>;
} {
  const checkWaiters = useRef(new Map<string, (r: CheckResult[]) => void>());
  const checkSeq = useRef(0);

  const runOnce = useCallback(
    (frame: HTMLIFrameElement, doc: string, order?: Record<string, string | number | boolean>) =>
      new Promise<CheckResult[]>((resolve) => {
        const id = `check-${++checkSeq.current}`;
        const timer = setTimeout(() => {
          checkWaiters.current.delete(id);
          resolve([{ label: "The app didn't run", pass: false }]);
        }, 4000);
        checkWaiters.current.set(id, (r) => {
          clearTimeout(timer);
          resolve(r);
        });
        frame.onload = () =>
          frame.contentWindow?.postMessage(
            { __coachCmd: true, type: 'check', script: checkScript, id, order },
            '*',
          );
        // Never instrumented: the grader runs exactly the code the learner wrote.
        frame.srcdoc = doc;
      }),
    [checkScript],
  );

  const runChecks = useCallback(
    async (frame: HTMLIFrameElement, source: PreviewFile[] = files): Promise<CheckResult[]> => {
      if (!orders) return runOnce(frame, buildSrcDoc(source));
      const target = source.find((f) => f.name === orders.file);
      const [facts] = orders.list;
      const cannotTry = [
        {
          label: 'Nilaya can try your page with other orders',
          pass: false,
          detail: orders.missing,
          hint: 'Start by putting each number in its own variable, then use the variables to fill in the page.',
        },
      ];
      if (!target) return cannotTry;
      const runs: CheckResult[][] = [];
      for (const order of orders.list) {
        const swapped = withInputs(target.content, facts, order);
        // A file that doesn't parse is run as written, so the check reports what the broken page
        // shows instead of blaming the learner's variables.
        if (!swapped) return runOnce(frame, buildSrcDoc(source), facts);
        if (!swapped.found.length) return cannotTry;
        // An input the learner never kept in a variable keeps the value the task gave it, so an
        // early goal can pass before the later variables exist.
        const given = { ...facts, ...Object.fromEntries(swapped.found.map((k) => [k, order[k]])) };
        const orderFiles = source.map((f) => (f === target ? { ...f, content: swapped.code } : f));
        runs.push(await runOnce(frame, buildSrcDoc(orderFiles), given));
      }
      return mergeRuns(runs);
    },
    [orders, files, runOnce],
  );
  // Goals are checked live, in a hidden copy of their own, so the learner's
  // session and Submit's copy are both left alone.
  const goalFrameRef = useRef<HTMLIFrameElement>(null);
  const onGoalsRef = useRef(onGoals);
  useEffect(() => {
    onGoalsRef.current = onGoals;
  }, [onGoals]);
  const goalsRef = useRef<CheckResult[]>([]);
  const coachLabelsRef = useRef(coachLabels);
  useEffect(() => {
    coachLabelsRef.current = coachLabels;
  }, [coachLabels]);
  const hasGoals = !!onGoals;
  useEffect(() => {
    const frame = goalFrameRef.current;
    if (!hasGoals || !frame) return;
    let stale = false;
    const t = setTimeout(() => {
      runChecks(frame).then((results) => {
        if (stale) return;
        const labels = coachLabelsRef.current;
        goalsRef.current = labels ? results.filter((r) => labels.includes(r.label)) : results;
        onGoalsRef.current?.(results);
      });
    }, 700);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [hasGoals, runChecks]);

  const resolveCheck = useCallback((id: string, results: CheckResult[]) => {
    const waiter = checkWaiters.current.get(id);
    checkWaiters.current.delete(id);
    waiter?.(results);
  }, []);

  return { runChecks, resolveCheck, goalFrameRef, goalsRef };
}
