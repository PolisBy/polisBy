$(function () {
  const $programSelect = $('#calc-program');
  if (!$programSelect.length) return;

  let currentAmount = 50000;
  let termFactor = 1;
  let termLabel = '1 год';

  // Подставляем программу, если перешли с ?program=...
  const urlParams = new URLSearchParams(window.location.search);
  const presetId = urlParams.get('program');
  if (presetId && $programSelect.find(`option[value="${presetId}"]`).length) {
    $programSelect.val(presetId);
  }

  function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function recalculate() {
    const rate = parseFloat($programSelect.find(':selected').data('rate')) || 0.02;
    const basePrice = Math.round(currentAmount * rate * termFactor);

    let optionsPrice = 0;
    $('.js-calc-option:checked').each(function () {
      optionsPrice += parseInt($(this).val(), 10) || 0;
    });

    const discount = Math.round((basePrice + optionsPrice) * 0.15);
    const total = Math.max(15, basePrice + optionsPrice - discount);

    $('#summary-base').text(`${formatNumber(basePrice)} BYN`);
    $('#summary-options').text(`${formatNumber(optionsPrice)} BYN`);
    $('#summary-discount').text(`−${formatNumber(discount)} BYN`);
    $('#summary-term').text(termLabel);
    $('#calc-total').text(formatNumber(total));
  }

  // Ползунок jQuery UI Slider
  $('#amount-slider').slider({
    range: 'min',
    value: currentAmount,
    min: 10000,
    max: 100000,
    step: 5000,
    slide: function (event, ui) {
      currentAmount = ui.value;
      $('#amount-display').text(`${formatNumber(currentAmount)} BYN`);
      recalculate();
    }
  });

  // Календарь jQuery UI Datepicker
  $.datepicker.regional['ru'] = {
    closeText: 'Закрыть',
    prevText: '←',
    nextText: '→',
    currentText: 'Сегодня',
    monthNames: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
    monthNamesShort: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
    dayNamesMin: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    firstDay: 1,
    dateFormat: 'dd.mm.yy'
  };
  $.datepicker.setDefaults($.datepicker.regional['ru']);

  $('#calc-date').datepicker({
    minDate: 0
  }).datepicker('setDate', '+1d');

  // События формы
  $programSelect.on('change', recalculate);
  $('.js-calc-option').on('change', recalculate);

  $('#term-pills .term-pills__btn').on('click', function () {
    $('#term-pills .term-pills__btn').removeClass('is-active');
    $(this).addClass('is-active');
    termFactor = parseFloat($(this).data('term')) || 1;
    termLabel = $(this).data('label') || '1 год';
    recalculate();
  });

  $('#calc-order-form').on('submit', function (e) {
    e.preventDefault();
    const name = $('#calc-name').val().trim();
    const phone = $('#calc-phone').val().trim();
    if (name.length < 2 || phone.replace(/\D/g, '').length < 7) {
      window.showToast('Укажите корректное имя и номер телефона.');
      return;
    }

    const order = {
      program: $programSelect.find(':selected').text(),
      amount: currentAmount,
      term: termLabel,
      startDate: $('#calc-date').val(),
      total: $('#calc-total').text() + ' BYN',
      client: name
    };
    localStorage.setItem('polisby_last_calc', JSON.stringify(order));
    this.reset();
    window.showToast(`Полис «${order.program}» (${order.total}) оформлен в заявку на имя ${name}!`);
  });

  recalculate();
});
