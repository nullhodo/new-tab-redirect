import { normalizeAndValidateUrl } from "./url-utils.js";

function showFallback(message, detail = "") {
    const fallbackEl = document.getElementById("fallback");
    const messageEl = document.getElementById("status-message");
    const detailEl = document.getElementById("status-detail");

    if (messageEl && message) {
        messageEl.textContent = message;
    }

    if (detailEl) {
        if (detail) {
            detailEl.textContent = detail;
            detailEl.hidden = false;
        } else {
            detailEl.hidden = true;
        }
    }

    if (fallbackEl) {
        fallbackEl.hidden = false;
    }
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

function init() {
    const openOptionsBtn = document.getElementById("open-options");
    if (openOptionsBtn) {
        openOptionsBtn.addEventListener("click", () => {
            chrome.runtime.openOptionsPage();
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
}

init();
