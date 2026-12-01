/**
 * D'Souza Hill Top Resorts and Lawns — Configurable Booking & Enquiry Handler
 * -----------------------------------------------------------------------------
 * Enforces real delivery verification:
 * - Submits to a configured external endpoint (Formspree / Web3Forms / Webhook)
 *   OR to the local Node backend endpoint (/api/enquiry).
 * - NEVER displays a fake success message if the submission was not actually
 *   accepted by a live backend or email service.
 * - Generates a complete pre-filled WhatsApp enquiry message and Call Now option.
 */

(function () {
  "use strict";

  const cfg = window.RESORT_CONFIG || {};

  function buildEnquiryWhatsAppText(payload) {
    const lines = [
      `Hello ${cfg.brand ? cfg.brand.name : "D'Souza Hill Top Resorts and Lawns"},`,
      `I would like to submit a booking enquiry:`,
      ``,
      `• Full Name: ${payload.fullName}`,
      `• Mobile Number: ${payload.mobile}`,
      payload.email ? `• Email: ${payload.email}` : null,
      `• Enquiry Type: ${payload.enquiryType}`,
      payload.preferredDate ? `• Preferred Date: ${payload.preferredDate}` : null,
      payload.adults !== "" ? `• Adults: ${payload.adults}` : null,
      payload.children !== "" ? `• Children: ${payload.children}` : null,
      payload.accommodationRequired ? `• Accommodation Required: ${payload.accommodationRequired}` : null,
      payload.foodRequirement ? `• Food Requirement: ${payload.foodRequirement}` : null,
      payload.additionalRequirements ? `• Additional Notes: ${payload.additionalRequirements}` : null,
      ``,
      `Please share availability and details.`
    ].filter((line) => line !== null);

    return lines.join("\n");
  }

  function showStatus(statusEl, variant, html) {
    statusEl.className = `form-status is-visible form-status--${variant}`;
    statusEl.innerHTML = html;
    statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderWhatsAppAndCallActions(whatsappUrl) {
    const primaryTel = (cfg.contact && cfg.contact.primaryPhoneTel) || "+917028072779";
    const primaryDisplay = (cfg.contact && cfg.contact.primaryPhoneDisplay) || "7028072779";
    return `
      <div class="btn-group" style="margin-top: 14px;">
        <a class="btn btn--whatsapp btn--sm" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
          Send Details on WhatsApp
        </a>
        <a class="btn btn--primary btn--sm" href="tel:${primaryTel}">
          Call Now (${primaryDisplay})
        </a>
      </div>
    `;
  }

  async function submitToBackend(payload) {
    const enquiryCfg = cfg.enquiry || {};

    // Option A: Web3Forms if access key is configured
    if (enquiryCfg.web3formsAccessKey) {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: enquiryCfg.web3formsAccessKey,
          subject: `New Resort Enquiry: ${payload.enquiryType} — ${payload.fullName}`,
          from_name: payload.fullName,
          ...payload
        })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        return { delivered: true, channel: "email service" };
      }
      throw new Error(json.message || "External email service rejected the enquiry.");
    }

    // Option B: Custom external endpoint (e.g., Formspree / webhook)
    if (enquiryCfg.externalEndpoint) {
      const res = await fetch(enquiryCfg.externalEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        return { delivered: true, channel: "configured enquiry endpoint" };
      }
      throw new Error(`Endpoint returned HTTP ${res.status}.`);
    }

    // Option C: Local/Server API endpoint (/api/enquiry) when hosted via HTTP(S)
    if (window.location.protocol !== "file:" && enquiryCfg.localApiEndpoint) {
      const res = await fetch(enquiryCfg.localApiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const json = await res.json();
        if (json && json.ok) {
          return { delivered: true, referenceId: json.id, channel: "resort enquiry server" };
        }
      }
      throw new Error("Enquiry API endpoint is not active on this host.");
    }

    throw new Error("No live enquiry backend or email integration is active in static file mode.");
  }

  function initEnquiryForm() {
    const form = document.getElementById("booking-enquiry-form");
    if (!form) return;

    const statusEl = document.getElementById("enquiry-form-status");
    const submitBtn = form.querySelector("button[type='submit']");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const fullName = form.fullName.value.trim();
      const mobile = form.mobile.value.trim();
      const email = form.email.value.trim();
      const enquiryType = form.enquiryType.value;
      const preferredDate = form.preferredDate.value;
      const adults = form.adults.value.trim();
      const children = form.children.value.trim();
      const accommodationRequired = form.accommodationRequired.value;
      const foodRequirement = form.foodRequirement.value;
      const additionalRequirements = form.additionalRequirements.value.trim();

      if (!fullName || !mobile || !enquiryType) {
        showStatus(
          statusEl,
          "error",
          "<strong>Please complete required fields:</strong> Full Name, Mobile Number, and Enquiry Type are required."
        );
        return;
      }

      if (mobile.replace(/\D/g, "").length < 10) {
        showStatus(
          statusEl,
          "error",
          "<strong>Invalid Mobile Number:</strong> Please enter a valid 10-digit mobile number."
        );
        return;
      }

      const payload = {
        fullName,
        mobile,
        email,
        enquiryType,
        preferredDate,
        adults,
        children,
        accommodationRequired,
        foodRequirement,
        additionalRequirements,
        sourcePage: window.location.pathname
      };

      const whatsappText = buildEnquiryWhatsAppText(payload);
      const whatsappUrl = window.ResortUI
        ? window.ResortUI.buildWhatsAppUrl(whatsappText)
        : `https://wa.me/917028072779?text=${encodeURIComponent(whatsappText)}`;

      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting Enquiry...";

      try {
        const result = await submitToBackend(payload);
        const refText = result.referenceId ? ` (Reference: <code>${result.referenceId}</code>)` : "";
        showStatus(
          statusEl,
          "success",
          `
            <strong>Thank you, ${escapeHtml(fullName)}! Your enquiry has been received${refText}.</strong>
            <p style="margin:8px 0 0;">For faster confirmation, you can also share your pre-filled enquiry directly on WhatsApp or call our booking desk.</p>
            ${renderWhatsAppAndCallActions(whatsappUrl)}
          `
        );
        form.reset();
      } catch (err) {
        showStatus(
          statusEl,
          "warning",
          `
            <strong>Direct server/email delivery is not active on this host.</strong>
            <p style="margin:8px 0 0;">To ensure your booking request is received immediately without delay, please send your pre-filled enquiry via WhatsApp or call us directly (${escapeHtml(err.message)}).</p>
            ${renderWhatsAppAndCallActions(whatsappUrl)}
          `
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", initEnquiryForm);
})();
