// Keeps the role in the address (#role=cfo), so a screen can be linked.
// The part after # is never sent to a server, so it cannot clash with the host's own parameters.
import type { Role } from '@/domain/types';

const PARAM = 'role';

/** The role named in a hash such as "#role=cfo", if the user holds it. */
export function roleFromHash(hash: string, roles: readonly Role[]): Role | undefined {
  const value = new URLSearchParams(hash.replace(/^#/, '')).get(PARAM);
  return roles.find((r) => r === value);
}

/** The hash for a role, keeping any other values already in it. */
export function hashForRole(hash: string, role: Role): string {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  params.set(PARAM, role);
  return `#${params.toString()}`;
}
