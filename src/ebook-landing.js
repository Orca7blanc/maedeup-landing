// Only carry labels from the public campaign allowlist to internal destinations.
export function campaignQuery(url) {
  const params = url.searchParams;
  const query = new URLSearchParams();
  const campaign = params.get('utm_campaign');
  const variant = params.get('utm_content');
  if (params.get('utm_source') === 'meta' && params.get('utm_medium') === 'paid_social' &&
      ((campaign === 'maedeup_book1' && /^[ABCDEFH]$/.test(variant || '')) ||
       (campaign === 'maedeup_round3' && /^[CDEFH]$/.test(variant || '')))) {
    query.set('utm_source','meta');
    query.set('utm_medium','paid_social');
    query.set('utm_campaign',campaign);
    query.set('utm_content',variant);
  }
  if (params.get('analytics') === 'off') query.set('analytics','off');
  return query;
}

export function ebookReturnUrl(url) {
  const from = url.searchParams.get('from');
  if (from !== 'ebook' && from !== 'home') return null;
  const query = campaignQuery(url);
  return (from === 'home' ? '/' : '/read') + (query.size ? '?' + query.toString() : '') + (from === 'home' ? '#read' : '#stores');
}

export function addEbookPreviewReturn(response, url) {
  const returnUrl = ebookReturnUrl(url);
  if (!returnUrl) return response;
  const query = campaignQuery(url);
  return new HTMLRewriter().on('a[href="./"]', {element(element) {
    element.setAttribute('href','/'+(query.size?'?'+query.toString():''));
  }}).on('a[href="./#read"]', {element(element) {
    element.setAttribute('href',returnUrl);
    element.setAttribute('data-track',url.searchParams.get('from') === 'home' ? 'home_sample_return' : 'ebook_sample_return');
    element.setInnerContent(url.searchParams.get('from') === 'home' ? '1권 구매처 보기' : '전자책 1권 구매처 보기');
  }}).transform(response);
}
