import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import {blockSize, draw} from './activity-art.mjs';

const user = 'yarijlopez';
const search = 'author:' + user + ' is:public';
const limit = 7;
const start = '<!-- commit-activity:start -->';
const end = '<!-- commit-activity:end -->';

// Use only public results. Never send a credential to the search API.
async function fetchPage(page) {
  const url = new URL('https://api.github.com/search/commits');
  url.search = new URLSearchParams({
    q: search, per_page: '100', sort: 'author-date', order: 'desc', page: String(page)
  });
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'yarijlopez-profile' },
      signal: AbortSignal.timeout(20000)
    });
    if (response.ok) return response.json();
    const retryable = [403, 429, 500, 502, 503, 504].includes(response.status);
    if (!retryable || attempt >= 1) throw Error('GitHub commit search returned HTTP ' + response.status);
    const retry = Number(response.headers.get('retry-after'));
    await delay(Math.min(65, retry || (response.status < 500 ? 62 : 5)) * 1000);
  }
}

export async function recentDays(read = fetchPage) {
  const seen = new Set();
  const counts = new Map();
  let total;
  for (let page = 1; page <= 10; page++) {
    const {items, total_count, incomplete_results} = await read(page);
    total ??= total_count;
    assert(Number.isSafeInteger(total) && total > 0 && total === total_count, 'Missing or changing results');
    assert(incomplete_results === false && items.length === Math.min(100, total - (page-1)*100),
      'Incomplete commit search');
    for (const {repository, author, commit, sha} of items) {
      assert(repository?.private === false && author?.login?.toLowerCase() === user, 'Unexpected visibility or author');
      assert(/^[0-9a-f]{40}$/i.test(sha), 'Invalid commit ID');
      if (seen.has(sha)) continue;
      seen.add(sha);
      // Preserve the author's local date, including late-night commits.
      const date = commit.author.date.slice(0,10);
      assert(/^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date).toISOString().startsWith(date));
      counts.set(date, (counts.get(date) || 0) + 1);
    }
    // Read past the seventh date so all commits on its boundary are included.
    if (counts.size > limit || total <= page * 100) {
      return [...counts].sort(([a],[b]) => a.localeCompare(b)).slice(-limit);
    }
  }
  throw Error('Could not obtain seven complete days within the GitHub search limit');
}

export function section(lang, days) {
  const es = lang === 'es';
  const unit = blockSize(days);
  const total = days.reduce((sum, [,n]) => sum+n, 0);
  const first = days[0][0], last = days.at(-1)[0];
  const format = new Intl.DateTimeFormat(es ? 'es-MX' : 'en-US', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
  const date = d => format.format(new Date(d)).replaceAll('.','');
  const period = first === last ? date(first) : date(first)+' – '+date(last);
  const query = search+' author-date:'+first+'..'+last;
  const link = 'https://github.com/search?q='+encodeURIComponent(query)+'&type=commits';
  const summary = total === 1 ? (es ? '1 commit público' : '1 public commit')
    : total + (es ? ' commits públicos' : ' public commits');
  const active = days.length === 1 ? (es ? '1 día con actividad' : '1 active day')
    : days.length + (es ? ' días con actividad' : ' active days');
  const key = unit === 1 ? (es ? 'Cada bloque representa un commit.' : 'Each block represents one commit.')
    : (es ? 'Cada bloque agrupa hasta '+unit+' commits.' : 'Each block groups up to '+unit+' commits.');
  const totals = days.map(([d,n]) => date(d)+' — '+n+(n === 1 ? ' commit' : ' commits')).join(' · ');
  return [
    start,
    '**['+summary+' ↗︎]('+link+')** · '+active+' · '+period,
    '',
    '<picture>',
    '  <source media="(max-width: 640px)" srcset="./assets/animated/commits-mobile-'+lang+'.svg">',
    '  <img width="100%" loading="lazy" src="./assets/animated/commits-'+lang+'.svg" alt="'+key+' '+totals+'.">',
    '</picture>',
    end
  ].join('\n');
}

export function replaceSection(text, lang, days) {
  const a = text.indexOf(start), b = text.indexOf(end);
  assert(a !== -1 && b > a && a === text.lastIndexOf(start) && b === text.lastIndexOf(end),
    'Expected one activity block per README');
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  return text.slice(0,a) + section(lang, days).replaceAll('\n',newline) + text.slice(b+end.length);
}

async function update() {
  const days = await recentDays();
  const base = new URL('../', import.meta.url);
  const files = new Map();
  for (const lang of ['en','es']) {
    const readme = new URL(lang === 'en' ? 'README.md' : 'README.es.md', base);
    files.set(readme, replaceSection(readFileSync(readme,'utf8'), lang, days));
    for (const compact of [false,true]) {
      const file = new URL('assets/animated/commits-'+(compact?'mobile-':'')+lang+'.svg',base);
      files.set(file, draw({days}, lang, compact));
    }
  }
  for (const [file,content] of files) {
    if (readFileSync(file,'utf8') !== content) writeFileSync(file,content);
  }
  console.log(days.length+' active days, '+days.reduce((sum,[,n])=>sum+n,0)+' public commits');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await update();
