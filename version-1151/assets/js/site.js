(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
      return;
    }
    document.addEventListener("DOMContentLoaded", fn);
  }

  function setupMobileMenu() {
    var button = document.querySelector("[data-mobile-menu-button]");
    var panel = document.querySelector("[data-mobile-panel]");
    if (!button || !panel) {
      return;
    }
    button.addEventListener("click", function () {
      panel.classList.toggle("open");
      button.setAttribute("aria-expanded", panel.classList.contains("open") ? "true" : "false");
    });
  }

  function setupHero() {
    var carousel = document.querySelector("[data-hero-carousel]");
    if (!carousel) {
      return;
    }
    var track = carousel.querySelector("[data-hero-track]");
    var slides = carousel.querySelectorAll("[data-hero-slide]");
    var prev = carousel.querySelector("[data-hero-prev]");
    var next = carousel.querySelector("[data-hero-next]");
    var dots = carousel.querySelectorAll("[data-hero-dot]");
    var index = 0;

    function go(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("active", dotIndex === index);
      });
    }

    if (prev) {
      prev.addEventListener("click", function () {
        go(index - 1);
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        go(index + 1);
      });
    }
    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener("click", function () {
        go(dotIndex);
      });
    });
    setInterval(function () {
      go(index + 1);
    }, 5600);
    go(0);
  }

  function normalize(text) {
    return (text || "").toString().toLowerCase().trim();
  }

  function setupSearchPage() {
    var page = document.querySelector("[data-search-page]");
    if (!page) {
      return;
    }
    var input = page.querySelector("[data-search-input]");
    var cards = page.querySelectorAll("[data-search-card]");
    var empty = page.querySelector("[data-no-results]");
    var params = new URLSearchParams(window.location.search);
    var keyword = params.get("q") || "";
    if (input) {
      input.value = keyword;
    }

    function apply() {
      var value = normalize(input ? input.value : keyword);
      var shown = 0;
      cards.forEach(function (card) {
        var haystack = normalize(card.getAttribute("data-search-text"));
        var match = value === "" || haystack.indexOf(value) !== -1;
        card.style.display = match ? "" : "none";
        if (match) {
          shown += 1;
        }
      });
      if (empty) {
        empty.style.display = shown ? "none" : "block";
      }
    }

    if (input) {
      input.addEventListener("input", apply);
    }
    apply();
  }

  window.initMoviePlayer = function (options) {
    var video = document.getElementById(options.videoId);
    var button = document.getElementById(options.buttonId);
    var stream = options.stream;
    var attached = false;
    var hlsInstance = null;

    if (!video || !stream) {
      return;
    }

    function attachStream() {
      if (attached) {
        return;
      }
      attached = true;
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = stream;
      } else if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hlsInstance.loadSource(stream);
        hlsInstance.attachMedia(video);
      } else {
        video.src = stream;
      }
    }

    function playVideo() {
      attachStream();
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {});
      }
    }

    if (button) {
      button.addEventListener("click", function () {
        button.classList.add("hidden");
        playVideo();
      });
    }

    video.addEventListener("click", function () {
      if (video.paused) {
        if (button) {
          button.classList.add("hidden");
        }
        playVideo();
      } else {
        video.pause();
      }
    });

    video.addEventListener("play", function () {
      if (button) {
        button.classList.add("hidden");
      }
    });

    window.addEventListener("beforeunload", function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  };

  ready(function () {
    setupMobileMenu();
    setupHero();
    setupSearchPage();
  });
})();
