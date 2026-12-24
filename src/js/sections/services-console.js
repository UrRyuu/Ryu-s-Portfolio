/**
 * Services Live Spec Console: accessible tabs + 3 interactive frontend simulators.
 */
export function initServicesConsole() {
  const section = document.getElementById('services');
  if (!section) return;

  const tabs = Array.from(section.querySelectorAll('[role="tab"]'));
  const panels = Array.from(section.querySelectorAll('[role="tabpanel"]'));
  const consoleLabel = document.getElementById('specConsoleLabel');

  const activateTab = (index, focusTab = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
      if (active && consoleLabel) {
        consoleLabel.textContent = tab.dataset.consoleLabel || '';
      }
      if (active && focusTab) tab.focus();
    });

    panels.forEach((panel, i) => {
      const active = i === index;
      if (active) {
        panel.hidden = false;
        requestAnimationFrame(() => panel.classList.add('is-active'));
      } else {
        panel.classList.remove('is-active');
        panel.hidden = true;
      }
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(index, false));
    tab.addEventListener('keydown', (e) => {
      let next = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        activateTab(next, true);
      }
    });
  });

  // Simulator 01: Wireframe <-> Final UI toggle
  const uiStage = document.getElementById('uiSimStage');
  const uiModeBtns = Array.from(section.querySelectorAll('[data-ui-mode]'));
  uiModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.uiMode;
      uiModeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (uiStage) {
        uiStage.classList.toggle('is-wireframe', mode === 'wireframe');
        uiStage.classList.toggle('is-final', mode === 'final');
      }
    });
  });

  // Simulator 02: Responsive Viewport Switcher
  const vpFrame = document.getElementById('vpSimFrame');
  const vpMeta = document.getElementById('vpSimMeta');
  const vpBtns = Array.from(section.querySelectorAll('[data-vp]')).filter((el) => el.tagName === 'BUTTON');
  const vpLabels = {
    desktop: '1440 \u00d7 900',
    tablet: '768px \u00b7 2 COLS',
    mobile: '375px',
  };
  vpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const vp = btn.dataset.vp || 'desktop';
      vpBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (vpFrame) vpFrame.dataset.vp = vp;
      if (vpMeta) vpMeta.textContent = vpLabels[vp] || vpLabels.desktop;
    });
  });

  // Simulator 03: Interactive API Simulator (frontend mock)
  const endpointBtns = Array.from(section.querySelectorAll('[data-endpoint]'));
  const apiRunBtn = document.getElementById('apiRunBtn');
  const apiStatus = document.getElementById('apiStatus');
  const apiOutput = document.getElementById('apiOutput');
  let currentEndpoint = 'projects';
  let apiTimer = 0;

  const mockResponses = {
    projects: {
      label: 'GET /api/projects',
      ms: '38ms',
      text: `{
  "status": "ok",
  "count": 4,
  "data": [
    { "id": "01", "title": "Al Furqon Al Islami", "type": "web" },
    { "id": "02", "title": "Majalah Al Furqon", "type": "web" },
    { "id": "03", "title": "Validasi Dokumen", "type": "web" },
    { "id": "04", "title": "SiTatib Dashboard", "type": "ui" }
  ]
}`,
    },
    contact: {
      label: 'POST /api/contact',
      ms: '42ms',
      text: `{
  "status": "received",
  "message": "Inquiry queued for delivery",
  "ref": "mock-2026-01"
}`,
    },
  };

  endpointBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentEndpoint = btn.dataset.endpoint || 'projects';
      endpointBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      clearTimeout(apiTimer);
      if (apiRunBtn) apiRunBtn.disabled = false;
      if (apiStatus) {
        apiStatus.innerHTML = '<span class="api-status__badge is-idle">READY</span><span class="api-status__meta">Endpoint selected</span>';
      }
      if (apiOutput) {
        apiOutput.textContent = JSON.stringify(
          {
            endpoint: mockResponses[currentEndpoint].label,
            mode: 'mock',
            hint: 'Click RUN to execute',
          },
          null,
          2,
        );
      }
    });
  });

  if (apiRunBtn) {
    apiRunBtn.addEventListener('click', () => {
      const spec = mockResponses[currentEndpoint];
      clearTimeout(apiTimer);
      apiRunBtn.disabled = true;
      if (apiStatus) {
        apiStatus.innerHTML = '<span class="api-status__badge is-loading">SENDING...</span><span class="api-status__meta">mock request</span>';
      }
      apiTimer = setTimeout(() => {
        if (apiStatus) {
          apiStatus.innerHTML = `<span class="api-status__badge is-ok">200 OK</span><span class="api-status__meta">mock &middot; ${spec.ms}</span>`;
        }
        if (apiOutput) {
          apiOutput.textContent = spec.text;
        }
        apiRunBtn.disabled = false;
      }, 350);
    });
  }
}
