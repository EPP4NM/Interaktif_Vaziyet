(function(ns){
  const { WORK_GROUPS, ALL_WORK_ITEMS } = ns;

  ns.renderSidePanel = function() {
    const { sideBody, asideEl } = ns.dom || {};
    const backdrop = document.getElementById('asideBackdrop');
    
    if (!sideBody) return;
    sideBody.innerHTML = '';

    if (!ns.state.sidePanelVisible) {
      if (asideEl) asideEl.classList.remove('visible');
      if (backdrop) backdrop.classList.remove('visible');
      return;
    }

    if (asideEl) asideEl.classList.add('visible');
    /* if (backdrop) backdrop.classList.add('visible');*/

    if (ns.state.showSummary) {
      ns.renderSummaryPanel();
      return;
    }

    if (!ns.state.selectedIds.size) return;

    const selectedArray = Array.from(ns.state.selectedIds);
    if (selectedArray.length > 1) {
      const sec = document.createElement('div');
      sec.className = 'side-section';
      const h = document.createElement('h3');
      h.textContent = `${selectedArray.length} blok seçili`;
      sec.appendChild(h);

      selectedArray.forEach(id => {
        const hs = ns.getHotspot(id);
        if (!hs) return;
        const item = document.createElement('div');
        item.className = 'hotspot-list-item';
        item.textContent = ns.buildHotspotLabel(hs);
        item.addEventListener('click', () => {
          ns.state.selectedIds = new Set([id]);
          ns.renderHotspots();
          ns.renderSidePanel();
        });
        sec.appendChild(item);
      });

      sideBody.appendChild(sec);
      return;
    }

    const id = selectedArray[0];
    const hs = ns.getHotspot(id);
    if (!hs) return;

    if (ns.state.mode === 'viewer') {
      const secView = document.createElement('div');
      secView.className = 'side-section';
      const h = document.createElement('h3');
      h.textContent = ns.buildHotspotLabel(hs);
      secView.appendChild(h);

      if (hs.description && hs.description.trim()) {
        const descP = document.createElement('p');
        descP.textContent = hs.description.trim();
        descP.style.fontSize = '12px';
        descP.style.marginBottom = '8px';
        secView.appendChild(descP);
      }

      if ((typeof hs.floorCount === 'number' && hs.floorCount > 0) || 
          (typeof hs.buildingType === 'string' && hs.buildingType.trim())) {
        const infoDiv = document.createElement('div');
        infoDiv.style.fontSize = '12px';
        infoDiv.style.marginBottom = '8px';
        infoDiv.style.padding = '6px 8px';
        infoDiv.style.background = '#111827';
        infoDiv.style.borderRadius = '4px';
        infoDiv.style.border = '1px solid #374151';

        if (typeof hs.buildingType === 'string' && hs.buildingType.trim()) {
          const typeRow = document.createElement('div');
          typeRow.style.marginBottom = '4px';
          const typeLabel = document.createElement('span');
          typeLabel.style.color = '#9ca3af';
          typeLabel.textContent = 'Bina Tipi: ';
          const typeValue = document.createElement('span');
          typeValue.style.color = '#e5e7eb';
          typeValue.style.fontWeight = '500';
          typeValue.textContent = hs.buildingType.trim();
          typeRow.appendChild(typeLabel);
          typeRow.appendChild(typeValue);
          infoDiv.appendChild(typeRow);
        }

        if (typeof hs.floorCount === 'number' && hs.floorCount > 0) {
          const floorRow = document.createElement('div');
          const floorLabel = document.createElement('span');
          floorLabel.style.color = '#9ca3af';
          floorLabel.textContent = 'Kat Sayısı: ';
          const floorValue = document.createElement('span');
          floorValue.style.color = '#e5e7eb';
          floorValue.style.fontWeight = '500';
          floorValue.textContent = hs.floorCount;
          floorRow.appendChild(floorLabel);
          floorRow.appendChild(floorValue);
          infoDiv.appendChild(floorRow);
        }

        secView.appendChild(infoDiv);
      }

      if (hs.detailImages && hs.detailImages.length > 0) {
        ns.renderCarousel(secView, hs.detailImages);
      }

      if (hs.works) {
        WORK_GROUPS.forEach(group => {
          let groupHasData = false;
          group.items.forEach(w => {
            const item = hs.works[w.id];
            if (item && item.status && item.status !== 'baslamadi') {
              groupHasData = true;
            }
          });

          if (!groupHasData) return;

          const gh = document.createElement('p');
          gh.style.fontWeight = '600';
          gh.style.fontSize = '12px';
          gh.style.margin = '8px 0 4px 0';
          gh.textContent = group.label;
          secView.appendChild(gh);

          group.items.forEach(w => {
            const item = hs.works[w.id];
            if (!item || !item.status || item.status === 'baslamadi') return;

            const pill = document.createElement('div');
            pill.className = 'status-pill';
            const statusClass = ns.workStatusClass(item.status);
            if (statusClass) pill.classList.add(statusClass);

            const indicator = document.createElement('div');
            indicator.className = 'indicator';
            indicator.textContent = ns.workStatusIcon(item.status);
            pill.appendChild(indicator);

            const infoWrapper = document.createElement('div');
            infoWrapper.className = 'info-wrapper';

            const topRow = document.createElement('div');
            topRow.className = 'top-row';

            const workLabel = document.createElement('span');
            workLabel.textContent = w.label;
            topRow.appendChild(workLabel);

            if (typeof item.workers === 'number' && item.workers > 0) {
              const separator = document.createElement('span');
              separator.className = 'separator';
              separator.textContent = '·';
              topRow.appendChild(separator);

              const workerCount = document.createElement('span');
              workerCount.textContent = `${item.workers} kişi`;
              topRow.appendChild(workerCount);
            }

            infoWrapper.appendChild(topRow);

            if (item.subcontractor && item.subcontractor.trim()) {
              const bottomRow = document.createElement('div');
              bottomRow.className = 'bottom-row';
              bottomRow.textContent = item.subcontractor.trim();
              infoWrapper.appendChild(bottomRow);
            }

            pill.appendChild(infoWrapper);
            secView.appendChild(pill);
          });
        });
      }

      sideBody.appendChild(secView);
      return;
    }

    const secEdit = document.createElement('div');
    secEdit.className = 'side-section';
    const h = document.createElement('h3');
    h.textContent = 'Blok Düzenle';
    secEdit.appendChild(h);

    const adaLabel = document.createElement('label');
    adaLabel.textContent = 'Ada';
    secEdit.appendChild(adaLabel);
    const adaInput = document.createElement('input');
    adaInput.type = 'text';
    adaInput.value = hs.ada || '';
    adaInput.addEventListener('input', () => {
      hs.ada = adaInput.value;
      ns.renderHotspots();
    });
    secEdit.appendChild(adaInput);

    const parselLabel = document.createElement('label');
    parselLabel.textContent = 'Parsel';
    parselLabel.style.marginTop = '8px';
    secEdit.appendChild(parselLabel);
    const parselInput = document.createElement('input');
    parselInput.type = 'text';
    parselInput.value = hs.parsel || '';
    parselInput.addEventListener('input', () => {
      hs.parsel = parselInput.value;
      ns.renderHotspots();
    });
    secEdit.appendChild(parselInput);

    const blokLabel = document.createElement('label');
    blokLabel.textContent = 'Blok';
    blokLabel.style.marginTop = '8px';
    secEdit.appendChild(blokLabel);
    const blokInput = document.createElement('input');
    blokInput.type = 'text';
    blokInput.value = hs.blok || '';
    blokInput.addEventListener('input', () => {
      hs.blok = blokInput.value;
      ns.renderHotspots();
    });
    secEdit.appendChild(blokInput);

    const descLabel = document.createElement('label');
    descLabel.textContent = 'Açıklama';
    descLabel.style.marginTop = '8px';
    secEdit.appendChild(descLabel);
    const descInput = document.createElement('textarea');
    descInput.value = hs.description || '';
    descInput.addEventListener('input', () => {
      hs.description = descInput.value;
    });
    secEdit.appendChild(descInput);

    const floorLabel = document.createElement('label');
    floorLabel.textContent = 'Kat sayısı';
    floorLabel.style.marginTop = '8px';
    secEdit.appendChild(floorLabel);
    const floorInput = document.createElement('input');
    floorInput.type = 'number';
    floorInput.min = '0';
    floorInput.value = typeof hs.floorCount === 'number' ? hs.floorCount : 0;
    floorInput.addEventListener('input', () => {
      const val = parseInt(floorInput.value, 10);
      hs.floorCount = isNaN(val) ? 0 : val;
    });
    secEdit.appendChild(floorInput);

    const buildingTypeLabel = document.createElement('label');
    buildingTypeLabel.textContent = 'Bina tipi';
    buildingTypeLabel.style.marginTop = '8px';
    secEdit.appendChild(buildingTypeLabel);
    const buildingTypeInput = document.createElement('input');
    buildingTypeInput.type = 'text';
    buildingTypeInput.value = typeof hs.buildingType === 'string' ? hs.buildingType : '';
    buildingTypeInput.addEventListener('input', () => {
      hs.buildingType = buildingTypeInput.value;
    });
    secEdit.appendChild(buildingTypeInput);

    const fillColorLabel = document.createElement('label');
    fillColorLabel.textContent = 'Dolgu rengi';
    fillColorLabel.style.marginTop = '8px';
    secEdit.appendChild(fillColorLabel);
    const colorRow = document.createElement('div');
    colorRow.className = 'inline-row';
    const fillColorInput = document.createElement('input');
    fillColorInput.type = 'color';
    fillColorInput.value = hs.fillColor || '#2563eb';
    fillColorInput.addEventListener('input', () => {
      hs.fillColor = fillColorInput.value;
      ns.renderHotspots();
    });
    colorRow.appendChild(fillColorInput);
    const fillOpacityInput = document.createElement('input');
    fillOpacityInput.type = 'range';
    fillOpacityInput.min = '0';
    fillOpacityInput.max = '1';
    fillOpacityInput.step = '0.01';
    fillOpacityInput.value = typeof hs.fillOpacity === 'number' ? hs.fillOpacity : 0.2;
    fillOpacityInput.addEventListener('input', () => {
      hs.fillOpacity = parseFloat(fillOpacityInput.value);
      ns.renderHotspots();
    });
    colorRow.appendChild(fillOpacityInput);
    const opacityLabel = document.createElement('span');
    opacityLabel.textContent = Math.round((typeof hs.fillOpacity === 'number' ? hs.fillOpacity : 0.2) * 100) + '%';
    fillOpacityInput.addEventListener('input', () => {
      opacityLabel.textContent = Math.round(parseFloat(fillOpacityInput.value) * 100) + '%';
    });
    colorRow.appendChild(opacityLabel);
    secEdit.appendChild(colorRow);

    const borderColorLabel = document.createElement('label');
    borderColorLabel.textContent = 'Kenarlık rengi';
    borderColorLabel.style.marginTop = '8px';
    secEdit.appendChild(borderColorLabel);
    const borderColorRow = document.createElement('div');
    borderColorRow.className = 'inline-row';
    const borderColorInput = document.createElement('input');
    borderColorInput.type = 'color';
    borderColorInput.value = hs.borderColor || hs.fillColor || '#60a5fa';
    borderColorInput.addEventListener('input', () => {
      hs.borderColor = borderColorInput.value;
      ns.renderHotspots();
    });
    borderColorRow.appendChild(borderColorInput);
    const borderOpacityInput = document.createElement('input');
    borderOpacityInput.type = 'range';
    borderOpacityInput.min = '0';
    borderOpacityInput.max = '1';
    borderOpacityInput.step = '0.01';
    borderOpacityInput.value = typeof hs.borderOpacity === 'number' ? hs.borderOpacity : 1;
    borderOpacityInput.addEventListener('input', () => {
      hs.borderOpacity = parseFloat(borderOpacityInput.value);
      ns.renderHotspots();
    });
    borderColorRow.appendChild(borderOpacityInput);
    const borderOpacityLabel = document.createElement('span');
    borderOpacityLabel.textContent = Math.round((typeof hs.borderOpacity === 'number' ? hs.borderOpacity : 1) * 100) + '%';
    borderOpacityInput.addEventListener('input', () => {
      borderOpacityLabel.textContent = Math.round(parseFloat(borderOpacityInput.value) * 100) + '%';
    });
    borderColorRow.appendChild(borderOpacityLabel);
    secEdit.appendChild(borderColorRow);

    const imagesHeader = document.createElement('h3');
    imagesHeader.textContent = 'Detay Görselleri';
    imagesHeader.style.marginTop = '8px';
    secEdit.appendChild(imagesHeader);

    if (!hs.detailImages) hs.detailImages = [];
    if (hs.detailImages.length === 0) {
      const hint = document.createElement('p');
      hint.className = 'hint';
      hint.textContent = 'Henüz detay görseli yok.';
      secEdit.appendChild(hint);
    } else {
      hs.detailImages.forEach((img, idx) => {
        const imgRow = document.createElement('div');
        imgRow.style.marginBottom = '8px';
        imgRow.style.padding = '4px';
        imgRow.style.borderRadius = '4px';
        imgRow.style.background = '#111827';

        const imgEl = document.createElement('img');
        imgEl.src = img.url;
        imgEl.className = 'thumb';
        imgEl.addEventListener('click', () => ns.openDetailImageModal(img.url));
        imgRow.appendChild(imgEl);

        const captionInput = document.createElement('input');
        captionInput.type = 'text';
        captionInput.placeholder = 'Görsel açıklaması (isteğe bağlı)';
        captionInput.value = img.caption || '';
        captionInput.addEventListener('input', () => {
          img.caption = captionInput.value;
        });
        imgRow.appendChild(captionInput);

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Sil';
        deleteBtn.className = 'danger';
        deleteBtn.addEventListener('click', () => {
          if (confirm('Bu görseli silmek istediğinize emin misiniz?')) {
            hs.detailImages.splice(idx, 1);
            ns.renderSidePanel();
          }
        });
        imgRow.appendChild(deleteBtn);

        secEdit.appendChild(imgRow);
      });
    }

    if (hs.detailImages.length < 4) {
      const addImgInput = document.createElement('input');
      addImgInput.type = 'file';
      addImgInput.accept = 'image/*';
      addImgInput.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          if (!hs.detailImages) hs.detailImages = [];
          hs.detailImages.push({ url: ev.target.result, caption: '' });
          ns.renderSidePanel();
        };
        reader.readAsDataURL(file);
      });
      secEdit.appendChild(addImgInput);
    } else {
      const hint = document.createElement('p');
      hint.className = 'hint';
      hint.textContent = 'Maksimum 4 görsel ekleyebilirsiniz.';
      secEdit.appendChild(hint);
    }

    const dailyHeader = document.createElement('h3');
    dailyHeader.textContent = 'Günlük Puantaj';
    dailyHeader.style.marginTop = '8px';
    secEdit.appendChild(dailyHeader);

    const dateLabel = document.createElement('label');
    dateLabel.textContent = 'Tarih seç:';
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = ns.state.selectedDate || new Date().toISOString().split('T')[0];
    dateInput.addEventListener('change', () => {
      ns.state.selectedDate = dateInput.value;
      ns.renderSidePanel();
    });
    secEdit.appendChild(dateLabel);
    secEdit.appendChild(dateInput);

    const selectedDate = ns.state.selectedDate || new Date().toISOString().split('T')[0];

    const dailyHint = document.createElement('p');
    dailyHint.className = 'hint';
    dailyHint.textContent = 'Seçili tarih için imalat durumlarını girin:';
    secEdit.appendChild(dailyHint);

    const secWorks = document.createElement('div');
    secWorks.className = 'side-section';

    WORK_GROUPS.forEach(group => {
      const gh = document.createElement('p');
      gh.style.fontWeight = '600';
      gh.style.fontSize = '12px';
      gh.style.margin = '6px 0 2px 0';
      gh.textContent = group.label;
      secWorks.appendChild(gh);

      group.items.forEach(w => {
        let record = hs.dailyRecords.find(r => r.date === selectedDate && r.workTypeId === w.id);
        if (!record) {
          record = { date: selectedDate, workTypeId: w.id, workers: 0, status: 'baslamadi' };
          hs.dailyRecords.push(record);
        }

        const item = hs.works[w.id] || { status: 'baslamadi', workers: 0, subcontractor: '' };
        hs.works[w.id] = item;

        const row = document.createElement('div');
        row.className = 'works-row';

        const title = document.createElement('div');
        title.className = 'works-row-title';
        title.textContent = w.label;
        row.appendChild(title);

        const controls = document.createElement('div');
        controls.className = 'works-row-controls';

        const select = document.createElement('select');
        ns.STATUS_OPTIONS.forEach(opt => {
          const o = document.createElement('option');
          o.value = opt.value;
          o.textContent = opt.label;
          select.appendChild(o);
        });
        select.value = record.status || 'baslamadi';
        select.addEventListener('change', () => {
          record.status = select.value;
          hs.works[w.id].status = select.value;
          ns.renderHotspots();
        });

        const workersInput = document.createElement('input');
        workersInput.type = 'number';
        workersInput.min = '0';
        workersInput.value =
          typeof record.workers === 'number' && !isNaN(record.workers) ? record.workers : 0;
        workersInput.addEventListener('input', () => {
          const val = parseInt(workersInput.value, 10);
          record.workers = isNaN(val) ? 0 : val;
          hs.works[w.id].workers = record.workers;
        });

        const workersLabel = document.createElement('span');
        workersLabel.textContent = 'kişi';

        controls.appendChild(select);
        controls.appendChild(workersInput);
        controls.appendChild(workersLabel);

        row.appendChild(controls);

        const subInput = document.createElement('input');
        subInput.type = 'text';
        subInput.placeholder = 'Alt yüklenici (isteğe bağlı)';
        subInput.value = item.subcontractor || '';
        subInput.addEventListener('input', () => {
          hs.works[w.id].subcontractor = subInput.value;
        });
        row.appendChild(subInput);

        secWorks.appendChild(row);
      });
    });

    secEdit.appendChild(secWorks);

    // SIFIRLAMA BUTONLARI
    const resetSection = document.createElement('div');
    resetSection.style.marginTop = '12px';
    resetSection.style.padding = '8px';
    resetSection.style.background = '#111827';
    resetSection.style.borderRadius = '4px';
    resetSection.style.border = '1px solid #374151';

    const resetTitle = document.createElement('div');
    resetTitle.style.fontSize = '11px';
    resetTitle.style.fontWeight = '600';
    resetTitle.style.marginBottom = '8px';
    resetTitle.style.color = '#9ca3af';
    resetTitle.textContent = 'HIZLI SIFIRLAMA';
    resetSection.appendChild(resetTitle);

    // Attribute sıfırla
    const resetAttrsBtn = document.createElement('button');
    resetAttrsBtn.textContent = 'Attribute Sıfırla';
    resetAttrsBtn.style.width = '100%';
    resetAttrsBtn.style.marginBottom = '4px';
    resetAttrsBtn.addEventListener('click', () => {
      if (!confirm('Ada, Parsel, Blok, Açıklama, Kat Sayısı, Bina Tipi ve Renkleri sıfırlamak istediğinize emin misiniz?')) return;
      
      hs.ada = '';
      hs.parsel = '';
      hs.blok = '';
      hs.description = '';
      hs.floorCount = 0;
      hs.buildingType = '';
      hs.fillColor = '#2563eb';
      hs.fillOpacity = 0.2;
      hs.borderColor = '#60a5fa';
      hs.borderOpacity = 1;
      
      ns.pushHistory('resetAttributes');
      ns.renderHotspots();
      ns.renderSidePanel();
    });
    resetSection.appendChild(resetAttrsBtn);

    // Görselleri sıfırla
    const resetImagesBtn = document.createElement('button');
    resetImagesBtn.textContent = 'Görselleri Sil';
    resetImagesBtn.style.width = '100%';
    resetImagesBtn.style.marginBottom = '4px';
    resetImagesBtn.addEventListener('click', () => {
      if (!confirm('Tüm detay görsellerini silmek istediğinize emin misiniz?')) return;
      
      hs.detailImages = [];
      
      ns.pushHistory('resetImages');
      ns.renderSidePanel();
    });
    resetSection.appendChild(resetImagesBtn);

    // İmalat durumlarını sıfırla
    const resetWorksBtn = document.createElement('button');
    resetWorksBtn.textContent = 'İmalat Durumlarını Sıfırla';
    resetWorksBtn.style.width = '100%';
    resetWorksBtn.style.marginBottom = '4px';
    resetWorksBtn.addEventListener('click', () => {
      if (!confirm('Tüm imalat durumlarını (günlük kayıtlar dahil) sıfırlamak istediğinize emin misiniz?')) return;
      
      ALL_WORK_ITEMS.forEach(w => {
        hs.works[w.id] = {
          status: 'baslamadi',
          workers: 0,
          subcontractor: ''
        };
      });
      hs.dailyRecords = [];
      
      ns.pushHistory('resetWorks');
      ns.renderHotspots();
      ns.renderSidePanel();
    });
    resetSection.appendChild(resetWorksBtn);

    // Sadece bugünkü puantajı sıfırla
    const resetTodayBtn = document.createElement('button');
    resetTodayBtn.textContent = 'Bugünkü Puantajı Sıfırla';
    resetTodayBtn.style.width = '100%';
    resetTodayBtn.addEventListener('click', () => {
      const selectedDate = ns.state.selectedDate || new Date().toISOString().split('T')[0];
      if (!confirm(`${selectedDate} tarihli puantajı sıfırlamak istediğinize emin misiniz?`)) return;
      
      hs.dailyRecords = hs.dailyRecords.filter(r => r.date !== selectedDate);
      
      ns.pushHistory('resetTodayPuantaj');
      ns.renderSidePanel();
    });
    resetSection.appendChild(resetTodayBtn);

    secEdit.appendChild(resetSection);

    const btnRow = document.createElement('div');
    btnRow.style.marginTop = '8px';
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Blok sil';
    delBtn.className = 'danger';
    delBtn.addEventListener('click', () => {
      if (!confirm('Seçili blok(lar) silinsin mi?')) return;
      const ids = Array.from(ns.state.selectedIds);
      ns.state.hotspots = ns.state.hotspots.filter(hh => !ids.includes(hh.id));
      ns.state.selectedIds.clear();
      ns.state.sidePanelVisible = false;
      ns.renderHotspots();
      ns.renderSidePanel();
    });
    btnRow.appendChild(delBtn);
    secEdit.appendChild(btnRow);

    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = 'Shift+klik: çoklu seçim · İçini sürükle: taşı · Köşeler: yeniden boyutlandır · Klavyede Delete: seçili blok sil · Ctrl+sürükle: blok kopyala.';
    secEdit.appendChild(hint);

    sideBody.appendChild(secEdit);
    
    if (typeof ns.updateWorkViewStats === 'function') {
      ns.updateWorkViewStats();
    }
  };
})(window.EPP = window.EPP || {});
