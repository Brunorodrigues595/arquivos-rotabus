/* =====================================================
   ROTABUS - APLICAÇÃO PRINCIPAL
   Carrega os dados de rotabus-horarios.json
===================================================== */
const DATA_URL = "./rotabus-horarios.json";
const app = document.getElementById("app");
const LEAFLET_CSS =
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS =
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
let linhas = [];
const page = document.body.dataset.page || "home";

/* PROTEÇÃO DE TEXTO HTML */
const escapeHTML = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

/* FORMATAÇÃO DE DATA */
function formatDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return "Não informada";
  }
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

/* DADOS DAS LINHAS */
function getDirections(line) {
  return line?.horarios?.timetable?.directions ?? [];
}
function getAllDepartures(line) {
  return getDirections(line).reduce((total, direction) =>
    total + (direction.services ?? []).reduce((sum, service) =>
      sum + (service.departures ?? []).length, 0), 0);
}

/* CARTÃO DE CADA LINHA */
function lineCard(line) {
  const directions = getDirections(line);
  return `
    <article class="line-card">
      <div class="line-card-top">
        <span class="line-number">
          ${escapeHTML(line.linha)}
        </span>
        <span class="muted small">
          ${directions.length} sentido(s)
        </span>
      </div>
      <h3>
        Linha ${escapeHTML(line.linha)} — ${escapeHTML(line.nome)}
      </h3>
      <p>
        ${getAllDepartures(line)} partida(s) cadrastradas
      </p>
      <a class="text-link"
         href="horarios.html?linha=${encodeURIComponent(line.linha)}">
        Consultar horários →
      </a>
    </article>
  `;
}

/* CABEÇALHO DAS PÁGINAS */
function pageHeading(eyebrow, title, description) {
  return `
    <section class="page-heading">
      <div class="container">
        <span class="eyebrow">
          ${escapeHTML(eyebrow)}
        </span>
        <h1>${escapeHTML(title)}</h1>
        <p>${escapeHTML(description)}</p>
      </div>
    </section>
  `;
}

/* ERRO AO CARREGAR JSON */
function showLoadError(error) {
  app.innerHTML = `
    <section class="container section-space">
      <div class="alert alert-error">
        <strong>Não foi possível carregar os dados.</strong>
        <p>${escapeHTML(error.message)}</p>
        <p>
          Confirme se o arquivo
          <code>rotabus-horarios.json</code>
          está na mesma pasta dos arquivos HTML
          e abra o projeto com o Live Server.
        </p>
      </div>
    </section>
  `;
}

/* CARREGAMENTO DOS DADOS */
async function loadData() {
  try {
    const response = await fetch(DATA_URL, {
      cache: "no-cache"
    });
    if (!response.ok) {
      throw new Error(
        `Erro HTTP ${response.status} ao abrir o JSON.`
      );
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error(
        "O JSON precisa conter uma lista de linhas."
      );
    }
    linhas = data.filter(item =>
      item && item.linha && item.horarios
    );
    linhas.sort((a, b) =>
      String(a.linha).localeCompare(
        String(b.linha),
        "pt-BR",
        { numeric: true }
      )
    );
    renderPage();
  } catch (error) {
    console.error(error);
    if (page === "map" || page === "about") {
      renderPage();
    } else {
      showLoadError(error);
    }
  }
}

/* SELEÇÃO DA PÁGINA */
function renderPage() {
  document.querySelectorAll("[data-nav]").forEach(link => {
    if (link.dataset.nav === page) {
      link.classList.add("active");
    }
  });
  if (page === "home") {
    renderHome();
  } else if (page === "lines") {
    renderLines();
  } else if (page === "schedules") {
    renderSchedules();
  } else if (page === "map") {
    renderMap();
  } else if (page === "about") {
    renderAbout();
  } else {
    renderHome();
  }
}

/* =========================================
   PÁGINA INICIAL
========================================= */
function renderHome() {
  const featured = linhas.slice(0, 6);
  app.innerHTML = `
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="eyebrow eyebrow-light">
            TRANSPORTE PÚBLICO
          </span>
          <h1>Seu caminho começa aqui!</h1>
          <p>
            Consulte linhas e horários do transporte
            público de Santa Cruz do Sul em um só lugar.
          </p>
          <form class="search-panel" id="homeSearch">
            <label for="homeQuery">
              Pesquisar linha ou destino
            </label>
            <div class="search-row">
              <input
                id="homeQuery"
                type="search"
                placeholder="Ex.: 01 ou Agnes / Kaempf"
                autocomplete="off"
              >
              <button
                class="button button-primary"
                type="submit">
                Buscar
              </button>
            </div>
          </form>
          <div class="hero-hint">
            Pesquise pelo número ou pelo nome da linha.
          </div>
        </div>
        <div class="hero-visual home-map-visual" aria-label="Mapa de referência de Santa Cruz do Sul">
  <iframe
    class="home-map-iframe"
    title="Mapa de Santa Cruz do Sul"
    src="https://www.openstreetmap.org/export/embed.html?bbox=-52.46%2C-29.75%2C-52.37%2C-29.68&layer=mapnik"
    loading="lazy">
  </iframe>
  <div class="home-map-caption">
    <strong>MAPA ILUSTRATIVO</strong>
    <span>Referência visual de Santa Cruz do Sul</span>
    <a href="mapa.html">Abrir mapa completo →</a>
  </div>
</div>
        </div>
      </div>
    </section>
    <section class="container section-space">
      <div class="section-title-row">
        <div>
          <span class="eyebrow">
            CONSULTA RÁPIDA
          </span>
          <h2>Linhas disponíveis</h2>
          <p>
            Escolha uma linha para ver os horários cadastrados.
          </p>
        </div>
        <a class="button button-outline" href="linhas.html">
          Ver todas as linhas
        </a>
      </div>
      <div class="line-grid">
        ${
          featured.map(lineCard).join("") ||
          "<p>Não há linhas carregadas.</p>"
        }
      </div>
      <div class="info-strip">
        <strong>Importante:</strong>
        os horários são lidos do arquivo de dados importado
        e podem ter datas de validade específicas.
        O RotaBus não realiza rastreamento GPS em tempo real.
      </div>
    </section>
    <section class="how-section">
      <div class="container">
        <span class="eyebrow">SIMPLES DE USAR</span>
        <h2>Como consultar sua linha</h2>
        <div class="steps-grid">
          <article>
            <span>01</span>
            <h3>Pesquise</h3>
            <p>Informe o número ou o nome da linha.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Escolha o sentido</h3>
            <p>Selecione a direção desejada para a viagem.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Confira os horários</h3>
            <p>Veja as partidas e chegadas disponíveis na tabela.</p>
          </article>
        </div>
      </div>
    </section>
  `;
  document.getElementById("homeSearch")
    .addEventListener("submit", event => {
      event.preventDefault();
      const query = document
        .getElementById("homeQuery")
        .value.trim();
      window.location.href =
        `linhas.html?q=${encodeURIComponent(query)}`;
    });
}

