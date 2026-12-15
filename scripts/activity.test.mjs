import test from 'node:test';
import assert from 'node:assert/strict';
import {recentDays, replaceSection, section} from './update-activity.mjs';
import {blockSize, draw} from './activity-art.mjs';

const commit = (id,day) => ({
  sha: id.toString(16).padStart(40,'0'),
  author: {login:'yarijlopez'}, repository: {private:false},
  commit: {author: {date:'2026-01-'+String(day).padStart(2,'0')+'T23:50:00-06:00'}}
});
const pageOf = items => page => ({
  total_count:items.length, incomplete_results:false,
  items:items.slice((page-1)*100,page*100)
});

test('complete the oldest visible day across pages and count a SHA only once', async () => {
  const items = Array.from({length: 104},(_,i)=>commit(i+1,Math.max(2,8-Math.floor(i/16))));
  items.push(commit(104,2),commit(105,1));
  const days = await recentDays(pageOf(items));
  assert.equal(days.length,7);
  assert.deepEqual(days[0],['2026-01-02',8]);
  assert.deepEqual(days.at(-1),['2026-01-08',16]);
  assert.equal(days.reduce((sum,[,n])=>sum+n,0),104);
});

test('ignore partial results by stopping before updating the profile', async () => {
  const page = pageOf([commit(1,1)])(1);
  for (const invalid of [
    {...page,incomplete_results:true}, {...page,total_count:2},
    pageOf([])(1), pageOf([{...commit(1,1),repository:{private:true}}])(1),
    pageOf([{...commit(1,1),author:{login:'github-actions[bot]'}}])(1)
  ]) await assert.rejects(recentDays(()=>invalid));
});

test('update both languages without changing surrounding content or rewriting identical data', () => {
  const before = [['2026-01-01',1]], after = [['2026-01-01',2],['2026-01-05',1]];
  for (const lang of ['es','en']) {
    const markdown = days=>'Intro\n'+section(lang,days)+'\nFooter';
    const next = replaceSection(markdown(before),lang,after);
    assert.equal(next,markdown(after));
    assert.equal(replaceSection(next,lang,after),next);
    assert.match(next,lang==='es'?/3 commits públicos/:/3 public commits/);
    assert.throws(()=>replaceSection('Intro\nFooter',lang,after));
    assert.throws(()=>replaceSection(next+next,lang,after));
    assert.equal(blockSize(after),1);
    for(const phone of [false,true]){
      const svg = draw({days:after},lang,phone);
      assert.equal((svg.match(/class="block"/g)??[]).length,3);
      assert.doesNotMatch(draw({days:before},lang,phone),/NaN|Infinity/);
      const peak = [['2026-01-01',251]];
      assert.match(draw({days:peak},lang,phone),/>251<\/text>/);
      assert.equal(blockSize(peak),26);
    }
  }
});
