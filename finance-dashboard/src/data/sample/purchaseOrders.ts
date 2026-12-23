// Sample data from prototype/index.html, converted from KWD thousands to full KWD.
import type { PurchaseOrderDetail } from '@/domain/types';

/** Order lines are already in KWD in the prototype. */
export const purchaseOrders: readonly PurchaseOrderDetail[] = [
  {
    id: 'PO-7731',
    department: 'Administration',
    lines: [
      {
        item: 'Workstations',
        quantity: 24,
        unitPrice: 850,
      },
      {
        item: 'Meeting tables',
        quantity: 3,
        unitPrice: 1600,
      },
      {
        item: 'Installation',
        quantity: 1,
        unitPrice: 6000,
      },
    ],
  },
  {
    id: 'PO-7748',
    department: 'IT',
    lines: [
      {
        item: 'Cloud hosting, months',
        quantity: 12,
        unitPrice: 4500,
      },
      {
        item: 'Backup storage',
        quantity: 1,
        unitPrice: 10000,
      },
    ],
  },
  {
    id: 'PO-7755',
    department: 'Operations',
    lines: [
      {
        item: 'Cleaning, quarters',
        quantity: 4,
        unitPrice: 3600,
      },
      {
        item: 'Window cleaning',
        quantity: 2,
        unitPrice: 2000,
      },
    ],
  },
  {
    id: 'PO-7759',
    department: 'Operations',
    lines: [
      {
        item: 'Guard service, months',
        quantity: 12,
        unitPrice: 5500,
      },
      {
        item: 'Cameras',
        quantity: 5,
        unitPrice: 1300,
      },
    ],
  },
  {
    id: 'PO-7742',
    department: 'Operations',
    lines: [
      {
        item: 'Freight loads',
        quantity: 20,
        unitPrice: 2900,
      },
    ],
  },
  {
    id: 'PO-7736',
    department: 'Operations',
    lines: [
      {
        item: 'Medical supplies',
        quantity: 800,
        unitPrice: 95,
      },
      {
        item: 'Cold storage units',
        quantity: 2,
        unitPrice: 10000,
      },
    ],
  },
];
