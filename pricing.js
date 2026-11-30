(() => {
  const pricing = window.SITE.websitePricing;
  const root = document.getElementById('pricing');
  if (!pricing || !root) return;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  root.querySelector('h2').textContent = pricing.title;
  root.querySelector('.pr-intro').textContent = pricing.intro;
  root.querySelector('.pr-note').textContent = pricing.note;
  root.querySelector('.pr-packages').innerHTML = pricing.packages.map(item => {
    const href = `https://t.me/${window.SITE.telegram}?text=${encodeURIComponent(item.message)}`;
    return `<article class="pr-package">
      <div class="pr-package-heading"><h3>${esc(item.title)}</h3><p class="pr-price"><span>от</span> ${esc(item.price.toLocaleString('ru-RU'))} <span>₽</span></p></div>
      <p class="pr-summary">${esc(item.summary)}</p>
      <p class="pr-scope">${esc(item.scope)}</p>
      <a class="pr-select" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(`Обсудить: ${item.title}`)}">Обсудить <span aria-hidden="true">↗</span></a>
    </article>`;
  }).join('');
  root.querySelector('.pr-terms-body').innerHTML = pricing.terms.map(term => `<div><h3>${esc(term.title)}</h3><p>${esc(term.text)}</p></div>`).join('');
})();
