// Pinned reports for each role, saved on this device until user preferences move to Dataverse.
// They are a display preference, like the palette, so they are not a logged change.
import { REPORT_IDS, type ReportId, type Role, type RoleReport } from '@/domain/types';

export const PINS_KEY = 'finance-dashboard.pinned-reports.v1';

const ROLES: readonly Role[] = ['fm', 'ap', 'cfo'];

/** Only the roles whose pins the user has changed. The others keep the default pins. */
export type Pins = Readonly<Partial<Record<Role, readonly ReportId[]>>>;

const isReportId = (value: unknown): value is ReportId =>
  (REPORT_IDS as readonly unknown[]).includes(value);

/** Reads stored pins. Anything that is not valid is left out. */
export function parsePins(raw: string | null): Pins {
  if (raw === null) return {};
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return {};
  }
  if (typeof data !== 'object' || data === null) return {};
  const stored = data as Record<string, unknown>;
  const pins: Partial<Record<Role, readonly ReportId[]>> = {};
  for (const role of ROLES) {
    const ids = stored[role];
    if (Array.isArray(ids)) pins[role] = ids.filter(isReportId);
  }
  return pins;
}

export interface ListedReport {
  readonly id: ReportId;
  readonly pinned: boolean;
}

/** The role's reports, pinned ones first, otherwise in the order of the list. */
export function listReports(
  role: Role,
  reports: readonly RoleReport[],
  pins: Pins,
): ListedReport[] {
  const chosen = pins[role];
  const listed = reports.map((r) => ({
    id: r.id,
    pinned: chosen ? chosen.includes(r.id) : r.pinnedByDefault,
  }));
  return [...listed.filter((r) => r.pinned), ...listed.filter((r) => !r.pinned)];
}

/** Pins a report, or takes the pin away. */
export function togglePin(
  role: Role,
  id: ReportId,
  reports: readonly RoleReport[],
  pins: Pins,
): Pins {
  const now = listReports(role, reports, pins)
    .filter((r) => r.pinned)
    .map((r) => r.id);
  return { ...pins, [role]: now.includes(id) ? now.filter((x) => x !== id) : [...now, id] };
}
