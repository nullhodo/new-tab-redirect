(function () {
    "use strict";

    const { normalizeAndValidateUrl } = globalThis.TabRedirectUtils;

    function ensureStylesLoaded() {
        if (document.querySelector('link[href="styles.css"]')) {
            return;
        }
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "styles.css";
        document.head.appendChild(link);
    }

    function renderFallback(message, detail) {
        ensureStylesLoaded();

        const main = document.createElement("main");
        main.className = "shell";

        const section = document.createElement("section");
        section.className = "panel";

        const msgEl = document.createElement("p");
        msgEl.className = "status-message";
        msgEl.textContent = message;
        section.appendChild(msgEl);

        if (detail) {
            const detailEl = document.createElement("p");
            detailEl.className = "hint";
            detailEl.textContent = detail;
            section.appendChild(detailEl);
        }

        const actions = document.createElement("div");
        actions.className = "actions";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-primary";
        btn.textContent = "設定を開く";
        btn.addEventListener("click", () => {
            chrome.runtime.openOptionsPage();
        });
        actions.appendChild(btn);

        section.appendChild(actions);
        main.appendChild(section);
        document.body.replaceChildren(main);
    }

    function showFallback(message, detail = "") {
        if (document.body) {
            renderFallback(message, detail);
            return;
        }
        document.addEventListener(
            "DOMContentLoaded",
            () => renderFallback(message, detail),
            { once: true }
        );
    }

    function redirectToUrl(url, useTabUpdate) {
        const isWebUrl = url.startsWith("https://") || url.startsWith("http://");
        if (isWebUrl && !useTabUpdate) {
            window.location.replace(url);
            return;
        }

        chrome.tabs.getCurrent((tab) => {
            if (chrome.runtime.lastError || !tab || tab.id === undefined) {
                showFallback("タブの取得に失敗しました", chrome.runtime.lastError?.message ?? "");
                return;
            }

            chrome.tabs.update(tab.id, { url }, () => {
                if (chrome.runtime.lastError) {
                    const isFileUrl = url.startsWith("file://");
                    const detail = isFileUrl
                        ? "ローカルHTMLを開くには chrome://extensions の詳細画面で「ファイルの URL へのアクセスを許可する」を有効にしてください"
                        : chrome.runtime.lastError.message;
                    showFallback("指定したURLを開けませんでした", detail);
                }
            });
        });
    }

    chrome.storage.local.get(["redirectUrl", "useTabUpdate"], (items) => {
        if (chrome.runtime.lastError) {
            showFallback("設定の読み込みに失敗しました", chrome.runtime.lastError.message);
            return;
        }

        const result = normalizeAndValidateUrl(items.redirectUrl);
        if (!result.ok) {
            showFallback("設定されているURLが無効です", result.reason);
            return;
        }

        if (!result.url) {
            showFallback("リダイレクト先のURLがまだ設定されていません");
            return;
        }

        redirectToUrl(result.url, items.useTabUpdate === true);
    });
})();
