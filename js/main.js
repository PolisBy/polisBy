window.showToast = function (message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3500);
};

window.loadXML = async function (url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Ошибка загрузки XML: ${response.status}`);
  }
  const text = await response.text();
  return new DOMParser().parseFromString(text, 'application/xml');
};

document.addEventListener('DOMContentLoaded', () => {
  // 1. Мобильное бургер-меню
  const burgerBtn = document.getElementById('burger-btn');
  const mainNav = document.getElementById('main-nav');

  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener('click', () => {
      burgerBtn.classList.toggle('is-open');
      mainNav.classList.toggle('is-open');
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        burgerBtn.classList.remove('is-open');
        mainNav.classList.remove('is-open');
      });
    });
  }

  // 2. Модальное окно заявки
  const modal = document.getElementById('quote-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTypeSelect = document.getElementById('modal-type');

  window.openQuoteModal = function (presetProgram) {
    if (!modal) return;
    if (presetProgram && modalTypeSelect) {
      const option = Array.from(modalTypeSelect.options).find((opt) =>
        opt.textContent.toLowerCase().includes(presetProgram.toLowerCase())
      );
      if (option) modalTypeSelect.value = option.value;
    }
    modal.classList.add('is-open');
  };

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => window.openQuoteModal());
  });

  if (modalClose && modal) {
    modalClose.addEventListener('click', () => modal.classList.remove('is-open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('is-open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') modal.classList.remove('is-open');
    });
  }

  // 3. Обработка и валидация форм
  document.querySelectorAll('.js-lead-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = form.querySelector('input[name="name"]');
      const phoneInput = form.querySelector('input[name="phone"]');
      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';

      if (name.length < 2) {
        window.showToast('Пожалуйста, введите корректное имя.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 7) {
        window.showToast('Пожалуйста, укажите корректный номер телефона.');
        return;
      }

      const leads = JSON.parse(localStorage.getItem('polisby_leads') || '[]');
      leads.push({ name, phone, date: new Date().toISOString() });
      localStorage.setItem('polisby_leads', JSON.stringify(leads));

      form.reset();
      if (modal) modal.classList.remove('is-open');
      window.showToast(`Спасибо, ${name}! Заявка принята, специалист свяжется с вами в течение 15 минут.`);
    });
  });

  // 4. Мультиязычность RU / BY / EN через XML
  let translationsXml = null;
  const langButtons = document.querySelectorAll('.lang-switch__btn');

  async function applyLanguage(lang) {
    localStorage.setItem('polisby_lang', lang);
    langButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lang === lang);
    });

    try {
      if (!translationsXml) {
        translationsXml = await window.loadXML('data/translations.xml');
      }
      const items = translationsXml.querySelectorAll('item');
      const dict = {};
      items.forEach((item) => {
        const key = item.getAttribute('key');
        const node = item.querySelector(lang);
        if (key && node) {
          dict[key] = node.textContent;
        }
      });

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
          el.textContent = dict[key];
        }
      });

      document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
    } catch (err) {
      console.warn('Не удалось применить перевод из XML:', err);
    }
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  const savedLang = localStorage.getItem('polisby_lang') || 'ru';
  if (savedLang !== 'ru') {
    applyLanguage(savedLang);
  }
});
