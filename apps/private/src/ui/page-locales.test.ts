import { beforeEach, describe, expect, it } from 'vitest';
import { page } from '../page.ts';
import { renderDocument } from './accessibility.ts';

let subject: HTMLElement;

describe('catalog document in English', () => {
  beforeEach(() => {
    subject = renderDocument(page('en', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in Russian', () => {
  beforeEach(() => {
    subject = renderDocument(page('ru', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in German', () => {
  beforeEach(() => {
    subject = renderDocument(page('de', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in French', () => {
  beforeEach(() => {
    subject = renderDocument(page('fr', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in Spanish', () => {
  beforeEach(() => {
    subject = renderDocument(page('es', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in Chinese', () => {
  beforeEach(() => {
    subject = renderDocument(page('zh', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in Japanese', () => {
  beforeEach(() => {
    subject = renderDocument(page('ja', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in Korean', () => {
  beforeEach(() => {
    subject = renderDocument(page('ko', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});

describe('catalog document in Norwegian', () => {
  beforeEach(() => {
    subject = renderDocument(page('nb', 'catalog-audit@example.test')).body;
  });
  it('is accessible', async () => {
    await expect(subject).toBeAccessible();
  });
});
