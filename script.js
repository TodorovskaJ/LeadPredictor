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
  const currencySelect = getElement("currency-select");
  const startDateInput = getElement("campaign-start");
  const endDateInput = getElement("campaign-end");
  const clearAllButton = getElement("clear-all");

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
  const countFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  const percentFormatter = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const statPercentFormatter = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
  const monthTooltip = document.createElement("div");
  monthTooltip.className = "monthly-chart-tooltip";
  monthTooltip.setAttribute("role", "tooltip");
  monthTooltip.hidden = true;
  const tooltipHeading = document.createElement("strong");
  const tooltipDetails = document.createElement("div");
  tooltipDetails.className = "monthly-chart-tooltip-details";
  monthTooltip.append(tooltipHeading, tooltipDetails);
  document.body.append(monthTooltip);
  const originalLabels = {
    revenue: revenueLabel.textContent,
    orderValue: orderValueLabel.textContent
  };

  reportPeriod.setAttribute("role", "status");
  reportPeriod.setAttribute("aria-live", "polite");
  monthRows.removeAttribute("aria-hidden");
  monthRows.setAttribute("role", "list");

  function setValidity(input, message) {
    input.setCustomValidity(message);
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  function readAmount(input, label, mustBePositive) {
    const value = input.value.trim() === "" ? NaN : input.valueAsNumber;
    let error = "";

    if (!Number.isFinite(value)) {
      error = `${label} is required and must be a valid number.`;
    } else if (value < 0 || (mustBePositive && value === 0)) {
      error = mustBePositive
        ? `${label} must be greater than zero.`
        : `${label} cannot be negative.`;
    }

    setValidity(input, error);
    return { value, valid: !error, error };
  }

  function readResponseRate(input, label, output) {
    const value = input.valueAsNumber;
    const valid = Number.isFinite(value) && value > 0 && value <= 100;
    const error = valid ? "" : `${label} must be greater than 0% and no more than 100%.`;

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
        progress.setAttribute("aria-valuetext", "Unavailable");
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
      setValidity(currencySelect, "Choose USD, EUR, or GBP.");
      return false;
    }

    setValidity(currencySelect, "");
    revenueLabel.textContent = `${originalLabels.revenue} (${currency} ${symbol})`;
    orderValueLabel.textContent = `${originalLabels.orderValue} (${currency} ${symbol})`;
    revenueInput.placeholder = `${symbol}0.00`;
    orderValueInput.placeholder = `${symbol}0.00`;
    revenueInput.title = `Enter the amount in ${currency} (${symbol}).`;
    orderValueInput.title = `Enter the amount in ${currency} (${symbol}).`;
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
      return { months: [], error: "", rangeLabel: "Select campaign dates" };
    }

    if (!start || !end) {
      const message = "Select both campaign start and end dates.";
      setValidity(startDateInput, start ? "" : message);
      setValidity(endDateInput, end ? "" : message);
      return { months: [], error: message, rangeLabel: message };
    }

    if (start > end) {
      const message = "Campaign end date must be on or after the start date.";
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
      const message = "Choose a campaign date range of 120 months or less for the chart.";
      setValidity(endDateInput, message);
      return { months: [], error: message, rangeLabel: message };
    }

    const dateFormatter = new Intl.DateTimeFormat(undefined, {
      month: "short",
      year: "numeric"
    });
    const rangeLabel = `${dateFormatter.format(start)} – ${dateFormatter.format(end)}`;
    return { months, error: "", rangeLabel };
  }

  function formatMonth(date, includeYear) {
    return new Intl.DateTimeFormat(
      undefined,
      includeYear ? { month: "short", year: "2-digit" } : { month: "short" }
    ).format(date);
  }

  function formatTooltipMonth(date) {
    return new Intl.DateTimeFormat(undefined, {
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
      ["Prospects", values.prospects, "prospects"],
      ["Leads", values.leads, "leads"],
      ["Customers", values.customers, "customers"]
    ].forEach(([label, value, category]) => {
      const line = document.createElement("span");
      line.className = "monthly-chart-tooltip-line";
      const swatch = document.createElement("span");
      swatch.className = `monthly-chart-tooltip-swatch monthly-chart-tooltip-swatch--${category}`;
      swatch.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.textContent = `${label}: ${value === null ? "Unavailable" : countFormatter.format(value)}`;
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
      chartCaption.textContent = rangeError || "Select campaign dates to show the monthly forecast.";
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
        `${formatTooltipMonth(month)} — Prospects: ${values.prospects === null ? "unavailable" : countFormatter.format(values.prospects)}; Leads: ${values.leads === null ? "unavailable" : countFormatter.format(values.leads)}; Customers: ${values.customers === null ? "unavailable" : countFormatter.format(values.customers)}`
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
      ? "Estimated counts split available campaign totals evenly across months; remainders go to the earliest months. Some totals are unavailable until inputs are valid."
      : `Estimated counts split campaign totals evenly across ${months.length} month${months.length === 1 ? "" : "s"}; remainders go to the earliest months.`;
  }

  function recalculate() {
    const errors = [];
    const revenue = readAmount(revenueInput, "Total revenue", false);
    const orderValue = readAmount(orderValueInput, "Average order value", true);
    const leadRate = readResponseRate(leadRateInput, "Lead response rate", leadRateOutput);
    const prospectRate = readResponseRate(
      prospectRateInput,
      "Prospect response rate",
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
        const message = "The customer estimate is too large to calculate safely.";
        setValidity(orderValueInput, message);
        errors.push(message);
      }
    }

    if (customers !== null && leadRate.valid) {
      const value = Math.ceil(customers * 100 / leadRate.value);
      if (Number.isSafeInteger(value)) {
        leads = value;
      } else {
        const message = "The lead estimate is too large to calculate safely.";
        setValidity(leadRateInput, message);
        errors.push(message);
      }
    }

    if (leads !== null && prospectRate.valid) {
      const value = Math.ceil(leads * 100 / prospectRate.value);
      if (Number.isSafeInteger(value)) {
        prospects = value;
      } else {
        const message = "The prospect estimate is too large to calculate safely.";
        setValidity(prospectRateInput, message);
        errors.push(message);
      }
    }

    customersOutput.textContent = customers === null ? "—" : countFormatter.format(customers);
    leadsOutput.textContent = leads === null ? "—" : countFormatter.format(leads);
    prospectsOutput.textContent = prospects === null ? "—" : countFormatter.format(prospects);
    updateStatPercentages(prospects, leads, customers);

    const currencyValid = updateCurrencyLabels();
    if (!currencyValid) errors.push("Choose USD, EUR, or GBP.");

    if (!currencyValid) {
      reportPeriod.textContent = "Choose USD, EUR, or GBP.";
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

  currencySelect.addEventListener("change", refresh);
  clearAllButton.addEventListener("click", () => {
    startDateInput.value = "";
    endDateInput.value = "";
    revenueInput.value = "";
    orderValueInput.value = "";
    leadRateInput.value = leadRateInput.defaultValue;
    prospectRateInput.value = prospectRateInput.defaultValue;
    recalculate();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalidInput = form.querySelector(":invalid");
    if (invalidInput) {
      invalidInput.reportValidity();
    }
  });

  refresh();
})();