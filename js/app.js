/**
 * Prana Saarthi - Main Application Controller
 * High-performance 3D interaction surfaces, dual-tier Indian location engine, and 3D aerodynamic wind background.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Core Services
  const wind3D = new Wind3DEngine('wind-3d-canvas');
  const vaayu = new VaayuAI();
  const planner = new PranaPlanner();
  const iaqLab = new IAQHacksLab();
  const impactEngine = new ImpactEngine();
  const community = new CommunityShield();

  // Application State
  const state = {
    locationMode: 'delhi', // 'delhi' or 'states'
    selectedKey: 'anand_vihar',
    locationData: PRANA_DATA.delhiNCRLocalities['anand_vihar'],
    activeTab: 'tab-radar',
    hourlyChart: null,
    windMode: 'smog' // 'smog' or 'clean'
  };

  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Initialize Interactive 3D Card Surfaces & Parallax Tilt
  init3DCardTilt();

  // Initialize Event Listeners
  setupNavigation();
  setupLocationDualTier();
  setupWindToggle();
  setupSettingsModal();
  setupReportModal();
  setupPlannerUI();
  setupIAQUi();
  setupImpactUI();
  setupCommunityUI();
  setupVaayuChat();
  setupAudioAlarm();

  // Initial Data Render
  updateLocationView('delhi', 'anand_vihar');
  renderNASAPlants();
  renderRoutinePlanner();
  updateImpactMetrics();
  renderCommunityFeed();

  /* ======================================================== */
  /* FLUSH GROUNDED SURFACE - ANCHORED PANELS                 */
  /* ======================================================== */
  function init3DCardTilt() {
    // Keep cards solidly grounded & flush to the surface plane (no disorienting free-floating tilt)
    const cards = document.querySelectorAll('.card-3d-surface, .card-3d-interactive');
    cards.forEach(card => {
      card.style.transform = 'none';
    });
  }

  /* ======================================================== */
  /* 3D WIND SIMULATION CONTROLS                              */
  /* ======================================================== */
  function setupWindToggle() {
    const desktopBtn = document.getElementById('btn-desktop-wind-toggle');
    const mobileBtn = document.getElementById('btn-toggle-wind-mode');
    const label = document.getElementById('label-wind-mode');

    function toggleWind() {
      state.windMode = state.windMode === 'smog' ? 'clean' : 'smog';
      wind3D.setMode(state.windMode);
      if (label) {
        label.textContent = state.windMode === 'smog' ? '3D Wind: Smog Vector' : '3D Wind: Clean Stream';
      }
      desktopBtn?.classList.toggle('text-cyan-400', state.windMode === 'clean');
      mobileBtn?.classList.toggle('text-cyan-400', state.windMode === 'clean');
    }

    desktopBtn?.addEventListener('click', toggleWind);
    mobileBtn?.addEventListener('click', toggleWind);
  }

  /* ======================================================== */
  /* NAVIGATION & TABS                                        */
  /* ======================================================== */
  function setupNavigation() {
    const tabButtons = document.querySelectorAll('.nav-tab-btn');
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        switchTab(targetTab);
      });
    });

    document.getElementById('header-vaayu-btn')?.addEventListener('click', () => switchTab('tab-vaayu'));
    document.getElementById('chatbot-float-btn')?.addEventListener('click', () => switchTab('tab-vaayu'));
    document.getElementById('radar-quick-action-btn')?.addEventListener('click', () => switchTab('tab-planner'));
  }

  function switchTab(tabId) {
    state.activeTab = tabId;

    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });

    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === tabId);
      pane.classList.toggle('hidden', pane.id !== tabId);
    });

    if (tabId === 'tab-radar' && state.hourlyChart) {
      setTimeout(() => state.hourlyChart.resize(), 100);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ======================================================== */
  /* DUAL-TIER LOCATION SYSTEM (DELHI-NCR VS ALL STATES)      */
  /* ======================================================== */
  function setupLocationDualTier() {
    const pillDelhi = document.getElementById('pill-delhi-tab');
    const pillStates = document.getElementById('pill-states-tab');
    const delhiContainer = document.getElementById('delhi-locality-container');
    const statesContainer = document.getElementById('indian-states-container');
    const delhiSelect = document.getElementById('delhi-locality-selector');
    const statesSelect = document.getElementById('indian-states-selector');

    // Toggle Pills
    pillDelhi?.addEventListener('click', () => {
      state.locationMode = 'delhi';
      pillDelhi.classList.add('active');
      pillStates.classList.remove('active');
      delhiContainer.classList.remove('hidden');
      statesContainer.classList.add('hidden');
      statesContainer.classList.remove('flex');
      updateLocationView('delhi', delhiSelect.value);
    });

    pillStates?.addEventListener('click', () => {
      state.locationMode = 'states';
      pillStates.classList.add('active');
      pillDelhi.classList.remove('active');
      delhiContainer.classList.add('hidden');
      statesContainer.classList.remove('hidden');
      statesContainer.classList.add('flex');
      updateLocationView('states', statesSelect.value);
    });

    delhiSelect?.addEventListener('change', (e) => {
      updateLocationView('delhi', e.target.value);
    });

    statesSelect?.addEventListener('change', (e) => {
      updateLocationView('states', e.target.value);
    });
  }

  function updateLocationView(mode, key) {
    state.locationMode = mode;
    state.selectedKey = key;

    let locData = null;
    if (mode === 'delhi') {
      locData = PRANA_DATA.delhiNCRLocalities[key];
    } else {
      locData = PRANA_DATA.indianStates[key];
    }

    if (!locData) return;
    state.locationData = locData;

    // Header Pill
    const aqiVal = document.getElementById('header-aqi-val');
    const aqiStatus = document.getElementById('header-aqi-status');
    aqiVal.textContent = locData.baseAQI;
    aqiStatus.textContent = locData.warningLevel;

    // Title & Zone Badge
    const titleEl = document.getElementById('current-location-title');
    const zoneBadge = document.getElementById('locality-zone-badge');
    if (mode === 'delhi') {
      titleEl.textContent = `${locData.name}, ${locData.zone}`;
      zoneBadge.textContent = `${locData.zone.toUpperCase()} &bull; ${locData.inversionRisk.toUpperCase()} INVERSION`;
    } else {
      titleEl.textContent = `${locData.name} (${locData.type})`;
      zoneBadge.textContent = `${locData.capital.toUpperCase()} &bull; ${locData.warningLevel.toUpperCase()}`;
    }

    // Dynamic Famous Monument / Landmark Image Update (Replaces India Gate dynamically upon state/locality selection)
    const monumentImg = document.getElementById('location-monument-img');
    const monumentTag = document.getElementById('location-monument-tag');
    const monumentLabel = document.getElementById('location-monument-label');

    if (monumentImg) {
      const defaultImg = "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=700&q=80";
      const targetImg = locData.monumentImage || defaultImg;
      const targetName = locData.monumentName || (mode === 'states' ? `${locData.name} Monument` : "India Gate");

      monumentImg.style.opacity = '0.35';
      monumentImg.src = targetImg;
      monumentImg.alt = `${targetName} - ${locData.name}`;

      monumentImg.onload = () => { monumentImg.style.opacity = '1'; };
      monumentImg.onerror = () => {
        monumentImg.src = defaultImg;
        monumentImg.style.opacity = '1';
      };

      if (monumentTag) {
        monumentTag.textContent = targetName;
      }
      if (monumentLabel) {
        monumentLabel.textContent = `Monument: ${targetName}`;
      }
    }

    // Advisory
    document.getElementById('city-advisory-text').textContent = locData.advisory;

    // 3D Radial Dial
    const dialNum = document.getElementById('dial-aqi-number');
    const dialLabel = document.getElementById('dial-aqi-label');
    const dialPm = document.getElementById('dial-pm-dominant');
    const gaugeCircle = document.getElementById('aqi-gauge-circle');

    dialNum.textContent = locData.baseAQI;
    dialLabel.textContent = locData.warningLevel;
    dialPm.textContent = `${locData.dominantPollutant} Dominant`;

    // Offset (0-500 scale, circum = 565)
    const normalizedAQI = Math.min(500, Math.max(0, locData.baseAQI));
    const offset = 565 - (normalizedAQI / 500) * 565;
    gaugeCircle.style.strokeDashoffset = offset;

    // Gauge coloring
    if (locData.baseAQI > 400) {
      dialLabel.style.color = '#ef4444';
      gaugeCircle.setAttribute('stroke', '#ef4444');
    } else if (locData.baseAQI > 300) {
      dialLabel.style.color = '#f97316';
      gaugeCircle.setAttribute('stroke', '#f97316');
    } else if (locData.baseAQI > 200) {
      dialLabel.style.color = '#eab308';
      gaugeCircle.setAttribute('stroke', '#eab308');
    } else {
      dialLabel.style.color = '#10b981';
      gaugeCircle.setAttribute('stroke', '#10b981');
    }

    // Weather Metrics
    document.getElementById('weather-temp').textContent = locData.temperature;
    document.getElementById('weather-humidity').textContent = locData.humidity;
    document.getElementById('weather-wind').textContent = locData.windSpeed;

    // Micro-Pollutants
    document.getElementById('pollutant-pm25').textContent = locData.pm25;
    document.getElementById('pollutant-pm10').textContent = locData.pm10;
    document.getElementById('pollutant-no2').textContent = locData.no2;
    document.getElementById('pollutant-co').textContent = locData.co;

    // Timestamp
    const now = new Date();
    const tsEl = document.getElementById('aqi-timestamp');
    if (tsEl) {
      tsEl.textContent = `Live: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }

    // Inversion Chart
    renderHourlyChart(locData);

    // Refresh Planner
    renderRoutinePlanner();

    if (window.lucide) lucide.createIcons();
    init3DCardTilt();
  }

  function renderHourlyChart(locData) {
    const ctx = document.getElementById('hourly-aqi-chart')?.getContext('2d');
    if (!ctx) return;

    if (state.hourlyChart) {
      state.hourlyChart.destroy();
    }

    const hoursLabels = ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM', '12 AM', '2 AM', '4 AM'];
    
    const gradient = ctx.createLinearGradient(0, 0, 0, 160);
    gradient.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
    gradient.addColorStop(1, 'rgba(239, 68, 68, 0.0)');

    state.hourlyChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: hoursLabels,
        datasets: [{
          label: 'Hourly AQI (Particulate Haze)',
          data: locData.hourlyTrend,
          borderColor: '#ef4444',
          borderWidth: 2.2,
          backgroundColor: gradient,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#ef4444',
          pointRadius: 2.5,
          pointHoverRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0b1120',
            borderColor: '#334155',
            borderWidth: 1,
            titleColor: '#e2e8f0',
            bodyColor: '#38bdf8',
            callbacks: {
              label: (context) => ` AQI: ${context.parsed.y} (Smog Haze)`
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(15, 23, 42, 0.05)' },
            ticks: { color: '#64748b', font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(15, 23, 42, 0.05)' },
            ticks: { color: '#64748b', font: { size: 10 } }
          }
        }
      }
    });
  }

  /* ======================================================== */
  /* PRANA ROUTINE PLANNER                                    */
  /* ======================================================== */
  function setupPlannerUI() {
    document.getElementById('btn-generate-routine')?.addEventListener('click', renderRoutinePlanner);
    document.getElementById('btn-print-plan')?.addEventListener('click', () => window.print());
  }

  function renderRoutinePlanner() {
    const config = {
      city: state.locationData.name,
      aqi: state.locationData.baseAQI,
      hasInfant: document.getElementById('check-infant')?.checked,
      hasElderly: document.getElementById('check-elderly')?.checked,
      hasAsthmatic: document.getElementById('check-asthma')?.checked,
      commuteMode: document.getElementById('select-commute')?.value || 'metro',
      heatingMode: document.getElementById('select-heating')?.value || 'electric',
      workStyle: document.getElementById('select-workstyle')?.value || 'office'
    };

    const plan = planner.generateRoutine(config);
    const container = document.getElementById('planner-timeline-container');
    if (!container) return;

    container.innerHTML = '';

    plan.timeline.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = 'timeline-item';

      const actionsList = item.actions.map(a => `<li class="text-xs text-slate-600 leading-relaxed">${a}</li>`).join('');
      const isSevere = item.riskLevel === 'Severe';

      itemEl.innerHTML = `
        <div class="timeline-badge ${item.badgeColor}"></div>
        <div class="card-3d-interactive p-4 space-y-2.5 ${isSevere ? 'border-l-4 border-l-red-500' : ''}">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div class="flex items-center gap-2">
              ${isSevere ? '<span class="warning-beacon shrink-0"><span class="warning-beacon-ring"></span><span class="warning-beacon-dot"></span></span>' : ''}
              <span class="text-xs font-bold text-cyan-700 font-mono">${item.time} &bull; ${item.period}</span>
            </div>
            <span class="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${item.badgeColor === 'badge-severe' ? 'bg-red-50 border border-red-200 text-red-700' : item.badgeColor === 'badge-caution' ? 'bg-orange-50 border border-orange-200 text-orange-700' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'}">${item.riskLevel}</span>
          </div>
          <h4 class="text-sm font-bold text-slate-900">${item.headline}</h4>
          <ul class="space-y-1.5 list-disc pl-4">${actionsList}</ul>
          <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] gap-2 flex-wrap">
            <span class="text-emerald-700 font-medium flex items-center gap-1.5">
              <i data-lucide="leaf" class="w-3.5 h-3.5 shrink-0"></i>
              <span>${item.emissionTip}</span>
            </span>
            ${isSevere ? '<span class="hazard-chevron-strip text-[9px] py-0.5 px-2">INVERSION HAZARD</span>' : ''}
          </div>
        </div>
      `;
      container.appendChild(itemEl);
    });

    document.getElementById('metric-exposure-reduction').textContent = `${plan.metrics.exposureReductionPercent}%`;
    document.getElementById('bar-exposure-reduction').style.width = `${plan.metrics.exposureReductionPercent}%`;
    document.getElementById('metric-pm-avoided').textContent = plan.metrics.pm25AvoidedUg.toLocaleString();
    document.getElementById('metric-co2-saved').textContent = plan.metrics.co2SavedKg;

    if (window.lucide) lucide.createIcons();
    init3DCardTilt();
  }

  /* ======================================================== */
  /* INDOOR AIR QUALITY (IAQ) HACKS                           */
  /* ======================================================== */
  function setupIAQUi() {
    const inputs = ['room-length', 'room-width', 'room-height', 'filter-grade'];
    inputs.forEach(id => {
      document.getElementById(id)?.addEventListener('input', calculateDIYPurifier);
    });
    calculateDIYPurifier();
  }

  function calculateDIYPurifier() {
    const length = document.getElementById('room-length')?.value || 15;
    const width = document.getElementById('room-width')?.value || 12;
    const height = document.getElementById('room-height')?.value || 10;

    const perf = iaqLab.calculatePurifierPerformance(length, width, height);

    document.getElementById('diy-cadr').textContent = perf.cadr;
    document.getElementById('diy-ach').textContent = perf.ach;
    document.getElementById('diy-time-clean').textContent = perf.timeToCleanMin;

    const achStatus = document.getElementById('diy-ach-status');
    if (perf.ach >= 5.0) {
      achStatus.textContent = 'Superior protection (Cleans entire room air 5+ times/hr)';
      achStatus.className = 'text-[11px] text-emerald-400 font-semibold';
    } else if (perf.ach >= 3.0) {
      achStatus.textContent = 'Good protection (Meets minimum smog filtration targets)';
      achStatus.className = 'text-[11px] text-cyan-400 font-semibold';
    } else {
      achStatus.textContent = 'Consider 2 units or larger box fan for this room volume';
      achStatus.className = 'text-[11px] text-amber-400 font-semibold';
    }
  }

  function renderNASAPlants() {
    const grid = document.getElementById('nasa-plants-grid');
    if (!grid) return;

    grid.innerHTML = '';
    PRANA_DATA.indoorPlants.forEach(plant => {
      const card = document.createElement('div');
      card.className = 'card-3d-interactive p-3 space-y-2';
      card.innerHTML = `
        <div class="dashboard-photo-box h-28 mb-1.5 shadow-inner">
          <img src="${plant.image}" alt="${plant.name}" loading="lazy">
          <div class="photo-overlay-tag">
            <i data-lucide="${plant.icon}" class="w-3 h-3 text-emerald-400"></i>
            <span>${plant.efficiency} Detox</span>
          </div>
        </div>
        <div class="flex items-center justify-between gap-1">
          <div>
            <h5 class="text-xs font-bold text-slate-900">${plant.name}</h5>
            <span class="text-[10px] text-slate-500 block">${plant.hindiName}</span>
          </div>
          ${plant.o2Night ? '<span class="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold shrink-0">Night O2</span>' : ''}
        </div>
        <div class="text-[11px] text-slate-600 space-y-1">
          <p><strong class="text-slate-700">Removes:</strong> ${plant.removes.slice(0, 2).join(', ')}</p>
          <p><strong class="text-slate-700">Best for:</strong> ${plant.bestLocation}</p>
        </div>
      `;
      grid.appendChild(card);
    });

    if (window.lucide) lucide.createIcons();
    init3DCardTilt();
  }

  /* ======================================================== */
  /* DIRECT IMPACT ENGINE                                     */
  /* ======================================================== */
  function setupImpactUI() {
    const distanceSlider = document.getElementById('slider-commute-distance');
    distanceSlider?.addEventListener('input', (e) => {
      document.getElementById('label-commute-distance').textContent = `${e.target.value} km / day`;
      updateImpactMetrics();
    });

    const inputs = ['select-base-commute', 'select-alt-commute', 'check-has-purifier', 'check-has-seals'];
    inputs.forEach(id => {
      document.getElementById(id)?.addEventListener('change', updateImpactMetrics);
    });

    document.getElementById('btn-share-impact')?.addEventListener('click', shareImpactCard);
  }

  function updateImpactMetrics() {
    const choices = {
      commuteDistanceKm: parseFloat(document.getElementById('slider-commute-distance')?.value) || 20,
      baselineCommute: document.getElementById('select-base-commute')?.value || 'petrolCar',
      alternativeCommute: document.getElementById('select-alt-commute')?.value || 'metroTrain',
      usesAirPurifier: document.getElementById('check-has-purifier')?.checked,
      usesDoorSeals: document.getElementById('check-has-seals')?.checked,
      reportedBurnIncidents: 1
    };

    const impact = impactEngine.calculateMonthlyImpact(choices);

    document.getElementById('impact-co2-saved').textContent = impact.totalCo2SavedKg;
    document.getElementById('impact-trees').textContent = impact.treeEquivalents;
    document.getElementById('impact-pm-saved').textContent = impact.totalPm25SavedGrams;
    document.getElementById('impact-cigarettes').textContent = impact.cigaretteEquivalentsPrevented;
    document.getElementById('impact-money-saved').textContent = `₹${impact.totalMoneySavedINR.toLocaleString()}`;
  }

  function shareImpactCard() {
    const co2 = document.getElementById('impact-co2-saved')?.textContent || '98.5';
    const pm = document.getElementById('impact-pm-saved')?.textContent || '92.4';
    const text = `🌱 I reduced ${co2} kg CO2 and prevented ${pm}g of PM2.5 emissions this month using Prana Saarthi's winter smog defense hacks! Join me in taking low-emission action for clean air.`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert('Impact Card summary copied to clipboard! Share it with your housing society or friends.');
    } else {
      alert(text);
    }
  }

  /* ======================================================== */
  /* COMMUNITY SMOG SHIELD                                    */
  /* ======================================================== */
  function setupCommunityUI() {
    document.getElementById('btn-open-report-modal')?.addEventListener('click', () => {
      document.getElementById('modal-report-burn')?.classList.remove('hidden');
    });

    document.getElementById('close-report-btn')?.addEventListener('click', () => {
      document.getElementById('modal-report-burn')?.classList.add('hidden');
    });

    document.getElementById('form-report-incident')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const report = {
        type: document.getElementById('report-type').value,
        location: document.getElementById('report-location').value,
        severity: document.getElementById('report-severity').value,
        description: document.getElementById('report-desc').value
      };
      community.addReport(report);
      document.getElementById('modal-report-burn')?.classList.add('hidden');
      document.getElementById('form-report-incident')?.reset();
      renderCommunityFeed();
      alert('Incident successfully submitted to the Central Pollution Portal & Community Feed!');
    });

    document.getElementById('btn-post-carpool')?.addEventListener('click', () => {
      const route = prompt('Enter your Carpool Route (e.g. Anand Vihar ➔ Cyber City Gurugram):');
      if (!route) return;
      const time = prompt('Commute Time (e.g. 08:30 AM):', '08:30 AM');
      community.addCarpool({
        host: 'You (Verified Resident)',
        route,
        time,
        seatsAvailable: 2,
        vehicle: 'Clean Electric / CNG',
        airPurifier: true
      });
      renderCommunityFeed();
    });
  }

  function renderCommunityFeed() {
    const reportsContainer = document.getElementById('community-reports-list');
    if (reportsContainer) {
      reportsContainer.innerHTML = '';
      community.reports.forEach(rpt => {
        const item = document.createElement('div');
        item.className = 'card-3d-interactive p-3.5 space-y-1.5 border-l-2 ' + 
          (rpt.severity === 'Critical' ? 'border-l-red-500' : 'border-l-amber-500');
        item.innerHTML = `
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-900 font-mono">${rpt.id} &bull; ${rpt.type}</span>
            <span class="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">${rpt.timestamp}</span>
          </div>
          <div class="flex items-center gap-1.5 text-xs text-amber-700 font-medium">
            <i data-lucide="map-pin" class="w-3.5 h-3.5 shrink-0"></i>
            <span>${rpt.location}</span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">${rpt.description}</p>
          <div class="pt-1 flex items-center justify-between text-[11px]">
            <span class="text-emerald-700 font-semibold flex items-center gap-1">
              <i data-lucide="check" class="w-3.5 h-3.5"></i> ${rpt.status}
            </span>
          </div>
        `;
        reportsContainer.appendChild(item);
      });
    }

    const carpoolContainer = document.getElementById('community-carpool-list');
    if (carpoolContainer) {
      carpoolContainer.innerHTML = '';
      community.carpools.forEach(cp => {
        const item = document.createElement('div');
        item.className = 'card-3d-interactive p-3.5 space-y-1.5';
        item.innerHTML = `
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-cyan-800">${cp.host}</span>
            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">${cp.seatsAvailable} Seats Open</span>
          </div>
          <p class="text-xs font-semibold text-slate-900">${cp.route}</p>
          <div class="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Departure: ${cp.time}</span>
            <span class="text-cyan-700 font-mono text-[10px] font-semibold">${cp.airPurifierInside}</span>
          </div>
        `;
        carpoolContainer.appendChild(item);
      });
    }

    if (window.lucide) lucide.createIcons();
    init3DCardTilt();
  }

  /* ======================================================== */
  /* VAAYU GENAI CONVERSATIONAL CHATBOT                       */
  /* ======================================================== */
  function setupVaayuChat() {
    const form = document.getElementById('vaayu-chat-form');
    const input = document.getElementById('vaayu-user-input');
    const historyContainer = document.getElementById('vaayu-chat-history');

    document.querySelectorAll('.quick-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const query = chip.getAttribute('data-query');
        if (query) {
          input.value = query;
          form.dispatchEvent(new Event('submit'));
        }
      });
    });

    document.getElementById('btn-vaayu-clear')?.addEventListener('click', () => {
      historyContainer.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-sky-600 flex items-center justify-center text-slate-950 shrink-0 font-bold text-xs">V</div>
          <div class="chat-bubble-vaayu p-4 text-xs lg:text-sm space-y-2 max-w-2xl">
            <p class="font-semibold text-cyan-300">Namaste! Chat history cleared. How can I assist you with clean air and smog navigation?</p>
          </div>
        </div>
      `;
      vaayu.conversationHistory = [];
    });

    const speakBtn = document.getElementById('btn-vaayu-speak');
    speakBtn?.addEventListener('click', () => {
      const lastBotBubble = historyContainer.querySelector('.chat-bubble-vaayu:last-of-type');
      if (lastBotBubble) {
        const text = lastBotBubble.innerText;
        vaayu.speakText(text);
      }
    });

    window.updateAudioUI = (speaking) => {
      if (speakBtn) {
        speakBtn.classList.toggle('text-cyan-400', speaking);
      }
    };

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = input.value.trim();
      if (!message) return;

      input.value = '';
      appendMessage('user', message);

      const typingEl = document.createElement('div');
      typingEl.id = 'typing-indicator';
      typingEl.className = 'flex items-center gap-1.5 p-3 rounded-xl bg-white border border-slate-200 shadow-xs w-20';
      typingEl.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      `;
      historyContainer.appendChild(typingEl);
      historyContainer.scrollTop = historyContainer.scrollHeight;

      const currentContext = {
        city: state.locationData.name,
        aqi: state.locationData.baseAQI,
        warningLevel: state.locationData.warningLevel,
        pollutant: state.locationData.dominantPollutant,
        pm25: state.locationData.pm25,
        inversion: state.locationData.inversionRisk
      };

      try {
        const reply = await vaayu.sendMessage(message, currentContext);
        typingEl.remove();
        appendMessage('model', reply.text, reply.source);
      } catch (err) {
        typingEl.remove();
        appendMessage('model', `I encountered an unexpected issue: ${err.message}. Please try again.`);
      }
    });
  }

  function appendMessage(role, text, source) {
    const historyContainer = document.getElementById('vaayu-chat-history');
    if (!historyContainer) return;

    const wrapper = document.createElement('div');
    wrapper.className = `flex items-start gap-3 ${role === 'user' ? 'justify-end' : ''}`;

    if (role === 'user') {
      wrapper.innerHTML = `
        <div class="chat-bubble-user p-3.5 text-xs lg:text-sm max-w-xl">
          <p>${escapeHTML(text)}</p>
        </div>
        <div class="w-8 h-8 rounded-xl bg-slate-200 flex items-center justify-center text-slate-700 shrink-0 font-bold text-xs shadow-xs">U</div>
      `;
    } else {
      const parsedHTML = formatMarkdown(text);
      wrapper.innerHTML = `
        <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-sky-600 flex items-center justify-center text-white shrink-0 font-bold text-xs shadow-xs">V</div>
        <div class="chat-bubble-vaayu p-4 text-xs lg:text-sm space-y-2 max-w-2xl">
          ${parsedHTML}
        </div>
      `;
    }

    historyContainer.appendChild(wrapper);
    historyContainer.scrollTop = historyContainer.scrollHeight;
  }

  /* ======================================================== */
  /* SETTINGS & API KEY MODAL                                 */
  /* ======================================================== */
  function setupSettingsModal() {
    const modal = document.getElementById('modal-settings');
    const openBtn = document.getElementById('ai-settings-btn');
    const closeBtn = document.getElementById('close-settings-btn');
    const saveBtn = document.getElementById('btn-save-settings');
    const keyInput = document.getElementById('input-gemini-key');
    const modelSelect = document.getElementById('select-gemini-model');
    const engineBadge = document.getElementById('vaayu-engine-badge');

    if (vaayu.apiKey) {
      keyInput.value = vaayu.apiKey;
      if (engineBadge) {
        engineBadge.textContent = 'Gemini API Connected';
        engineBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono font-semibold';
      }
    }
    modelSelect.value = vaayu.model;

    openBtn?.addEventListener('click', () => modal.classList.remove('hidden'));
    closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));

    saveBtn?.addEventListener('click', () => {
      const key = keyInput.value.trim();
      const model = modelSelect.value;
      vaayu.setApiKey(key);
      vaayu.setModel(model);

      if (key) {
        if (engineBadge) {
          engineBadge.textContent = 'Gemini API Active';
          engineBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono font-semibold';
        }
      } else {
        if (engineBadge) {
          engineBadge.textContent = 'Autonomous Indian Engine';
          engineBadge.className = 'text-[10px] px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 font-mono font-semibold';
        }
      }

      modal.classList.add('hidden');
      alert('Preferences saved successfully!');
    });
  }

  function setupReportModal() {
    // Handled in setupCommunityUI
  }

  /* ======================================================== */
  /* EMERGENCY AUDIO WARNING CHIME                            */
  /* ======================================================== */
  function setupAudioAlarm() {
    const alarmBtn = document.getElementById('btn-sound-alarm');
    alarmBtn?.addEventListener('click', playEmergencyChime);
  }

  function playEmergencyChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const now = audioCtx.currentTime;

      // Two-tone warning alert chime (880Hz -> 587Hz -> 880Hz)
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(587.33, now + 0.16);
      osc.frequency.setValueAtTime(880, now + 0.32);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.55);

      const alarmBtn = document.getElementById('btn-sound-alarm');
      if (alarmBtn) {
        alarmBtn.classList.add('bg-red-300', 'text-red-950');
        setTimeout(() => {
          alarmBtn.classList.remove('bg-red-300', 'text-red-950');
        }, 550);
      }
    } catch (e) {
      console.log('Audio chime requires browser interaction');
    }
  }

  /* Helper Functions */
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  function formatMarkdown(text) {
    return text
      .replace(/^### (.*$)/gim, '<h4 class="font-bold text-cyan-800 text-sm mt-2 mb-1">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 class="font-bold text-slate-900 text-base mt-2 mb-1">$1</h3>')
      .replace(/^\> (.*$)/gim, '<blockquote class="border-l-2 border-cyan-500 pl-3 text-slate-700 italic my-1.5">$1</blockquote>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong class="text-slate-900 font-semibold">$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/^\s*[-*]\s+(.*$)/gim, '<li class="ml-4 list-disc text-slate-700">$1</li>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');
  }

});
