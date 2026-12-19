import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSalesHome,salesHomeResponse} from '../src/sales-home.js';
import {ebookReturnUrl} from '../src/ebook-landing.js';
const original=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const page=buildSalesHome(original);
test('home retains the original design and puts reviews and purchases before world, characters and the final test',()=>{
  const positions=['id="top"','id="reader-reviews"','id="read"','id="world"','id="survival-test"'].map(id=>page.indexOf(id));
  assert.ok(positions.every((n,i)=>n>=0&&(i===0||n>positions[i-1])));
  assert.ok(!page.slice(0,positions[4]).includes('href="/test.html"'));
  assert.match(page,/<header class="hero" id="top">/);
  assert.match(page,/class="book book--realcover"/);
  assert.match(page,/class="hero-bg-art"/);
  assert.ok(!page.includes('sales-home.css'));
  assert.ok(!page.includes('sales-home.js'));
  assert.match(page,/id="edition-ebook"/);assert.match(page,/id="edition-paper"/);
  assert.match(page,/S000220619545/);assert.match(page,/193866498/);assert.match(page,/398378496/);
  assert.match(page,/전자책 저자 검색/);
  assert.match(page,/9791143814852/);
  assert.doesNotMatch(page,/2·3권 목록/);
});
test('all ten genuine reviews survive once with the four gifted disclosures and the eight screenshots',()=>{
  const ids=[...page.matchAll(/data-review-id="([^"]+)"/g)].map(x=>x[1]);
  assert.deepEqual(ids,['kyobo-mi','kyobo-ls','ridi-tot','yes24-tj','kkamangsae','kyobo-tj','egg','soso','kyobo-yo','nanan']);
  assert.equal(ids.length,10);assert.equal(new Set(ids).size,10);
  assert.ok(!/<details\b|<summary\b|role="tablist"/.test(page));
  assert.equal([...page.matchAll(/rr-badge rr-gift/g)].length,4);
  assert.equal([...page.matchAll(/class="rr-capture /g)].length,8);
});
test('original scenes, characters and survivor functions remain accessible without disclosure controls',()=>{
  for(const id of ['sceneRail','scenePager','characterRail','characterPager','recentList','resultChip','bridgeTitle','bridgeMeta'])assert.equal([...page.matchAll(new RegExp('id="'+id+'"','g'))].length,1);
  assert.equal([...page.matchAll(/class="char scenechar reveal"/g)].length,10);
  assert.equal([...page.matchAll(/class="scene scene-photo/g)].length,4);
  assert.match(page,/setupPager\('sceneRail'/);
  assert.throws(()=>buildSalesHome(original.replace('id="characters"','id="missing"')),/boundaries changed/);
});
test('rewritten response invalidates stale asset validators and preserves status and content type',async()=>{
  const response=await salesHomeResponse(new Response(original,{headers:{'content-type':'text/html','etag':'old','content-length':'5'}}));
  assert.equal(response.status,200);assert.equal(response.headers.get('etag'),null);assert.equal(response.headers.get('content-length'),null);assert.equal(response.headers.get('content-type'),'text/html');
  assert.match(await response.text(),/original-home/);
});
test('home preview round-trip returns to combined purchasing with approved attribution only',()=>{
  assert.equal(ebookReturnUrl(new URL('https://example.com/preview?from=home&utm_source=meta&utm_medium=paid_social&utm_campaign=maedeup_book1&utm_content=B&analytics=off&email=private@example.com&next=https://evil.example')),'/?utm_source=meta&utm_medium=paid_social&utm_campaign=maedeup_book1&utm_content=B&analytics=off#read');
});

test('the regional opening, hook and completed trilogy are visible together',()=>{
  const hero=page.slice(page.indexOf('<header class="hero"'),page.indexOf('id="reader-reviews"'));
  const lines=[...hero.matchAll(/class="[^"]*text-phase[^"]*">([^\n]*?)<\/div>/g)].map(m=>m[1].split('<br/>'));
  assert.deepEqual(lines,[
    ['한반도에는 지역마다 다른 주술 가문이 있다.','경상도 바다에서 낚시꾼들이 사라졌다.'],
    ['그날 밤, 낚싯바늘에 걸린 것은','고기가 아니었다.'],
    ['한국형 오컬트 판타지 《매듭》','경상도편 전 3권 완결']
  ]);
  assert.doesNotMatch(page,/\.phase-1,\.phase-2\{display:none/);
});
