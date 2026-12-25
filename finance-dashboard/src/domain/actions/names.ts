import { t } from '@/i18n';
import { isActionType } from './types';

/** The plain name of an action, for the activity log. */
export const actionName = (type: string): string =>
  isActionType(type) || type === 'undo' ? t(`actions.name.${type}`) : t('actions.name.other');
