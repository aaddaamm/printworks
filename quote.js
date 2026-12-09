import {
  isQuoteContact,
  isQuoteShareLink,
  quoteFileError,
} from "./assets/quote-validation.mjs?v=20261209-quote-upload";

(() => {
  const form = document.getElementById("quote-form");
  const error = document.getElementById("form-error");
  const success = document.getElementById("form-success");
  const submitButton = form.querySelector("button[type='submit']");
  const defaultButtonText = submitButton.textContent.trim();
  const attachmentInput = form.elements.attachment;
  const fields = [
    form.elements.details,
    attachmentInput,
    form.elements.shareLink,
    form.elements.contact,
  ];
  const messages = {
    attachment:
      "This file could not be attached. Choose another file or use a share link.",
    details: "Describe what you need in a few words.",
    shareLink: "Paste a full web link or leave this blank.",
    contact:
      "Enter an email like name@example.com or a phone number with area code.",
  };
  let previousPayload;
  let previousFile;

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
  const project = campaign.get("project");
  if (project === "replacement") {
    form.elements.details.placeholder =
      "What broke, and what does it connect to?";
  } else if (project === "model") {
    form.elements.details.placeholder =
      "What is the finished size, and how many copies do you need?";
  }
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

  const removeFile = document.getElementById("remove-attachment");
  attachmentInput.addEventListener("change", () => {
    removeFile.hidden = !attachmentInput.files.length;
  });
  removeFile.addEventListener("click", () => {
    attachmentInput.value = "";
    removeFile.hidden = true;
    showFieldError(attachmentInput);
    attachmentInput.focus();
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
    const file = attachmentInput.files[0];
    const fileError = file ? quoteFileError(file) : "";
    const invalid = {
      attachment: Boolean(fileError),
      details: !payload.details,
      shareLink:
        payload.shareLink.length > 2048 || !isQuoteShareLink(payload.shareLink),
      contact: !isQuoteContact(payload.contact),
    };
    fields.forEach((field) => {
      showFieldError(
        field,
        invalid[field.name]
          ? field === attachmentInput
            ? fileError
            : messages[field.name]
          : "",
      );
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
    if (serialized !== previousPayload || file !== previousFile) {
      form.dataset.requestId =
        globalThis.crypto?.randomUUID?.() ??
        Date.now() + "-" + Math.random().toString(36).slice(2);
      previousPayload = serialized;
      previousFile = file;
    }
    const requestId = form.dataset.requestId;

    track("quote_form_submit", {
      route: "/quote",
    });

    submitButton.disabled = true;
    fields.forEach((field) => {
      field.readOnly = true;
    });
    attachmentInput.disabled = true;
    removeFile.disabled = true;
    submitButton.textContent = file ? "Uploading and sending…" : "Sending…";

    try {
      const quote = JSON.stringify({ requestId, ...payload });
      const multipart = new FormData();
      if (file) {
        multipart.append("quote", quote);
        multipart.append("attachment", file);
      }
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: file ? undefined : { "Content-Type": "application/json" },
        body: file ? multipart : quote,
      });

      if (response.status === 413 || response.status === 429) {
        const limited = response.status === 429;
        error.textContent = limited
          ? "Too many uploads. Remove the attachment and use a share link, or try again in 10 minutes."
          : "The upload is too large. Choose a file up to 4 MB or use a share link.";
        error.hidden = false;
        error.focus();
        track("quote_form_error", {
          route: "/quote",
          reason: limited ? "upload_limited" : "file_too_large",
        });
        return;
      }
      if (response.status === 400) {
        const { field: name } = await response.json();
        const field = fields.find((input) => input.name === name);
        if (field) {
          showFieldError(field, messages[name]);
          attachmentInput.disabled = false;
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
      removeFile.hidden = true;
      delete form.dataset.requestId;
      previousPayload = undefined;
      previousFile = undefined;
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
      attachmentInput.disabled = false;
      removeFile.disabled = false;
      submitButton.disabled = false;
      submitButton.textContent = defaultButtonText;
    }
  });
})();
