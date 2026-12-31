// Order form: conditional fields, validation, and Formspree-style submission.
(function () {
  var form = document.getElementById('order-form');
  if (!form) return;
  var cfg = window.ALASKA_ECU_CONFIG || {};
  var endpoint = (cfg.FORM_ENDPOINT || '').trim();
  if (endpoint) form.setAttribute('action', endpoint);

  var SRS = 'SRS / Airbag Module';
  var moduleSel = document.getElementById('order-module-type');
  var srsRow = document.getElementById('srs-row');
  var srsBox = document.getElementById('order-srs-confirm');
  var srsErr = document.getElementById('order-srs-error');
  var terms = document.getElementById('order-terms');
  var termsErr = document.getElementById('order-terms-error');
  var heard = document.getElementById('order-heard');
  var otherWrap = document.getElementById('heard-other-wrap');
  var otherInput = document.getElementById('order-heard-other');
  var formErr = document.getElementById('order-form-error');
  var status = document.getElementById('order-status');
  var submit = document.getElementById('order-submit');
  var vin = document.getElementById('order-vin');

  function isLocalPreview() {
    var h = location.hostname;
    return location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]' || h === '';
  }

  function syncSrs() {
    var on = moduleSel.value === SRS;
    srsRow.hidden = !on;
    srsBox.required = on;
    srsBox.disabled = !on; // disabled fields are not submitted
    if (!on) { srsBox.checked = false; srsErr.hidden = true; }
  }
  function syncHeard() {
    var on = heard.value === 'Other';
    otherWrap.hidden = !on;
    otherInput.required = on;
    otherInput.disabled = !on;
    if (!on) otherInput.value = '';
  }
  moduleSel.addEventListener('change', syncSrs);
  heard.addEventListener('change', syncHeard);
  srsBox.addEventListener('change', function () { if (srsBox.checked) srsErr.hidden = true; });
  terms.addEventListener('change', function () { if (terms.checked) termsErr.hidden = true; });
  vin.addEventListener('input', function () {
    var pos = vin.selectionStart;
    vin.value = vin.value.toUpperCase().replace(/\s+/g, '');
    try { vin.setSelectionRange(pos, pos); } catch (e) {}
  });
  form.addEventListener('reset', function () { setTimeout(function () { syncSrs(); syncHeard(); }, 0); });
  syncSrs();
  syncHeard();

  function showStatus(kind, text) {
    status.className = 'form-status ' + kind;
    status.textContent = text;
    status.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formErr.hidden = true;
    status.hidden = true;
    var ok = true;

    // Native checks for required fields, email format, VIN pattern.
    if (!form.checkValidity()) {
      ok = false;
      form.reportValidity();
    }
    if (!terms.checked) {
      termsErr.hidden = false;
      if (ok) terms.focus();
      ok = false;
    }
    if (moduleSel.value === SRS && !srsBox.checked) {
      srsErr.hidden = false;
      if (ok) srsBox.focus();
      ok = false;
    }
    if (!ok) return;

    if (form._gotcha && form._gotcha.value) return; // honeypot

    if (!endpoint) {
      if (isLocalPreview()) {
        showStatus('notice', 'Form not connected yet: no form endpoint is set in /assets/config.js, so this order request was not sent. (This notice only appears in local preview.)');
      } else {
        showStatus('error', "Sorry, the order form isn't available right now. Please email info@alaskaecu.com or text (907) 671-8382 with your VIN and a photo of the module label.");
      }
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending...';
    var data = new FormData(form);
    fetch(endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) {
          if (res.ok && json.ok !== false && !json.errors) return json;
          var msg = 'Something went wrong. Please try again.';
          if (json && Array.isArray(json.errors) && json.errors.length) {
            msg = json.errors.map(function (x) { return x.message; }).join(', ');
          } else if (json && json.error) { msg = json.error; }
          throw new Error(msg);
        });
      })
      .then(function () {
        form.reset();
        showStatus('success', "Thanks! Your order request is in. We'll confirm coverage and price before you pay or ship anything.");
      })
      .catch(function (err) {
        formErr.textContent = (err && err.message) ? err.message : 'Something went wrong. Please try again.';
        formErr.hidden = false;
      })
      .then(function () {
        submit.disabled = false;
        submit.textContent = 'Submit Order Request';
      });
  });
})();
