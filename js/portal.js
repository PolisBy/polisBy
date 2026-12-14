document.addEventListener('DOMContentLoaded', async () => {
  // 1. ЛИЧНЫЙ КАБИНЕТ (cabinet.html)
  const cabinetTabs = document.querySelectorAll('.js-cabinet-tab');
  if (cabinetTabs.length) {
    cabinetTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        cabinetTabs.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const target = btn.dataset.tab;
        document.querySelectorAll('.js-cabinet-pane').forEach((pane) => {
          pane.style.display = pane.id === target ? 'block' : 'none';
        });
      });
    });

    // Подгрузка заявок и последнего расчёта из localStorage
    const ordersBody = document.getElementById('cabinet-orders-body');
    if (ordersBody) {
      const rows = [];
      const lastCalc = JSON.parse(localStorage.getItem('polisby_last_calc') || 'null');
      if (lastCalc) {
        rows.push(`
          <tr>
            <td>Онлайн-расчёт (${lastCalc.program})</td>
            <td>${lastCalc.startDate || '—'}</td>
            <td><strong>${lastCalc.total}</strong></td>
            <td><span class="status-badge status-badge--active">Оформляется</span></td>
          </tr>
        `);
      }
      const leads = JSON.parse(localStorage.getItem('polisby_leads') || '[]');
      leads.slice(-5).reverse().forEach((lead) => {
        const d = lead.date ? lead.date.slice(0, 10) : 'Сегодня';
        rows.push(`
          <tr>
            <td>Заявка на консультацию (${lead.name})</td>
            <td>${d}</td>
            <td>${lead.phone}</td>
            <td><span class="status-badge status-badge--active">Принята</span></td>
          </tr>
        `);
      });

      if (rows.length) {
        ordersBody.innerHTML = rows.join('');
      }
    }
  }

  // 2. ПРОВЕРКА ПОЛИСА (verify.html)
  const verifyForm = document.getElementById('verify-form');
  if (verifyForm) {
    const input = document.getElementById('verify-input');
    const resultBox = document.getElementById('verify-result');
    let policies = [];

    try {
      const xml = await window.loadXML('data/policies.xml');
      policies = Array.from(xml.querySelectorAll('policy')).map((node) => ({
        number: node.getAttribute('number'),
        status: node.getAttribute('status'),
        program: node.querySelector('program')?.textContent || '',
        holder: node.querySelector('holder')?.textContent || '',
        validFrom: node.querySelector('valid_from')?.textContent || '',
        validTo: node.querySelector('valid_to')?.textContent || '',
        coverage: node.querySelector('coverage')?.textContent || '',
        city: node.querySelector('city')?.textContent || ''
      }));
    } catch (err) {
      console.error('Ошибка загрузки policies.xml:', err);
    }

    function runVerify(query) {
      const clean = query.trim().toUpperCase();
      const found = policies.find((p) => p.number.toUpperCase() === clean);
      resultBox.classList.add('is-visible');

      if (!found) {
        resultBox.innerHTML = `
          <span class="status-badge status-badge--expired">Полис не найден</span>
          <h3 style="margin-top: 12px; font-size: 20px;">Договор с номером «${clean}» не обнаружен в базе</h3>
          <p style="margin-top: 8px; color: #6B7280;">Проверьте правильность ввода серии и номера (например, BY-2026-84920) или обратитесь на горячую линию +375 (17) 300-45-67.</p>
        `;
        return;
      }

      const isActive = found.status === 'active';
      resultBox.innerHTML = `
        <span class="status-badge ${isActive ? 'status-badge--active' : 'status-badge--expired'}">
          ${isActive ? 'Полис действителен' : 'Срок действия истёк'}
        </span>
        <h3 style="margin-top: 12px; font-size: 22px;">${found.program}</h3>
        <div class="policy-card__meta" style="margin-bottom: 0;">
          <div><span>Номер полиса</span><strong>${found.number}</strong></div>
          <div><span>Страхователь</span><strong>${found.holder}</strong></div>
          <div><span>Период действия</span><strong>${found.validFrom} — ${found.validTo}</strong></div>
          <div><span>Страховая сумма</span><strong>${found.coverage} (${found.city})</strong></div>
        </div>
      `;
    }

    verifyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.trim()) runVerify(input.value);
    });

    document.querySelectorAll('.sample-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        input.value = chip.dataset.sample;
        runVerify(chip.dataset.sample);
      });
    });
  }

  // 3. НОВОСТИ И АКЦИИ (news.html)
  const newsContainer = document.getElementById('news-container');
  const newsFeatured = document.getElementById('news-featured');
  if (newsContainer) {
    let newsList = [];
    let currentNewsCat = 'all';

    try {
      const xml = await window.loadXML('data/news.xml');
      newsList = Array.from(xml.querySelectorAll('item')).map((node) => ({
        id: node.getAttribute('id'),
        category: node.getAttribute('category'),
        featured: node.getAttribute('featured') === 'true',
        catLabel: node.querySelector('category_label')?.textContent || '',
        date: node.querySelector('date')?.textContent || '',
        title: node.querySelector('title')?.textContent || '',
        excerpt: node.querySelector('excerpt')?.textContent || '',
        image: node.querySelector('image')?.textContent || ''
      }));

      const topItem = newsList.find((n) => n.featured) || newsList[0];
      if (newsFeatured && topItem) {
        newsFeatured.innerHTML = `
          <img src="${topItem.image}" alt="${topItem.title}" class="news-featured__img">
          <div class="news-featured__body">
            <span class="eyebrow eyebrow--light">${topItem.catLabel} • ${topItem.date}</span>
            <h2 class="section-title" style="margin-bottom: 14px;">${topItem.title}</h2>
            <p style="color: #B0B5BD; margin-bottom: 24px;">${topItem.excerpt}</p>
            <a href="calculator.html?program=kasko" class="btn btn--primary">ВОСПОЛЬЗОВАТЬСЯ</a>
          </div>
        `;
      }

      const renderNews = () => {
        const list = newsList.filter((n) => !n.featured && (currentNewsCat === 'all' || n.category === currentNewsCat));
        newsContainer.innerHTML = list.map((item) => `
          <article class="program-card">
            <div class="program-card__media">
              <img src="${item.image}" alt="${item.title}">
            </div>
            <div class="program-card__body">
              <div class="program-card__head">
                <span class="program-card__index">${item.catLabel}</span>
                <span style="font-size: 12px; color: #6B7280;">${item.date}</span>
              </div>
              <h3 class="program-card__title" style="margin-bottom: 10px;">${item.title}</h3>
              <p class="program-card__desc">${item.excerpt}</p>
            </div>
          </article>
        `).join('');
      };

      renderNews();

      document.querySelectorAll('#news-tabs .tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#news-tabs .tab-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          currentNewsCat = btn.dataset.cat;
          renderNews();
        });
      });
    } catch (err) {
      console.error('Ошибка загрузки news.xml:', err);
    }
  }

  // 4. ПРАВИЛА И ДОКУМЕНТЫ (documents.html)
  const docSearch = document.getElementById('doc-search');
  const docRows = document.querySelectorAll('.doc-row');
  if (docRows.length) {
    let docCat = 'all';

    function filterDocs() {
      const q = docSearch ? docSearch.value.trim().toLowerCase() : '';
      docRows.forEach((row) => {
        const matchCat = docCat === 'all' || row.dataset.cat === docCat;
        const matchQuery = !q || row.textContent.toLowerCase().includes(q);
        row.style.display = matchCat && matchQuery ? 'flex' : 'none';
      });
    }

    if (docSearch) docSearch.addEventListener('input', filterDocs);
    document.querySelectorAll('#doc-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#doc-tabs .tab-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        docCat = btn.dataset.cat;
        filterDocs();
      });
    });

    document.querySelectorAll('.js-doc-open').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.showToast(`Открыт документ: «${btn.dataset.doc}» (редакция 2026 г.).`);
      });
    });
  }
});
