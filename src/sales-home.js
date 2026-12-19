import {renderUnfoldedReaderReviews} from './reader-reviews.js';
import {campaignQuery} from './ebook-landing.js';

const STORE_LINKS={
  ebook:[['리디','https://ridibooks.com/books/5273014881','ridi'],['교보문고','https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013298635','kyobo'],['YES24','https://m.yes24.com/goods/detail/194173626','yes24']],
  paper:[['교보문고','https://product.kyobobook.co.kr/detail/S000220619545','kyobo'],['YES24','https://www.yes24.com/product/goods/193866498','yes24'],['알라딘','https://www.aladin.co.kr/shop/wproduct.aspx?ItemId=398378496','aladin'],['영풍문고','https://m.ypbooks.co.kr/books/202607202831420296','ypbooks']]
};
function stores(format){return STORE_LINKS[format].map(([name,url,id])=>`<a class="shop" href="${url}" target="_blank" rel="noopener noreferrer" data-track="home_${format}_book1_${id}"><span class="shop-name">${name}</span><span class="shop-format">1권 ${format==='ebook'?'전자책':'종이책'}</span></a>`).join('');}

// The opening is part of the first HTML response. No animated copy or client-side swap.
const OPENINGS = {
  direct: ['그날 밤, 낚싯바늘에<br>걸린 것은 고기가 아니었다.', '줄을 감는 것보다 더 빨리, 희고 동그란 것이<br>검은 물속에서 떠오르고 있었다.'],
  A: ['낚싯줄을 당기자,<br>사람의 얼굴이 떠올랐다.', '태경이 다시 난간 너머를 살폈을 때,<br>수면에는 아무것도 없었다.'],
  B: ['“난 사람으로 살 거야.”', '사람을 지키려고 힘을 쓸 때마다<br>그는 조금씩 요괴가 되어 간다.'],
  C: ['한반도에는 지역마다<br>다른 주술 가문이 있다.', '경상도 앞바다에서 낚시꾼들이 사라졌다.<br>그곳의 주술 가문이 청주의 무당을 찾는다.'],
  D: ['창원 무학산에<br>주술 가문의 본거지가 있다.', '멀리서 보면 영락없는 절, 무학사. <br>그런데 이곳에 사는 이들은 승려가 아니다.', 'muhak','무학사가 나오는 대목'],
  H: ['한여름 장마철, 의령 한우산.<br>“눈소리가 안 들려?”', '일행에게 들리는 건 빗소리뿐이었다.<br>자별이 가리킨 것은 한 그루의 소나무였다.', 'hanu','2권 「도깨비」 속 한우산'],
  E: ['“한 번 읽는 것보다 두 번째,<br>세 번째 읽을 때<br class="narrow"> 더 많은 게 보입니다.”','리디 3권 구매자 tot***의 후기에서','reader-reviews','독자 후기 10편 보기'],
  F: ['《매듭》 1권 전자책<br>11,900원', '문지방을 넘어온 것들<br>첫 장 「낚시꾼들」을 무료로 읽어 보세요.','edition-ebook','전자책 서점 보기']
};
const aladin='<a class="shop" href="https://www.aladin.co.kr/search/wsearchresult.aspx?AuthorSearch=%ec%9d%b4%ec%9e%90%ec%9a%b4@10770557&amp;BranchType=9" target="_blank" rel="noopener noreferrer" data-track="home_ebook_series_aladin"><span class="shop-name">알라딘</span><span class="shop-format">전자책 저자 검색</span></a>';

export function buildSalesHome(html,url=new URL('https://example.org/')){
  const query=campaignQuery(url);
  const key=query.get('utm_content') || 'direct';
  const [opening,context,anchor,label]=OPENINGS[key];
  const more=anchor ? `<a class="more" href="#${anchor}" data-track="home_open_${anchor}">${label} ↓</a>` : '';
  const sample='/preview?from=home'+(query.size?'&amp;'+query.toString().replaceAll('&','&amp;'):'');
  const fields={opening,context,more,ebook:stores('ebook')+aladin,paper:stores('paper'),reviews:renderUnfoldedReaderReviews()};
  return html.replace('<body>',`<body data-opening="${key}">`)
    .replaceAll('/preview?from=home',sample)
    .replace(/<!--(opening|context|more|ebook|paper|reviews)-->/g,(_,name)=>fields[name]);
}
export async function salesHomeResponse(response,url){
  if(!response.ok)return response;
  const html=buildSalesHome(await response.text(),url);
  const headers=new Headers(response.headers);
  for(const name of ['content-length','etag','last-modified','content-encoding'])headers.delete(name);
  headers.set('cache-control','private, no-store');
  return new Response(html,{status:response.status,statusText:response.statusText,headers});
}
