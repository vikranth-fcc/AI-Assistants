// Checks the conversion from the prototype (KWD thousands) to full KWD.
import { createSampleData } from './index';

const data = createSampleData();

describe('sample data', () => {
  it('is in full KWD, not thousands', () => {
    const kw = data.results.find((r) => r.entity === 'KW');
    expect(kw?.months.at(-1)).toEqual({
      month: '2026-11',
      actual: { revenue: 904_000, directCost: 510_760, staffCost: 171_760, otherCost: 74_128 },
      budget: { revenue: 870_000, directCost: 508_950, staffCost: 146_160, otherCost: 67_860 },
    });
    expect(data.approvals.find((a) => a.id === 'PO-7759')?.amount).toBe(72_500);
    expect(data.heldInvoices.find((i) => i.id === 'PV-20888')?.amount).toBe(41_200);
  });

  it('has 11 months for every entity', () => {
    for (const r of data.results) expect(r.months.map((m) => m.month)).toHaveLength(11);
  });

  it('keeps purchase order lines in KWD, and they add up to the order amount', () => {
    for (const po of data.purchaseOrders) {
      const total = po.lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0);
      expect(total).toBe(data.approvals.find((a) => a.id === po.id)?.amount);
    }
  });

  it('gives every purchase order an approval step', () => {
    const orders = data.approvals.filter((a) => a.type === 'purchaseOrder');
    expect(orders).toHaveLength(6);
    expect(orders.every((a) => a.stage !== undefined)).toBe(true);
    expect(
      data.approvals.filter((a) => a.type !== 'purchaseOrder').every((a) => a.stage === undefined),
    ).toBe(true);
  });

  it('keeps the group weekly cash flows of the prototype', () => {
    const net = [-120, 90, -310, 60, -180, 140, -420, 110, -90, 230, -150, 180, 160].map(
      (v) => v * 1000,
    );
    const group = net.map((_, i) =>
      data.cashForecasts.reduce(
        (s, f) =>
          s +
          (f.weeks[i]?.netFlow ?? 0) +
          f.expectedReceipts
            .filter((r) => r.expectedDate === f.weeks[i]?.weekStart)
            .reduce((t, r) => t + r.amount, 0),
        0,
      ),
    );
    expect(group).toEqual(net);
  });

  it('starts every forecast week on a Sunday', () => {
    for (const f of data.cashForecasts) {
      for (const w of f.weeks) expect(new Date(`${w.weekStart}T00:00`).getDay()).toBe(0);
    }
  });

  it('is a fresh copy each time', () => {
    const a = createSampleData();
    a.approvals.pop();
    expect(createSampleData().approvals).toHaveLength(15);
  });
});
