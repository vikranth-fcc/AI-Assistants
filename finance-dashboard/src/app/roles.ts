import type { Role } from '@/domain/types';
import { t } from '@/i18n';

export const ROLE_ORDER: readonly Role[] = ['fm', 'ap', 'cfo'];

export function roleName(role: Role): string {
  return t(`roles.${role}`);
}
