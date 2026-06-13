(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    ready(function () {
        var players = Array.prototype.slice.call(document.querySelectorAll("[data-player]"));
        players.forEach(initPlayer);
    });

    function initPlayer(wrapper) {
        var video = wrapper.querySelector("video");
        var button = wrapper.querySelector("[data-play-button]");
        var message = wrapper.querySelector("[data-player-message]");
        var source = wrapper.getAttribute("data-m3u8");
        var hlsInstance = null;
        var initialized = false;

        if (!video || !button || !source) {
            return;
        }

        function setMessage(text) {
            if (message) {
                message.textContent = text || "";
            }
        }

        function attachSource() {
            if (initialized) {
                return Promise.resolve();
            }

            initialized = true;
            video.controls = true;

            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(source);
                hlsInstance.attachMedia(video);
                hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
                    setMessage("");
                });
                hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
                    if (!data || !data.fatal) {
                        return;
                    }
                    if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                        setMessage("网络连接异常，正在重新加载视频。");
                        hlsInstance.startLoad();
                    } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                        setMessage("媒体解析异常，正在恢复播放。");
                        hlsInstance.recoverMediaError();
                    } else {
                        setMessage("播放器暂时无法播放当前视频。");
                        hlsInstance.destroy();
                    }
                });
                return Promise.resolve();
            }

            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = source;
                return Promise.resolve();
            }

            setMessage("当前浏览器不支持 HLS 播放。");
            return Promise.reject(new Error("HLS is not supported"));
        }

        function play() {
            attachSource().then(function () {
                return video.play();
            }).then(function () {
                button.classList.add("is-hidden");
                setMessage("");
            }).catch(function () {
                setMessage("点击播放器控件可继续尝试播放。");
            });
        }

        button.addEventListener("click", play);
        video.addEventListener("play", function () {
            button.classList.add("is-hidden");
        });
        video.addEventListener("pause", function () {
            if (!video.ended) {
                button.classList.remove("is-hidden");
            }
        });
        window.addEventListener("pagehide", function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    }
})();
