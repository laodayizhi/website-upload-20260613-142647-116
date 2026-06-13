(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function escapeHtml(value) {
        return String(value || "").replace(/[&<>"]/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                "\"": "&quot;"
            }[char];
        });
    }

    ready(function () {
        var input = document.getElementById("movie-search-input");
        var typeSelect = document.getElementById("movie-search-type");
        var results = document.getElementById("search-results");
        var data = window.MovieSearchData || [];
        var params = new URLSearchParams(window.location.search);
        var initialKeyword = params.get("q") || "";

        if (!input || !typeSelect || !results) {
            return;
        }

        input.value = initialKeyword;

        function render() {
            var keyword = input.value.trim().toLowerCase();
            var type = typeSelect.value;
            var matches = data.filter(function (item) {
                var haystack = (item.title + " " + item.region + " " + item.type + " " + item.year + " " + item.genre + " " + item.tags).toLowerCase();
                var matchesKeyword = !keyword || haystack.indexOf(keyword) !== -1;
                var matchesType = type === "all" || item.type.indexOf(type) !== -1 || haystack.indexOf(type) !== -1;
                return matchesKeyword && matchesType;
            }).slice(0, 120);

            if (!matches.length) {
                results.innerHTML = '<div class="prose-card"><h2>暂无匹配影片</h2><p>可以尝试更换片名、地区、类型或年份关键词。</p></div>';
                return;
            }

            results.innerHTML = matches.map(function (item) {
                var tags = item.tags.slice(0, 4).map(function (tag) {
                    return '<span>' + escapeHtml(tag) + '</span>';
                }).join("");
                return '<article class="movie-card normal" data-card>' +
                    '<a class="poster-frame" href="' + escapeHtml(item.url) + '" aria-label="' + escapeHtml(item.title) + ' 在线观看">' +
                    '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.title) + '" loading="lazy" onerror="this.remove()">' +
                    '<span class="poster-shade"></span>' +
                    '<span class="poster-year">' + escapeHtml(item.year) + '</span>' +
                    '</a>' +
                    '<div class="movie-card-body">' +
                    '<div class="movie-meta">' + escapeHtml(item.region) + ' · ' + escapeHtml(item.type) + '</div>' +
                    '<h3><a href="' + escapeHtml(item.url) + '">' + escapeHtml(item.title) + '</a></h3>' +
                    '<p>' + escapeHtml(item.oneLine) + '</p>' +
                    '<div class="tag-list">' + tags + '</div>' +
                    '</div>' +
                    '</article>';
            }).join("");
        }

        input.addEventListener("input", render);
        typeSelect.addEventListener("change", render);

        if (initialKeyword) {
            render();
        }
    });
})();
