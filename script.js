(() => {
  "use strict";

  function getElement(id) {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(`LeadPredictor is missing the #${id} element.`);
    }
    return element;
  }

  const form = document.querySelector(".settings-form");
  const revenueInput = getElement("total-revenue");
  const orderValueInput = getElement("average-order-value");
  const leadRateInput = getElement("lead-response-rate");
  const prospectRateInput = getElement("prospect-response-rate");
  const languageSelect = getElement("language-select");
  const currencySelect = getElement("currency-select");
  const startDateInput = getElement("campaign-start");
  const endDateInput = getElement("campaign-end");

  const customersOutput = getElement("customers-result");
  const leadsOutput = getElement("leads-result");
  const prospectsOutput = getElement("prospects-result");
  const customersPercentage = getElement("customers-percentage");
  const leadsPercentage = getElement("leads-percentage");
  const prospectsPercentage = getElement("prospects-percentage");
  const customersProgress = getElement("customers-progress");
  const leadsProgress = getElement("leads-progress");
  const prospectsProgress = getElement("prospects-progress");
  const customersProgressFill = customersProgress.querySelector(".stat-progress-fill");
  const leadsProgressFill = leadsProgress.querySelector(".stat-progress-fill");
  const prospectsProgressFill = prospectsProgress.querySelector(".stat-progress-fill");
  const leadRateOutput = getElement("lead-response-result");
  const prospectRateOutput = getElement("prospect-response-result");
  const reportPeriod = getElement("report-period");
  const monthRows = document.querySelector(".month-rows");
  const chartTicks = document.querySelector(".chart-ticks");
  const chartPlot = document.querySelector(".chart-plot");
  const chartCaption = getElement("chart-description");
  const revenueLabel = document.querySelector('label[for="total-revenue"]');
  const orderValueLabel = document.querySelector('label[for="average-order-value"]');

  if (
    !form ||
    !monthRows ||
    !chartTicks ||
    !chartPlot ||
    !revenueLabel ||
    !orderValueLabel ||
    !customersProgressFill ||
    !leadsProgressFill ||
    !prospectsProgressFill
  ) {
    throw new Error("LeadPredictor dashboard markup is incomplete.");
  }

  const currencySymbols = { USD: "$", EUR: "€", GBP: "£" };
  const locales = { en: "en-US", bg: "bg-BG" };
  const translations = {
    en: {
      documentTitle: "LeadPredictor Dashboard",
      campaignSettings: "Campaign settings",
      home: "LeadPredictor home",
      preferences: "Preferences",
      language: "Language",
      currency: "Currency",
      campaignDetails: "Campaign details",
      campaignStart: "Campaign start",
      campaignEnd: "Campaign end",
      totalRevenue: "Total revenue",
      averageOrderValue: "Average order value",
      campaignMetrics: "Lead campaign metrics",
      monthlyChart: "Monthly people chart",
      months: "Months",
      people: "People",
      funnelStatistics: "Campaign funnel statistics",
      prospects: "Prospects",
      prospectsPercentage: "Prospects percentage",
      leads: "Leads",
      leadsPercentage: "Leads percentage",
      customers: "Customers",
      customersPercentage: "Customers percentage",
      engagement: "ENGAGEMENT",
      responseRatesTitle: "Response rates",
      selectDatesShort: "Select campaign dates",
      leadResponseRate: "Lead response rate",
      prospectResponseRate: "Prospect response rate",
      unavailable: "Unavailable",
      selectCampaignDates: "Select campaign dates to show the monthly forecast.",
      captionMissingTotals: "Estimated counts split available campaign totals evenly across months; remainders go to the earliest months. Some totals are unavailable until inputs are valid.",
      captionDistribution: (monthCount) =>
        `Estimated counts split campaign totals evenly across ${monthCount} month${monthCount === 1 ? "" : "s"}; remainders go to the earliest months.`,
      validation: {
        revenueRequired: "Total revenue is required and must be a valid number.",
        revenueNonNegative: "Total revenue cannot be negative.",
        orderValueRequired: "Average order value is required and must be a valid number.",
        orderValuePositive: "Average order value must be greater than zero.",
        leadRateInvalid: "Lead response rate must be greater than 0% and no more than 100%.",
        prospectRateInvalid: "Prospect response rate must be greater than 0% and no more than 100%.",
        campaignDatesRequired: "Select both campaign start and end dates.",
        campaignEndBeforeStart: "Campaign end date must be on or after the start date.",
        campaignTooLong: "Choose a campaign date range of 120 months or less for the chart.",
        currencyInvalid: "Choose USD, EUR, or GBP.",
        customersTooLarge: "The customer estimate is too large to calculate safely.",
        leadsTooLarge: "The lead estimate is too large to calculate safely.",
        prospectsTooLarge: "The prospect estimate is too large to calculate safely."
      }
    },
    bg: {
      documentTitle: "LeadPredictor — Табло",
      campaignSettings: "Настройки на кампанията",
      home: "Начална страница на LeadPredictor",
      preferences: "Предпочитания",
      language: "Език",
      currency: "Валута",
      campaignDetails: "Данни за кампанията",
      campaignStart: "Начална дата на кампанията",
      campaignEnd: "Крайна дата на кампанията",
      totalRevenue: "Общи приходи",
      averageOrderValue: "Средна стойност на поръчката",
      campaignMetrics: "Показатели на кампанията",
      monthlyChart: "Месечна диаграма на фунията",
      months: "Месеци",
      people: "Хора",
      funnelStatistics: "Статистика на фунията",
      prospects: "Потенциални клиенти",
      prospectsPercentage: "Процент потенциални клиенти",
      leads: "Лийдове",
      leadsPercentage: "Процент лийдове",
      customers: "Клиенти",
      customersPercentage: "Процент клиенти",
      engagement: "ВЗАИМОДЕЙСТВИЕ",
      responseRatesTitle: "Проценти на отговор",
      selectDatesShort: "Изберете дати на кампанията",
      leadResponseRate: "Процент на отговор на лийдове",
      prospectResponseRate: "Процент на отговор на потенциални клиенти",
      unavailable: "Няма данни",
      selectCampaignDates: "Изберете начална и крайна дата на кампанията, за да видите месечната прогноза.",
      captionMissingTotals: "Прогнозните стойности се разпределят равномерно между месеците; остатъкът се добавя към най-ранните месеци. Някои стойности не са налични, докато входните данни не са валидни.",
      captionDistribution: (monthCount) =>
        `Прогнозните стойности се разпределят равномерно между ${monthCount} ${monthCount === 1 ? "месец" : "месеца"}; остатъкът се добавя към най-ранните месеци.`,
      validation: {
        revenueRequired: "Общите приходи са задължителни и трябва да бъдат валидно число.",
        revenueNonNegative: "Общите приходи не могат да бъдат отрицателни.",
        orderValueRequired: "Средната стойност на поръчката е задължителна и трябва да бъде валидно число.",
        orderValuePositive: "Средната стойност на поръчката трябва да е по-голяма от нула.",
        leadRateInvalid: "Процентът на отговор на лийдове трябва да е над 0% и не повече от 100%.",
        prospectRateInvalid: "Процентът на отговор на потенциални клиенти трябва да е над 0% и не повече от 100%.",
        campaignDatesRequired: "Изберете начална и крайна дата на кампанията.",
        campaignEndBeforeStart: "Крайната дата трябва да е след или същата като началната.",
        campaignTooLong: "Изберете период на кампанията от най-много 120 месеца.",
        currencyInvalid: "Изберете USD, EUR или GBP.",
        customersTooLarge: "Прогнозата за клиенти е твърде голяма за безопасно изчисление.",
        leadsTooLarge: "Прогнозата за лийдове е твърде голяма за безопасно изчисление.",
        prospectsTooLarge: "Прогнозата за потенциални клиенти е твърде голяма за безопасно изчисление."
      }
    }
  };
  let currentLanguage = languageSelect.value;
  let currentCopy = translations[currentLanguage];
  let countFormatter;
  let percentFormatter;
  let statPercentFormatter;
  const monthTooltip = document.createElement("div");
  monthTooltip.className = "monthly-chart-tooltip";
  monthTooltip.setAttribute("role", "tooltip");
  monthTooltip.hidden = true;
  const tooltipHeading = document.createElement("strong");
  const tooltipDetails = document.createElement("div");
  tooltipDetails.className = "monthly-chart-tooltip-details";
  monthTooltip.append(tooltipHeading, tooltipDetails);
  document.body.append(monthTooltip);
  reportPeriod.setAttribute("role", "status");
  reportPeriod.setAttribute("aria-live", "polite");
  monthRows.removeAttribute("aria-hidden");
  monthRows.setAttribute("role", "list");

  function updateFormatters() {
    const locale = locales[currentLanguage];
    countFormatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    percentFormatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    statPercentFormatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    });
  }

  function applyStaticTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      if (typeof currentCopy[key] !== "string") {
        throw new Error(`Missing ${currentLanguage} translation for "${key}".`);
      }
      element.textContent = currentCopy[key];
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
      const key = element.getAttribute("data-i18n-aria-label");
      if (typeof currentCopy[key] !== "string") {
        throw new Error(`Missing ${currentLanguage} accessibility translation for "${key}".`);
      }
      element.setAttribute("aria-label", currentCopy[key]);
    });
  }

  function applyLanguage() {
    currentLanguage = languageSelect.value;
    currentCopy = translations[currentLanguage];
    if (!currentCopy) {
      throw new Error(`Unsupported language: ${currentLanguage}`);
    }

    document.documentElement.lang = currentLanguage;
    document.title = currentCopy.documentTitle;
    updateFormatters();
    applyStaticTranslations();
    refresh();
  }

  function setValidity(input, message) {
    input.setCustomValidity(message);
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  function readAmount(input, amountType, mustBePositive) {
    const value = input.value.trim() === "" ? NaN : input.valueAsNumber;
    let error = "";

    if (!Number.isFinite(value)) {
      error = currentCopy.validation[`${amountType}Required`];
    } else if (value < 0 || (mustBePositive && value === 0)) {
      error = mustBePositive
        ? currentCopy.validation.orderValuePositive
        : currentCopy.validation.revenueNonNegative;
    }

    setValidity(input, error);
    return { value, valid: !error, error };
  }

  function readResponseRate(input, rateType, output) {
    const value = input.valueAsNumber;
    const valid = Number.isFinite(value) && value > 0 && value <= 100;
    const error = valid ? "" : currentCopy.validation[`${rateType}RateInvalid`];

    setValidity(input, error);
    output.textContent = Number.isFinite(value)
      ? `${percentFormatter.format(value)}%`
      : "—";
    return { value, valid, error };
  }

  function updateStatPercentages(prospects, leads, customers) {
    const update = (output, progress, fill, value) => {
      const ratio = prospects !== null && prospects > 0 && value !== null
        ? value / prospects * 100
        : null;
      const validRatio = ratio !== null && Number.isFinite(ratio) ? ratio : null;

      output.textContent = validRatio === null
        ? "—"
        : `${statPercentFormatter.format(validRatio)}%`;
      progress.setAttribute("aria-valuenow", validRatio === null ? "0" : String(validRatio));
      if (validRatio === null) {
        progress.setAttribute("aria-valuetext", currentCopy.unavailable);
      } else {
        progress.removeAttribute("aria-valuetext");
      }
      fill.style.width = `${validRatio === null ? 0 : validRatio}%`;
    };

    update(prospectsPercentage, prospectsProgress, prospectsProgressFill, prospects);
    update(leadsPercentage, leadsProgress, leadsProgressFill, leads);
    update(customersPercentage, customersProgress, customersProgressFill, customers);
  }

  function updateCurrencyLabels() {
    const currency = currencySelect.value;
    const symbol = currencySymbols[currency];
    if (!symbol) {
      setValidity(currencySelect, currentCopy.validation.currencyInvalid);
      return false;
    }

    setValidity(currencySelect, "");
    revenueLabel.textContent = `${currentCopy.totalRevenue} (${currency} ${symbol})`;
    orderValueLabel.textContent = `${currentCopy.averageOrderValue} (${currency} ${symbol})`;
    const decimalPlaceholder = currentLanguage === "bg" ? "0,00" : "0.00";
    revenueInput.placeholder = `${symbol}${decimalPlaceholder}`;
    orderValueInput.placeholder = `${symbol}${decimalPlaceholder}`;
    revenueInput.title = currentLanguage === "bg"
      ? `Въведете сумата във валута ${currency} (${symbol}).`
      : `Enter the amount in ${currency} (${symbol}).`;
    orderValueInput.title = currentLanguage === "bg"
      ? `Въведете сумата във валута ${currency} (${symbol}).`
      : `Enter the amount in ${currency} (${symbol}).`;
    return true;
  }

  function parseDate(input) {
    if (!input.value) {
      return null;
    }

    const [year, month, day] = input.value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (
      !Number.isInteger(year) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date;
  }

  function getCampaignMonths() {
    const start = parseDate(startDateInput);
    const end = parseDate(endDateInput);

    if (!startDateInput.value && !endDateInput.value) {
      setValidity(startDateInput, "");
      setValidity(endDateInput, "");
      return { months: [], error: "", rangeLabel: currentCopy.selectDatesShort };
    }

    if (!start || !end) {
      const message = currentCopy.validation.campaignDatesRequired;
      setValidity(startDateInput, start ? "" : message);
      setValidity(endDateInput, end ? "" : message);
      return { months: [], error: message, rangeLabel: message };
    }

    if (start > end) {
      const message = currentCopy.validation.campaignEndBeforeStart;
      setValidity(startDateInput, "");
      setValidity(endDateInput, message);
      return { months: [], error: message, rangeLabel: message };
    }

    setValidity(startDateInput, "");
    setValidity(endDateInput, "");

    const months = [];
    const current = new Date(start.getFullYear(), start.getMonth(), 1);
    const finalMonth = new Date(end.getFullYear(), end.getMonth(), 1);
    while (current <= finalMonth && months.length <= 120) {
      months.push(new Date(current));
      current.setMonth(current.getMonth() + 1);
    }

    if (months.length > 120) {
      const message = currentCopy.validation.campaignTooLong;
      setValidity(endDateInput, message);
      return { months: [], error: message, rangeLabel: message };
    }

    const dateFormatter = new Intl.DateTimeFormat(locales[currentLanguage], {
      month: "short",
      year: "numeric"
    });
    const rangeLabel = `${dateFormatter.format(start)} – ${dateFormatter.format(end)}`;
    return { months, error: "", rangeLabel };
  }

  function formatMonth(date, includeYear) {
    return new Intl.DateTimeFormat(
      locales[currentLanguage],
      includeYear ? { month: "short", year: "2-digit" } : { month: "short" }
    ).format(date);
  }

  function formatTooltipMonth(date) {
    return new Intl.DateTimeFormat(locales[currentLanguage], {
      month: "long",
      year: "numeric"
    }).format(date);
  }

  function getAxisScale(maxValue) {
    const rawStep = Math.max(1, maxValue / 6);
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const normalized = rawStep / magnitude;
    const interval =
      normalized <= 1 ? 1 :
      normalized <= 2 ? 2 :
      normalized <= 2.5 ? 2.5 :
      normalized <= 5 ? 5 : 10;
    const step = interval * magnitude;

    return {
      maximum: Math.max(step, Math.ceil(maxValue / step) * step),
      step: step
    };
  }

  function renderAxisTicks(maximum, step) {
    const tickCount = maximum / step + 1;
    const labelWidth = Math.max(34, countFormatter.format(maximum).length * 6 + 12);
    const minWidth = tickCount <= 8 ? 0 : tickCount * labelWidth + 90;
    chartPlot.style.setProperty("--chart-min-width", `${minWidth}px`);
    chartTicks.replaceChildren(...Array.from(
      { length: tickCount },
      (_, index) => {
        const tick = document.createElement("span");
        tick.textContent = countFormatter.format(index * step);
        return tick;
      }
    ));
  }

  function distributeTotal(total, monthCount) {
    if (total === null) {
      return monthsUnavailable(monthCount);
    }

    const base = Math.floor(total / monthCount);
    const remainder = total % monthCount;
    return Array.from(
      { length: monthCount },
      (_, index) => base + (index < remainder ? 1 : 0)
    );
  }

  function monthsUnavailable(monthCount) {
    return Array.from({ length: monthCount }, () => null);
  }

  function moveTooltip(clientX, clientY) {
    const gap = 14;
    const edge = 8;
    const bounds = monthTooltip.getBoundingClientRect();
    let left = clientX + gap;
    let top = clientY + gap;

    if (left + bounds.width > window.innerWidth - edge) {
      left = clientX - bounds.width - gap;
    }
    if (top + bounds.height > window.innerHeight - edge) {
      top = clientY - bounds.height - gap;
    }

    monthTooltip.style.left = `${Math.max(edge, left)}px`;
    monthTooltip.style.top = `${Math.max(edge, top)}px`;
  }

  function showTooltip(month, values, clientX, clientY) {
    tooltipHeading.textContent = month;
    tooltipDetails.replaceChildren();

    [
      [currentCopy.prospects, values.prospects, "prospects"],
      [currentCopy.leads, values.leads, "leads"],
      [currentCopy.customers, values.customers, "customers"]
    ].forEach(([label, value, category]) => {
      const line = document.createElement("span");
      line.className = "monthly-chart-tooltip-line";
      const swatch = document.createElement("span");
      swatch.className = `monthly-chart-tooltip-swatch monthly-chart-tooltip-swatch--${category}`;
      swatch.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.textContent = `${label}: ${value === null ? currentCopy.unavailable : countFormatter.format(value)}`;
      line.append(swatch, text);
      tooltipDetails.append(line);
    });

    monthTooltip.hidden = false;
    moveTooltip(clientX, clientY);
  }

  function hideTooltip() {
    monthTooltip.hidden = true;
  }

  function renderChart(months, totals, rangeError) {
    hideTooltip();
    monthRows.replaceChildren();

    if (months.length === 0) {
      monthRows.style.removeProperty("--month-count");
      renderAxisTicks(120, 20);
      chartCaption.textContent = rangeError || currentCopy.selectCampaignDates;
      return;
    }

    monthRows.style.setProperty("--month-count", months.length);
    const monthlyTotals = {
      prospects: distributeTotal(totals.prospects, months.length),
      leads: distributeTotal(totals.leads, months.length),
      customers: distributeTotal(totals.customers, months.length)
    };
    const stackedTotals = months.map((_, index) =>
      ["prospects", "leads", "customers"].reduce(
        (sum, category) => sum + (monthlyTotals[category][index] || 0),
        0
      )
    );
    const maxCount = Math.max(0, ...stackedTotals);
    const scale = getAxisScale(maxCount);
    const includeYear = months[0].getFullYear() !== months[months.length - 1].getFullYear();

    months.forEach((month, index) => {
      const row = document.createElement("div");
      row.className = "month-row";
      row.setAttribute("role", "listitem");

      const monthName = document.createElement("span");
      monthName.className = "month-name";
      monthName.textContent = formatMonth(month, includeYear);

      const track = document.createElement("span");
      track.className = "month-track";
      track.setAttribute("role", "img");
      const values = {
        prospects: monthlyTotals.prospects[index],
        leads: monthlyTotals.leads[index],
        customers: monthlyTotals.customers[index]
      };
      track.setAttribute(
        "aria-label",
        `${formatTooltipMonth(month)} — ${currentCopy.prospects}: ${values.prospects === null ? currentCopy.unavailable : countFormatter.format(values.prospects)}; ${currentCopy.leads}: ${values.leads === null ? currentCopy.unavailable : countFormatter.format(values.leads)}; ${currentCopy.customers}: ${values.customers === null ? currentCopy.unavailable : countFormatter.format(values.customers)}`
      );

      ["prospects", "leads", "customers"].forEach((category) => {
        const segment = document.createElement("span");
        segment.className = `month-segment month-segment--${category}`;
        segment.setAttribute("aria-hidden", "true");
        segment.style.width = values[category] === null
          ? "0%"
          : `${(values[category] / scale.maximum) * 100}%`;
        track.append(segment);
      });

      track.addEventListener("pointerenter", (event) => {
        showTooltip(formatTooltipMonth(month), values, event.clientX, event.clientY);
      });
      track.addEventListener("pointermove", (event) => {
        if (!monthTooltip.hidden) {
          moveTooltip(event.clientX, event.clientY);
        }
      });
      track.addEventListener("pointerleave", hideTooltip);
      track.addEventListener("focus", () => {
        const bounds = track.getBoundingClientRect();
        showTooltip(
          formatTooltipMonth(month),
          values,
          bounds.left + Math.min(bounds.width / 2, 160),
          bounds.top + bounds.height / 2
        );
      });
      track.addEventListener("blur", hideTooltip);
      track.tabIndex = 0;

      row.append(monthName, track);
      monthRows.append(row);
    });

    renderAxisTicks(scale.maximum, scale.step);

    const hasMissingTotals = Object.values(totals).some((value) => value === null);
    chartCaption.textContent = hasMissingTotals
      ? currentCopy.captionMissingTotals
      : currentCopy.captionDistribution(months.length);
  }

  function recalculate() {
    const errors = [];
    const revenue = readAmount(revenueInput, "revenue", false);
    const orderValue = readAmount(orderValueInput, "orderValue", true);
    const leadRate = readResponseRate(leadRateInput, "lead", leadRateOutput);
    const prospectRate = readResponseRate(
      prospectRateInput,
      "prospect",
      prospectRateOutput
    );
    const campaign = getCampaignMonths();

    if (!revenue.valid) errors.push(revenue.error);
    if (!orderValue.valid) errors.push(orderValue.error);
    if (!leadRate.valid) errors.push(leadRate.error);
    if (!prospectRate.valid) errors.push(prospectRate.error);
    if (campaign.error) errors.push(campaign.error);

    let customers = null;
    let leads = null;
    let prospects = null;

    if (revenue.valid && orderValue.valid) {
      const value = Math.ceil(revenue.value / orderValue.value);
      if (Number.isSafeInteger(value)) {
        customers = value;
      } else {
        const message = currentCopy.validation.customersTooLarge;
        setValidity(orderValueInput, message);
        errors.push(message);
      }
    }

    if (customers !== null && leadRate.valid) {
      const value = Math.ceil(customers * 100 / leadRate.value);
      if (Number.isSafeInteger(value)) {
        leads = value;
      } else {
        const message = currentCopy.validation.leadsTooLarge;
        setValidity(leadRateInput, message);
        errors.push(message);
      }
    }

    if (leads !== null && prospectRate.valid) {
      const value = Math.ceil(leads * 100 / prospectRate.value);
      if (Number.isSafeInteger(value)) {
        prospects = value;
      } else {
        const message = currentCopy.validation.prospectsTooLarge;
        setValidity(prospectRateInput, message);
        errors.push(message);
      }
    }

    customersOutput.textContent = customers === null ? "—" : countFormatter.format(customers);
    leadsOutput.textContent = leads === null ? "—" : countFormatter.format(leads);
    prospectsOutput.textContent = prospects === null ? "—" : countFormatter.format(prospects);
    updateStatPercentages(prospects, leads, customers);

    const currencyValid = updateCurrencyLabels();
    if (!currencyValid) errors.push(currentCopy.validation.currencyInvalid);

    if (!currencyValid) {
      reportPeriod.textContent = currentCopy.validation.currencyInvalid;
    } else if (!revenue.valid && !orderValue.valid) {
      reportPeriod.textContent = "";
    } else if (!revenue.valid) {
      reportPeriod.textContent = revenue.error;
    } else if (!orderValue.valid) {
      reportPeriod.textContent = orderValue.error;
    } else if (!leadRate.valid) {
      reportPeriod.textContent = leadRate.error;
    } else if (!prospectRate.valid) {
      reportPeriod.textContent = prospectRate.error;
    } else {
      reportPeriod.textContent = campaign.rangeLabel;
    }
    reportPeriod.hidden = reportPeriod.textContent === "";
    reportPeriod.title = errors.join(" ");

    renderChart(
      campaign.months,
      { prospects, leads, customers },
      campaign.error
    );
  }

  function refresh() {
    updateCurrencyLabels();
    recalculate();
  }

  [
    revenueInput,
    orderValueInput,
    leadRateInput,
    prospectRateInput,
    startDateInput,
    endDateInput
  ].forEach((input) => {
    input.addEventListener("input", recalculate);
    input.addEventListener("change", recalculate);
  });

  languageSelect.addEventListener("change", applyLanguage);
  currencySelect.addEventListener("change", refresh);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalidInput = form.querySelector(":invalid");
    if (invalidInput) {
      invalidInput.reportValidity();
    }
  });

  applyLanguage();
})();