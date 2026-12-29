(function () {
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');

  if (navToggle && siteNav) {
    navToggle.classList.add('nav-ready');
    siteNav.classList.add('nav-ready');
    const closeNav = () => {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    const dismissOutside = (event) => {
      if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
    };
    document.addEventListener('click', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    window.matchMedia('(max-width: 760px)').addEventListener('change', closeNav);
    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteNav.classList.contains('open')) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  const year = document.querySelector('[data-current-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  document.querySelectorAll('img[data-fallback-src]').forEach((img) => {
    const useFallback = () => {
      const fallback = img.getAttribute('data-fallback-src');
      if (!fallback || img.src.endsWith(fallback)) return;
      img.src = fallback;
      img.removeAttribute('data-fallback-src');
    };

    img.addEventListener('error', useFallback, { once: true });
    if (img.complete && img.naturalWidth === 0) useFallback();
  });

  const buttons = document.querySelectorAll('[data-filter]');
  const items = document.querySelectorAll('[data-topic]');

  const gallery = document.querySelector('.group-photo-gallery[data-gallery-source]');
  const lightbox = document.querySelector('.photo-lightbox');

  if (gallery && lightbox) {
    const lightboxImage = lightbox.querySelector('img');
    const closeButton = lightbox.querySelector('.photo-lightbox-close');

    const bindPhoto = (link) => {
      link.addEventListener('click', (event) => {
        const source = link.getAttribute('data-full-image') || link.getAttribute('href');
        if (!source || !lightboxImage || !lightbox.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        lightboxImage.alt = link.querySelector('img').alt;
        lightboxImage.src = source;
        lightbox.showModal();
      });
    };

    gallery.querySelectorAll('.group-photo-thumb').forEach(bindPhoto);

    const source = gallery.getAttribute('data-gallery-source');
    if (source) {
      fetch(source)
        .then((response) => response.ok ? response.json() : [])
        .then((photos) => {
          if (!Array.isArray(photos) || photos.length === 0) return;
          const captions = new Map(Array.from(gallery.querySelectorAll('a'), (link) => [
            link.getAttribute('href'), link.querySelector('img').alt
          ]));
          const fragment = document.createDocumentFragment();
          photos.forEach((photo, index) => {
            if (!photo || !photo.src) return;
            const link = document.createElement('a');
            link.className = 'group-photo-thumb';
            link.href = photo.src;
            link.setAttribute('data-full-image', photo.src);

            const img = document.createElement('img');
            img.src = photo.thumb || photo.src;
            img.alt = captions.get(photo.src) || photo.alt || `Tang Lab group photo ${index + 1}`;
            img.loading = 'lazy';

            link.appendChild(img);
            fragment.appendChild(link);
            bindPhoto(link);
          });
          if (fragment.childElementCount && !gallery.contains(document.activeElement)) {
            gallery.replaceChildren(fragment);
          }
        })
        .catch(() => {});
    }

    if (closeButton) closeButton.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('close', () => {
      if (lightboxImage) lightboxImage.removeAttribute('src');
    });
  }

  const filters = document.querySelector('.filter-bar');
  const status = document.getElementById('filter-status');
  const updateCount = () => {
    const count = Array.from(items).filter((item) => !item.hidden).length;
    if (status) status.textContent = count + (count === 1 ? ' publication' : ' publications');
  };
  if (filters) {
    filters.hidden = false;
    updateCount();
  }
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.getAttribute('data-filter');

      buttons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });

      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');

      items.forEach((item) => {
        const topics = (item.getAttribute('data-topic') || '').split(' ');
        item.hidden = filter !== 'all' && !topics.includes(filter);
      });
      updateCount();
    });
  });
})();

(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      field.setCustomValidity(field.value && !field.value.trim() ? 'Please enter more than spaces.' : '');
      document.getElementById('contact-status').textContent = '';
    });
  });
  const submit = form.querySelector('button[type="submit"]');
  if (submit) submit.disabled = false;
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const clean = (key) => String(fields.get(key) || '').trim();
    const subject = clean('subject').replace(/[\r\n]+/g, ' ');
    const body = ['Name: ' + clean('name'), 'Email: ' + clean('email'), '', clean('message')].join('\r\n');
    const target = 'mailto:' + form.dataset.recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    document.getElementById('contact-status').textContent = 'No message has been sent yet.';
    window.location.href = target;
  });
})();
