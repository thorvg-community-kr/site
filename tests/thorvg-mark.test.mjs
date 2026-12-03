import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const readSource = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('uses the transparent monochrome black ThorVG silhouette across logo, favicon, and Lottie sample', async () => {
  const [favicon, orgLogo, mark, lottieSource] = await Promise.all([
    readSource('public/favicon.svg'),
    readSource('public/org-logo.svg'),
    readSource('public/thorvg-mark.svg'),
    readSource('public/lottie/thorvg-sample.json'),
  ]);
  const lottie = JSON.parse(lottieSource);

  for (const [name, source] of [['org-logo', orgLogo], ['mark', mark]]) {
    assert.equal((source.match(/<path\b/g) ?? []).length, 1, `${name} must have one traced mark path`);
    assert.doesNotMatch(source, /<rect\b|<circle\b|\bstroke=/, `${name} must have a transparent background without an icon box`);
    assert.match(source, /C144\.373 37\.0515 112\.597 52\.8675 78\.8633 52\.9087/);
  }

  assert.equal((favicon.match(/<path\b/g) ?? []).length, 1, 'favicon must have one traced mark path');
  assert.doesNotMatch(favicon, /<rect\b|<circle\b|\bstroke=/, 'favicon must have a transparent background without an icon box');
  assert.match(favicon, /viewBox="0 0 32 32"/, 'favicon must use a square 32x32 viewBox');
  assert.match(favicon, /C144\.373 37\.0515 112\.597 52\.8675 78\.8633 52\.9087/);
  assert.match(favicon, /#111111/);
  assert.match(favicon, /#FFFFFF/);
  assert.doesNotMatch(favicon, /#FF6A1A/i, 'favicon must not use legacy orange');

  const shapes = lottie.layers[0].shapes[0].it;
  const shapeTypes = shapes.map((shape) => shape.ty);
  assert.deepEqual(shapeTypes.filter((type) => type === 'sh'), ['sh']);
  assert.ok(!shapeTypes.includes('rc'), 'Lottie must not contain the legacy rounded rectangle');
  assert.equal(shapes[0].nm, 'ThorVG mark path');

  const fill = shapes.find((shape) => shape.ty === 'fl');
  assert.deepEqual(fill?.c?.k, [0, 0, 0, 1], 'Lottie sample must use the original black logo color, not orange');

  const transform = lottie.layers[0].ks;
  assert.deepEqual(transform.r, { a: 0, k: 0 }, 'Lottie sample logo must stay upright without rotation');
  assert.deepEqual(transform.s, { a: 0, k: [100, 100, 100] }, 'Lottie sample logo must stay still without pulsing');
});

test('uses the static transparent organization logo paired with Korea Community in nav and footer without Home icon bloat', async () => {
  const [home, nav, footer, layout] = await Promise.all([
    readSource('src/pages/index.astro'),
    readSource('src/components/Nav.astro'),
    readSource('src/components/Footer.astro'),
    readSource('src/layouts/Base.astro'),
  ]);

  assert.doesNotMatch(home, /<lottie-player\b|org-logo\.svg/);
  assert.match(nav, /<img\b(?=[^>]*\bsrc=\{base \+ 'org-logo\.svg'\})[^>]*>/);
  assert.match(nav, /<span class="nav__brand-name">Korea Community<\/span>/);
  assert.doesNotMatch(nav, /<lottie-player\b/);
  assert.match(footer, /<img\b(?=[^>]*\bsrc=\{base \+ 'org-logo\.svg'\})[^>]*>/);
  assert.match(footer, /<span>Korea Community<\/span>/);
  assert.match(layout, /@thorvg\/lottie-player@1\.0\.9\/dist\/lottie-player\.js/);
  assert.match(layout, /prefers-reduced-motion/);
});
