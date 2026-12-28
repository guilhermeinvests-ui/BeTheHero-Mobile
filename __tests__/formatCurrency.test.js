import formatCurrency from '../src/utils/formatCurrency';

describe('formatCurrency', () => {
  it('formats values as pt-BR Brazilian real', () => {
    // Node/Hermes use a non-breaking space after "R$"; normalize for the assert.
    const normalize = (s) => s.replace(/\u00a0/g, ' ');
    expect(normalize(formatCurrency(120))).toBe('R$ 120,00');
    expect(normalize(formatCurrency(1234.5))).toBe('R$ 1.234,50');
    expect(normalize(formatCurrency(0))).toBe('R$ 0,00');
  });
});