/* =========================================
   PÁGINA DE LINHAS
========================================= */
function renderLines() {
  const query =
    new URLSearchParams(window.location.search).get("q") || "";
  app.innerHTML = `
    ${pageHeading(
      "TRANSPORTE PÚBLICO",
      "Linhas de ônibus",
      "Pesquise uma linha e consulte as informações disponíveis."
    )}
    <section class="container section-space">
      <form id="lineSearch"
            class="search-panel search-panel-light">
        <label for="lineQuery">
          Buscar por número ou destino
        </label>
        <div class="search-row">
          <input
            id="lineQuery"
            type="search"
            placeholder="Ex.: 01 ou Agnes / Kaempf"
            value="${escapeHTML(query)}"
          >
          <button class="button button-primary" type="submit">
            Buscar
          </button>
        </div>
      </form>
      <div class="list-meta" id="lineCount"></div>
      <div class="line-grid" id="lineResults"></div>
      <div class="info-strip">
        As linhas e horários são provenientes do arquivo fornecido.
        Consulte a validade de cada tabela.
      </div>
    </section>
  `;
  const input = document.getElementById("lineQuery");
  const results = document.getElementById("lineResults");
  const count = document.getElementById("lineCount");
  function filter() {
    const q = input.value
      .trim()
      .toLocaleLowerCase("pt-BR");
    const found = linhas.filter(line => {
      const content = `${line.linha} ${line.nome}`
        .toLocaleLowerCase("pt-BR");
      return content.includes(q);
    });
    count.textContent =
      `${found.length} de ${linhas.length} linhas encontradas`;
    results.innerHTML =
      found.map(lineCard).join("") ||
      `<div class="empty-state">
        Nenhuma linha encontrada para essa pesquisa.
      </div>`;
  }
  input.addEventListener("input", filter);
  document.getElementById("lineSearch")
    .addEventListener("submit", event => {
      event.preventDefault();
      filter();
    });
  filter();
}

/* =========================================
   PÁGINA DE HORÁRIOS
========================================= */
function renderSchedules() {
  const requestedLine =
    new URLSearchParams(window.location.search).get("linha") || "";
  app.innerHTML = `
    ${pageHeading(
      "CONSULTA DE PARTIDAS",
      "Horários de ônibus",
      "Escolha uma linha, um sentido e o tipo de serviço."
    )}
    <section class="container section-space">
      <div class="filter-panel">
        <div class="field">
          <label for="routeSelect">Linha</label>
          <select id="routeSelect">
            <option value="">Selecione uma linha</option>
            ${linhas.map(line => `
              <option value="${escapeHTML(line.linha)}">
                ${escapeHTML(line.linha)} — ${escapeHTML(line.nome)}
              </option>
            `).join("")}
          </select>
        </div>
        <div class="field">
          <label for="directionSelect">Sentido</label>
          <select id="directionSelect" disabled>
            <option value="">Selecione uma linha primeiro</option>
          </select>
        </div>
        <div class="field">
          <label for="serviceSelect">Dia / serviço</label>
          <select id="serviceSelect" disabled>
            <option value="">Selecione um sentido primeiro</option>
          </select>
        </div>
      </div>
      <div id="scheduleSummary"
           class="schedule-summary"
           aria-live="polite">
        Selecione uma linha para consultar as partidas.
      </div>
      <div id="scheduleContent"></div>
      <div class="info-strip">
        Os horários representam os dados presentes no JSON importado.
        Verifique a vigência indicada em cada tabela.
        Não há atualização automática nem rastreamento GPS.
      </div>
    </section>
  `;
  const routeSelect =
    document.getElementById("routeSelect");
  const directionSelect =
    document.getElementById("directionSelect");
  const serviceSelect =
    document.getElementById("serviceSelect");
  const summary =
    document.getElementById("scheduleSummary");
  const content =
    document.getElementById("scheduleContent");
  function selectedLine() {
    return linhas.find(line =>
      String(line.linha) === routeSelect.value
    );
  }
  function selectedDirection() {
    return selectedLine()
      ?.horarios?.timetable?.directions?.[
        Number(directionSelect.value)
      ];
  }
  function selectedService() {
    return selectedDirection()
      ?.services?.[Number(serviceSelect.value)];
  }

  /* ATUALIZAR SENTIDOS */
  function updateDirections() {
    const directions =
      selectedLine()?.horarios?.timetable?.directions ?? [];
    directionSelect.innerHTML = directions.length
      ? directions.map((d, i) => `
          <option value="${i}">
            ${escapeHTML(d.desc || `Sentido ${i + 1}`)}
          </option>
        `).join("")
      : `<option value="">Sem sentidos cadastrados</option>`;
    directionSelect.disabled = !directions.length;
    updateServices();
  }

  /* ATUALIZAR SERVIÇOS */
  function updateServices() {
    const services =
      selectedDirection()?.services ?? [];
    serviceSelect.innerHTML = services.length
      ? services.map((s, i) => `
          <option value="${i}">
            ${escapeHTML(s.desc || `Serviço ${i + 1}`)}
          </option>
        `).join("")
      : `<option value="">Sem tabela de horários</option>`;
    serviceSelect.disabled = !services.length;
    renderTable();
  }

  /* MOSTRAR TABELA */
  function renderTable() {
    const line = selectedLine();
    const direction = selectedDirection();
    const service = selectedService();
    if (!line) {
      summary.textContent =
        "Selecione uma linha para consultar as partidas.";
      content.innerHTML = "";
      return;
    }
    if (!direction || !service) {
      summary.textContent =
        `Linha ${line.linha} — ${line.nome}: não há tabela para a seleção.`;
      content.innerHTML = `
        <div class="empty-state">
          Nenhum horário cadastrado para esta opção.
        </div>
      `;
      return;
    }
    const departures = [
      ...(service.departures ?? [])
    ].sort((a, b) =>
      String(a.dep).localeCompare(String(b.dep))
    );
    const days = [
      "Domingo",
      "Segunda-feira",
      "Terça-feira",
      "Quarta-feira",
      "Quinta-feira",
      "Sexta-feira",
      "Sábado"
    ];
    const operation = (service.days ?? [])
      .map((active, i) => active ? days[i] : null)
      .filter(Boolean)
      .join(", ") || "Não especificado";
    const groups = [
      {
        name: "Manhã",
        items: departures.filter(x => hourOf(x.dep) < 12)
      },
      {
        name: "Tarde",
        items: departures.filter(x =>
          hourOf(x.dep) >= 12 && hourOf(x.dep) < 18
        )
      },
      {
        name: "Noite",
        items: departures.filter(x => hourOf(x.dep) >= 18)
      }
    ].filter(group => group.items.length);
    summary.innerHTML = `
      <strong>
        Linha ${escapeHTML(line.linha)} — ${escapeHTML(line.nome)}
      </strong>
      <br>
      ${escapeHTML(direction.desc)}
      · ${departures.length} partida(s)
    `;
    content.innerHTML = `
      <article class="schedule-card">
        <div class="schedule-card-heading">
          <div>
            <span class="eyebrow">
              QUADRO DE HORÁRIOS
            </span>
            <h2>
              ${escapeHTML(service.desc || "Serviço")}
            </h2>
          </div>
          <span class="count-pill">
            ${departures.length} partidas
          </span>
        </div>
        <div class="schedule-validity">
          <span>
            <b>Vigência:</b>
            ${formatDate(service.start)}
            até
            ${formatDate(service.end)}
          </span>
          <span>
            <b>Opera:</b>
            ${escapeHTML(operation)}
          </span>
        </div>
        ${
          groups.length
          ? groups.map(group => `
              <section class="time-period">
                <h3>${group.name}</h3>
                <div class="table-wrap">
                  <table class="time-table">
                    <thead>
                      <tr>
                        <th>Saída</th>
                        <th>Chegada prevista</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${group.items.map(item => `
                        <tr>
                          <td>
                            <strong>
                              ${escapeHTML(item.dep || "—")}
                            </strong>
                          </td>
                          <td>
                            ${escapeHTML(item.arr || "—")}
                          </td>
                        </tr>
                      `).join("")}
                    </tbody>
                  </table>
                </div>
              </section>
            `).join("")
          : `
            <div class="empty-state">
              Não há partidas cadastradas.
            </div>
          `
        }
      </article>
    `;
  }

  /* IDENTIFICAR HORÁRIO */
  function hourOf(time) {
    const n = Number(
      String(time || "00:00").split(":")[0]
    );
    return Number.isFinite(n) ? n : 0;
  }

  /* EVENTOS DOS FILTROS */
  routeSelect.addEventListener(
    "change",
    updateDirections
  );
  directionSelect.addEventListener(
    "change",
    updateServices
  );
  serviceSelect.addEventListener(
    "change",
    renderTable
  );

  /* ABRIR LINHA RECEBIDA PELA URL */
  if (
    requestedLine &&
    linhas.some(line => String(line.linha) === requestedLine)
  ) {
    routeSelect.value = requestedLine;
    updateDirections();
  }
}

