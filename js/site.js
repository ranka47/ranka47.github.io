/* The HTML is a complete, linked work history even when scripts are disabled. */
(() => {
  const work = document.getElementById('work');
  if (!work) return;
  const links = [...document.querySelectorAll('.milestones a')];
  const entries = links.map(link => document.getElementById(link.hash.slice(1)));
  const toggle = document.querySelector('.view-all');
  let current = entries[0];
  let expanded = false;

  function display(entry, all = false) {
    current = entry;
    expanded = all;
    entries.forEach((item, index) => {
      item.hidden = !all && item !== entry;
      if (!all && item === entry) links[index].setAttribute('aria-current', 'location');
      else links[index].removeAttribute('aria-current');
    });
    toggle.textContent = all ? 'Show only ' + entry.querySelector('h3').textContent : 'Show full history';
  }

  function fromLocation() {
    const target = document.getElementById(location.hash.slice(1));
    const entry = target?.closest('#work > article');
    if (entry) {
      display(entry);
      target.scrollIntoView({block: 'start', behavior: 'instant'});
    } else if (!target) display(entries[0]);
  }

  function choose(index, keyboard = false) {
    const entry = entries[index];
    display(entry);
    if (location.hash !== links[index].hash) history.pushState(null, '', links[index].hash);
    const top = work.getBoundingClientRect().top;
    if (keyboard && matchMedia('(max-width: 760px)').matches) {
      links[index].scrollIntoView({block: 'nearest'});
    } else if (top < 70 || top > innerHeight * .55) {
      work.scrollIntoView({block: 'start'});
    }
  }

  links.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      choose(index);
    });
    link.addEventListener('keydown', event => {
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: links.length - 1 }[event.key];
      if (!links[next]) return;
      event.preventDefault();
      links[next].focus({preventScroll: true});
      choose(next, true);
    });
  });

  toggle.addEventListener('click', () => {
    display(current, !expanded);
    (expanded ? work : current).scrollIntoView({block: 'start'});
  });
  toggle.hidden = false;
  display(current);
  fromLocation();
  window.addEventListener('hashchange', fromLocation);
})();
