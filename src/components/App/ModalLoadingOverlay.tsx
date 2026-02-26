import React from 'react';
import {
  MODAL_LOADING_ARIA_LABEL,
  MODAL_LOADING_OVERLAY_CLASS,
  MODAL_LOADING_SPINNER_CLASS,
} from '../../constants';

export const ModalLoadingOverlay: React.FC = () => (
  <div
    className={MODAL_LOADING_OVERLAY_CLASS}
    aria-label={MODAL_LOADING_ARIA_LABEL}
    role="status"
  >
    <div
      className={MODAL_LOADING_SPINNER_CLASS}
      aria-hidden="true"
    />
  </div>
);
