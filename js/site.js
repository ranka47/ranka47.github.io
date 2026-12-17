/* Content is authored in HTML; this script selects one detailed chapter at a time. */
(() => {
  const journey = document.querySelector('#experience');
  if (!journey) return;
  const events = [...journey.querySelectorAll('.journey-event')];
  const controls = journey.querySelector('.journey-controls');
  const steps = [...controls.querySelectorAll('button')];
  let currentIndex = -1;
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
    heading.append(event.querySelector('.journey-date'));
    panel.append(heading, chapter.querySelector('.detail-body')); chapter.replaceWith(panel);
    stop.addEventListener('click', () => selectChapter(event.id));
    stop.addEventListener('keydown', e => {
      const destination = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: events.length - 1}[e.key];
      if (!events[destination]) return;
      e.preventDefault();
      selectChapter(events[destination].id);
      stops[destination].focus({preventScroll: true});
    });
    return stop;
  });
  function selectChapter(id) {
    const selectedIndex = events.findIndex(event => event.id === id);
    if (selectedIndex < 0) return;
    currentIndex = selectedIndex;
    steps.forEach(step => {
      step.disabled = !events[currentIndex + Number(step.dataset.step)];
    });
    events.forEach((event, index) => {
      event.hidden = index !== selectedIndex;
      stops[index].setAttribute('aria-pressed', String(index === selectedIndex));
    });
    alignSelectedStop();
  }
  function alignSelectedStop() {
    const stop = stops.find(button => button.getAttribute('aria-pressed') === 'true');
    if (!stop) return;
    const buttonBox = stop.getBoundingClientRect();
    const axisBox = axis.getBoundingClientRect();
    if (buttonBox.left < axisBox.left || buttonBox.right > axisBox.right) {
      axis.scrollLeft += buttonBox.left - axisBox.left - (axis.clientWidth - buttonBox.width) / 2;
    }
  }
  steps.forEach(step => step.addEventListener('click', () => {
    const next = events[currentIndex + Number(step.dataset.step)];
    if (next) selectChapter(next.id);
  }));
  controls.hidden = false;
  journey.querySelector('.journey-timeline').before(axis);
  journey.classList.add('compact-journey');
  selectChapter('shopify');
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(alignSelectedStop).observe(axis);
  function revealDestination(hash) {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    const event = target?.closest('.journey-event');
    if (event) selectChapter(event.id);
    const details = target?.querySelector(':scope > details.project-detail');
    if (details) details.open = true;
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
