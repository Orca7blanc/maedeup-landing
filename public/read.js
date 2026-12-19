// Preserve only the campaign's public attribution labels, never arbitrary query data.
(() => {
  const query = new URLSearchParams(location.search);
  const code = query.get('utm_content');
  const label = query.get('utm_campaign');
  const campaign = new URLSearchParams();
  if (query.get('utm_source') === 'meta' && query.get('utm_medium') === 'paid_social' &&
      ((label === 'maedeup_book1' && /^[ABCDEFH]$/.test(code || '')) ||
       (label === 'maedeup_round3' && /^[CDEFH]$/.test(code || '')))) {
    campaign.set('utm_source','meta');
    campaign.set('utm_medium','paid_social');
    campaign.set('utm_campaign',label);
    campaign.set('utm_content',code);
  }
  const variant = campaign.get('utm_content') || 'organic';
  if (query.get('analytics') === 'off') campaign.set('analytics','off');
  const suffix = campaign.toString();
  document.querySelectorAll('[data-preview]').forEach(link => {link.href = '/preview?from=ebook' + (suffix ? '&'+suffix : '');});
  if (suffix) document.querySelectorAll('[data-home]').forEach(link => {link.href = '/?'+suffix;});
  document.querySelectorAll('[data-track]').forEach(link => {link.dataset.track += '_' + variant;});
  const recordVisit = () => {if (typeof window.track === 'function') window.track('ebook_landing_visit_' + variant);};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', recordVisit, {once:true});
  else recordVisit();
})();
