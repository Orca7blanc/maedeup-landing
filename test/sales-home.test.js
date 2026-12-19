import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildSalesHome,salesHomeResponse} from '../src/sales-home.js';
import {ebookReturnUrl} from '../src/ebook-landing.js';
const original=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const page=buildSalesHome(original);
test('readable book overview with the coastal photo, both editions and original evidence',()=>{
  const positions=['id="top"','id="world"','id="read"','id="reader-reviews"'].map(id=>page.indexOf(id));
  assert.ok(positions.every((n,i)=>n>=0&&(i===0||n>positions[i-1])));
  assert.match(page,/book-cover.cd2d1ac5c4d538ed.jpg/);
  assert.match(page,/무학사/);
  assert.match(page,/의령 한우산/);
  assert.match(page,/천만 원어치/);
  assert.match(page,/경상도편/);
  assert.match(page,/1권 무료 미리읽기/);
  assert.doesNotMatch(page,/생존|유형 테스트|test.html|seed-serial|SeeD|resultChip|characterRail|survivors/);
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
test('rewritten response invalidates stale asset validators and preserves status and content type',async()=>{
  const response=await salesHomeResponse(new Response(original,{headers:{'content-type':'text/html','etag':'old','content-length':'5'}}));
  assert.equal(response.status,200);assert.equal(response.headers.get('etag'),null);assert.equal(response.headers.get('content-length'),null);assert.equal(response.headers.get('content-type'),'text/html');
  assert.match(await response.text(),/data-opening="direct"/);
});
test('home preview round-trip returns to combined purchasing with approved attribution only',()=>{
  assert.equal(ebookReturnUrl(new URL('https://example.com/preview?from=home&utm_source=meta&utm_medium=paid_social&utm_campaign=maedeup_book1&utm_content=B&analytics=off&email=private@example.com&next=https://evil.example')),'/?utm_source=meta&utm_medium=paid_social&utm_campaign=maedeup_book1&utm_content=B&analytics=off#read');
});

for(const [variant,phrase] of Object.entries({C:'지역마다',D:'창원 무학산',E:'두 번째',F:'11,900원',H:'한여름 장마철, 의령 한우산.<br>“눈소리가 안 들려?”'})){
  test(variant+' opening and round trip are server-rendered, only with approved labels',()=>{
    const tags='utm_source=meta&utm_medium=paid_social&utm_campaign=maedeup_round3&utm_content='+variant;
    const html=buildSalesHome(original, new URL('https://example.org/?'+tags+'&analytics=off&email=never'));
    assert.ok(html.split('</header>')[0].includes(phrase));
    assert.ok(!html.includes('never'));
    const links=[...html.matchAll(/href="(\/preview[^"]+)"/g)].map(m=>m[1].replaceAll('&amp;', '&'));
    assert.equal(links.length,2);
    for(const link of links){
      assert.equal(ebookReturnUrl(new URL(link,'https://example.org')), '/?'+tags+'&analytics=off#read');
    }
    assert.equal(ebookReturnUrl(new URL('https://example.org/preview?from=ebook&'+tags)),'/read?'+tags+'#stores');
  });
}
test('unknown labels never enter copy or outgoing URLs',()=>{
  const html=buildSalesHome(original, new URL('https://example.org/?utm_source=meta&utm_medium=paid_social&utm_campaign=maedeup_round3&utm_content=constructor'));
  assert.equal(html,page);
});
test('former test and board URLs lead back to the book without participant details',async()=>{
  const {default: worker}=await import('../src/index.js');
  for(const path of ['/test','/test.html','/test(2).html','/survivors','/survivors.html']){
    const response=await worker.fetch(new Request('https://example.org'+path+'?name=private'),{});
    assert.equal(response.status,302);
    assert.equal(response.headers.get('location'),'https://example.org/');
  }
});
