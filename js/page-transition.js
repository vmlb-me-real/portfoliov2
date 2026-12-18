(function () {
  'use strict';

  // Compartilha o estado visual e lê do CSS a duração da transição.
  var root = document.documentElement;
  var transitionClass = 'page-transitioning';
  var durationValue = window.getComputedStyle(root)
    .getPropertyValue('--page-transition-duration')
    .trim();
  var duration = parseFloat(durationValue) || 750;

  if (durationValue.slice(-2) === 'ms') {
    duration = parseFloat(durationValue) || 750;
  } else if (durationValue.slice(-1) === 's') {
    duration = (parseFloat(durationValue) || 0.75) * 1000;
  }

  root.classList.add(transitionClass);

  // Calcula os destinos equivalentes em inglês e português, preservando query e hash.
  function getLocalePaths() {
    var path = window.location.pathname.replace(/\/+$/, '') || '/';
    var isPortuguese = path === '/pt' || path.indexOf('/pt/') === 0;
    var englishPath;
    var portuguesePath;

    if (isPortuguese) {
      englishPath = path === '/pt' || path === '/pt/home'
        ? '/'
        : path.replace(/^\/pt/, '') || '/';
      portuguesePath = path;
    } else {
      englishPath = path;
      portuguesePath = path === '/' ? '/pt/home' : '/pt' + path;
    }

    return {
      current: isPortuguese ? 'pt' : 'en',
      english: englishPath + window.location.search + window.location.hash,
      portuguese: portuguesePath + window.location.search + window.location.hash
    };
  }

  // Atualiza o idioma da página, os links de locale e a visibilidade dos Lotties.
  function initializeLocaleLinks() {
    var paths = getLocalePaths();
    root.lang = paths.current === 'pt' ? 'pt-BR' : 'en';

    document.querySelectorAll('a[data-locale]').forEach(function (link) {
      var locale = link.getAttribute('data-locale');
      var active = locale === paths.current;
      var lottie = link.querySelector('.globe-lottie, [data-animation-type="lottie"]');

      link.classList.toggle('is-current', active);
      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }

      if (locale === 'en') {
        link.href = paths.english;
      } else if (locale === 'pt') {
        link.href = paths.portuguese;
      }

      if (lottie) {
        lottie.style.setProperty('display', active ? 'block' : 'none', 'important');
      }
    });
  }

  // Aplica o fade-out e navega após a duração definida no CSS.
  function navigate(url) {
    root.classList.add(transitionClass);
    window.setTimeout(function () {
      window.location.assign(url.href);
    }, duration);
  }

  // Intercepta apenas navegações internas compatíveis com a transição.
  function handleDocumentClick(event) {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    var target = event.target;
    var link = target && target.closest ? target.closest('a[href]') : null;
    if (!link || link.hasAttribute('download') ||
        (link.target && link.target.toLowerCase() !== '_self')) {
      return;
    }

    var locale = link.getAttribute('data-locale');
    if (locale) {
      if (link.getAttribute('aria-current') === 'page' ||
          link.classList.contains('is-current')) {
        return;
      }
    }

    var rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.charAt(0) === '#') {
      return;
    }

    var url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch (error) {
      return;
    }

    if ((url.protocol !== 'http:' && url.protocol !== 'https:') ||
        url.origin !== window.location.origin ||
        url.pathname === window.location.pathname) {
      return;
    }

    event.preventDefault();
    navigate(url);
  }

  // Remove o estado de fade para revelar a página.
  function revealPage() {
    root.classList.remove(transitionClass);
  }

  // Recalcula os sliders após Webflow, imagens, fontes e layout estabilizarem.
  function initializeSliderRedraw() {
    var webflow = window.Webflow;
    if (!webflow || typeof webflow.require !== 'function') {
      return;
    }

    var slider = webflow.require('slider');
    if (!slider || typeof slider.redraw !== 'function') {
      return;
    }

    var redrawTimeout = null;
    var layoutFramesPending = false;
    var lastRedrawGeometry = null;
    var projectSliders = Array.prototype.slice.call(
      document.querySelectorAll('.project-slider')
    );

    function getGeometrySignature() {
      return projectSliders.map(function (projectSlider) {
        var elements = [projectSlider].concat(
          Array.prototype.slice.call(
            projectSlider.querySelectorAll('.w-slider-mask, .w-slide')
          )
        );

        return elements.map(function (element) {
          var rect = element.getBoundingClientRect();
          return rect.width.toFixed(2) + 'x' + rect.height.toFixed(2);
        }).join(',');
      }).join('|');
    }

    function scheduleRedraw() {
      if (redrawTimeout !== null) {
        window.clearTimeout(redrawTimeout);
      }

      redrawTimeout = window.setTimeout(function () {
        redrawTimeout = null;
        var geometry = getGeometrySignature();
        if (geometry === lastRedrawGeometry) {
          return;
        }

        lastRedrawGeometry = geometry;
        slider.redraw();
      }, 100);
    }

    function requestAnimationFrame(callback) {
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(callback);
      } else {
        window.setTimeout(callback, 0);
      }
    }

    function redrawAfterLayout() {
      if (layoutFramesPending) {
        return;
      }

      layoutFramesPending = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          layoutFramesPending = false;
          scheduleRedraw();
        });
      });
    }

    function redrawAfterImageDecode(image) {
      if (typeof image.decode !== 'function') {
        redrawAfterLayout();
        return;
      }

      var decodePromise;
      try {
        decodePromise = image.decode();
      } catch (error) {
        redrawAfterLayout();
        return;
      }

      if (decodePromise && typeof decodePromise.then === 'function') {
        decodePromise.then(redrawAfterLayout, redrawAfterLayout);
      } else {
        redrawAfterLayout();
      }
    }

    document.addEventListener('load', function (event) {
      var image = event.target;
      if (!image || image.tagName !== 'IMG' || !image.closest ||
          !image.closest('.w-slider')) {
        return;
      }

      redrawAfterImageDecode(image);
    }, true);

    window.addEventListener('load', redrawAfterLayout, { once: true });
    if (document.readyState === 'complete') {
      redrawAfterLayout();
    }

    if (document.fonts && document.fonts.ready &&
        typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(redrawAfterLayout, redrawAfterLayout);
    }

    if (typeof window.ResizeObserver === 'function') {
      var resizeObserver = new window.ResizeObserver(function () {
        scheduleRedraw();
      });

      projectSliders.forEach(function (projectSlider) {
        resizeObserver.observe(projectSlider);
        var mask = projectSlider.querySelector('.w-slider-mask');
        if (mask) {
          resizeObserver.observe(mask);
        }
      });
    } else {
      window.addEventListener('resize', redrawAfterLayout);
    }

    document.querySelectorAll('.w-slider img').forEach(function (image) {
      if (image.complete) {
        redrawAfterImageDecode(image);
      }
    });

    redrawAfterLayout();
  }

  var webflow = window.Webflow || [];
  if (typeof webflow.push === 'function') {
    webflow.push(initializeSliderRedraw);
    window.Webflow = webflow;
  }

  // Registra a navegação compartilhada e restaura a página ao voltar pelo bfcache.
  document.addEventListener('click', handleDocumentClick);
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      revealPage();
    }
  });

  // Inicializa locale e revela a página após fontes, carregamento ou timeout.
  function initialize() {
    initializeLocaleLinks();

    var fontsReady = document.fonts && document.fonts.ready
      ? document.fonts.ready
      : new Promise(function (resolve) {
          window.addEventListener('load', resolve, { once: true });
        });
    var pageLoaded = document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise(function (resolve) {
          window.addEventListener('load', resolve, { once: true });
        });
    var fallback = new Promise(function (resolve) {
      window.setTimeout(resolve, 800);
    });

    Promise.race([fontsReady, pageLoaded, fallback]).then(revealPage);
  }

  // Aguarda o DOM quando necessário; no restante dos casos inicializa imediatamente.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
