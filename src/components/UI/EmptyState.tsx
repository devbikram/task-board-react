import React from 'react';
import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import type { EmptyStateProps } from '../../types';
import {
  EMPTY_STATE_CONTAINER_CLASS,
  EMPTY_STATE_DESCRIPTION_CLASS,
  EMPTY_STATE_ICON_CLASS,
  EMPTY_STATE_TITLE_CLASS,
} from '../../constants';

/** Renders an icon-based placeholder when a section has no content. */
export const EmptyState: React.FC<EmptyStateProps> = React.memo(({ title, description }) => (
  // `role=status` announces state changes to assistive tech without stealing focus.
  <div className={EMPTY_STATE_CONTAINER_CLASS} role="status">
    <ClipboardDocumentListIcon className={EMPTY_STATE_ICON_CLASS} aria-hidden="true" />
    <p className={EMPTY_STATE_TITLE_CLASS}>{title}</p>
    {description && <p className={EMPTY_STATE_DESCRIPTION_CLASS}>{description}</p>}
  </div>
));

EmptyState.displayName = 'EmptyState';
