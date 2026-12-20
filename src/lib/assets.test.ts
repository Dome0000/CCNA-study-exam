import { afterEach, describe, expect, it, vi } from 'vitest';
import { assetUrl } from './assets';

describe('assetUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('resolves paths correctly when base URL is root "/"', () => {
    expect(assetUrl('images/topology.png', '/')).toBe('/images/topology.png');
    expect(assetUrl('/images/topology.png', '/')).toBe('/images/topology.png');
    expect(assetUrl('///images/nested/rack.svg', '/')).toBe(
      '/images/nested/rack.svg',
    );
  });

  it('resolves paths correctly for GitHub Pages subpath "/ccna-mastery-hub/"', () => {
    expect(assetUrl('images/domain-1.png', '/ccna-mastery-hub/')).toBe(
      '/ccna-mastery-hub/images/domain-1.png',
    );
    expect(assetUrl('/images/domain-1.png', '/ccna-mastery-hub/')).toBe(
      '/ccna-mastery-hub/images/domain-1.png',
    );
  });

  it('normalizes missing or repeated trailing slashes on base URL', () => {
    expect(assetUrl('images/hero.webp', '/ccna-mastery-hub')).toBe(
      '/ccna-mastery-hub/images/hero.webp',
    );
    expect(assetUrl('images/hero.webp', '/CCNA-study-exam///')).toBe(
      '/CCNA-study-exam/images/hero.webp',
    );
    expect(assetUrl('images/hero.webp', '')).toBe('/images/hero.webp');
  });

  it('uses import.meta.env.BASE_URL by default', () => {
    vi.stubEnv('BASE_URL', '/ccna-mastery-hub/');
    expect(assetUrl('images/default-check.png')).toBe(
      '/ccna-mastery-hub/images/default-check.png',
    );
  });
});
