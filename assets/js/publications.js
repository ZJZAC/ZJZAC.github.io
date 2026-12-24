/* Research-area filter and collapsible years on the publication list. */
{
  const groups = [...document.querySelectorAll('.pub-year-group')];
  const buttons = [...document.querySelectorAll('.pub-filter button')];
  // Counts come from the page itself, so adding a paper needs no other edit.
  buttons.forEach(b => {
    const key = b.dataset.f;
    b.querySelector('span').textContent = document.querySelectorAll(key === 'all' ? '.pub-item' : `.pub-item[data-area="${key}"]`).length;
  });
  groups.forEach(g => { g.querySelector('.pub-count').textContent = g.querySelectorAll('.pub-item').length; });
  const startOpen = groups.map(g => g.open);
  const apply = key => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === key));
    groups.forEach((g, i) => {
      let shown = 0;
      g.querySelectorAll('.pub-item').forEach(el => {
        el.hidden = key !== 'all' && el.dataset.area !== key;
        if (!el.hidden) shown++;
      });
      g.hidden = !shown;
      g.querySelector('.pub-count').textContent = shown;
      g.open = key === 'all' ? startOpen[i] : true;
    });
  };
  const route = () => {
    const name = location.hash.slice(1);
    const btn = buttons.find(b => b.dataset.f === name);
    if (btn) { apply(name); btn.parentElement.scrollLeft = btn.offsetLeft - 20; return; }
    const el = name.startsWith('pub-') && document.getElementById(name);
    if (!el) return;
    apply('all');
    el.closest('details').open = true;
    document.querySelectorAll('.is-target').forEach(x => x.classList.remove('is-target'));
    el.classList.add('is-target');
    el.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  buttons.forEach(b => b.addEventListener('click', () => {
    apply(b.dataset.f);
    history.replaceState(null, '', '#' + b.dataset.f);
  }));
  addEventListener('hashchange', route);
  route();
}
