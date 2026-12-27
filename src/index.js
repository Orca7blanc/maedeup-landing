import {handleSocialHealth, processApprovedSocialPosts} from './social-publisher.js';
import {addEbookPreviewReturn} from './ebook-landing.js';
import {salesHomeResponse} from './sales-home.js';
import {ANALYTICS_SCRIPT} from './anonymous-analytics.js';

const SEED_ORIGIN = 'https://seed-serial.totorolhj.chatgpt.site';

const MAEDEUP_SEO_TITLE = '《매듭》 공식 사이트 | 이자운 K-오컬트 장편소설';
const MAEDEUP_SEO_DESCRIPTION = '《문지방을 넘어온 것들》로 시작되는 이자운의 K-오컬트 장편소설 《매듭》 공식 사이트. 작품 소개와 실제 독자 후기, 1권 미리읽기, 전자책·종이책 구매처를 만나보세요.';
const LEGACY_HOST = 'maedeup-landing.orca7blanc.workers.dev';
const MAEDEUP_URL = `https://${LEGACY_HOST}/`;
const CURRENT_HOME = 'https://maedeupbook.pages.dev/';
const MAEDEUP_SEO_HEAD = `<link rel="canonical" href="${MAEDEUP_URL}"/>
<meta property="og:type" content="website"/>
<meta property="og:locale" content="ko_KR"/>
<meta property="og:site_name" content="《매듭》 공식 사이트"/>
<meta property="og:title" content="${MAEDEUP_SEO_TITLE}"/>
<meta property="og:description" content="${MAEDEUP_SEO_DESCRIPTION}"/>
<meta property="og:url" content="${MAEDEUP_URL}"/>
<meta name="twitter:card" content="summary"/>
<meta name="twitter:title" content="${MAEDEUP_SEO_TITLE}"/>
<meta name="twitter:description" content="${MAEDEUP_SEO_DESCRIPTION}"/>
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '《매듭》 공식 사이트',
  alternateName: '매듭',
  url: MAEDEUP_URL,
  description: MAEDEUP_SEO_DESCRIPTION,
  inLanguage: 'ko-KR',
  author: {'@type': 'Person', name: '이자운'}
})}</script>`;

function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}})}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isHome = url.pathname === '/' || url.pathname === '/index.html';
    if (url.hostname === LEGACY_HOST && isHome && (request.method === 'GET' || request.method === 'HEAD')) {
      // Keep the original campaign codes, including repeated and URL-encoded values.
      return new Response(null, {
        status: 302,
        headers: { 'Location': CURRENT_HOME + url.search, 'Cache-Control': 'no-store' }
      });
    }
    if (url.pathname === '/social/health' && request.method === 'GET') {
      return handleSocialHealth(env);
    }
    if (url.pathname.startsWith('/seed-api/')) {
      return proxySeedApi(request, url);
    }
    if (isSeedRequest(url.pathname)) {
      return proxySeed(request, url);
    }
    if (url.pathname === '/google1ff58ef5011b84c8.html') {
      return new Response('google-site-verification: google1ff58ef5011b84c8.html\n', {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=300'
        }
      });
    }
    if (url.pathname === '/naver79299a37055c37ed312f92ef0e472ee2.html') {
      return new Response('naver-site-verification: naver79299a37055c37ed312f92ef0e472ee2.html\n', {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'public, max-age=300'
        }
      });
    }
    // Retire old shared quiz links without deleting historical submissions.
    if (/^\/(?:test(?:\(2\)|%282%29)?|survivors)(?:\.html)?\/?$/i.test(url.pathname)) {
      return Response.redirect(new URL('/', url), 302);
    }
    if (url.pathname.startsWith('/api/')) return json({error:'Not found'},404);
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.headers.get('content-type')?.includes('text/html')) {
      if (request.method === 'GET' && isHome) {
        return addHomepageMetadata(await salesHomeResponse(assetResponse,url));
      }
      if (url.pathname === '/preview' || url.pathname === '/preview.html') {
        return addAnonymousAnalytics(addEbookPreviewReturn(assetResponse, url));
      }
      if (url.pathname === '/read' || url.pathname === '/read.html') {
        return addAnonymousAnalytics(assetResponse);
      }
    }
    return assetResponse;
  },
  async scheduled(_controller, env) {
    await processApprovedSocialPosts(env);
  }
};

function isSeedRequest(pathname){
  return pathname === '/seed' ||
    pathname.startsWith('/seed/') ||
    pathname.startsWith('/episode/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/_vinext/') ||
    pathname === '/seed-title-logo.png' ||
    pathname === '/og.png' ||
    pathname === '/favicon.svg';
}

async function proxySeedApi(request, url){
  const upstreamPath = url.pathname.replace(/^\/seed-api/, '/api');
  const upstreamUrl = new URL(`${upstreamPath}${url.search}`, SEED_ORIGIN);
  const headers = new Headers(request.headers);
  headers.delete('host');
  const upstreamRequest = new Request(upstreamUrl, {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
    redirect: 'manual'
  });
  return fetch(upstreamRequest);
}

async function proxySeed(request, url){
  const upstreamUrl = new URL(`${url.pathname}${url.search}`, SEED_ORIGIN);
  const upstreamResponse = await fetch(new Request(upstreamUrl, request), {redirect:'manual'});
  const headers = new Headers(upstreamResponse.headers);
  const location = headers.get('location');
  if(location?.startsWith(SEED_ORIGIN)){
    headers.set('location', location.replace(SEED_ORIGIN, new URL(request.url).origin));
  }
  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers
  });
}

function addHomepageMetadata(response){
  return new HTMLRewriter()
    .on('title',{element(element){element.setInnerContent(MAEDEUP_SEO_TITLE)}})
    .on('meta[name="description"]',{element(element){element.setAttribute('content',MAEDEUP_SEO_DESCRIPTION)}})
    .on('head',{element(element){
      element.append(MAEDEUP_SEO_HEAD,{html:true});
    }})
    .on('body',{element(element){element.append(ANALYTICS_SCRIPT,{html:true})}})
    .transform(response);
}

function addAnonymousAnalytics(response){
  return new HTMLRewriter()
    .on('body',{element(element){element.append(ANALYTICS_SCRIPT,{html:true})}})
    .transform(response);
}
