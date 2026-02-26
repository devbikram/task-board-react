import React from 'react';
import { ModalFallback } from '../UI/ErrorBoundary';

interface ModalErrorBoundaryFallbackProps {
  onClose: () => void;
}

export const ModalErrorBoundaryFallback: React.FC<ModalErrorBoundaryFallbackProps> = ({ onClose }) => (
  <ModalFallback onClose={onClose} />
);
