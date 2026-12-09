import { initAnalytics } from '@coding-coach/analytics';
import { setPreviewRecorder } from '@coding-coach/sandbox';
import { PREVIEW_RECORDER_PATH } from '@/app/constants';

// Where PostHog runs (production), the preview frames record themselves into the replay too. Fetched, not
// bundled, so it stays out of the app's own code; a frame built before it arrives isn't in the replay, and the
// next one built (every save rebuilds the frame) is.
if (initAnalytics()) {
  void fetch(PREVIEW_RECORDER_PATH)
    .then((response) => (response.ok ? response.text() : null))
    .then(setPreviewRecorder)
    .catch(() => {});
}
