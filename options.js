(function () {
    "use strict";

    const { normalizeAndValidateUrl } = globalThis.TabRedirectUtils;

    const form = document.getElementById("options-form");
    const urlInput = document.getElementById("redirect-url");
    const useTabUpdateInput = document.getElementById("use-tab-update");
    const clearBtn = document.getElementById("clear-btn");
    const feedbackEl = document.getElementById("save-feedback");
    const errorEl = document.getElementById("error-message");
    const fileNoticeEl = document.getElementById("file-notice");
    const presetButtons = document.querySelectorAll(".preset-btn");

    let feedbackTimerId = null;

    function setError(message) {
        if (!message) {
            errorEl.hidden = true;
            errorEl.textContent = "";
            return;
        }
        errorEl.textContent = message;
        errorEl.hidden = false;
    }

    function updateFileNotice(url) {
        fileNoticeEl.hidden = !url.startsWith("file://");
    }

    function showSavedFeedback() {
        if (feedbackTimerId !== null) {
            window.clearTimeout(feedbackTimerId);
        }
        feedbackEl.hidden = false;
        feedbackTimerId = window.setTimeout(() => {
            feedbackEl.hidden = true;
            feedbackTimerId = null;
        }, 2500);
    }

    function saveSettings(rawUrl, useTabUpdate) {
        const result = normalizeAndValidateUrl(rawUrl);
        if (!result.ok) {
            setError(result.reason);
            return;
        }

        setError("");
        urlInput.value = result.url;
        updateFileNotice(result.url);

        chrome.storage.local.set(
            {
                redirectUrl: result.url,
                useTabUpdate: Boolean(useTabUpdate)
            },
            () => {
                if (chrome.runtime.lastError) {
                    setError("保存に失敗しました: " + chrome.runtime.lastError.message);
                    return;
                }
                showSavedFeedback();
            }
        );
    }

    function loadSettings() {
        chrome.storage.local.get(["redirectUrl", "useTabUpdate"], (items) => {
            if (chrome.runtime.lastError) {
                setError("設定の読み込みに失敗しました: " + chrome.runtime.lastError.message);
                return;
            }
            const savedUrl = typeof items.redirectUrl === "string" ? items.redirectUrl : "";
            urlInput.value = savedUrl;
            useTabUpdateInput.checked = items.useTabUpdate === true;
            updateFileNotice(savedUrl);
        });
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        saveSettings(urlInput.value, useTabUpdateInput.checked);
    });

    clearBtn.addEventListener("click", () => {
        urlInput.value = "";
        saveSettings("", useTabUpdateInput.checked);
    });

    urlInput.addEventListener("input", () => {
        setError("");
        const preview = normalizeAndValidateUrl(urlInput.value);
        updateFileNotice(preview.ok ? preview.url : "");
    });

    presetButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const presetUrl = button.dataset.url ?? "";
            saveSettings(presetUrl, useTabUpdateInput.checked);
        });
    });

    loadSettings();
})();
