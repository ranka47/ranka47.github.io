/* Progressive enhancement: all stories and native disclosures work without JS. */
(() => {
  const tools = document.querySelector('.work-tools');
  if (!tools) return;
  const stories = [...document.querySelectorAll('[data-company]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.querySelector('#work-count');
  const expand = document.querySelector('#expand-projects');
  const journey = document.querySelector('#experience');
  const events = [...journey.querySelectorAll('.journey-event')];
  const journeyNav = document.createElement('div');
  journeyNav.className = 'journey-nav';
  journeyNav.setAttribute('role', 'group');
  journeyNav.setAttribute('aria-label', 'Choose a work or education milestone');
  const stopNames = ['IIT Guwahati', 'Flipkart', 'Samsung', 'University of Toronto', 'Phenomic AI', 'Huawei', 'Bing Multimedia', 'Shopify'];
  const stops = events.map((event, index) => {
    const stop = document.createElement('button');
    stop.type = 'button';
    stop.className = 'journey-stop';
    stop.dataset.kind = event.classList.contains('education-event') ? 'education' : 'work';
    stop.setAttribute('aria-controls', event.id);
    const year = document.createElement('span');
    year.textContent = event.querySelector('.journey-date').textContent.match(/\d{4}/)[0];
    const name = document.createElement('strong');
    name.textContent = stopNames[index];
    stop.append(year, name);
    journeyNav.append(stop);
    // Native details remain the no-script fallback; enhanced chapters are plain panels.
    const chapter = event.querySelector('details');
    const panel = document.createElement('article');
    panel.className = 'journey-chapter';
    const heading = document.createElement('header');
    heading.className = 'journey-heading';
    const summary = chapter.querySelector('summary');
    while (summary.firstChild) heading.append(summary.firstChild);
    panel.append(heading, chapter.querySelector('.detail-body'));
    chapter.replaceWith(panel);
    stop.addEventListener('click', () => selectJourney(event.id));
    return stop;
  });
  function selectJourney(id) {
    events.forEach((event, index) => {
      const selected = event.id === id;
      event.hidden = !selected;
      stops[index].setAttribute('aria-pressed', String(selected));
    });
  }
  journey.querySelector('.journey-timeline').before(journeyNav);
  const guidance = document.createElement('p');
  guidance.className = 'journey-guidance';
  guidance.textContent = 'Select a year · Scroll sideways for more milestones';
  journeyNav.after(guidance);
  journey.classList.add('compact-journey');
  selectJourney(events[events.length - 1].id);
  journeyNav.scrollLeft = journeyNav.scrollWidth;
  const visibleDetails = () => stories.filter(story => !story.hidden)
    .flatMap(story => [...story.querySelectorAll('details')]);
  function updateExpandLabel() {
    expand.textContent = visibleDetails().every(detail => detail.open)
      ? 'Collapse all details' : 'Expand all details';
  }
  function filterStories(company) {
    for (const story of stories) story.hidden = company !== 'all' && story.dataset.company !== company;
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === company));
    const visible = stories.filter(story => !story.hidden).length;
    count.textContent = `${visible} project ${visible === 1 ? 'story' : 'stories'}`;
    updateExpandLabel();
  }
  function revealDestination(hash) {
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    const story = target.closest('[data-company]');
    if (story?.hidden) filterStories('all');
    if (target.classList.contains('journey-event')) selectJourney(target.id);
  }
  for (const button of filters) button.addEventListener('click', () => filterStories(button.dataset.filter));
  expand.addEventListener('click', () => {
    const details = visibleDetails();
    const open = !details.every(detail => detail.open);
    for (const detail of details) detail.open = open;
    updateExpandLabel();
  });
  for (const detail of document.querySelectorAll('.project-detail')) detail.addEventListener('toggle', updateExpandLabel);
  // Reveal hidden destinations before the browser performs its native anchor jump.
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    const url = new URL(anchor.href);
    if (url.origin === location.origin && url.pathname === location.pathname) revealDestination(url.hash);
  });
  window.addEventListener('hashchange', () => revealDestination(location.hash));
  revealDestination(location.hash);
  tools.hidden = false;
})();
