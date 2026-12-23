// The sample user can act in every role and entity, so each screen can be tried.
import type { UserContext } from '@/domain/types';

export const userContext: UserContext = {
  displayName: 'Sample user',
  roles: ['fm', 'ap', 'cfo'],
  entities: ['KW', 'SA', 'AE', 'QA'],
};
