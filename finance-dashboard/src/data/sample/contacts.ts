// Sample customer and vendor contact addresses, as D365 holds them. Example domains only.
// Pearl Foods and Burj Interiors have no contact address on purpose: their emails stay unmatched.
import type { Contact, PrioritySender } from '@/domain/types';

export const contacts: readonly Contact[] = [
  { party: 'Marina Contracting', kind: 'customer', entity: 'AE', email: 'accounts@marina.example' },
  { party: 'Gulf Star Retail', kind: 'customer', entity: 'KW', email: 'finance@gulfstar.example' },
  {
    party: 'Al Bahr Marine Services',
    kind: 'customer',
    entity: 'KW',
    email: 'accounts@albahr.example',
  },
  { party: 'Desert Line Logistics', kind: 'vendor', entity: 'SA', email: 'ops@desertline.example' },
  {
    party: 'Oasis Medical Supplies',
    kind: 'vendor',
    entity: 'QA',
    email: 'accounts@oasismedical.example',
  },
  {
    party: 'Pearl Office Systems',
    kind: 'vendor',
    entity: 'AE',
    email: 'accounts@pearloffice.example',
  },
  {
    party: 'Gulf Star Energy',
    kind: 'vendor',
    entity: 'KW',
    email: 'credit@gulfstarenergy.example',
  },
  { party: 'Atlas Facilities', kind: 'vendor', entity: 'KW', email: 'ap@atlasfacilities.example' },
  {
    party: 'Northwind Cloud Hosting',
    kind: 'vendor',
    entity: 'KW',
    email: 'billing@northwind.example',
  },
];

/** The Dataverse priority sender list. */
export const prioritySenders: readonly PrioritySender[] = [
  { match: '@bank.example', label: 'Bank' },
  { match: '@company.example', label: 'Colleague' },
  { match: '@auditor.example', label: 'External auditor' },
];
