document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('programs-container');
  if (!container) return;

  let programsData = [];
  let currentAudience = 'private';
  let currentCategory = 'all';

  function getIconSvg(iconName) {
    const icons = {
      car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
      'shield-heart': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9-9a5.5 5.5 0 0 1 9-6 5.5 5.5 0 0 1 9 6c-2 4.5-9 9-9 9z"/></svg>',
      home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V21H3V10.5z"/><path d="M9 21v-6h6v6"/></svg>',
      globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
      shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
    };
    return icons[iconName] || icons.shield;
  }

  function renderPrograms() {
    const lang = localStorage.getItem('polisby_lang') || 'ru';
    const filtered = programsData.filter((item) => {
      const matchAudience = item.audience === currentAudience;
      const matchCategory = currentCategory === 'all' || item.category === currentCategory;
      return matchAudience && matchCategory;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<p style="grid-column: 1 / -1; color: #6B7280;">В выбранной категории программы отсутствуют.</p>';
      return;
    }

    container.innerHTML = filtered.map((item) => {
      const title = lang === 'by' ? item.titleBy : lang === 'en' ? item.titleEn : item.title;
      const featuresHtml = item.features.map((f) => `<li>${f}</li>`).join('');
      return `
        <article class="program-card">
          <div class="program-card__media">
            <img src="${item.image}" alt="${title}">
            <div class="program-card__badge" aria-hidden="true">${getIconSvg(item.icon)}</div>
          </div>
          <div class="program-card__body">
            <div class="program-card__head">
              <h3 class="program-card__title">${title}</h3>
              <span class="program-card__index">${item.index}</span>
            </div>
            <p class="program-card__desc">${item.desc}</p>
            <ul class="program-card__list">${featuresHtml}</ul>
            <div class="program-card__footer">
              <span class="program-card__price">от ${item.priceFrom} ${item.unit}</span>
              <div class="program-card__btns">
                <a href="calculator.html?program=${item.id}" class="btn btn--primary btn--sm">Рассчитать</a>
                <button type="button" class="btn btn--outline-dark btn--sm js-program-more" data-title="${title}">Подробнее</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    container.querySelectorAll('.js-program-more').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.openQuoteModal) window.openQuoteModal(btn.dataset.title);
      });
    });
  }

  try {
    const xml = await window.loadXML('data/programs.xml');
    programsData = Array.from(xml.querySelectorAll('program')).map((node) => ({
      id: node.getAttribute('id'),
      index: node.getAttribute('index'),
      category: node.getAttribute('category'),
      audience: node.getAttribute('audience'),
      title: node.querySelector('title')?.textContent || '',
      titleBy: node.querySelector('title_by')?.textContent || '',
      titleEn: node.querySelector('title_en')?.textContent || '',
      desc: node.querySelector('short_desc')?.textContent || '',
      priceFrom: node.querySelector('price_from')?.textContent || '',
      unit: node.querySelector('unit')?.textContent || 'BYN',
      image: node.querySelector('image')?.textContent || '',
      icon: node.querySelector('icon')?.textContent || 'shield',
      features: Array.from(node.querySelectorAll('features > feature')).map((f) => f.textContent)
    }));

    renderPrograms();
  } catch (err) {
    console.error(err);
    container.innerHTML = '<p style="color: #EF4444;">Ошибка загрузки каталога из XML. Запустите сайт через локальный сервер (npx live-server).</p>';
  }

  document.querySelectorAll('.audience-switch__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.audience-switch__btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentAudience = btn.dataset.audience;
      renderPrograms();
    });
  });

  document.querySelectorAll('.filters-bar__tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filters-bar__tabs .tab-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentCategory = btn.dataset.category;
      renderPrograms();
    });
  });

  document.addEventListener('languageChanged', renderPrograms);
});
