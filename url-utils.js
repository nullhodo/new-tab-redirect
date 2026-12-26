(function (root) {
    "use strict";

    const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "file:", "chrome:", "about:"]);

    function normalizeAndValidateUrl(rawInput) {
        const trimmed = typeof rawInput === "string" ? rawInput.trim() : "";
        if (!trimmed) {
            return { ok: true, url: "" };
        }

        let candidate = trimmed;
        if (/^[a-zA-Z]:[\\/]/.test(candidate)) {
            candidate = "file:///" + candidate.replace(/\\/g, "/");
        } else if (/^localhost(:\d+)?(\/|$)/i.test(candidate)) {
            candidate = "http://" + candidate;
        } else if (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/|$)/.test(candidate)) {
            candidate = "http://" + candidate;
        } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
            candidate = "https://" + candidate;
        }

        let parsed;
        try {
            parsed = new URL(candidate);
        } catch {
            return { ok: false, reason: "有効なURLまたはローカルファイルパスを入力してください" };
        }

        if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
            return {
                ok: false,
                reason: "許可されていないスキームです (https, http, file, chrome, about のみ使用可能)"
            };
        }

        if (parsed.protocol === "about:" && parsed.href !== "about:blank") {
            return { ok: false, reason: "about: スキームは about:blank のみ指定できます" };
        }

        return { ok: true, url: parsed.href };
    }

    const api = { normalizeAndValidateUrl };
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    } else {
        root.TabRedirectUtils = api;
    }
})(typeof globalThis !== "undefined" ? globalThis : this);
