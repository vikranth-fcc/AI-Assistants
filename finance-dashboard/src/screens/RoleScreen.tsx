import type { Role } from '@/domain/types';
import { ApManagerScreen } from './ap/ApManagerScreen';
import { CfoScreen } from './cfo/CfoScreen';
import { FinanceManagerScreen } from './fm/FinanceManagerScreen';
import type { ScreenProps } from './screenProps';

/** The screen for a role. Hiding a screen is not security: D365 enforces access. */
export function RoleScreen({ role, ...props }: ScreenProps & { readonly role: Role }) {
  switch (role) {
    case 'fm':
      return <FinanceManagerScreen {...props} />;
    case 'ap':
      return <ApManagerScreen {...props} />;
    case 'cfo':
      return <CfoScreen {...props} />;
  }
}
