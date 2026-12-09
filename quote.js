import {
  isQuoteContact,
  isQuoteShareLink,
} from "./assets/quote-validation.mjs";

(() => {
  const form = document.getElementById("quote-form");
  const error = document.getElementById("form-error");
  const success = document.getElementById("form-success");
  const submitButton = form.querySelector("button[type='submit']");
  const defaultButtonText = submitButton.textContent.trim();
  const fields = [
    form.elements.details,
    form.elements.shareLink,
    form.elements.contact,
  ];
  const messages = {
    details: "Describe what you need in a few words.",
    shareLink: "Paste a full web link or leave this blank.",
    contact:
      "Enter an email like name@example.com or a phone number with area code.",
  };
  let previousPayload;

  function showFieldError(field, message = "") {
    const note = document.getElementById(field.name + "-error");
    note.textContent = message;
    note.hidden = !message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function focusInvalidField(field) {
    const disclosure = field.closest("details");
    if (disclosure) disclosure.open = true;
    field.focus();
  }
  let formStarted = false;

  const track = (name, data = {}) => {
    try {
      window.va("event", { name, data });
    } catch (error) {
      window.logger.warn("analytics_event_failed", { event: name, error });
      // Analytics should never interrupt the quote flow.
    }
  };

  window.logger.info("page_ready", { route: "/quote" });

  const campaign = new URLSearchParams(window.location.search);
  const campaignDetails = [
    ["utm_source", "Source"],
    ["utm_medium", "Medium"],
    ["utm_campaign", "Campaign"],
    ["utm_content", "Content"],
    ["utm_term", "Term"],
  ]
    .map(([key, label]) => {
      const value = campaign.get(key);
      return value ? `${label}: ${value.slice(0, 120)}` : null;
    })
    .filter(Boolean);

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      showFieldError(field);
      if (!formStarted) {
        formStarted = true;
        track("quote_form_start", { route: "/quote" });
      }
    });
  });

  document.querySelectorAll(".js-track-phone").forEach((link) => {
    link.addEventListener("click", () => {
      track("quote_phone_click", { route: "/quote" });
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitButton.disabled) return;
    error.hidden = true;
    success.hidden = true;

    const data = new FormData(form);
    const payload = {
      contact: data.get("contact").trim(),
      details: data.get("details").trim(),
      shareLink: data.get("shareLink").trim(),
      companyWebsite: data.get("companyWebsite"),
      campaign: campaignDetails,
    };
    const invalid = {
      details: !payload.details,
      shareLink:
        payload.shareLink.length > 2048 || !isQuoteShareLink(payload.shareLink),
      contact: !isQuoteContact(payload.contact),
    };
    fields.forEach((field) => {
      showFieldError(field, invalid[field.name] ? messages[field.name] : "");
    });
    const firstInvalid = fields.find((field) => invalid[field.name]);
    if (firstInvalid) {
      error.textContent =
        "Check the message next to each field before sending.";
      error.hidden = false;
      focusInvalidField(firstInvalid);
      track("quote_form_error", { route: "/quote", reason: "invalid_fields" });
      return;
    }

    const serialized = JSON.stringify(payload);
    if (serialized !== previousPayload) {
      form.dataset.requestId =
        globalThis.crypto?.randomUUID?.() ??
        Date.now() + "-" + Math.random().toString(36).slice(2);
      previousPayload = serialized;
    }
    const requestId = form.dataset.requestId;

    track("quote_form_submit", {
      route: "/quote",
    });

    submitButton.disabled = true;
    fields.forEach((field) => {
      field.readOnly = true;
    });
    submitButton.textContent = "Sending…";

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, ...payload }),
      });

      if (response.status === 400) {
        const { field: name } = await response.json();
        const field = fields.find((input) => input.name === name);
        if (field) {
          showFieldError(field, messages[name]);
          focusInvalidField(field);
          track("quote_form_error", {
            route: "/quote",
            reason: "invalid_fields",
          });
          return;
        }
      }
      if (!response.ok)
        throw new Error(`Quote API returned ${response.status}`);

      window.logger.info("quote_email_accepted", {
        request_id: requestId,
      });
      track("quote_form_success", { route: "/quote" });
      form.reset();
      delete form.dataset.requestId;
      previousPayload = undefined;
      formStarted = false;
      success.textContent =
        "Thanks for the details. I’ll reply with pricing and timing or ask for anything else I need.";
      success.hidden = false;
      success.focus();
    } catch (submissionError) {
      window.logger.error("quote_email_failed", {
        request_id: requestId,
        error: submissionError,
      });
      track("quote_form_error", { route: "/quote", reason: "send_failed" });
      error.textContent =
        "I couldn’t send your request. Please try again, or call (508) 828-0090.";
      error.hidden = false;
      error.focus();
    } finally {
      fields.forEach((field) => {
        field.readOnly = false;
      });
      submitButton.disabled = false;
      submitButton.textContent = defaultButtonText;
    }
  });
})();
