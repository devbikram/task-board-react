import React from 'react';
import { t } from '../../i18n/t';

const CURRENT_YEAR = new Date().getFullYear();

/** Footer that renders the localized copyright line. */
export const AppFooter: React.FC = () => {
  return (
    <footer className="flex-shrink-0 border-t border-gray-200 bg-white px-6 py-3 dark:border-gray-700 dark:bg-gray-800">
      <p className="text-center text-xs text-gray-500 dark:text-gray-400">
        {t('footer.copyright', { year: CURRENT_YEAR })}
      </p>
    </footer>
  );
};
