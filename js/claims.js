$(function () {
  const $accordion = $('#faq-accordion');
  if ($accordion.length) {
    $accordion.accordion({
      heightStyle: 'content',
      collapsible: true,
      active: 0
    });
  }

  const situations = {
    auto: {
      title: 'ДТП / Авто',
      text: 'Не перемещайте транспортное средство до приезда ГАИ или составления европротокола (при ущербе до 800 евро и согласии обоих водителей). Сделайте фото повреждений и свяжитесь с нами.'
    },
    health: {
      title: 'Здоровье / ДМС',
      text: 'При остром недомогании обратитесь в ближайшую клинику из списка партнёров или позвоните на горячую линию — врач-координатор запишет вас на приём без очереди.'
    },
    property: {
      title: 'Имущество / Залив или пожар',
      text: 'Перекройте воду или обесточьте помещение, вызовите аварийную службу (ЖЭС / МЧС 101) для составления акта осмотра и сделайте детальные фотографии повреждений до начала ремонта.'
    },
    travel: {
      title: 'Поездки за границу',
      text: 'До визита к зарубежному врачу свяжитесь с сервисным центром ассистанса по номеру в вашем электронном полисе. Оператор организует медицинскую помощь без вашей оплаты на месте.'
    }
  };

  $('#situation-tabs .tab-btn').on('click', function () {
    const key = $(this).data('situation');
    $('#situation-tabs .tab-btn').removeClass('is-active');
    $(this).addClass('is-active');

    if (situations[key]) {
      $('#situation-title').text(situations[key].title);
      $('#situation-text').text(situations[key].text);
    }
  });
});