/* =========================================
   PÁGINA DO MAPA: ITINERÁRIOS E POSIÇÃO ESTIMADA
========================================= */
function renderMap() {
  app.innerHTML = `
    ${pageHeading(
      "ITINERÁRIOS",
      "Mapa de linhas de ônibus",
      "Consulte o trajeto, as paradas e a posição estimada de uma viagem."
    )}
    <section class="container section-space">
      <div class="info-strip" style="margin-bottom:18px;">
        <strong>Posição estimada:</strong>
        o ônibus é posicionado pelo horário programado e pelo tempo previsto entre as paradas.
        Não é GPS em tempo real e não considera atrasos ou trânsito.
      </div>

      <style>
        .map-filter-panel{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:18px;margin-bottom:16px;border:1px solid var(--line,#294052);border-radius:16px;background:var(--white,#172534)}
        .map-filter-panel .field{min-width:0}
        .map-filter-panel label,.map-stop-search label{display:block;margin-bottom:8px;font-weight:700;color:var(--ink,#eaf2f8)}
        .map-filter-panel select,.map-stop-search input{box-sizing:border-box;width:100%;min-height:46px;padding:10px 14px;border:1px solid var(--line,#294052);border-radius:10px;background:var(--white,#172534);color:var(--ink,#eaf2f8);font:inherit}
        .map-tracking-card{margin-bottom:18px;padding:18px;border:1px solid var(--line,#294052);border-radius:16px;background:var(--white,#172534);color:var(--ink,#eaf2f8)}
        .map-tracking-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}
        .map-tracking-head h2{margin:0;font-size:18px}
        .map-tracking-badge{display:inline-flex;align-items:center;padding:5px 10px;border-radius:999px;background:var(--blue-soft,#e8f1fb);color:var(--blue,#1976d2);font-size:11px;font-weight:800;letter-spacing:.04em;white-space:nowrap}
        .map-tracking-message{font-size:13px;color:var(--muted,#9eb0c2);line-height:1.5}
        .map-tracking-message strong{display:block;margin-bottom:4px;color:var(--ink,#eaf2f8);font-size:15px}
        .map-tracking-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
        .map-tracking-meta>div{padding:11px 12px;border:1px solid var(--line,#294052);border-radius:11px;min-width:0}
        .map-tracking-meta span{display:block;font-size:11px;color:var(--muted,#9eb0c2);margin-bottom:5px}
        .map-tracking-meta strong{display:block;font-size:13px;line-height:1.35;color:var(--ink,#eaf2f8);overflow-wrap:anywhere}
        .map-progress-track{height:8px;margin-top:14px;overflow:hidden;border-radius:99px;background:var(--line,#334155)}
        .map-progress-fill{height:100%;width:0;border-radius:99px;background:var(--blue,#1976d2);transition:width .7s linear}
        .map-tracking-foot{margin:9px 0 0;font-size:11px;color:var(--muted,#9eb0c2)}
        .map-workspace{display:grid;grid-template-columns:minmax(260px,330px) minmax(0,1fr);gap:16px}
        .map-stops-panel{height:580px;min-width:0;display:flex;flex-direction:column;padding:16px;border:1px solid var(--line,#294052);border-radius:16px;background:var(--white,#172534);color:var(--ink,#eaf2f8)}
        .map-stops-heading{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
        .map-stops-heading h2{margin:0;font-size:18px}
        .map-stop-count{padding:4px 9px;border-radius:99px;background:var(--blue-soft,#e8f1fb);color:var(--blue,#1976d2);font-size:12px;font-weight:800;white-space:nowrap}
        .map-stop-search{margin-bottom:12px}
        .map-stop-list{display:flex;flex-direction:column;gap:7px;overflow-y:auto;min-height:0;padding-right:4px}
        .map-stop-item{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;align-items:center;width:100%;padding:10px;text-align:left;border:1px solid var(--line,#294052);border-radius:11px;background:var(--white,#172534);color:var(--ink,#eaf2f8);cursor:pointer;font:inherit}
        .map-stop-item:hover,.map-stop-item:focus-visible{background:var(--blue-soft,#e8f1fb);border-color:var(--blue,#1976d2);outline:none}
        .map-stop-number{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#f5b700;color:#17202a;font-size:12px;font-weight:900}
        .map-stop-item.is-start .map-stop-number{background:#16a34a;color:#fff}
        .map-stop-item.is-end .map-stop-number{background:#dc4646;color:#fff}
        .map-stop-name{display:block;font-size:13px;line-height:1.35;font-weight:650;color:var(--ink,#eaf2f8)}
        .map-stop-kind{display:block;margin-top:3px;font-size:11px;color:var(--muted,#9eb0c2)}
        .map-stop-empty{padding:16px 8px;color:var(--muted,#9eb0c2);font-size:13px}
        .map-canvas-wrap{height:580px;min-width:0;overflow:hidden;border:1px solid var(--line,#294052);border-radius:16px;background:#e8edf1}
        #routeMap{width:100%;height:100%}
        .map-route-endpoint{display:grid;place-items:center;width:28px;height:28px;border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px #0005;color:#fff;font-size:13px;font-weight:900}
        .map-route-endpoint span{transform:rotate(45deg)}
        .map-route-start{background:#16a34a}
        .map-route-finish{background:#dc4646}
        .map-bus-marker{display:grid;place-items:center;width:42px;height:42px;border:3px solid #fff;border-radius:50%;background:#1467b8;box-shadow:0 3px 12px #0006;font-size:23px;line-height:1}
        .map-itinerary-card{margin-top:18px}
        .map-legend{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;font-size:12px}
        .map-legend-item{display:inline-flex;align-items:center;gap:7px}
        .map-legend-dot{width:10px;height:10px;border-radius:50%;display:inline-block}
        @media(max-width:950px){.map-filter-panel{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:850px){.map-workspace{grid-template-columns:1fr}.map-stops-panel{height:320px}.map-canvas-wrap{height:450px}}
        @media(max-width:600px){.map-filter-panel{grid-template-columns:1fr;padding:14px}.map-canvas-wrap{height:380px}.map-tracking-meta{grid-template-columns:1fr}.map-tracking-head{align-items:flex-start;flex-direction:column}}
      </style>

      <div class="map-filter-panel">
        <div class="field">
          <label for="mapRouteSelect">Linha</label>
          <select id="mapRouteSelect"><option value="">Carregando linhas...</option></select>
        </div>
        <div class="field">
          <label for="mapTripSelect">Trajeto / viagem</label>
          <select id="mapTripSelect" disabled><option value="">Selecione uma linha primeiro</option></select>
        </div>
        <div class="field">
          <label for="mapDirectionSelect">Sentido dos horários</label>
          <select id="mapDirectionSelect" disabled><option value="">Selecione uma linha primeiro</option></select>
        </div>
        <div class="field">
          <label for="mapServiceSelect">Dia / serviço</label>
          <select id="mapServiceSelect" disabled><option value="">Selecione um sentido primeiro</option></select>
        </div>
        <div class="field">
          <label for="mapDepartureSelect">Partida programada</label>
          <select id="mapDepartureSelect" disabled><option value="">Selecione um serviço primeiro</option></select>
        </div>
      </div>

      <section class="map-tracking-card" aria-label="Estimativa da posição do ônibus">
        <div class="map-tracking-head">
          <h2>🚌 Acompanhamento estimado</h2>
          <span class="map-tracking-badge">SEM GPS REAL (AINDA ESTÁ EM TESTES! NÃO CONFIE 100%) </span>
        </div>
        <div id="mapTrackingStatus" aria-live="polite">
          <div class="map-tracking-message">
            <strong>Selecione uma linha e uma partida.</strong>
            A posição será calculada com base no horário programado e nos tempos cadastrados para as paradas.
          </div>
        </div>
      </section>

      <div class="map-workspace">
        <aside class="map-stops-panel" aria-label="Lista de paradas">
          <div class="map-stops-heading">
            <h2>Paradas do trajeto</h2>
            <span class="map-stop-count" id="mapStopCount">0 paradas</span>
          </div>
          <div class="map-stop-search">
            <label for="mapStopSearch">Pesquisar parada</label>
            <input id="mapStopSearch" type="search" placeholder="Digite o nome da rua ou parada..." autocomplete="off">
          </div>
          <div class="map-stop-list" id="mapStopList" aria-live="polite">
            <div class="map-stop-empty">Selecione uma viagem para ver as paradas.</div>
          </div>
        </aside>
        <div class="map-canvas-wrap">
          <div id="routeMap" aria-label="Mapa do itinerário selecionado"></div>
        </div>
      </div>
      <div id="routeMapInfo" class="map-itinerary-card" aria-live="polite"></div>
    </section>
  `;

  const lineSelect = document.getElementById("mapRouteSelect");
  const tripSelect = document.getElementById("mapTripSelect");
  const directionSelect = document.getElementById("mapDirectionSelect");
  const serviceSelect = document.getElementById("mapServiceSelect");
  const departureSelect = document.getElementById("mapDepartureSelect");
  const searchInput = document.getElementById("mapStopSearch");
  const stopList = document.getElementById("mapStopList");
  const stopCount = document.getElementById("mapStopCount");
  const trackingStatus = document.getElementById("mapTrackingStatus");
  const info = document.getElementById("routeMapInfo");

  let map;
  let routeLayer;
  let stopsLayer;
  let busMarker;
  let trackingTimer;
  let currentTrip = null;
  let currentTimeline = null;
  let allTrips = [];
  let selectedStops = [];
  let markers = new Map();

  function loadLeaflet() {
    return new Promise((resolve, reject) => {
      if (window.L) return resolve();
      if (!document.getElementById("leaflet-css")) {
        const css = document.createElement("link");
        css.id = "leaflet-css";
        css.rel = "stylesheet";
        css.href = LEAFLET_CSS;
        document.head.appendChild(css);
      }
      const existing = document.querySelector('script[data-leaflet-loader="true"]');
      if (existing) {
        if (existing.dataset.loaded === "true" && window.L) return resolve();
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", () => reject(new Error("Não foi possível carregar o Leaflet.")), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.dataset.leafletLoader = "true";
      script.src = LEAFLET_JS;
      script.onload = () => {
        script.dataset.loaded = "true";
        resolve();
      };
      script.onerror = () => reject(new Error("Não foi possível carregar o Leaflet."));
      document.head.appendChild(script);
    });
  }

  // Decodifica o traçado compactado fornecido pelo Bus2.
  function decodeShape(encoded) {
    let index = 0;
    let lat = 0;
    let lng = 0;
    const points = [];

    while (index < encoded.length) {
      let result = 0;
      let shift = 0;
      let byte;
      do {
        if (index >= encoded.length) throw new Error("Traçado incompleto.");
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      lat += (result & 1) ? ~(result >> 1) : (result >> 1);

      result = 0;
      shift = 0;
      do {
        if (index >= encoded.length) throw new Error("Traçado incompleto.");
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      lng += (result & 1) ? ~(result >> 1) : (result >> 1);
      points.push([lat / 1e5, lng / 1e5]);
    }
    return points;
  }

  function selectedLineData() {
    return linhas.find(line => String(line.linha) === lineSelect.value);
  }

  function selectedTripData() {
    return allTrips.find(trip =>
      String(trip.linha) === lineSelect.value &&
      String(trip.tripId) === tripSelect.value
    );
  }

  function selectedDirectionData() {
    if (directionSelect.value === "") return null;
    return selectedLineData()?.horarios?.timetable?.directions?.[Number(directionSelect.value)] ?? null;
  }

  function selectedServiceData() {
    if (serviceSelect.value === "") return null;
    return selectedDirectionData()?.services?.[Number(serviceSelect.value)] ?? null;
  }

  function selectedDepartureData() {
    if (departureSelect.value === "") return null;
    return selectedServiceData()?.departures?.[Number(departureSelect.value)] ?? null;
  }

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  // Usa o nome do trajeto para sugerir o sentido de horários mais provável.
  function bestDirectionForTrip(trip) {
    const directions = selectedLineData()?.horarios?.timetable?.directions ?? [];
    if (!trip || !directions.length) return -1;

    const tripName = normalizeText(trip.tripName);
    let bestIndex = -1;
    let bestScore = 0;

    directions.forEach((direction, index) => {
      const core = normalizeText(direction.desc)
        .replace(/^saidas? /, "")
        .replace(/^(do|da|de|dos|das) /, "");
      const words = core.split(" ").filter(word =>
        word.length > 2 && !["saida", "centro"].includes(word)
      );
      const score = words.reduce((total, word) =>
        total + (tripName.includes(word) ? word.length : 0), 0
      );
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });

    return bestIndex;
  }

  function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function serviceRunsToday(service) {
    if (!service) return false;
    const today = new Date();
    const date = localDateString(today);
    const withinValidity =
      (!service.start || date >= service.start) &&
      (!service.end || date <= service.end);
    const runsOnWeekday = Array.isArray(service.days) &&
      service.days[today.getDay()] === true;
    return withinValidity && runsOnWeekday;
  }

  function fillLineOptions() {
    const grouped = new Map();
    allTrips.forEach(trip => {
      const key = String(trip.linha);
      if (!grouped.has(key)) {
        grouped.set(key, {
          linha: key,
          nome: trip.nomeLinha || trip.routeName || `Linha ${key}`
        });
      }
    });

    const lines = [...grouped.values()].sort((a, b) =>
      a.linha.localeCompare(b.linha, "pt-BR", { numeric: true })
    );

    lineSelect.innerHTML = lines.map(line => `
      <option value="${escapeHTML(line.linha)}">
        ${escapeHTML(line.linha)} — ${escapeHTML(line.nome)}
      </option>
    `).join("");

    lineSelect.value = lines.some(line => line.linha === "10")
      ? "10"
      : (lines[0]?.linha || "");

    fillTripOptions();
  }

  function fillTripOptions() {
    const trips = allTrips.filter(trip =>
      String(trip.linha) === lineSelect.value
    );

    tripSelect.innerHTML = trips.map(trip => `
      <option value="${escapeHTML(String(trip.tripId))}">
        ${escapeHTML(trip.tripName || `Viagem ${trip.tripId}`)} (${trip.stops.length} paradas)
      </option>
    `).join("");

    tripSelect.disabled = !trips.length;

    if (lineSelect.value === "10") {
      const firstTested = trips.find(trip =>
        normalizeText(trip.tripName) === "oktober via galo"
      );
      if (firstTested) tripSelect.value = String(firstTested.tripId);
    }

    const suggestedDirection = bestDirectionForTrip(selectedTripData());
    fillDirectionOptions(suggestedDirection >= 0 ? suggestedDirection : 0);
    drawSelectedTrip();
  }

  function fillDirectionOptions(preferredIndex = 0) {
    const directions = selectedLineData()?.horarios?.timetable?.directions ?? [];

    directionSelect.innerHTML = directions.length
      ? directions.map((direction, index) => `
          <option value="${index}">
            ${escapeHTML(direction.desc || `Sentido ${index + 1}`)}
          </option>
        `).join("")
      : `<option value="">Sem horários cadastrados</option>`;

    directionSelect.disabled = !directions.length;
    if (directions.length) {
      directionSelect.value = String(
        Math.min(Math.max(preferredIndex, 0), directions.length - 1)
      );
    }

    fillServiceOptions();
  }

  function fillServiceOptions() {
    const services = selectedDirectionData()?.services ?? [];
    const activeServices = services
      .map((service, index) => ({ service, index }))
      .filter(item => serviceRunsToday(item.service));

    serviceSelect.innerHTML = activeServices.length
      ? activeServices.map(({ service, index }) => `
          <option value="${index}">
            ${escapeHTML(service.desc || `Serviço ${index + 1}`)}
          </option>
        `).join("")
      : `<option value="">Não há serviço cadastrado para hoje</option>`;

    serviceSelect.disabled = !activeServices.length;

    if (activeServices.length) {
      serviceSelect.value = String(activeServices[0].index);
    }

    fillDepartureOptions();
  }

  function getTripDurationSeconds() {
    const trip = selectedTripData() || currentTrip;
    if (!trip || !Array.isArray(trip.stops) || !trip.stops.length) {
      return 0;
    }
    return Math.max(0, ...trip.stops.map(stop => Number(stop.int) || 0));
  }

  function getDepartureStartMinutes(departure) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(departure?.dep || ""));
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]);
  }

  function fillDepartureOptions() {
    const service = selectedServiceData();
    const departures = (service?.departures ?? [])
      .map((departure, originalIndex) => ({ departure, originalIndex }))
      .filter(item => getDepartureStartMinutes(item.departure) !== null)
      .sort((a, b) =>
        getDepartureStartMinutes(a.departure) - getDepartureStartMinutes(b.departure)
      );

    departureSelect.innerHTML = departures.length
      ? departures.map(({ departure, originalIndex }) => `
          <option value="${originalIndex}">
            ${escapeHTML(departure.dep)}${departure.arr ? ` → ${escapeHTML(departure.arr)}` : ""}
          </option>
        `).join("")
      : `<option value="">Sem partidas cadastradas</option>`;

    departureSelect.disabled = !departures.length;

    if (departures.length) {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const durationMinutes = getTripDurationSeconds() / 60;
      const running = departures.filter(item => {
        const start = getDepartureStartMinutes(item.departure);
        return start <= nowMinutes && nowMinutes < start + durationMinutes;
      });
      const next = departures.find(item =>
        getDepartureStartMinutes(item.departure) >= nowMinutes
      );
      const chosen = running.length
        ? running[running.length - 1]
        : (next || departures[departures.length - 1]);

      departureSelect.value = String(chosen.originalIndex);
    }
  }

  function renderStopList() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const filtered = selectedStops
      .map((stop, index) => ({ stop, index }))
      .filter(({ stop }) =>
        String(stop.name || "").toLocaleLowerCase("pt-BR").includes(query)
      );

    stopCount.textContent = `${filtered.length} de ${selectedStops.length} paradas`;

    if (!filtered.length) {
      stopList.innerHTML = `<div class="map-stop-empty">Nenhuma parada encontrada.</div>`;
      return;
    }

    stopList.innerHTML = filtered.map(({ stop, index }) => {
      const start = index === 0;
      const end = index === selectedStops.length - 1;
      const kind = start
        ? "Início do percurso"
        : (end ? "Fim do percurso" : `Parada ${index + 1}`);
      const className = start ? "is-start" : (end ? "is-end" : "");
      const number = start ? "I" : (end ? "F" : String(index + 1));

      return `<button type="button" class="map-stop-item ${className}" data-stop-index="${index}">
        <span class="map-stop-number">${number}</span>
        <span>
          <span class="map-stop-name">${escapeHTML(stop.name || `Parada ${index + 1}`)}</span>
          <span class="map-stop-kind">${kind}</span>
        </span>
      </button>`;
    }).join("");

    stopList.querySelectorAll("[data-stop-index]").forEach(button => {
      button.addEventListener("click", () => {
        const marker = markers.get(Number(button.dataset.stopIndex));
        if (!marker) return;
        map.setView(marker.getLatLng(), Math.max(map.getZoom(), 16));
        marker.openPopup();
      });
    });
  }

  function distanceMeters(a, b) {
    const toRad = value => value * Math.PI / 180;
    const lat1 = toRad(a[0]);
    const lat2 = toRad(b[0]);
    const dLat = toRad(b[0] - a[0]);
    const dLng = toRad(b[1] - a[1]);
    const value = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 6371000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
  }

  // Relaciona os tempos acumulados das paradas com o traçado real no mapa.
  function buildTimeline(trip, points, stops) {
    const timedStops = stops.map(stop => ({
      stop,
      time: Number(stop.int)
    })).filter(item =>
      Number.isFinite(item.time) &&
      Number.isFinite(Number(item.stop.lat)) &&
      Number.isFinite(Number(item.stop.lng))
    );

    if (timedStops.length < 2) return null;

    const cumulative = [0];
    for (let i = 1; i < points.length; i++) {
      cumulative.push(
        cumulative[i - 1] + distanceMeters(points[i - 1], points[i])
      );
    }

    const shapeIndexes = [];
    let previousIndex = 0;
    let maxSnapError = 0;

    timedStops.forEach(({ stop }) => {
      let closestIndex = previousIndex;
      let closestDistance = Infinity;

      for (let i = previousIndex; i < points.length; i++) {
        const distance = distanceMeters(
          points[i],
          [Number(stop.lat), Number(stop.lng)]
        );
        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = i;
        }
      }

      shapeIndexes.push(closestIndex);
      previousIndex = closestIndex;
      maxSnapError = Math.max(maxSnapError, closestDistance);
    });

    return {
      stops: timedStops,
      points,
      cumulative,
      shapeIndexes,
      followsShape: maxSnapError <= 400
    };
  }

  function pointAtDistance(timeline, targetDistance, startIndex, endIndex) {
    const { points, cumulative } = timeline;
    if (endIndex <= startIndex) return points[startIndex];

    let low = startIndex;
    let high = endIndex;

    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (cumulative[middle] < targetDistance) low = middle + 1;
      else high = middle;
    }

    const nextIndex = Math.min(Math.max(low, startIndex + 1), endIndex);
    const previousIndex = nextIndex - 1;
    const segmentLength =
      cumulative[nextIndex] - cumulative[previousIndex];
    const ratio = segmentLength > 0
      ? (targetDistance - cumulative[previousIndex]) / segmentLength
      : 0;

    return [
      points[previousIndex][0] +
        (points[nextIndex][0] - points[previousIndex][0]) * ratio,
      points[previousIndex][1] +
        (points[nextIndex][1] - points[previousIndex][1]) * ratio
    ];
  }

  function positionAtElapsed(timeline, elapsedSeconds) {
    const stops = timeline.stops;
    if (elapsedSeconds <= stops[0].time) {
      return [Number(stops[0].stop.lat), Number(stops[0].stop.lng)];
    }
    if (elapsedSeconds >= stops[stops.length - 1].time) {
      const last = stops[stops.length - 1].stop;
      return [Number(last.lat), Number(last.lng)];
    }

    let index = 0;
    while (
      index < stops.length - 2 &&
      elapsedSeconds > stops[index + 1].time
    ) {
      index++;
    }

    const start = stops[index];
    const end = stops[index + 1];
    const duration = end.time - start.time;
    const ratio = duration > 0
      ? Math.min(1, Math.max(0, (elapsedSeconds - start.time) / duration))
      : 1;

    if (timeline.followsShape) {
      const startShapeIndex = timeline.shapeIndexes[index];
      const endShapeIndex = timeline.shapeIndexes[index + 1];
      const startDistance = timeline.cumulative[startShapeIndex];
      const endDistance = timeline.cumulative[endShapeIndex];
      const targetDistance =
        startDistance + (endDistance - startDistance) * ratio;

      return pointAtDistance(
        timeline,
        targetDistance,
        startShapeIndex,
        endShapeIndex
      );
    }

    // Em trajetos com paradas muito afastadas do traçado, usa a interpolação entre paradas.
    return [
      Number(start.stop.lat) +
        (Number(end.stop.lat) - Number(start.stop.lat)) * ratio,
      Number(start.stop.lng) +
        (Number(end.stop.lng) - Number(start.stop.lng)) * ratio
    ];
  }

  function stopTrackingTimer() {
    if (trackingTimer) {
      clearInterval(trackingTimer);
      trackingTimer = null;
    }
  }

  function removeBusMarker() {
    if (busMarker && map) {
      map.removeLayer(busMarker);
      busMarker = null;
    }
  }

  function formatClock(date) {
    return new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function showTrackingMessage(title, description) {
    removeBusMarker();
    trackingStatus.innerHTML = `
      <div class="map-tracking-message">
        <strong>${escapeHTML(title)}</strong>
        ${escapeHTML(description)}
      </div>
    `;
  }

  function renderTrackingEstimate() {
    const departure = selectedDepartureData();

    if (!currentTrip || !currentTimeline) {
      showTrackingMessage(
        "Selecione uma viagem.",
        "Escolha uma linha e um trajeto para consultar a estimativa."
      );
      return;
    }

    if (!departure) {
      showTrackingMessage(
        "Não há partida disponível para esta seleção.",
        "Confira se existe um serviço válido para hoje e para o sentido escolhido."
      );
      return;
    }

    const match = /^(\d{1,2}):(\d{2})$/.exec(String(departure.dep || ""));
    if (!match) {
      showTrackingMessage(
        "Horário de partida inválido.",
        "O horário selecionado não possui um formato reconhecido."
      );
      return;
    }

    const now = new Date();
    const departureTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      Number(match[1]),
      Number(match[2]),
      0,
      0
    );

    const elapsed = (now.getTime() - departureTime.getTime()) / 1000;
    const stops = currentTimeline.stops;
    const firstTime = stops[0].time;
    const lastTime = stops[stops.length - 1].time;
    const duration = Math.max(1, lastTime - firstTime);

    if (elapsed < firstTime) {
      showTrackingMessage(
        `Partida prevista para ${departure.dep}.`,
        "O ônibus ainda não iniciou este percurso de acordo com o horário selecionado."
      );
      trackingStatus.innerHTML += `
        <p class="map-tracking-foot">A previsão é calculada pelo horário publicado; não confirma a presença do veículo no ponto inicial.</p>
      `;
      return;
    }

    if (elapsed > lastTime) {
      showTrackingMessage(
        `Viagem encerrada no horário previsto (${departure.arr || "chegada não informada"}).`,
        "O horário programado indica que o ônibus já teria concluído este trajeto."
      );
      trackingStatus.innerHTML += `
        <p class="map-tracking-foot">Isso não confirma a chegada real do veículo. A estimativa não recebe dados do ônibus.</p>
      `;
      return;
    }

    const position = positionAtElapsed(currentTimeline, elapsed);
    const progress = Math.min(100, Math.max(0, ((elapsed - firstTime) / duration) * 100));
    const nextStopIndex = stops.findIndex(item => item.time > elapsed);
    const nextStop = nextStopIndex >= 0 ? stops[nextStopIndex] : stops[stops.length - 1];
    const nextStopName = nextStop.stop.name || `Parada ${nextStopIndex + 1}`;
    const nextStopTime = new Date(
      departureTime.getTime() + nextStop.time * 1000
    );
    const passedStop = [...stops].reverse().find(item => item.time <= elapsed);
    const passedName = passedStop?.stop?.name || "Início do percurso";

    if (!busMarker) {
      const busIcon = L.divIcon({
        className: "",
        html: `<div class="map-bus-marker" title="Posição estimada do ônibus">🚌</div>`,
        iconSize: [42, 42],
        iconAnchor: [21, 21]
      });
      busMarker = L.marker(position, {
        icon: busIcon,
        keyboard: false,
        zIndexOffset: 1000
      }).addTo(map);
    } else {
      busMarker.setLatLng(position);
    }

    busMarker.bindPopup(
      `<strong>Posição estimada</strong><br>Próxima parada: ${escapeHTML(nextStopName)}`
    );

    trackingStatus.innerHTML = `
      <div class="map-tracking-message">
        <strong>Ônibus em percurso — posição estimada para ${formatClock(now)}.</strong>
        O marcador se desloca pelo trajeto conforme o tempo previsto desde a partida das ${escapeHTML(departure.dep)}.
      </div>
      <div class="map-progress-track" role="progressbar"
           aria-label="Progresso estimado da viagem"
           aria-valuemin="0" aria-valuemax="100"
           aria-valuenow="${Math.round(progress)}">
        <div class="map-progress-fill" style="width:${progress.toFixed(1)}%"></div>
      </div>
      <div class="map-tracking-meta">
        <div><span>Última parada prevista</span><strong>${escapeHTML(passedName)}</strong></div>
        <div><span>Próxima parada</span><strong>${escapeHTML(nextStopName)}</strong></div>
        <div><span>Passagem estimada</span><strong>${formatClock(nextStopTime)}</strong></div>
      </div>
      <p class="map-tracking-foot">Estimativa matemática, não GPS. Pode divergir da posição real por trânsito, atrasos, paradas extras ou alterações de itinerário.</p>
    `;
  }

  function restartTrackingTimer() {
    stopTrackingTimer();
    renderTrackingEstimate();
    trackingTimer = setInterval(renderTrackingEstimate, 1000);
  }

  function renderStopList() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const filtered = selectedStops
      .map((stop, index) => ({ stop, index }))
      .filter(({ stop }) =>
        String(stop.name || "").toLocaleLowerCase("pt-BR").includes(query)
      );

    stopCount.textContent = `${filtered.length} de ${selectedStops.length} paradas`;

    if (!filtered.length) {
      stopList.innerHTML = `<div class="map-stop-empty">Nenhuma parada encontrada.</div>`;
      return;
    }

    stopList.innerHTML = filtered.map(({ stop, index }) => {
      const start = index === 0;
      const end = index === selectedStops.length - 1;
      const kind = start
        ? "Início do percurso"
        : (end ? "Fim do percurso" : `Parada ${index + 1}`);
      const className = start ? "is-start" : (end ? "is-end" : "");
      const number = start ? "I" : (end ? "F" : String(index + 1));

      return `<button type="button" class="map-stop-item ${className}" data-stop-index="${index}">
        <span class="map-stop-number">${number}</span>
        <span>
          <span class="map-stop-name">${escapeHTML(stop.name || `Parada ${index + 1}`)}</span>
          <span class="map-stop-kind">${kind}</span>
        </span>
      </button>`;
    }).join("");

    stopList.querySelectorAll("[data-stop-index]").forEach(button => {
      button.addEventListener("click", () => {
        const marker = markers.get(Number(button.dataset.stopIndex));
        if (!marker) return;
        map.setView(marker.getLatLng(), Math.max(map.getZoom(), 16));
        marker.openPopup();
      });
    });
  }

  function drawSelectedTrip() {
    stopTrackingTimer();
    removeBusMarker();

    if (routeLayer) map.removeLayer(routeLayer);
    if (stopsLayer) map.removeLayer(stopsLayer);

    routeLayer = null;
    stopsLayer = null;
    markers = new Map();
    selectedStops = [];
    currentTrip = selectedTripData();
    currentTimeline = null;
    searchInput.value = "";

    if (!currentTrip) {
      info.innerHTML = `<div class="empty-state">Não há viagens cadastradas para esta linha.</div>`;
      stopList.innerHTML = `<div class="map-stop-empty">Nenhuma parada disponível.</div>`;
      stopCount.textContent = "0 paradas";
      renderTrackingEstimate();
      return;
    }

    try {
      const points = decodeShape(currentTrip.shape || "");
      if (points.length < 2) {
        throw new Error("O traçado desta viagem não possui pontos suficientes.");
      }

      routeLayer = L.polyline(points, {
        color: "#1976D2",
        weight: 5,
        opacity: .92
      }).addTo(map);

      stopsLayer = L.layerGroup().addTo(map);
      selectedStops = (currentTrip.stops || []).filter(stop =>
        Number.isFinite(Number(stop.lat)) &&
        Number.isFinite(Number(stop.lng))
      );

      selectedStops.forEach((stop, index) => {
        const isStart = index === 0;
        const isEnd = index === selectedStops.length - 1;
        const position = [Number(stop.lat), Number(stop.lng)];
        let marker;

        if (isStart || isEnd) {
          const icon = L.divIcon({
            className: "",
            html: `<div class="map-route-endpoint ${isStart ? "map-route-start" : "map-route-finish"}"><span>${isStart ? "I" : "F"}</span></div>`,
            iconSize: [34, 34],
            iconAnchor: [17, 30],
            popupAnchor: [0, -28]
          });
          marker = L.marker(position, { icon });
        } else {
          marker = L.circleMarker(position, {
            radius: 5,
            color: "#fff",
            weight: 2,
            fillColor: "#F5B700",
            fillOpacity: 1
          });
        }

        marker.bindPopup(
          `<strong>${escapeHTML(stop.name || `Parada ${index + 1}`)}</strong><br>` +
          `${isStart ? "Início do percurso" : (isEnd ? "Fim do percurso" : `Parada ${index + 1} de ${selectedStops.length}`)}`
        );
        marker.addTo(stopsLayer);
        markers.set(index, marker);
      });

      currentTimeline = buildTimeline(currentTrip, points, selectedStops);
      renderStopList();
      map.fitBounds(routeLayer.getBounds(), { padding: [28, 28] });

      info.innerHTML = `<article class="about-card">
        <span class="eyebrow">ITINERÁRIO</span>
        <h2>${escapeHTML(currentTrip.routeName || `Linha ${currentTrip.linha}`)}</h2>
        <p><strong>Viagem:</strong> ${escapeHTML(currentTrip.tripName || "Não identificada")}</p>
        <p><strong>Paradas:</strong> ${selectedStops.length}</p>
        <div class="map-legend">
          <span class="map-legend-item"><i class="map-legend-dot" style="background:#16a34a"></i> Início</span>
          <span class="map-legend-item"><i class="map-legend-dot" style="background:#f5b700"></i> Paradas</span>
          <span class="map-legend-item"><i class="map-legend-dot" style="background:#dc4646"></i> Fim</span>
          <span class="map-legend-item"><i class="map-legend-dot" style="background:#1467b8"></i> Ônibus estimado</span>
        </div>
      </article>`;

      if (!currentTimeline) {
        showTrackingMessage(
          "Não foi possível estimar a posição deste trajeto.",
          "Os dados das paradas não possuem tempos suficientes para calcular o deslocamento."
        );
      } else {
        restartTrackingTimer();
      }

      setTimeout(() => map.invalidateSize(), 150);
    } catch (error) {
      console.error("Erro ao desenhar a viagem:", error);
      info.innerHTML = `
        <div class="alert alert-error">
          <strong>Não foi possível desenhar esta viagem.</strong>
          <p>${escapeHTML(error.message)}</p>
        </div>
      `;
      renderTrackingEstimate();
    }
  }

  async function initializeMap() {
    try {
      info.innerHTML = `<p>Carregando os trajetos...</p>`;
      const response = await fetch("./rotabus-trajetos.json", { cache: "no-cache" });
      if (!response.ok) {
        throw new Error("Não foi possível abrir rotabus-trajetos.json. Confira se está na pasta principal do projeto.");
      }

      const data = await response.json();
      if (!Array.isArray(data.trajetos) || !data.trajetos.length) {
        throw new Error("O arquivo de trajetos não contém viagens.");
      }

      allTrips = data.trajetos.filter(trip =>
        trip &&
        trip.shape &&
        Array.isArray(trip.stops) &&
        trip.stops.length
      );

      if (!allTrips.length) {
        throw new Error("Nenhuma viagem possui traçado e paradas válidos.");
      }

      await loadLeaflet();

      map = L.map("routeMap");
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);

      lineSelect.addEventListener("change", fillTripOptions);

      tripSelect.addEventListener("change", () => {
        const suggested = bestDirectionForTrip(selectedTripData());
        if (suggested >= 0) fillDirectionOptions(suggested);
        drawSelectedTrip();
      });

      directionSelect.addEventListener("change", fillServiceOptions);
      serviceSelect.addEventListener("change", () => {
        fillDepartureOptions();
        restartTrackingTimer();
      });
      departureSelect.addEventListener("change", restartTrackingTimer);
      searchInput.addEventListener("input", renderStopList);

      fillLineOptions();
      setTimeout(() => map.invalidateSize(), 250);
    } catch (error) {
      console.error("Erro ao carregar o mapa:", error);
      info.innerHTML = `
        <div class="alert alert-error">
          <strong>Não foi possível carregar os trajetos.</strong>
          <p>${escapeHTML(error.message)}</p>
          <p>Confira se rotabus-trajetos.json está na mesma pasta do app.js e abra pelo Live Server.</p>
        </div>
      `;
    }
  }

  initializeMap();
}

