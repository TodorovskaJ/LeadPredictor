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

  const customersOutput = getElement("customers-result");
  const leadsOutput = getElement("leads-result");
  const prospectsOutput = getElement("prospects-result");
  const leadRateOutput = getElement("lead-response-result");
  const prospectRateOutput = getElement("prospect-response-result");
  const reportPeriod = getElement("report-period");
  const monthRows = document.querySelector(".month-rows");
  const chartTicks = document.querySelector(".chart-ticks");
  const chartCaption = getElement("chart-description");
  const revenueLabel = document.querySelector('label[for="total-revenue"]');
  const orderValueLabel = document.querySelector('label[for="average-order-value"]');

  if (!form || !monthRows || !chartTicks || !revenueLabel || !orderValueLabel) {
    throw new Error("LeadPredictor dashboard markup is incomplete.");
  }

  const currencySymbols = { USD: "$", EUR: "€", GBP: "£" };
  const countFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  const percentFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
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

  function getAxisScale(maxValue) {
    if (maxValue <= 0) {
      return { maximum: 100, step: 25 };
    }

    const rawStep = maxValue / 4;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const normalized = rawStep / magnitude;
    const niceUnit = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
    const step = Math.max(1, niceUnit * magnitude);
    return { maximum: step * 4, step };
  }

  function renderChart(months, prospects, rangeError) {
    monthRows.replaceChildren();

    if (months.length === 0) {
      chartTicks.replaceChildren(...[0, 50, 100, 150, 200].map((value) => {
        const tick = document.createElement("span");
        tick.textContent = String(value);
        return tick;
      }));
      chartCaption.textContent = rangeError || "Select campaign dates to show the monthly forecast.";
      return;
    }

    const counts = prospects === null
      ? months.map(() => null)
      : months.map((_, index) => {
          const base = Math.floor(prospects / months.length);
          const remainder = prospects % months.length;
          return base + (index < remainder ? 1 : 0);
        });
    const maxCount = Math.max(0, ...counts.filter(Number.isFinite));
    const scale = getAxisScale(maxCount);
    const includeYear = months[0].getFullYear() !== months[months.length - 1].getFullYear();

    months.forEach((month, index) => {
      const count = counts[index];
      const row = document.createElement("div");
      row.className = "month-row";
      row.setAttribute("role", "listitem");

      const monthName = document.createElement("span");
      monthName.className = "month-name";
      monthName.textContent = formatMonth(month, includeYear);

      const track = document.createElement("span");
      track.className = "month-track";
      track.setAttribute("role", "img");
      track.setAttribute(
        "aria-label",
        count === null
          ? `${monthName.textContent}: forecast unavailable`
          : `${monthName.textContent}: ${countFormatter.format(count)} estimated prospects`
      );

      if (count !== null && count > 0) {
        const bar = document.createElement("span");
        bar.className = "month-bar";
        bar.setAttribute("aria-hidden", "true");
        bar.style.display = "block";
        bar.style.width = `${Math.min(100, (count / scale.maximum) * 100)}%`;
        bar.style.height = "100%";
        bar.style.borderRadius = "0 5px 5px 0";
        bar.style.background = "linear-gradient(90deg, #2879de, #55adff)";
        bar.style.boxShadow = "0 0 12px rgba(76, 157, 255, 0.24)";
        bar.style.transition = "width 250ms ease";
        track.append(bar);
      }

      row.append(monthName, track);
      monthRows.append(row);
    });

    chartTicks.replaceChildren(...Array.from({ length: 5 }, (_, index) => {
      const tick = document.createElement("span");
      tick.textContent = countFormatter.format(scale.step * index);
      return tick;
    }));

    chartCaption.textContent = prospects === null
      ? "Enter valid revenue and response rates to calculate the monthly forecast."
      : `Estimated prospects evenly distributed across ${months.length} campaign month${months.length === 1 ? "" : "s"}.`;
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

    const currencyValid = updateCurrencyLabels();
    if (!currencyValid) errors.push("Choose USD, EUR, or GBP.");

    if (!currencyValid) {
      reportPeriod.textContent = "Choose USD, EUR, or GBP.";
    } else if (!revenue.valid && !orderValue.valid) {
      reportPeriod.textContent = "Enter total revenue and average order value.";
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
    reportPeriod.title = errors.join(" ");

    renderChart(campaign.months, prospects, campaign.error);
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
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalidInput = form.querySelector(":invalid");
    if (invalidInput) {
      invalidInput.reportValidity();
    }
  });

  refresh();
})();