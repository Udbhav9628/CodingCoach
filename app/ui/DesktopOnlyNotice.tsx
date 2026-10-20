/** Real-app exercises are desktop-only (see CLAUDE.md): the whole flow is a live
 *  product sitting beside the code, and the mobile layout has no room for one.
 *  A gate beats a degraded version of the experience. */
export function DesktopOnlyNotice() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-center px-8 gap-5">
      <span className="text-5xl">🖥️</span>
      <h2 className="text-xl font-semibold text-text-high">Open this one on a desktop</h2>
      <p className="text-text-low text-[15px] leading-relaxed max-w-xs">
        This exercise puts a working app next to its code, and you&apos;ll be poking at both. It
        needs a bigger screen than this one.
      </p>
    </div>
  );
}
