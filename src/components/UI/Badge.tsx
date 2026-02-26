import React from 'react';
import type { BadgeProps } from '../../types';
import { BADGE_BASE_CLASS, BADGE_PRIORITY_CLASS } from '../../constants';

/** Displays a color-coded priority badge. */
export const Badge: React.FC<BadgeProps> = React.memo(({ priority }) => (
  // Priority text is intentionally rendered verbatim for compact scanability.
  <span
    className={`${BADGE_BASE_CLASS} ${BADGE_PRIORITY_CLASS[priority]}`}
  >
    {priority}
  </span>
));

Badge.displayName = 'Badge';
