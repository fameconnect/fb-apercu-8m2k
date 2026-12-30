/* Validation commune des formulaires FrenchyBrod (FormSubmit) */
(function () {
  var forms = document.querySelectorAll('form[action*="formsubmit"]');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var msg = form.querySelector('[id$="-msg"]');
      if (msg) msg.style.color = '#B23A2E';
      var missing = Array.prototype.slice
        .call(form.querySelectorAll('[required]'))
        .filter(function (el) { return !el.value.trim(); });
      if (missing.length) {
        e.preventDefault();
        if (msg) msg.textContent = 'Merci de remplir les champs obligatoires (*).';
        return;
      }
      var mail = form.querySelector('input[type="email"]');
      if (mail && mail.value.trim() && !/^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/.test(mail.value.trim())) {
        e.preventDefault();
        if (msg) msg.textContent = 'Vérifiez votre adresse e-mail.';
        return;
      }
      var files = [];
      form.querySelectorAll('input[type="file"]').forEach(function (i) {
        Array.prototype.forEach.call(i.files || [], function (f) { files.push(f); });
      });
      var big = files.filter(function (f) { return f.size > 10 * 1024 * 1024; })[0];
      if (big) {
        e.preventDefault();
        if (msg) msg.textContent = 'Le fichier « ' + big.name + ' » dépasse 10 Mo.';
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Envoi…'; }
    });
  });
})();
