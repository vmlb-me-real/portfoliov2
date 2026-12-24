/*
  COPIAR EMAIL PARA O CLIPBOARD
  Script único do site, carregado em todas as páginas que têm o botão .copy-email.
  - Clique em qualquer elemento com a classe "copy-email" copia o email.
  - O botão ganha a classe "is-copied" por RESET_MS (para estilizar no Webflow).
  - Um aviso (toast) aparece no rodapé da tela por TOAST_MS.
  - O idioma do aviso segue o endereço da página: /pt/... mostra o texto em português.
*/
(function () {
  if (window.__copyEmailReady) return; // evita rodar duas vezes se o arquivo for incluído de novo
  window.__copyEmailReady = true;

  var EMAIL = 'hello@vmlb.me';
  var SELECTOR = '.copy-email';
  var RESET_MS = 350;  // tempo da classe is-copied no botão
  var TOAST_MS = 3000; // tempo que o aviso fica na tela

  var isPT = /^\/pt(\/|$)/.test(window.location.pathname);
  var TEXT = isPT
    ? { toast: 'Email copiado com sucesso!', prompt: 'Copie o email:' }
    : { toast: 'Email copied to the clipboard!', prompt: 'Copy the email:' };

  var CSS =
    '.copy-toast{position:fixed;left:50%;bottom:max(1.5rem,env(safe-area-inset-bottom));z-index:100000;' +
    'box-sizing:border-box;max-width:calc(100vw - 2rem);padding:.625rem 1rem;' +
    'border:1px solid rgba(255,255,255,.1);border-radius:0;background:rgba(20,20,20,.92);color:#fff;' +
    'font:inherit;font-size:.875rem;line-height:1.3;text-align:center;pointer-events:none;' +
    'opacity:0;transform:translate(-50%,.5rem);transition:opacity .2s ease,transform .2s ease}' +
    '.copy-toast.is-visible{opacity:1;transform:translate(-50%,0)}' +
    '@media (prefers-reduced-motion:reduce){.copy-toast{transition:none}}';

  var toast, hideTimer, clearTimer;

  // Cria o estilo e o aviso só no primeiro clique (nada é adicionado à página antes disso)
  function getToast() {
    if (toast) return toast;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    toast = document.createElement('div');
    toast.className = 'copy-toast';
    toast.setAttribute('role', 'status');      // leitores de tela anunciam o aviso
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
    return toast;
  }

  function showToast() {
    var t = getToast();
    clearTimeout(hideTimer);
    clearTimeout(clearTimer);
    t.textContent = TEXT.toast;
    // espera um quadro para a transição de entrada funcionar na primeira vez
    requestAnimationFrame(function () { t.classList.add('is-visible'); });
    hideTimer = setTimeout(function () {
      t.classList.remove('is-visible');
      // limpa o texto depois do fade-out, para não ser lido fora de hora
      clearTimer = setTimeout(function () { t.textContent = ''; }, 300);
    }, TOAST_MS);
  }

  // Plano B para navegadores sem a Clipboard API
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(ta);
    return ok ? Promise.resolve() : Promise.reject();
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest(SELECTOR);
    if (!btn) return;
    e.preventDefault(); // cancela o "#" do link
    copy(EMAIL).then(function () {
      clearTimeout(btn._copyTimer);
      btn.classList.add('is-copied');
      btn._copyTimer = setTimeout(function () {
        btn.classList.remove('is-copied');
      }, RESET_MS);
      showToast();
    }, function () {
      // Se a cópia falhar, mostra o email para a pessoa copiar manualmente
      window.prompt(TEXT.prompt, EMAIL);
    });
  });
})();
