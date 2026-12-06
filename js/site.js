/* Content is authored in HTML; this script selects one detailed chapter at a time. */
(() => {
  const journey = document.querySelector('#experience');
  if (!journey) return;
  const events = [...journey.querySelectorAll('.journey-event')];
  const controls = journey.querySelector('.chapter-tools');
  const status = journey.querySelector('#chapter-status');
  const expand = journey.querySelector('#expand-projects');
  const axis = document.createElement('div');
  axis.className = 'journey-nav';
  axis.setAttribute('role', 'group');
  axis.setAttribute('aria-label', 'Choose a work or education chapter');
  const names = ['IIT Guwahati', 'Flipkart', 'Samsung', 'University of Toronto', 'Phenomic AI', 'Huawei', 'Bing Multimedia', 'Shopify'];
  const stops = events.map((event, index) => {
    const stop = document.createElement('button');
    stop.type = 'button'; stop.className = 'journey-stop';
    stop.dataset.kind = event.classList.contains('education-event') ? 'education' : 'work';
    stop.setAttribute('aria-controls', event.id);
    const year = document.createElement('span');
    year.textContent = event.querySelector('.journey-date').textContent.match(/\d{4}/)[0];
    const name = document.createElement('strong'); name.textContent = names[index];
    stop.append(year, name); axis.append(stop);
    const chapter = event.querySelector('details.journey-chapter');
    const panel = document.createElement('article'); panel.className = 'journey-chapter';
    const heading = document.createElement('header'); heading.className = 'journey-heading';
    const summary = chapter.querySelector('summary');
    while (summary.firstChild) heading.append(summary.firstChild);
    panel.append(heading, chapter.querySelector('.detail-body')); chapter.replaceWith(panel);
    stop.addEventListener('click', () => selectChapter(event.id));
    return stop;
  });
  function selectedDetails() {
    return [...journey.querySelectorAll('.journey-event:not([hidden]) .project-detail')];
  }
  function updateControls() {
    const details = selectedDetails();
    expand.hidden = details.length === 0;
    expand.textContent = details.length && details.every(d => d.open) ? 'Collapse project details' : 'Expand project details';
  }
  function selectChapter(id) {
    const selectedIndex = events.findIndex(event => event.id === id);
    if (selectedIndex < 0) return;
    events.forEach((event, index) => {
      event.hidden = index !== selectedIndex;
      stops[index].setAttribute('aria-pressed', String(index === selectedIndex));
    });
    const selected = events[selectedIndex];
    const total = selected.querySelectorAll('.chapter-project').length;
    status.textContent = names[selectedIndex] + (total ? ` · ${total} project ${total === 1 ? 'story' : 'stories'}` : ' · ' + selected.querySelector('.journey-kind').textContent);
    updateControls();
    alignSelectedStop();
  }
  function alignSelectedStop() {
    const stop = stops.find(button => button.getAttribute('aria-pressed') === 'true');
    if (!stop) return;
    const buttonBox = stop.getBoundingClientRect();
    const axisBox = axis.getBoundingClientRect();
    if (buttonBox.left < axisBox.left) axis.scrollLeft += buttonBox.left - axisBox.left;
    else if (buttonBox.right > axisBox.right) axis.scrollLeft += buttonBox.right - axisBox.right;
  }
  controls.before(axis);
  journey.classList.add('compact-journey');
  controls.hidden = false;
  selectChapter('shopify');
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(alignSelectedStop).observe(axis);
  expand.addEventListener('click', () => {
    const details = selectedDetails();
    const open = !details.every(detail => detail.open);
    details.forEach(detail => { detail.open = open; });
    updateControls();
  });
  journey.querySelectorAll('.project-detail').forEach(detail => detail.addEventListener('toggle', updateControls));
  function revealDestination(hash) {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    const event = target?.closest('.journey-event');
    if (event) selectChapter(event.id);
  }
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    const url = new URL(anchor.href);
    if (url.origin === location.origin && url.pathname === location.pathname) revealDestination(url.hash);
  });
  window.addEventListener('hashchange', () => revealDestination(location.hash));
  revealDestination(location.hash);
})();
