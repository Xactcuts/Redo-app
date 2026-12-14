import { allowedTypos, digits, norm, tokens, typoDistance } from '../src/search/normalize';

test('normaliserar till gemener utan å, ä och ö', () => {
  expect(norm('Ångest')).toBe('angest');
  expect(norm('  Värmebölja – SNÖOVÄDER! ')).toBe('varmebolja snoovader');
  expect(norm('Fästingar och TBE')).toBe('fastingar och tbe');
  expect(norm('Hjärt-lungräddning')).toBe('hjart lungraddning');
  expect(norm('Café')).toBe('cafe');
});

test('delar upp i ord och plockar ut siffror', () => {
  expect(tokens('Brand i hemmet')).toEqual(['brand', 'i', 'hemmet']);
  expect(digits('020-18 18 00')).toBe('020181800');
});

test('räknar stavfel: byte, saknad, extra och omkastad bokstav', () => {
  expect(typoDistance('brand', 'brand')).toBe(0);
  expect(typoDistance('brnad', 'brand')).toBe(1);
  expect(typoDistance('brad', 'brand')).toBe(1);
  expect(typoDistance('braand', 'brand')).toBe(1);
  expect(typoDistance('bränd', 'brand')).toBe(1);
  expect(typoDistance('vatten', 'brand', 2)).toBe(3);
});

test('antal tillåtna stavfel beror på ordets längd', () => {
  expect(allowedTypos('is')).toBe(0);
  expect(allowedTypos('brand')).toBe(1);
  expect(allowedTypos('fastingar')).toBe(2);
});
