export interface CoachingIssue {
  what: string;
  why: string;
  nudge: string;
}

export interface CheckResult {
  label: string;
  pass: boolean;
  /** The symptom, in plain English, for the coach to explain the failure with.
   *  Never the expected value — naming it hands over part of the answer. */
  detail?: string;
  /** Where to look next. */
  hint?: string;
}
