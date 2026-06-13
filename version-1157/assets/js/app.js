(function () {
    var toggle = document.querySelector('.mobile-toggle');
    var mobileNav = document.querySelector('.mobile-nav');

    if (toggle && mobileNav) {
        toggle.addEventListener('click', function () {
            mobileNav.classList.toggle('is-open');
        });
    }

    var slider = document.querySelector('[data-hero-slider]');

    if (slider) {
        var slides = Array.prototype.slice.call(slider.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(slider.querySelectorAll('.hero-dots button'));
        var current = 0;

        function showSlide(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === current);
            });
        }

        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                showSlide(index);
            });
        });

        if (slides.length > 1) {
            setInterval(function () {
                showSlide(current + 1);
            }, 5000);
        }
    }

    var searchInputs = Array.prototype.slice.call(document.querySelectorAll('.site-search'));
    var filterSelects = Array.prototype.slice.call(document.querySelectorAll('.site-filter'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.movie-card'));

    function applySearch() {
        var query = searchInputs.map(function (input) {
            return input.value.trim().toLowerCase();
        }).filter(Boolean).join(' ');
        var filter = filterSelects.map(function (select) {
            return select.value.trim().toLowerCase();
        }).filter(Boolean)[0] || '';

        cards.forEach(function (card) {
            var haystack = ((card.getAttribute('data-title') || '') + ' ' + (card.getAttribute('data-tags') || '')).toLowerCase();
            var visible = (!query || haystack.indexOf(query) !== -1) && (!filter || haystack.indexOf(filter) !== -1);
            card.classList.toggle('is-hidden', !visible);
        });
    }

    searchInputs.forEach(function (input) {
        input.addEventListener('input', applySearch);
    });

    filterSelects.forEach(function (select) {
        select.addEventListener('change', applySearch);
    });

    var video = document.getElementById('moviePlayer');
    var playCover = document.querySelector('.play-cover');
    var hlsInstance = null;

    function loadAndPlay() {
        if (!video || !playCover) {
            return;
        }

        var stream = playCover.getAttribute('data-stream');

        if (!stream) {
            return;
        }

        playCover.classList.add('is-hidden');

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            if (video.src !== stream) {
                video.src = stream;
            }
            video.play().catch(function () {});
            return;
        }

        if (window.Hls && window.Hls.isSupported()) {
            if (!hlsInstance) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.attachMedia(video);
            }

            hlsInstance.loadSource(stream);
            video.play().catch(function () {});
        }
    }

    if (playCover) {
        playCover.addEventListener('click', loadAndPlay);
    }

    if (video) {
        video.addEventListener('click', function () {
            if (!video.src) {
                loadAndPlay();
            }
        });
    }
})();
