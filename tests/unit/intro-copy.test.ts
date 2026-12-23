import { describe, expect, it } from 'vitest';
import { INTRO_HEADLINE, INTRO_LEDE } from '../../src/product';

describe('intro copy constraints', () => {
  it('主标题保持一行：无空白、无标点、不超过 4 个字', () => {
    expect(INTRO_HEADLINE).not.toMatch(/\s/);
    expect(INTRO_HEADLINE).not.toMatch(/[，。！？、,.!?]$/);
    expect([...INTRO_HEADLINE].length).toBeLessThanOrEqual(4);
  });

  it('价值句必须点名交付物「人格观察报告」', () => {
    expect(INTRO_LEDE).toContain('人格观察报告');
  });
});
