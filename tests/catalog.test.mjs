import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { products, services } from '../lib/catalog.ts';
import inquiryServices from '../lib/inquiry-services.json' with { type: 'json' };

test('eight software projects have unique shareable routes, previews and case studies', () => {
  assert.deepEqual(products.map(item => item.slug), ['trivio', 'sav-live', 'erp', 'vision', 'candidate-sourcing', 'backlink-automation', 'inventory-management', 'email-marketing']);
  for (const product of products) {
    assert.ok(product.overview && product.detail && product.summary);
    assert.ok(product.stack.every(tool => typeof tool === 'string' && tool.length));
    assert.ok(new Set(product.stack).size === product.stack.length);
    assert.equal(product.workflow.length, 3);
    if (product.benefit) {
      const {beforeSeconds, afterSeconds, weeklyVolume, savingLabel} = product.benefit;
      assert.ok(beforeSeconds > afterSeconds && afterSeconds > 0 && weeklyVolume > 0 && savingLabel);
    } else {
      assert.ok(product.value && product.metrics.length >= 3);
    }
    assert.ok(product.workflow.every(([heading, description]) => heading && description));
    assert.ok(existsSync(path.join(process.cwd(), 'public', product.image.slice(1))), product.image);
    for (const directory of ['walls', 'covers', 'gallery']) {
      const variant = path.join(process.cwd(), 'public', 'assets', directory, path.basename(product.image));
      assert.ok(existsSync(variant), variant);
    }
    assert.ok(product.imageWidth > 0 && product.imageHeight > 0);
  }
});

test('all ten services can be requested through the inquiry form', () => {
  assert.equal(new Set(services.map(service => service.name)).size, 10);
  assert.deepEqual(services.map(service => service.name), inquiryServices);
  for (const service of services) assert.ok(service.description.length > 30);
});
