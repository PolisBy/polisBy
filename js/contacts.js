document.addEventListener('DOMContentLoaded', async () => {
  const listContainer = document.getElementById('branches-list');
  const mapContainer = document.getElementById('yandex-map');
  if (!listContainer || !mapContainer) return;

  let branches = [];
  let myMap = null;
  const placemarks = {};

  try {
    const xml = await window.loadXML('data/branches.xml');
    branches = Array.from(xml.querySelectorAll('branch')).map((node) => ({
      id: node.getAttribute('id'),
      index: node.getAttribute('index'),
      city: node.getAttribute('city'),
      type: node.getAttribute('type'),
      name: node.querySelector('name')?.textContent || '',
      address: node.querySelector('address')?.textContent || '',
      phone: node.querySelector('phone')?.textContent || '',
      schedule: node.querySelector('schedule')?.textContent || '',
      lat: parseFloat(node.querySelector('lat')?.textContent || '53.9'),
      lon: parseFloat(node.querySelector('lon')?.textContent || '27.56')
    }));

    listContainer.innerHTML = branches.map((b, idx) => `
      <div class="branch-item ${idx === 0 ? 'is-active' : ''}" data-branch-id="${b.id}">
        <span class="branch-item__num">${b.index}</span>
        <div>
          <div class="branch-item__name">${b.name} (${b.city})</div>
          <div class="branch-item__meta">${b.address}<br>${b.phone} • ${b.schedule}</div>
        </div>
      </div>
    `).join('');

    listContainer.querySelectorAll('.branch-item').forEach((item) => {
      item.addEventListener('click', () => {
        const id = item.dataset.branchId;
        listContainer.querySelectorAll('.branch-item').forEach((el) => el.classList.remove('is-active'));
        item.classList.add('is-active');

        const selected = branches.find((b) => b.id === id);
        if (selected && myMap) {
          myMap.panTo([selected.lat, selected.lon], { flying: true }).then(() => {
            myMap.setZoom(14);
            if (placemarks[id]) placemarks[id].balloon.open();
          });
        }
      });
    });

    if (typeof ymaps !== 'undefined') {
      ymaps.ready(() => {
        myMap = new ymaps.Map('yandex-map', {
          center: [53.902, 27.555],
          zoom: 12,
          controls: ['zoomControl', 'fullscreenControl']
        });

        branches.forEach((b) => {
          const pm = new ymaps.Placemark(
            [b.lat, b.lon],
            {
              iconContent: b.index,
              balloonContentHeader: `${b.name} — ПолисБай`,
              balloonContentBody: `<strong>${b.type}</strong><br>${b.address}<br>Тел.: ${b.phone}<br>Режим: ${b.schedule}`,
              hintContent: `${b.name} (${b.city})`
            },
            {
              preset: 'islands#blueCircleIcon'
            }
          );
          placemarks[b.id] = pm;
          myMap.geoObjects.add(pm);
        });
      });
    } else {
      mapContainer.innerHTML = '<p style="padding: 24px; color: #6B7280;">Для отображения карты требуется подключение к сети Интернет.</p>';
    }
  } catch (err) {
    console.error(err);
    listContainer.innerHTML = '<p style="padding: 20px; color: #EF4444;">Ошибка загрузки списка филиалов из XML.</p>';
  }
});
