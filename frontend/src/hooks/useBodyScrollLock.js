/** Freeze background scrolling while an overlay is open. */

import { useEffect } from 'react';

/**
 * Lock `document.body` scrolling for as long as `isLocked` is true.
 *
 * The previous inline value is captured and restored on cleanup, so nesting
 * two locked overlays cannot leave the page permanently unscrollable.
 *
 * @param {boolean} isLocked Whether scrolling should currently be disabled.
 */
export default function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflowY;
    document.body.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = previousOverflow;
    };
  }, [isLocked]);
}