/* =========================================
   PÁGINA SOBRE
========================================= */
/* =========================================
   PÁGINA SOBRE
========================================= */

function renderAbout() {
  app.innerHTML = `
    ${pageHeading(
      "CONHEÇA O PROJETO",
      "Sobre o RotaBus",
      "Uma forma simples de consultar informações do transporte coletivo."
    )}

    <section class="container section-space about-layout">

      <article class="about-card">
        <span class="eyebrow">NOSSO OBJETIVO</span>
        <h2>Seu caminho começa aqui!</h2>
        <p>
          O RotaBus é um protótipo de consulta ao transporte
          público de Santa Cruz do Sul. A proposta é reunir
          em um só lugar a lista de linhas, sentidos e horários
          de partida e chegada.
        </p>
      </article>

      <article class="about-card">
        <span class="eyebrow">DADOS E LIMITAÇÕES</span>
        <h2>Informações de horários</h2>
        <p>
          Os horários desta versão são carregados do arquivo
          JSON fornecido para o projeto. Cada serviço pode
          ter sua própria data de início e fim de vigência.
          O site não atualiza os dados automaticamente.
        </p>
        <p>
          O protótipo não oferece rastreamento GPS em tempo
          real. A página de mapa permite consultar itinerários
          e paradas cadastrados para as viagens disponíveis.
        </p>
      </article>

      <article class="about-card">
        <span class="eyebrow">TECNOLOGIAS</span>
        <h2>Desenvolvimento</h2>
        <p>
          O projeto utiliza HTML para estruturar as páginas,
          CSS para definir a identidade visual e JavaScript
          para carregar e organizar as informações do arquivo JSON.
        </p>
      </article>

      <!-- FONTES OFICIAIS -->
      <article class="about-card about-sources-card">

        <span class="eyebrow">INFORMAÇÕES E CONSULTAS</span>
        <h2>Fontes oficiais</h2>

        <p>
          Consulte também os canais oficiais do transporte
          coletivo de Santa Cruz do Sul para encontrar
          informações e possíveis atualizações.
        </p>

        <div class="source-links">

          <a
            href="https://www.santacruz.rs.gov.br/conteudo/transporte-coletivo"
            target="_blank"
            rel="noopener noreferrer"
            class="source-link"
          >
            <span class="source-icon">🏛️</span>
            <span class="source-content">
              <strong>Prefeitura de Santa Cruz do Sul</strong>
              <small>Informações oficiais sobre o transporte coletivo.</small>
              <span class="source-action">Acessar site →</span>
            </span>
          </a>

          <a
            href="https://tcsconsorcio.com.br/index.html"
            target="_blank"
            rel="noopener noreferrer"
            class="source-link"
          >
            <span class="source-icon">🚌</span>
            <span class="source-content">
              <strong>Consórcio TCS</strong>
              <small>Site oficial do consórcio responsável pelo transporte.</small>
              <span class="source-action">Acessar site →</span>
            </span>
          </a>

        </div>

        <p class="source-note">
          O RotaBus é um projeto independente e não possui
          vínculo oficial com a Prefeitura ou com o Consórcio TCS.
        </p>

      </article>

    </section>
  `;
}

