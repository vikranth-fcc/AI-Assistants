import { rtlLines, withRtlText, wrapWords } from './rtlText';

const E = '\u202b';
const P = '\u202c';

describe('Arabic text in charts', () => {
  it('breaks labels only between words', () => {
    expect(wrapWords('المملكة العربية السعودية', 15)).toBe('المملكة العربية\nالسعودية');
    expect(wrapWords('الموازنة', 3)).toBe('الموازنة');
  });

  it('gives each line its direction', () => {
    expect(rtlLines('من 3\nأيام')).toBe(`${E}من 3${P}\n${E}أيام${P}`);
    expect(rtlLines('')).toBe('');
  });

  it('marks names, labels and formatters, and leaves settings and figures', () => {
    const option = withRtlText({
      textStyle: { fontFamily: 'Red Hat Text' },
      xAxis: { type: 'category', data: ['الكويت'] },
      yAxis: { type: 'value', axisLabel: { formatter: (v: number) => `${String(v)} ألف` } },
      series: [{ type: 'bar', name: 'الفعلي', data: [1, 2] }],
    });
    expect(option).toMatchObject({
      textStyle: { fontFamily: 'Red Hat Text' },
      xAxis: { type: 'category', data: [`${E}الكويت${P}`] },
      series: [{ type: 'bar', name: `${E}الفعلي${P}`, data: [1, 2] }],
    });
    const axis = option.yAxis as { axisLabel: { formatter: (v: number) => string } };
    expect(axis.axisLabel.formatter(5)).toBe(`${E}5 ألف${P}`);
  });
});
