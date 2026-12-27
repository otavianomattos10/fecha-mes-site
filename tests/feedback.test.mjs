import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const section = html.match(/<section\b[^>]*id="sua-opiniao"[\s\S]*?<\/section>/)?.[0];
const shortcut = html.match(/<a\b[^>]*class="feedback-shortcut"[\s\S]*?<\/a>/)?.[0];

test('feedback is optional, reachable and placed after the final download CTA', () => {
  assert.ok(section);
  assert.ok(shortcut);
  assert.match(shortcut, /href="#sua-opiniao"/);
  assert.ok(html.indexOf(shortcut) > html.indexOf('Baixar grátis no iPhone'));
  assert.ok(html.indexOf(section) > html.indexOf('Abrir na App Store'));
  assert.match(section, /aria-labelledby="feedback-title"/);
  assert.match(section, /<h2 id="feedback-title">Ajude a melhorar o Fecha Mês<\/h2>/);
  assert.match(section, /Não instalou, deixou de usar ou continua usando/);
  assert.match(section, /Participação opcional/);
});

test('only the published responder URL is shared, without campaign or personal data', () => {
  const links = [...html.matchAll(/<a\b[^>]*\bdata-feedback\b[^>]*>/g)];
  assert.equal(links.length, 1);
  const tag = links[0][0];
  const url = new URL(tag.match(/href="([^"]+)"/)[1]);
  assert.equal(url.origin, 'https://docs.google.com');
  assert.equal(url.pathname, '/forms/d/e/1FAIpQLSfKZB0FC6E05jpB7Y56rMNGuTjVOO9yN5qJefO2ce3h1rH9bQ/viewform');
  assert.equal(url.search, '');
  assert.equal(url.hash, '');
  assert.doesNotMatch(tag, /data-app-store/);
  assert.match(tag, /target="_blank"/);
  assert.match(tag, /rel="noopener noreferrer"/);
  assert.match(tag, /referrerpolicy="no-referrer"/);
  assert.match(tag, /aria-describedby="feedback-privacy"/);
  assert.match(section, /abre em nova aba/);
});

test('survey limitations are clear and it does not load Google Forms automatically', () => {
  assert.match(section, /sem login e sem pedir nome ou e-mail/);
  assert.match(section, /Não inclua dados pessoais\s+ou financeiros/);
  assert.match(section, /Google Forms e não é um canal de atendimento/);
  assert.doesNotMatch(section, /mailto:|[\w.+-]+@[\w.-]+/);
  assert.doesNotMatch(html, /<(?:iframe|form)\b/);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  assert.match(html, /\.feedback-link:focus-visible\s*\{/);
  assert.match(html, /\.feedback-link\s*\{[^}]*min-height:\s*48px/s);
});
