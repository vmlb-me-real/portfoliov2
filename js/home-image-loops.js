(function () {
  'use strict';

  var wrapperSelector = '.image-toogle-block';
  var imageSelectors = [
    '.alternate-image._01',
    '.alternate-image._02',
    '.alternate-image._03',
    '.alternate-image._04'
  ];
  var wrappers = document.querySelectorAll(wrapperSelector);
  var states = [];

  function setVisibleImage(state, index) {
    state.images.forEach(function (image, imageIndex) {
      image.style.display = imageIndex === index ? 'block' : 'none';
    });
    state.index = index;
  }

  function startLoop(state) {
    if (state.started) {
      return;
    }

    state.started = true;
    window.setTimeout(function advance() {
      setVisibleImage(state, (state.index + 1) % state.images.length);
      window.setTimeout(advance, 1000);
    }, 1000);
  }

  wrappers.forEach(function (wrapper) {
    var images = imageSelectors.map(function (selector) {
      return wrapper.querySelector(selector);
    });

    if (images.some(function (image) { return !image; })) {
      console.error('Homepage image loop requires four alternate images per wrapper.');
      return;
    }

    images.forEach(function (image) {
      image.loading = 'eager';
    });

    var state = {
      wrapper: wrapper,
      images: images,
      index: 0,
      started: false
    };

    setVisibleImage(state, 0);
    states.push(state);
  });

  if (typeof window.IntersectionObserver === 'function') {
    var observer = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }

        var state = states.filter(function (candidate) {
          return candidate.wrapper === entry.target;
        })[0];

        if (state) {
          observer.unobserve(entry.target);
          startLoop(state);
        }
      });
    });

    states.forEach(function (state) {
      observer.observe(state.wrapper);
    });
    return;
  }

  function startVisibleLoops() {
    var pending = false;

    states.forEach(function (state) {
      if (state.started) {
        return;
      }

      var rect = state.wrapper.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
        startLoop(state);
      } else {
        pending = true;
      }
    });

    if (!pending) {
      window.removeEventListener('scroll', startVisibleLoops);
      window.removeEventListener('resize', startVisibleLoops);
    }
  }

  window.addEventListener('scroll', startVisibleLoops);
  window.addEventListener('resize', startVisibleLoops);
  startVisibleLoops();
})();