/* =========================================
   MENU PARA CELULARES
========================================= */
const menuToggle =
  document.getElementById("menuToggle");
const mainNav =
  document.getElementById("mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute(
      "aria-expanded",
      String(open)
    );
  });
}

/* INICIAR O SITE */
loadData();
const THEME_KEY = "rotabus-theme";
const themeToggle = document.getElementById("themeToggle");
function applyTheme(theme) {
  const activeTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", activeTheme);
  if (themeToggle) {
    themeToggle.textContent =
      activeTheme === "dark" ? "Modo claro" : "Modo escuro";
  }
}
function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current =
        document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }
}
initTheme();


/* =========================================
   BOTÃO FLUTUANTE - SUGESTÕES E AVISOS
========================================= */

function initFeedbackButton() {
  if (document.getElementById("feedbackButton")) return;

  const formUrl = "https://docs.google.com/forms/d/e/1FAIpQLSfhGvATIOENatiKI-farXAnZYx18dyUBUYZjv-40j7b9fQ49w/viewform?embedded=true";

  const feedbackHTML = `
    <button id="feedbackButton" class="feedback-button" aria-label="Enviar sugestão">
      <span>💬</span>
      <span>Enviar sugestão</span>
    </button>

    <div id="feedbackModal" class="feedback-modal" aria-hidden="true">
      <div class="feedback-overlay"></div>

      <section class="feedback-window" role="dialog" aria-modal="true" aria-labelledby="feedbackTitle">
        <header class="feedback-header">
          <div>
            <span class="feedback-eyebrow">AJUDE A MELHORAR</span>
            <h2 id="feedbackTitle">Sugestões e avisos</h2>
            <p>Conte para nós o que podemos melhorar no RotaBus.</p>
          </div>

          <button id="closeFeedback" class="feedback-close" aria-label="Fechar formulário">
            &times;
          </button>
        </header>

        <iframe
          src="${formUrl}"
          title="Formulário de sugestões do RotaBus"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin">
        </iframe>
      </section>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", feedbackHTML);

  const button = document.getElementById("feedbackButton");
  const modal = document.getElementById("feedbackModal");
  const close = document.getElementById("closeFeedback");
  const overlay = modal.querySelector(".feedback-overlay");

  function openModal() {
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    close.focus();
  }

  function closeModal() {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    button.focus();
  }

  button.addEventListener("click", openModal);
  close.addEventListener("click", closeModal);
  overlay.addEventListener("click", closeModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });
}

initFeedbackButton();
