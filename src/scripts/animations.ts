const initMobileMenu = () => {
  const toggleBtn = document.getElementById('toggle-menu');
  const mainMenu = document.getElementById('main-menu');
  if (!toggleBtn || !mainMenu) return;

  if (toggleBtn.dataset.bound === 'true') return;
  toggleBtn.dataset.bound = 'true';

  toggleBtn.addEventListener('click', () => {
    const isOpen = mainMenu.classList.toggle('show');
    toggleBtn.classList.toggle('is-active', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
};

const initCodeCopyButtons = () => {
  const pres = document.querySelectorAll<HTMLPreElement>('.article-content pre');
  pres.forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-block-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    pre.parentNode?.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-code-btn';
    btn.textContent = '复制';
    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = '已复制';
        window.setTimeout(() => {
          btn.textContent = '复制';
        }, 1600);
      } catch {
        btn.textContent = '复制失败';
      }
    });

    wrapper.appendChild(btn);
  });
};

const initTocHighlight = () => {
  const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  if (tocLinks.length === 0) return;

  const headingPairs = tocLinks
    .map((link) => {
      const slug = link.dataset.tocLink;
      const heading = slug ? document.getElementById(slug) : null;
      return heading ? { link, heading } : null;
    })
    .filter((item): item is { link: HTMLAnchorElement; heading: HTMLElement } => item !== null);

  if (headingPairs.length === 0) return;

  const setActive = (activeSlug: string) => {
    tocLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.tocLink === activeSlug);
    });
  };

  setActive(headingPairs[0].heading.id);

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length > 0) {
        setActive(visible[0].target.id);
      }
    },
    { rootMargin: '-24px 0px -70% 0px', threshold: 0 }
  );

  headingPairs.forEach(({ heading }) => observer.observe(heading));
};

const initStackUI = () => {
  initMobileMenu();
  initCodeCopyButtons();
  initTocHighlight();
};

initStackUI();
document.addEventListener('astro:after-swap', initStackUI);
