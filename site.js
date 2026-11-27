
    (() => {
      const sidebar = document.querySelector('.sidebar');
      const videos = sidebar?.querySelector('.video-previews');
      const links = sidebar?.querySelector('.links');
      const main = document.querySelector('main');
      const footer = document.querySelector('.footer');
      if (!videos || !links || !main || !footer) return;
      const mobile = matchMedia('(max-width: 900px)');
      const placeSidebarLinks = () => {
        if (mobile.matches) {
          footer.before(links, videos);
        } else {
          sidebar.append(links, videos);
        }
      };
      mobile.addEventListener('change', placeSidebarLinks);
      placeSidebarLinks();
    })();

    (() => {
      const hero = document.querySelector('.mahalle-feature');
      const daylight = hero?.querySelector('.mahalle-daylight');
      const controls = hero?.querySelector('.hero-scenes');
      const motion = controls?.querySelector('.scene-motion');
      if (!daylight || !controls || !motion) return;

      const scenes = [...controls.querySelectorAll('[data-show-scene]')];
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      let autoplay = !reducedMotion.matches;
      let visible = true;
      let timer;

      const showScene = (scene) => {
        hero.dataset.scene = scene;
        scenes.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.showScene === scene)));
      };

      const updatePlayback = () => {
        clearTimeout(timer);
        const playing = autoplay && visible && !document.hidden && !reducedMotion.matches;
        hero.classList.toggle('is-playing', playing);
        motion.hidden = reducedMotion.matches;
        motion.dataset.playing = String(autoplay);
        const label = autoplay ? 'Pause scene animation' : 'Play scene animation';
        motion.setAttribute('aria-label', label);
        motion.title = label;
        if (playing) {
          timer = setTimeout(() => {
            showScene(hero.dataset.scene === 'night' ? 'day' : 'night');
            updatePlayback();
          }, 14000);
        }
      };

      // Keep the dusk cover usable when the second scene cannot load.
      daylight.decode().then(() => {
        scenes.forEach((button) => {
          button.addEventListener('click', () => {
            autoplay = false;
            showScene(button.dataset.showScene);
            updatePlayback();
          });
        });
        motion.addEventListener('click', () => {
          autoplay = !autoplay;
          updatePlayback();
        });
        document.addEventListener('visibilitychange', updatePlayback);
        reducedMotion.addEventListener('change', updatePlayback);

        const observer = new IntersectionObserver(([entry]) => {
          const inFrame = entry.intersectionRatio >= 0.15;
          if (visible === inFrame) return;
          visible = inFrame;
          updatePlayback();
        }, { threshold: 0.15 });
        observer.observe(hero);
        controls.hidden = false;
        hero.classList.add('has-scenes');
        updatePlayback();
      }).catch(() => {});
    })();

    (() => {
      const products = {
        cicho: {
          title: 'Cicho',
          icon: 'cicho.png',
          desc: 'For remote workers and digital nomads. Discover spots with reliable wifi, power outlets, and the right noise level within 5km of where you are.',
          meta: 'iOS app',
          action: 'View on App Store →',
          href: 'https://apps.apple.com/pl/app/cicho/id6765781671'
        },
        ozaio: {
          title: 'Ozaio',
          icon: 'ozaio.png',
          desc: 'Short pauses, a quiet inner garden, and a few daily things to track. Made for moments when you need a soft reset during the day.',
          meta: 'iOS app',
          action: 'View on App Store →',
          href: 'https://apps.apple.com/pl/app/ozaio/id6757318842'
        },
        neural: {
          title: 'Neural Blitz',
          icon: 'neural-blitz.png',
          desc: 'Quick logic, focus, math, word, grammar, recall, and decision games. Build your Neural Score, keep your streak alive, and climb the leaderboard.',
          meta: 'iOS game',
          action: 'View on App Store →',
          href: 'https://apps.apple.com/pl/app/neural-blitz/id6772118304'
        },
        simitci: {
          title: 'Simitci Simulation',
          icon: 'simitci-rush-small.png',
          desc: 'A mobile Istanbul shop simulator about serving customers, managing stock, setting prices, upgrading your stand, and surviving the daily rush.',
          meta: 'iOS game',
          action: 'Open on App Store →',
          href: 'https://apps.apple.com/pl/app/simit%C3%A7i-sim%C3%BClasyonu/id6777099985'
        },
        finance: {
          title: 'Tota Finance',
          icon: 'tota-finance.png',
          desc: 'A clean web dashboard for tracking personal spending, savings goals, and net worth over time. Built for makers who want clarity without spreadsheets.',
          meta: 'Web dashboard',
          action: 'Open Dashboard →',
          href: 'https://tota-finance.com'
        },
        flo: {
          title: 'Flo',
          icon: 'tota-finance.png',
          desc: 'A companion tool to Tota Finance. Currently in development and not publicly accessible yet.',
          meta: 'Private beta',
          action: 'In development',
          href: ''
        },
        fornow: {
          title: 'ForNow',
          icon: 'fornow-small.png',
          desc: 'A lightweight place to keep files, links, notes, and anything else you only need for now. Close at hand when you need it, out of the way when you do not.',
          meta: 'macOS tool',
          store: 'Mac App Store',
          action: 'Open on Mac App Store →',
          href: 'https://apps.apple.com/pl/app/fornow/id6784813371?mt=12'
        },
        perihelix: {
          title: 'Perihelix',
          icon: 'perihelix.svg',
          desc: 'A minimalist arcade game. Hold to pull inward, release to drift outward, dodge orbital hazards, and chase cleaner runs.',
          meta: 'iOS game',
          action: 'Open on App Store →',
          href: 'https://apps.apple.com/pl/app/perihelix/id6786785305'
        }
      };

      const studio = document.getElementById('product-studio');
      if (!studio) return;
      const detailPanel = studio.querySelector('.focus-panel');
      const productButtons = [...studio.querySelectorAll('button[data-product]')];
      const categoryButtons = [...studio.querySelectorAll('[data-category]')];
      const groups = [...studio.querySelectorAll('[data-product-group]')];
      const productRows = [...studio.querySelectorAll('.product-tab')];
      const lastSelected = new Map();
      const detailIcon = document.getElementById('detail-icon');
      const detailTitle = document.getElementById('detail-title');
      const detailDesc = document.getElementById('detail-desc');
      const detailMeta = document.getElementById('detail-meta');
      const detailAction = document.getElementById('detail-action');
      const viewButtons = [...studio.querySelectorAll('[data-view]')];
      const storeIcon = detailAction?.querySelector('svg');
      const storeCopy = detailAction?.querySelector('.app-store-copy');
      const storeLabel = storeCopy?.querySelector('strong');

      const setView = (view) => {
        viewButtons.forEach((button) => {
          const selected = button.dataset.view === view;
          button.classList.toggle('active', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
        studio.classList.toggle('wall', view === 'wall');
      };

      const selectProduct = (id) => {
        const product = products[id];
        const row = productRows.find((button) => button.dataset.product === id);
        const category = row?.closest('[data-product-group]')?.dataset.productGroup;
        if (!category || !product || !detailPanel || !detailIcon || !detailTitle || !detailDesc || !detailMeta || !detailAction || !storeLabel) return;

        lastSelected.set(category, id);
        groups.forEach((group) => { group.hidden = group.dataset.productGroup !== category; });
        categoryButtons.forEach((button) => {
          button.setAttribute('aria-pressed', String(button.dataset.category === category));
        });

        productButtons.forEach((button) => {
          const selected = button.dataset.product === id;
          button.classList.toggle('active', selected);
          button.setAttribute('aria-pressed', String(selected));
        });

        detailPanel.dataset.product = id;
        detailIcon.src = product.icon;
        detailIcon.alt = '';
        detailTitle.textContent = product.title;
        detailDesc.textContent = product.desc;
        detailMeta.textContent = product.meta;

        const productUrl = product.href ? new URL(product.href) : null;
        const isAppStore = productUrl?.origin === 'https://apps.apple.com';
        const hasPublicLink = isAppStore || productUrl?.origin === 'https://tota-finance.com';
        detailAction.classList.toggle('app-store-badge', isAppStore);
        if (isAppStore) {
          const storeName = product.store || 'App Store';
          storeLabel.textContent = storeName;
          detailAction.replaceChildren(storeIcon, storeCopy);
          detailAction.setAttribute('aria-label', `Download ${product.title} on the ${storeName}`);
        } else {
          detailAction.textContent = product.action;
          detailAction.removeAttribute('aria-label');
        }
        detailAction.hidden = !hasPublicLink;
        if (hasPublicLink) {
          detailAction.href = productUrl.href;
          detailAction.setAttribute('target', '_blank');
          detailAction.setAttribute('rel', 'noopener');
        } else {
          detailAction.removeAttribute('href');
          detailAction.removeAttribute('target');
          detailAction.removeAttribute('rel');
        }
      };

      categoryButtons.forEach((button) => {
        button.addEventListener('click', () => {
          const category = button.dataset.category;
          const first = groups.find((group) => group.dataset.productGroup === category)?.querySelector('.product-tab');
          selectProduct(lastSelected.get(category) || first?.dataset.product);
        });
      });

      productButtons.forEach((button) => {
        button.addEventListener('click', () => {
          const fromGallery = studio.classList.contains('wall');
          selectProduct(button.dataset.product);
          setView('focus');
          const bounds = detailPanel?.getBoundingClientRect();
          if (bounds && (fromGallery || bounds.top < 0 || bounds.bottom > window.innerHeight)) {
            detailPanel.focus({ preventScroll: true });
            detailPanel.scrollIntoView({ block: 'nearest' });
          }
        });
      });

      viewButtons.forEach((button) => {
        button.addEventListener('click', () => {
          setView(button.dataset.view);
        });
      });

      setView('focus');
      selectProduct(studio.dataset.featuredProduct);
    })();

    (async () => {
      try {
        const res = await fetch('/latest-update.json', { cache: 'no-cache', redirect: 'error' });
        if (!res.ok) return;
        const update = await res.json();

        const card = document.getElementById('latest-x-card');
        const label = document.getElementById('latest-x-label');
        const title = document.getElementById('latest-x-title');
        const copy = document.getElementById('latest-x-copy');
        const cta = document.getElementById('latest-x-cta');
        if (!card || !label || !title || !copy || !cta) return;

        const safeUrl = typeof update.url === 'string' &&
          /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+(\/status\/[0-9]+)?\/?([?#][^\s<>"']*)?$/.test(update.url)
            ? update.url
            : null;
        if (!safeUrl) return;

        card.href = safeUrl;
        if (typeof update.label === 'string' && update.label.trim()) label.textContent = update.label.trim();
        if (typeof update.title === 'string' && update.title.trim()) title.textContent = update.title.trim();
        if (typeof update.text === 'string' && update.text.trim()) copy.textContent = update.text.trim();
        if (typeof update.cta === 'string' && update.cta.trim()) cta.textContent = update.cta.trim();
      } catch (e) { /* keep static latest update fallback */ }
    })();

    // The static channel link stays usable if the feed is unavailable.
    (async () => {
      const renderVideo = ({ videoId, title, link }) => {
        const card    = document.getElementById('yt-card');
        const thumb   = document.getElementById('yt-thumb');
        const statusEl = document.getElementById('yt-status');
        const titleEl = document.getElementById('yt-title');
        if (!card || !thumb || !statusEl || !titleEl) return;

        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        img.addEventListener('error', () => img.remove(), { once: true });
        img.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
        thumb.prepend(img);
        card.href = link;
        statusEl.textContent = 'Latest video';
        titleEl.textContent = title;
      };

      try {
        const res = await fetch('/youtube-feed.xml', { cache: 'no-cache', redirect: 'error' });
        if (!res.ok) return;
        const xml = await res.text();
        const doc = new DOMParser().parseFromString(xml, 'text/xml');
        if (doc.querySelector('parsererror')) return;

        const minDate = new Date('2026-05-01');
        for (const entry of doc.querySelectorAll('entry')) {
          const videoId = entry.querySelector('id')?.textContent.match(/^yt:video:([A-Za-z0-9_-]{11})$/)?.[1];
          const title = entry.querySelector('title')?.textContent.trim();
          const publishedAt = new Date(entry.querySelector('published')?.textContent || '');
          if (!videoId || !title || !(publishedAt >= minDate)) continue;
          if (/(canlı\s*yayın[ıi]?|live\s*stream)$/i.test(title)) continue;

          const shortsUrl = `https://www.youtube.com/shorts/${videoId}`;
          const sourceUrl = entry.querySelector('link[rel="alternate"]')?.getAttribute('href');
          const link = sourceUrl === shortsUrl ? shortsUrl : `https://www.youtube.com/watch?v=${videoId}`;
          renderVideo({ videoId, title, link });
          break;
        }
      } catch (e) { /* keep the static channel link */ }
    })();
