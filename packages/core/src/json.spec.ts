import { parseJson } from './json';
import { ConfigError } from './errors';

describe('parseJson', () => {
  it('parses valid JSON', () => {
    expect(parseJson<{ a: number }>('{"a":1}')).toEqual({ a: 1 });
    expect(parseJson('[1,2,3]')).toEqual([1, 2, 3]);
  });

  it('throws ConfigError with the label on invalid JSON', () => {
    try {
      parseJson('{not json}', '--props');
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(ConfigError);
      expect((err as Error).message).toContain('--props');
    }
  });
});
