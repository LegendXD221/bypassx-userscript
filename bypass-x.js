// ==UserScript==
// @name         Bypass X Void
// @name:en      Bypass X Void
// @namespace    https://evade.local/bypass
// @version      1.5.3
// @description  Bypass X Bypass · all-in-one key bypass: instant Platorelay/Platoboost redirects (no 5s stalls), Google-account verification picked once with no account-list re-opens, Cloudflare verify -> auto Continue/Done/Open-destination, 5s waits skipped, key created and copied, Lootlabs always over Linkvertise. Linkvertise via bypass.vip (one-touch hCaptcha start, destination opens automatically).
// @description:en Bypass X Bypass · all-in-one key bypass: instant Platorelay/Platoboost redirects (no 5s stalls), Google-account verification picked once with no account-list re-opens, Cloudflare verify -> auto Continue/Done/Open-destination, 5s waits skipped, key created and copied, Lootlabs always over Linkvertise. Linkvertise via bypass.vip (one-touch hCaptcha start, destination opens automatically).
// @author       Monit
// @license      MIT
// @icon         data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2314161c'/%3E%3Cpath d='M14 30L16 10l14 9h4l14-9 2 20c3 12-6 24-18 24S11 42 14 30z' fill='%235ac8b4'/%3E%3Ccircle cx='25' cy='33' r='3' fill='%2314161c'/%3E%3Ccircle cx='39' cy='33' r='3' fill='%2314161c'/%3E%3Cpath d='M29 41l3 3 3-3z' fill='%2314161c'/%3E%3C/svg%3E
// @match        https://*.work.ink/*
// @match        https://work.ink/*
// @match        https://red-square.space/*
// @match        https://kys.linkvertise.lol/*
// @match        https://red-square-fallback.luarmor.lol/*
// @match        https://*.lootdest.org/*
// @match        https://lootdest.org/*
// @match        https://*.loot-link.com/*
// @match        https://loot-link.com/*
// @match        https://*.loot-links.com/*
// @match        https://loot-links.com/*
// @match        https://links.lootlabs.gg/*
// @match        https://nerventualken.com/captcha*
// @match        *://*/captcha?urid=*
// @match        https://ultra-links.net/*
// @match        https://lootboost.net/*
// @match        https://fast-links.org/*
// @match        https://loot-reward.com/*
// @match        https://linkvertise.com/*
// @match        *://*.linkvertise.com/*
// @match        *://link-to.net/*
// @match        *://direct-link.net/*
// @match        *://link-target.net/*
// @match        *://link-hub.net/*
// @match        *://link-center.net/*
// @match        *://file-link.net/*
// @match        *://up-to-down.net/*
// @match        *://linkvertise.net/*
// @match        *://linkvertise.download/*
// @match        *://bypass.vip/*
// @match        *://*.bypass.vip/*
// @match        https://rekonise.com/*
// @match        https://lockr.so/*
// @match        https://lockr.net/*
// @match        https://t.tenlets.com/*
// @match        https://play.ogame.gameforge.com/*
// @match        https://ads.luarmor.net/*
// @match        https://auth.platorelay.com/*
// @match        https://*.platorelay.com/*
// @match        https://platorelay.com/*
// @match        https://authplatorelay.com/*
// @match        https://*.authplatorelay.com/*
// @match        https://auth.platoboost.com/*
// @match        https://auth.platoboost.net/*
// @match        https://auth.platoboost.app/*
// @match        https://auth.platoboost.me/*
// @match        https://gateway.platoboost.com/*
// @match        https://*.platoboost.com/*
// @match        https://platoboost.com/*
// @match        https://*.platoboost.net/*
// @match        https://*.platoboost.app/*
// @match        https://*.platoboost.me/*

// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        GM_info
// @grant        GM_openInTab

// @run-at       document-start

// @connect      skipped.lol
// @connect      *
// ==/UserScript==
/* Bypass X runs once per document — a duplicate install yields instantly. */
if (window.__bypassxV1 === true) { throw new Error("Bypass X: already running in this document"); }
window.__bypassxV1 = true;

/* ═══ Bypass X · connection warm-up ══════════════════════════════════════════
   Opens the network connections the check and the page need before they are
   asked for (DNS + TLS), which removes a few hundred ms on a slow link.
   Changes nothing on the page. */
(function bypassxWarm() {
    try {
        if (window.self !== window.top) return;
        const h = location.hostname.toLowerCase();
        if (!/(platorelay|platoboost|lootlabs|lootdest|loot-link|work\.ink|linkvertise|bypass\.vip)/.test(h)) return;
        const add = (rel, href) => { try { const l = document.createElement("link"); l.rel = rel; l.href = href; if (rel === "preconnect") l.crossOrigin = ""; (document.head || document.documentElement).appendChild(l); } catch (e) {} };
        ["https://challenges.cloudflare.com", "https://js.hcaptcha.com", "https://newassets.hcaptcha.com", "https://" + h].forEach((u) => add("preconnect", u));
        add("dns-prefetch", "https://challenges.cloudflare.com");
    } catch (e) {}
})();

/* ═══ Bypass X · redirects ═══════════════════════════════════════════════════
   1) Your own rules (menu: "Bypass X: add redirect rule"): a host and a target
      URL. {url} in the target is replaced with the current page URL
      (encoded), {raw} with it unencoded. Example: host "example.com",
      target "https://my-site.example/go?u={url}".
   2) Exit pages: pages like /out, /go, /away, /redirect, /outgoing that carry
      the real target in ?url= / ?u= / ?dest= / ?redirect= / ?to= jump straight
      to it (http/https only), skipping the extra page.
   3) Landing pages: paths that are just a "continue" hop (/continue, /next,
      /wait) on the matched gateway hosts are skipped when the page names its
      next URL in the same way.
   Nothing here touches captchas or timers. Loop guard: at most 2 redirects per
   page per minute, then it stops and tells you. Menu: toggle on/off, list and
   clear rules. */
(function bypassxRedirects() {
    try {
        if (window.self !== window.top) return;
        const get = (k, d) => { try { return typeof GM_getValue === "function" ? GM_getValue(k, d) : d; } catch (e) { return d; } };
        const set = (k, v) => { try { if (typeof GM_setValue === "function") GM_setValue(k, v); } catch (e) {} };
        const isHttp = (u) => /^https?:\/\//i.test(String(u || ""));
        const cardMsg = (t) => {
            try {
                const d = document.createElement("div");
                d.textContent = "🐱 Bypass X — " + t;
                d.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;max-width:92vw;padding:10px 14px;border-radius:12px;background:#14161c;color:#5ac8b4;border:1px solid #5ac8b4;font:600 13px/1.4 system-ui,sans-serif;pointer-events:none;text-align:center";
                (document.documentElement || document.body).appendChild(d);
                setTimeout(() => { try { d.remove(); } catch (e) {} }, 7000);
            } catch (e) {}
        };

        /* menu */
        try {
            if (typeof GM_registerMenuCommand === "function") {
                GM_registerMenuCommand("Bypass X: redirects ON/OFF", () => {
                    const on = get("bypassxRedirects", true) !== false;
                    set("bypassxRedirects", !on);
                    cardMsg("redirects " + (!on ? "ON" : "OFF"));
                });
                GM_registerMenuCommand("Bypass X: add redirect rule", () => {
                    const host = (window.prompt("Host to redirect from (example.com):", location.hostname) || "").trim().toLowerCase();
                    if (!host) return;
                    const to = (window.prompt("Target URL. Use {url} for this page's address:", "https://") || "").trim();
                    if (!isHttp(to)) { cardMsg("target must start with http:// or https://"); return; }
                    const rules = get("bypassxRules", []);
                    rules.push({ host: host, to: to });
                    set("bypassxRules", rules);
                    cardMsg("rule saved: " + host);
                });
                GM_registerMenuCommand("Bypass X: show redirect rules", () => {
                    const rules = get("bypassxRules", []);
                    cardMsg(rules.length ? rules.map((r) => r.host + " → " + r.to).join(" | ") : "no rules yet");
                });
                GM_registerMenuCommand("Bypass X: clear redirect rules", () => { set("bypassxRules", []); cardMsg("rules cleared"); });
            }
        } catch (e) {}

        if (get("bypassxRedirects", true) === false) return;

        /* loop guard */
        let g = { n: 0, t: Date.now() };
        try { g = JSON.parse(sessionStorage.getItem("bypassx.rd.v1") || "null") || g; } catch (e) {}
        if (Date.now() - g.t > 60000) g = { n: 0, t: Date.now() };
        if (g.n >= 2) { try { setTimeout(() => cardMsg("redirect paused — loop guard"), 800); } catch (e) {} return; }
        const go = (u, why) => {
            if (!isHttp(u) || u === location.href) return false;
            g.n += 1;
            try { sessionStorage.setItem("bypassx.rd.v1", JSON.stringify(g)); } catch (e) {}
            try { window.stop(); } catch (e) {}
            try { location.replace(u); } catch (e) { location.href = u; }
            return true;
        };

        const host = location.hostname.toLowerCase();

        /* 1) user rules */
        const rules = get("bypassxRules", []);
        for (const r of rules) {
            if (!r || !r.host) continue;
            if (host === r.host || host.endsWith("." + r.host)) {
                const target = String(r.to).replace(/\{url\}/g, encodeURIComponent(location.href)).replace(/\{raw\}/g, location.href);
                if (target.indexOf(host) === -1 || /\{/.test(r.to)) { if (go(target, "rule")) return; }
            }
        }

        /* 2) exit pages */
        const path = location.pathname.toLowerCase();
        const params = new URLSearchParams(location.search);
        const pick = () => {
            for (const k of ["url", "u", "dest", "destination", "redirect", "to", "target"]) {
                const v = params.get(k);
                if (v && isHttp(v)) return v;
            }
            return "";
        };
        if (/^\/(out|go|away|redirect|outgoing|exit)(\/|$)/.test(path)) {
            const t = pick();
            if (t) { go(t, "exit page"); return; }
        }

        /* 3) landing hops on the matched gateway hosts */
        if (/(^|\.)(platorelay\.com|authplatorelay\.com|platoboost\.(com|net|app|me))$/.test(host) && /^\/(continue|next|wait)(\/|$)/.test(path)) {
            const t = pick();
            if (t) { go(t, "landing hop"); return; }
        }
    } catch (e) {}
})();

/* ═══ Bypass X · bypass stopwatch ═══════════════════════════════════════════
   Pure measurement — it only watches the page, it never clicks or changes
   anything. Marks: page start, check shown, check solved (by you), done
   (destination opened). When done it shows a small summary card and keeps the
   last result for the menu command "Bypass X: show last time". */
(function bypassxStopwatch() {
    try {
        if (window.self !== window.top) return;
        const T0 = performance.now();
        const marks = {};
        const mark = (k) => { if (marks[k] == null) marks[k] = performance.now() - T0; };
        const fmt = (ms) => (Math.max(0, ms) / 1000).toFixed(1) + "s";
        let shown = false;
        const summary = () => {
            const done = marks.done != null ? marks.done : performance.now() - T0;
            const parts = ["Total " + fmt(done)];
            if (marks.checkShown != null) parts.push("until check " + fmt(marks.checkShown));
            if (marks.checkShown != null && marks.checkSolved != null) parts.push("you solved it in " + fmt(marks.checkSolved - marks.checkShown));
            if (marks.checkSolved != null && marks.done != null) parts.push("after check " + fmt(marks.done - marks.checkSolved));
            return parts.join(" · ");
        };
        const card = (text) => {
            try {
                if (!document.documentElement) return;
                const d = document.createElement("div");
                d.textContent = "🐱 Bypass X — " + text;
                d.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;max-width:92vw;padding:10px 14px;border-radius:12px;background:#14161c;color:#5ac8b4;border:1px solid #5ac8b4;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.4);pointer-events:none;text-align:center";
                document.documentElement.appendChild(d);
                setTimeout(() => { try { d.remove(); } catch (e) {} }, 12000);
            } catch (e) {}
        };
        const checkSel = '.cf-turnstile, .h-captcha, .g-recaptcha, [data-sitekey], iframe[src*="challenges.cloudflare"], iframe[src*="hcaptcha"]';
        const iv = setInterval(() => {
            try {
                if (marks.checkShown == null && document.querySelector(checkSel)) mark("checkShown");
                if (marks.checkShown != null && marks.checkSolved == null) {
                    const t = document.querySelector('input[name="cf-turnstile-response"], textarea[name="h-captcha-response"], textarea[name="g-recaptcha-response"]');
                    if ((t && t.value && t.value.trim().length > 10) || (typeof window.TOKEN === "string" && window.TOKEN.length > 10)) mark("checkSolved");
                }
                if (!shown && (window.__bypassxDestOnce === true)) {
                    shown = true;
                    mark("done");
                    const text = summary();
                    try { if (typeof GM_setValue === "function") GM_setValue("bypassxLastTime", text + " (" + location.hostname + ")"); } catch (e) {}
                    card(text);
                    clearInterval(iv);
                }
            } catch (e) {}
        }, 200);
        setTimeout(() => clearInterval(iv), 600000);
        try {
            if (typeof GM_registerMenuCommand === "function") {
                GM_registerMenuCommand("Bypass X: show last time", () => {
                    let last = "";
                    try { last = GM_getValue("bypassxLastTime", ""); } catch (e) {}
                    card(last || "no finished bypass yet — current: " + summary());
                });
            }
        } catch (e) {}
    } catch (e) {}
})();

/* ═══ Bypass X · /captcha?urid= gate driver (learned from upstream linus 6.0.1)
   The exact check page: #go + .cf-turnstile + the page's own TOKEN global.
   When the HUMAN has solved the check (token in the standard field or TOKEN)
   and the page enables #go, press it once. Nothing is solved or spoofed —
   this presses the page's own Continue after a visible, human-made success.
   body.done / body.busy are respected; 300 ms debounce. */
(function gateDriver() {
    try {
        if (!(location.pathname === "/captcha" && new URLSearchParams(location.search).has("urid"))) return;
        const win = typeof unsafeWindow !== "undefined" && unsafeWindow ? unsafeWindow : window;
        let lastClick = 0;
        const tryAutoContinue = function () {
            try {
                const btn = document.getElementById("go");
                const ts = document.querySelector(".cf-turnstile");
                if (!btn || !ts) return false;
                try { btn.setAttribute("data-bypassx-gate", "1"); } catch (e) {}
                if (document.body && document.body.classList.contains("done")) return true;
                if (document.body && document.body.classList.contains("busy")) return false;
                const tokInput = ts.querySelector('input[name="cf-turnstile-response"]');
                const hasToken = Boolean(
                    (tokInput && tokInput.value && tokInput.value.trim().length > 10) ||
                    (typeof win.TOKEN === "string" && win.TOKEN.trim().length > 10)
                );
                if (!btn.disabled && hasToken && Date.now() - lastClick >= 300) {
                    lastClick = Date.now();
                    try { btn.setAttribute("data-bypassx-gate", "1"); } catch (e) {}
                    try { btn.click(); } catch (e) {}
                }
                return false;
            } catch (e) { return false; }
        };
        const start = function () {
            if (tryAutoContinue()) return;
            const iv = setInterval(function () { if (tryAutoContinue()) clearInterval(iv); }, 25);
            const mo = new MutationObserver(function () {
                if (tryAutoContinue()) { try { mo.disconnect(); } catch (e) {} clearInterval(iv); }
            });
            if (document.documentElement) {
                mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "value", "class"] });
            }
            setTimeout(function () { try { mo.disconnect(); } catch (e) {} clearInterval(iv); }, 180000);
        };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
        else start();
    } catch (e) {}
})();

    /* ════════════════════════════════════════════════════════════════════════
       LINKVERTISE VIA BYPASS.VIP — merge driver (Mist-Alli 2.0.0)
       ------------------------------------------------------------------------
       Verbatim port from apiiidj/bypasstools-fork "13" v5.6.1 (user copy
       uploads/13-5.6.1.txt) — the linkvertise + bypass.vip blocks ONLY. This
       driver owns linkvertise-family pages and bypass.vip end to end; every
       other Mist-Alli part is gated OFF those hosts at assembly (and this
       driver is gated OFF everywhere else):
         • linkvertise task link → auto-route to bypass.vip/#bt_url=<url>
         • on bypass.vip: the URL input is filled and the panel's hCaptcha is
           rendered and STARTED with one touch (hcaptcha.execute — a challenge
           is NEVER solved by the script; the person completes it manually)
         • solved token → POST api.bypass.vip/bypass → referrer-safe hop back
           through linkvertise (key systems check that referrer) → the
           destination opens automatically. Every step after the human solve
           is instant.
       ════════════════════════════════════════════════════════════════════════ */
    (() => {
        "use strict";
        const VERSION = "Bypass X-1.0.3";
        const win = typeof unsafeWindow !== "undefined" && unsafeWindow ? unsafeWindow : window;

        if (typeof GM_getValue === "function" && GM_getValue("btEnabled", true) === false) return;

        const host = location.hostname.toLowerCase();
        const isBypassVip = host === "bypass.vip" || host.endsWith(".bypass.vip");
        const isLinkvertise = host === "linkvertise.com" || host.endsWith(".linkvertise.com") ||
            host === "link-to.net" || host === "direct-link.net" || host === "link-target.net" ||
            host === "link-hub.net" || host === "link-center.net" || host === "file-link.net" ||
            host === "up-to-down.net" || host === "linkvertise.net" || host === "linkvertise.download";
        if (!isLinkvertise && !isBypassVip) return;

        const getAutoRedirect = () => typeof GM_getValue === "function" ? GM_getValue("btAutoRedirect", true) !== false : true;
        const getSecureMode = () => typeof GM_getValue === "function" ? GM_getValue("btSecureMode", false) === true : false;

        function safeDecode(value) {
            try { return decodeURIComponent(value); } catch { return value; }
        }
        function buildBypassVipUrl(targetUrl) {
            return "https://bypass.vip/#bt_url=" + encodeURIComponent(targetUrl);
        }
        function preconnect(href) {
            try {
                const l = document.createElement("link");
                l.rel = "preconnect";
                l.href = href;
                (document.head || document.documentElement).appendChild(l);
            } catch {}
        }
        function preloadScript(href) {
            try {
                const l = document.createElement("link");
                l.rel = "preload";
                l.as = "script";
                l.href = href;
                (document.head || document.documentElement).appendChild(l);
            } catch {}
        }
        function prefetch(href) {
            try {
                const l = document.createElement("link");
                l.rel = "prefetch";
                l.href = href;
                (document.head || document.documentElement).appendChild(l);
            } catch {}
        }
        const WARM = ["https://bypass.vip", "https://api.bypass.vip", "https://newassets.hcaptcha.com", "https://js.hcaptcha.com", "https://challenges.cloudflare.com"];
        function warmUp() {
            for (const u of WARM) preconnect(u);
            preloadScript("https://js.hcaptcha.com/1/api.js?render=explicit");
        }
        function ensureHcaptchaApi() {
            try {
                if (win.hcaptcha && typeof win.hcaptcha.render === "function") return;
                if (document.getElementById("bt-hc-api")) return;
                const s = document.createElement("script");
                s.id = "bt-hc-api";
                s.src = "https://js.hcaptcha.com/1/api.js?render=explicit";
                s.async = true;
                (document.head || document.documentElement).appendChild(s);
            } catch (e) {}
        }
        function navigateWithReferrer(destUrl) {
            try { window.stop(); } catch {}
            try {
                const a = document.createElement("a");
                a.href = destUrl;
                a.referrerPolicy = "origin";
                a.style.display = "none";
                (document.body || document.documentElement).appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => {
                    try { location.replace(destUrl); } catch {}
                }, 30);
                return;
            } catch {}
            location.replace(destUrl);
        }

        if (isLinkvertise) {

            try {
                const ret = typeof GM_getValue === "function" ? GM_getValue("btLvReturn", null) : null;
                if (ret && typeof ret === "object" && ret.dest && /^https?:\/\//i.test(ret.dest)) {
                    const fresh = Date.now() - Number(ret.ts || 0) < 180000;
                    const curCanonical = location.origin + location.pathname;
                    const matchesUrl = location.href === ret.origUrl ||
                        curCanonical === ret.canonicalPath ||
                        host === String(ret.host || "").toLowerCase() ||
                        (ret.isLv && isLinkvertise);
                    if (fresh && matchesUrl) {
                        if (typeof GM_deleteValue === "function") GM_deleteValue("btLvReturn");
                        win.__btFastHandled = true;
                        navigateWithReferrer(ret.dest);
                        return;
                    }
                    if (!fresh && typeof GM_deleteValue === "function") {
                        GM_deleteValue("btLvReturn");
                    }
                }
            } catch {}

            if (!getSecureMode()) {
                const segments = location.pathname.split("/").filter(Boolean);
                const nonLink = new Set([
                    "login", "register", "signup", "profile", "dashboard", "faq",
                    "terms", "privacy", "imprint", "publisher", "advertiser",
                    "about", "contact", "support", "pricing", "blog", "favicon.ico"
                ]);
                if (segments.length >= 2 && !nonLink.has(segments[0].toLowerCase())) {
                    const originalUrl = location.href;
                    try {
                        if (typeof GM_setValue === "function") {
                            GM_setValue("btVipPending", {
                                url: originalUrl,
                                canonicalPath: location.origin + location.pathname,
                                host: host,
                                ts: Date.now()
                            });
                        }
                        win.easxEarlyCapture = originalUrl;
                        win.easxOriginalUrl = originalUrl;
                        sessionStorage.setItem("easx_early_capture", originalUrl);
                        sessionStorage.setItem("easx_original_url", originalUrl);
                    } catch {}
                    win.__btFastHandled = true;
                    try { warmUp(); } catch {}
                    try { window.stop(); } catch {}
                    location.replace(buildBypassVipUrl(originalUrl));
                    return;
                }
            }
            return;
        }

        /* ── bypass.vip page: fill, one-touch hCaptcha start, auto everything ── */
        win.__btFastHandled = true;

        let targetLvUrl = "";
        let targetCanonical = "";
        let targetHost = "";

        const hashMatch = (location.hash || "").match(/bt_url=([^&]+)/);
        if (hashMatch && hashMatch[1]) {
            targetLvUrl = safeDecode(hashMatch[1]).trim();
            try {
                history.replaceState(null, "", location.pathname + location.search);
            } catch {}
        }

        try {
            const pending = typeof GM_getValue === "function" ? GM_getValue("btVipPending", null) : null;
            if (pending && typeof pending === "object" && Date.now() - Number(pending.ts || 0) < 180000) {
                if (!targetLvUrl && pending.url) targetLvUrl = String(pending.url).trim();
                if (!targetLvUrl || targetLvUrl === pending.url) {
                    targetCanonical = pending.canonicalPath || "";
                    targetHost = pending.host || "";
                }
            }
            if (targetLvUrl && typeof GM_deleteValue === "function") {
                GM_deleteValue("btVipPending");
            }
        } catch {}

        function adoptTarget(url) {
            const u = String(url || "").trim();
            if (!/^https?:\/\//i.test(u)) return false;
            targetLvUrl = u;
            try {
                const parsed = new URL(u);
                if (!targetCanonical) targetCanonical = parsed.origin + parsed.pathname;
                if (!targetHost) targetHost = parsed.hostname.toLowerCase();
            } catch {}
            return true;
        }
        if (targetLvUrl && !adoptTarget(targetLvUrl)) targetLvUrl = "";

        let returning = false;
        let submitting = false;
        let filledOnce = false;
        let widgetRendered = false;
        let widgetId = null;
        let lastSentToken = "";
        let scrolledOnce = false;
        let styleInjected = false;
        let lastStatusKey = "";
        let kickTries = 0;
        let kickAt = 0;
        let renderedAt = 0;
        let renderRetries = 0;
        let kickPoisoned = false;
        let renderedHcInstance = null;
        let panelRemounts = 0;
        const nativeSetTimeout = win.setTimeout.bind(win);
        const nativeSetInterval = win.setInterval.bind(win);
        const nativeClearInterval = win.clearInterval.bind(win);
        const origFetch = win.fetch.bind(win);
        const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;

        function ensureVipPanelStyle() {
            if (styleInjected || document.getElementById("bt-vip-panel-style")) {
                styleInjected = true;
                return;
            }
            const style = document.createElement("style");
            style.id = "bt-vip-panel-style";
            style.textContent = `
                #bt-vip-captcha-panel {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 12px;
                    margin: 16px auto 4px;
                    padding: 16px 20px;
                    max-width: 420px;
                    border-radius: 14px;
                    background: rgba(16, 185, 129, 0.08);
                    border: 1.5px solid rgba(16, 185, 129, 0.55);
                    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
                    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                }
                #bt-vip-status {
                    font-size: 14px;
                    font-weight: 700;
                    text-align: center;
                    line-height: 1.35;
                    padding: 6px 14px;
                    border-radius: 999px;
                }
                #bt-vip-status.bt-vip-state-ready {
                    background: rgba(16, 185, 129, 0.16);
                    color: #34d399;
                    border: 1px solid rgba(16, 185, 129, 0.65);
                }
                #bt-vip-status.bt-vip-state-waiting {
                    background: rgba(245, 158, 11, 0.14);
                    color: #fbbf24;
                    border: 1px solid rgba(245, 158, 11, 0.65);
                }
                #bt-vip-status.bt-vip-state-working {
                    background: rgba(59, 130, 246, 0.16);
                    color: #60a5fa;
                    border: 1px solid rgba(59, 130, 246, 0.7);
                }
                #bt-vip-status.bt-vip-state-error {
                    background: rgba(239, 68, 68, 0.16);
                    color: #f87171;
                    border: 1px solid rgba(239, 68, 68, 0.7);
                }
                #bt-vip-hcaptcha-box {
                    min-height: 78px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
            `;
            (document.head || document.documentElement).appendChild(style);
            styleInjected = true;
        }

        function ensureVipPanel(anchorEl) {
            if (!document.body) return null;   /* hCaptcha will not paint outside <body> */
            ensureVipPanelStyle();
            let panel = document.getElementById("bt-vip-captcha-panel");
            if (!panel) {
                panel = document.createElement("div");
                panel.id = "bt-vip-captcha-panel";
                const statusEl = document.createElement("div");
                statusEl.id = "bt-vip-status";
                statusEl.className = "bt-vip-state-waiting";
                const boxEl = document.createElement("div");
                boxEl.id = "bt-vip-hcaptcha-box";
                panel.appendChild(statusEl);
                panel.appendChild(boxEl);
                const container = (anchorEl && anchorEl !== document.body)
                    ? (anchorEl.closest(".button-container") || anchorEl.parentElement)
                    : null;
                if (container && document.body.contains(container)) {
                    container.insertAdjacentElement("afterend", panel);
                }
                if (!document.body.contains(panel)) {
                    document.body.prepend(panel);   /* hCaptcha only paints inside <body> */
                }
            }
            return panel;
        }

        function setVipStatus(state, text) {
            const key = state + "|" + text;
            const el = document.getElementById("bt-vip-status");
            if (!el || key === lastStatusKey) return;
            lastStatusKey = key;
            el.className = "bt-vip-state-" + state;
            el.textContent = text;
            if (state !== "waiting") {
                const panel = document.getElementById("bt-vip-captcha-panel");
                if (panel && document.body && document.body.contains(panel)) {
                    try { panel.scrollIntoView({ behavior: "auto", block: "center" }); } catch {}
                }
            }
        }

        function returnViaLinkvertise(resultUrl) {
            if (returning) return;
            const cleanResult = String(resultUrl || "").trim();
            if (!/^https?:\/\//i.test(cleanResult)) return;
            returning = true;
            setVipStatus("working", "Bypassed \u2014 opening your destination...");
            if (!targetLvUrl) { try { location.replace(cleanResult); } catch {} return; }
            try {
                if (typeof GM_setValue === "function") {
                    GM_setValue("btLvReturn", {
                        origUrl: targetLvUrl,
                        canonicalPath: targetCanonical,
                        host: targetHost,
                        isLv: true,
                        dest: cleanResult,
                        ts: Date.now()
                    });
                }
            } catch {}
            location.replace(targetLvUrl);
        }

        try {
            win.fetch = function (input) {
                const reqUrl = typeof input === "string"
                    ? input
                    : (input && typeof input.url === "string" ? input.url : String(input || ""));
                const promise = origFetch.apply(this, arguments);
                if (reqUrl.includes("api.bypass.vip/")) {
                    promise.then(res => {
                        if (!res || !res.ok || returning) return;
                        return res.clone().json().then(data => {
                            if (data && data.status == "success" && typeof data.result === "string") {
                                setVipStatus("working", "Bypassing \u2014 got your destination...");
                                returnViaLinkvertise(data.result);
                            }
                        }).catch(() => {});
                    }).catch(() => {});
                }
                return promise;
            };
        } catch {}

        function setInputValue(input, val) {
            if (valueSetter) valueSetter.call(input, val);
            else input.value = val;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("change", { bubbles: true }));
        }

        function handleApiResult(data) {
            if (data && data.status == "success" && typeof data.result === "string") {
                const clean = data.result.trim();
                if (/^https?:\/\//i.test(clean)) {
                    setVipStatus("working", "Success! Returning via Linkvertise...");
                    returnViaLinkvertise(clean);
                    return true;
                }
                submitting = false;
                setVipStatus("ready", "Bypass complete");
                if (typeof win.showPopup === "function") {
                    try { win.showPopup(clean); } catch {}
                }
                return true;
            }
            submitting = false;
            const msg = data && data.message ? String(data.message) : "Bypass failed — please solve hCaptcha again";
            setVipStatus("error", msg);
            if (widgetId !== null && win.hcaptcha && typeof win.hcaptcha.reset === "function") {
                try { win.hcaptcha.reset(widgetId); } catch {}
            }
            return false;
        }

        async function submitWithApiKey(savedKey) {
            if (submitting || returning) return;
            submitting = true;
            setVipStatus("working", "API key detected — bypassing automatically...");
            try {
                const refresh = localStorage.getItem("autoRefresh") === "true";
                const endpoint = refresh
                    ? "https://api.bypass.vip/premium/refresh"
                    : "https://api.bypass.vip/premium/bypass";
                const resp = await origFetch(endpoint + "?url=" + encodeURIComponent(targetLvUrl), {
                    headers: { "x-api-key": savedKey }
                });
                const data = await resp.json();
                handleApiResult(data);
            } catch (e) {
                submitting = false;
                setVipStatus("error", (e && e.message) ? String(e.message) : "API error");
            }
        }

        async function submitWithToken(token) {
            const cleanToken = String(token || "").trim();
            if (!cleanToken || cleanToken === lastSentToken || submitting || returning) return;
            lastSentToken = cleanToken;
            submitting = true;
            setVipStatus("working", "hCaptcha solved — sending to API...");
            try {
                const resp = await origFetch("https://api.bypass.vip/bypass?url=" + encodeURIComponent(targetLvUrl), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        url: targetLvUrl,
                        hcaptchaToken: cleanToken
                    })
                });
                const data = await resp.json();
                handleApiResult(data);
            } catch (e) {
                submitting = false;
                setVipStatus("error", (e && e.message) ? String(e.message) : "API error — please retry hCaptcha");
                if (widgetId !== null && win.hcaptcha && typeof win.hcaptcha.reset === "function") {
                    try { win.hcaptcha.reset(widgetId); } catch {}
                }
            }
        }

        function readWidgetToken() {
            const box = document.getElementById("bt-vip-hcaptcha-box");
            if (box) {
                const ta = box.querySelector('textarea[name="h-captcha-response"], textarea[name="g-recaptcha-response"]');
                if (ta && ta.value && ta.value.trim().length > 10) {
                    return ta.value.trim();
                }
            }
            if (widgetId !== null && win.hcaptcha && typeof win.hcaptcha.getResponse === "function") {
                try {
                    const tok = win.hcaptcha.getResponse(widgetId);
                    if (tok && String(tok).trim().length > 10) return String(tok).trim();
                } catch {}
            }
            return "";
        }

        /* one-touch checkbox START (user request): kick the box ONCE so the
           challenge opens by itself; the PERSON always solves it. Ready-gated
           (never fire while the widget is still mounting — that is what
           glitched it and made it re-open), and a second attempt happens only
           after a genuine 8s no-op (cap 2). */
        function widgetReady() {
            try {
                const box = document.getElementById("bt-vip-hcaptcha-box");
                const f = box && box.querySelector("iframe");
                if (!f) return false;
                const r = f.getBoundingClientRect();
                return (r.width || 0) > 10 && (r.height || 0) > 10;
            } catch (e) { return true; }
        }
        function kickVipBox(skipFloor, force) {
            try {
                if (returning || submitting || kickPoisoned) return;
                if (readWidgetToken()) return;
                if (widgetId === null || !win.hcaptcha || typeof win.hcaptcha.execute !== "function") return;
                const t = Date.now();
                if (!force) {
                    if (skipFloor ? (t - renderedAt < 250) : (t - renderedAt < 600)) return;
                    if (kickTries >= 4) return;
                    if (kickTries >= 1 && t - kickAt < 1200) return;
                }
                if (!widgetReady()) return;                 /* wait for the checkbox */
                kickTries += 1;
                kickAt = t;
                win.hcaptcha.execute(widgetId);
            } catch (e) {}
        }

        function watchWidgetReady() {
            try {
                const box = document.getElementById("bt-vip-hcaptcha-box");
                const f = box && box.querySelector("iframe");
                if (!f || f.__btWatched) return;
                f.__btWatched = true;
                f.addEventListener("load", () => { nativeSetTimeout(() => kickVipBox(true), 150); });
                nativeSetTimeout(() => kickVipBox(true), 700);
            } catch (e) {}
        }

        function renderVisibleHcaptcha(btn) {
            if (widgetRendered) return;
            const hc = win.hcaptcha;
            if (!hc || typeof hc.render !== "function") return;
            const box = document.getElementById("bt-vip-hcaptcha-box");
            if (!box) return;

            widgetRendered = true;
            renderedHcInstance = hc;
            const sitekey = (btn && btn.getAttribute("data-sitekey")) || "69a3b3f1-9884-4e4f-b381-2843c64d955d";
            const theme = document.body && document.body.classList.contains("light-mode") ? "light" : "dark";

            const onSolved = (tok) => submitWithToken(tok);
            const onExpired = () => setVipStatus("waiting", "hCaptcha expired — please solve it again");
            const onError = () => setVipStatus("error", "hCaptcha error — please retry");

            const opts = {
                sitekey: sitekey,
                size: "normal",
                theme: theme,
                callback: typeof exportFunction === "function" ? exportFunction(onSolved, win) : onSolved,
                "expired-callback": typeof exportFunction === "function" ? exportFunction(onExpired, win) : onExpired,
                "error-callback": typeof exportFunction === "function" ? exportFunction(onError, win) : onError
            };

            try {
                widgetId = hc.render(box, typeof cloneInto === "function" ? cloneInto(opts, win, { cloneFunctions: true }) : opts);
                renderedAt = Date.now();
                setVipStatus("ready", "Solve hCaptcha below — bypass & redirect are automatic");
                nativeSetTimeout(() => {
                    try {
                        const b = document.getElementById("bt-vip-hcaptcha-box");
                        const painted = !!(b && b.querySelector("iframe"));
                        if (!painted && widgetRendered) {
                            const pp = document.getElementById("bt-vip-captcha-panel");
                            if (kickTries > 0 && pp && document.body.contains(pp) && Date.now() - kickAt > 800) kickPoisoned = true;
                            if (renderRetries < 2) { renderRetries += 1; widgetRendered = false; }
                        }
                    } catch (e) {}
                }, 1100);
                nativeSetTimeout(() => kickVipBox(true), 250);
                if (!scrolledOnce) {
                    scrolledOnce = true;
                    const panel = document.getElementById("bt-vip-captcha-panel");
                    if (panel) {
                        try { panel.scrollIntoView({ behavior: "auto", block: "center" }); } catch {}
                    }
                }
            } catch (e) {
                widgetRendered = false;
                setVipStatus("error", "Failed to render hCaptcha — click Bypass manually");
            }
        }

        function tickBypassVip() {
            if (returning) return;

            const popupEl = document.getElementById("popup");
            const popupBodyEl = document.getElementById("popup-body");
            if (popupEl && popupBodyEl && window.getComputedStyle(popupEl).display !== "none") {
                const linkEl = popupBodyEl.querySelector("a[href]");
                if (linkEl && /^https?:\/\//i.test(linkEl.href)) {
                    returnViaLinkvertise(linkEl.href);
                    return;
                }
            }

            if (!targetLvUrl) {
                const probe = document.getElementById("bypassInput");
                const pv = probe && typeof probe.value === "string" ? probe.value.trim() : "";
                if (/^https?:\/\//i.test(pv) && adoptTarget(pv)) {
                    filledOnce = true;   /* the box already holds the link — keep it */
                    if (document.body && !document.getElementById("bt-vip-captcha-panel")) {
                        ensureVipPanel(document.getElementById("submitButton") || document.body);
                    }
                    setVipStatus("working", "Link locked \u2014 starting automatically...");
                } else {
                    if (document.body && !document.getElementById("bt-vip-captcha-panel")) {
                        ensureVipPanel(document.getElementById("submitButton") || document.body);
                    }
                    setVipStatus("waiting", "Paste a Linkvertise link \u2014 the bypass starts automatically");
                    return;
                }
            }

            const input = document.getElementById("bypassInput");
            const btn = document.getElementById("submitButton");
            const panel = document.getElementById("bt-vip-captcha-panel");
            const boxNow = document.getElementById("bt-vip-hcaptcha-box");
            const painted = !!(boxNow && boxNow.querySelector("iframe"));
            if (kickTries > 0 && !painted && !kickPoisoned && panel && document.body.contains(panel) &&
                Date.now() - kickAt > 800 && !readWidgetToken()) {
                kickPoisoned = true;   /* a kick wiped THIS widget (panel still here) — stop kicking it */
            }
            if (document.body && (!panel || !document.body.contains(panel))) {
                ensureVipPanel(btn || document.body);   /* mount the moment <body> exists */
                if (widgetRendered) {
                    if (panelRemounts < 8) {
                        panelRemounts += 1;
                        widgetRendered = false;   /* panel lost to the site's load churn — full re-render */
                        widgetId = null;
                        kickTries = 0;
                        kickPoisoned = false;
                        renderedHcInstance = null;
                    } else {
                        setVipStatus("error", "Page keeps resetting \u2014 reload to retry");
                    }
                }
            }
            if (btn && !btn.__btVipHooked) {
                btn.__btVipHooked = true;
                btn.addEventListener("click", (e) => {
                    if (returning) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const boxNow = document.getElementById("bt-vip-hcaptcha-box");
                    const painted2 = !!(boxNow && boxNow.querySelector("iframe"));
                    if (painted2 && !kickPoisoned && !readWidgetToken()) {
                        kickVipBox(true, true);   /* force-start the challenge right now */
                        setVipStatus("ready", "hCaptcha starting \u2014 solve the challenge that opens");
                    } else if (painted2 && !kickPoisoned) {
                        setVipStatus("working", "Bypassing \u2014 sit tight...");
                    } else {
                        kickPoisoned = false;
                        widgetRendered = false;   /* heal: tick re-renders + auto-starts */
                        setVipStatus("waiting", "Starting hCaptcha...");
                    }
                }, true);
            }
            if (input && targetLvUrl) {
                const cur = typeof input.value === "string" ? input.value.trim() : "";
                if (!cur) {
                    setInputValue(input, targetLvUrl);   /* the site cleared the box — restore it */
                    filledOnce = true;
                } else if (cur === targetLvUrl) {
                    filledOnce = true;
                }
            }

            try {
                const savedKey = localStorage.getItem("apiKey");
                if (savedKey) {
                    submitWithApiKey(savedKey);
                    return;
                }
            } catch {}

            if (widgetRendered && renderedHcInstance && win.hcaptcha !== renderedHcInstance) {
                widgetRendered = false;   /* the site's hCaptcha script replaced ours — re-render */
                widgetId = null;
                kickTries = 0;
                kickPoisoned = false;
                renderedHcInstance = null;
            }
            if (!widgetRendered && (btn || document.getElementById("bt-vip-hcaptcha-box"))) {
                ensureHcaptchaApi();
                setVipStatus("waiting", "Loading hCaptcha...");
                renderVisibleHcaptcha(btn || null);
            } else if (!submitting) {
                watchWidgetReady();
                const token = readWidgetToken();
                if (token && token !== lastSentToken) {
                    submitWithToken(token);
                } else if (!token) {
                    kickVipBox(true);
                }
            }
        }

        const startVipWatch = () => {
            tickBypassVip();
            window.addEventListener("load", tickBypassVip, { once: true });
            const poll = nativeSetInterval(() => {
                if (returning) {
                    nativeClearInterval(poll);
                    return;
                }
                tickBypassVip();
            }, 60);
            nativeSetTimeout(() => {
                nativeClearInterval(poll);
            }, 180000);
        };

        warmUp();
        ensureHcaptchaApi();
        if (targetLvUrl) { try { prefetch(targetLvUrl); } catch {} }   /* warm the referrer-hop page NOW */
        startVipWatch();
        return;
    })();


    /* ════════════════════════════════════════════════════════════════════════
       MIST-ALLI SCRIPT FOR BYPASSES · FAST CHECKPOINT ENGINE (Platorelay / Platoboost)
       ------------------------------------------------------------------------
       Delta-style key flows: auth.platorelay → gateway.platoboost → lootlabs → key.
       Built fresh from everything proven in this session:
         • redirect machinery: handler popups become in-tab navigations; the
           link's #hash default action is killed ONLY for our own clicks (it used
           to cancel the in-flight redirect — the "checkpoint 1 doesn't redirect"
           bug); 150 ms href fallback when the page's handler did nothing
         • HUMAN VERIFICATION = FULLY MANUAL: the moment a captcha exists on a
           page the engine disarms itself completely (window.open, listeners,
           timers back to stock) and the user drives — never a click racing a
           token submit, never a popup suppressed (the ad filter deliberately
           does NOT match google/recaptcha — that killed verification before)
         • LOOTLABS OVER LINKVERTISE: offer gates that lead to the lootlabs
           family win; a navigation to linkvertise is swapped to a lootlabs
           alternative found on the page when one exists
         • loop-breaker (server keeps bouncing you back → pause, human drives),
           post-verification settle, fast retries (700 ms), auto key capture
         • timer speed-up is stack-gated to the PAGE's own scripts — google
           widgets are never warped
       ════════════════════════════════════════════════════════════════════════ */
    (() => {
        "use strict";
        if (/^(?:[a-z0-9-]+\.)*(?:linkvertise\.(?:com|net|download)|link-to\.net|direct-link\.net|link-target\.net|link-hub\.net|link-center\.net|file-link\.net|up-to-down\.net|bypass\.vip)$/i.test((location.hostname || "").toLowerCase())) return;

        const HOST = location.hostname.toLowerCase();
        const HOST_RE = /^(?:[a-z0-9-]+\.)*(?:auth)?(?:platorelay\.(?:com|net|app|me|xyz|io|dev)|platoboost\.(?:com|net|app|me|xyz|io|dev)|skipped\.lol)$/;
        if (!HOST_RE.test(HOST)) return;

        const VERSION = "Bypass X-1.0.3";

        const page = (() => {
            try { return typeof unsafeWindow !== "undefined" && unsafeWindow ? unsafeWindow : window; } catch (e) { return window; }
        })();

        /* ── native refs captured before anything can be patched ────────────── */
        const nSetInterval = page.setInterval;
        const nSetTimeout = page.setTimeout;
        const nClearTimeout = page.clearTimeout;
        const now = () => Date.now();

        /* ── tiny utils ──────────────────────────────────────────────────────── */
        const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
        const disguise = (fn, name) => {
            try {
                Object.defineProperty(fn, "name", { value: name, configurable: true });
                fn.toString = () => "function " + name + "() { [native code] }";
            } catch (e) {}
            return fn;
        };
        const squash = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

        /* ── storage (GM_* with localStorage fallback) ───────────────────────── */
        const store = {
            get(key, fallback) {
                try {
                    if (typeof GM_getValue === "function") {
                        const v = GM_getValue(key);
                        if (v && typeof v.then === "function") return fallback;
                        return v === undefined ? fallback : v;
                    }
                } catch (e) {}
                try {
                    const raw = localStorage.getItem("mistalli:" + key);
                    return raw == null ? fallback : JSON.parse(raw);
                } catch (e) { return fallback; }
            },
            set(key, value) {
                try { if (typeof GM_setValue === "function") { GM_setValue(key, value); return; } } catch (e) {}
                try { localStorage.setItem("mistalli:" + key, JSON.stringify(value)); } catch (e) {}
            },
            del(key) {
                try { if (typeof GM_deleteValue === "function") { GM_deleteValue(key); return; } } catch (e) {}
                try { localStorage.removeItem("mistalli:" + key); } catch (e) {}
            }
        };

        const DEFAULTS = {
            enabled: true,
            autoClick: true,
            autoCopy: true,
            fastTimers: true,
            forceEnable: true,
            manualVerify: true,   // human verification stays 100% manual (proven safest)
            autoHumanCheck: true, // auto-click "I am human" to START the check — never solve the challenge
            hud: true,
            maxClicks: 25,
            idleStopMin: 25
        };
        const CFG_KEY = "mistalli.cfg.v1";
        const saved = store.get(CFG_KEY, null);
        const CFG = Object.assign({}, DEFAULTS, saved && typeof saved === "object" ? saved : {});
        const saveCfg = () => store.set(CFG_KEY, CFG);

        const STATS_KEY = "mistalli.stats.v1";
        const stats = Object.assign({ steps: 0, keys: 0, sessions: 0 }, store.get(STATS_KEY, {}) || {});
        const saveStats = () => store.set(STATS_KEY, stats);

        /* ── log ring buffer ─────────────────────────────────────────────────── */
        const LOG = [];
        function log(msg, level) {
            const entry = { t: new Date().toISOString().slice(11, 19), level: level || "info", msg: String(msg) };
            LOG.push(entry);
            if (LOG.length > 250) LOG.shift();
            try { if (LOG.length < 4) console.info("[Bypass X]", msg); } catch (e) {}
            return entry;
        }
        const logText = () =>
            "Bypass X v" + VERSION + "\n" + location.href + "\n" + LOG.map((e) => e.t + " [" + e.level + "] " + e.msg).join("\n");

        /* ══════════════════════════════════════════════════════════════════════
           1. URL CLASSIFICATION + NAVIGATION MACHINERY
           ══════════════════════════════════════════════════════════════════════ */
        const sameGateway = (url) => {
            try {
                const u = new URL(String(url), location.href);
                return u.hostname === HOST || HOST_RE.test(u.hostname.toLowerCase());
            } catch (e) { return false; }
        };

        /* the lootlabs family — the preferred task provider for this flow */
        const LOOT_RE = /^(?:[a-z0-9-]+\.)*(?:lootdest\.org|loot-link\.com|loot-links\.com|lootlabs\.gg|lootlabs\.xyz|lootlabs\.io|lootboost\.net|loot-reward\.com|fast-links\.org|ultra-links\.net)$/i;
        /* linkvertise family — never auto-taken when a lootlabs route exists */
        const LINKV_RE = /linkvertise/i;
        /* true ad networks only — NEVER a broad noise list (a "google" entry here
           once suppressed the verification popups themselves) */
        const AD_HOST_RE = /(?:doubleclick|googlesyndication|googletagmanager|googleadservices|google-analytics|adservice|adsterra|propellerads|popads|popcash|hilltopads|trafficjunky|exoclick|clickadu|richads|adcash|galaksion|adnium|juicyads|mgid|taboola|outbrain|revcontent|yllix|onclickads|pushance)/i;

        let srcCache = { at: 0, href: "", html: "" };
        function pageSource() {
            const href = location.href;
            if (srcCache.href !== href || now() - srcCache.at > 8000) {
                let html = "";
                try { html = (document.documentElement && document.documentElement.innerHTML || "").slice(0, 6e5); } catch (e) {}
                srcCache = { at: now(), href, html };
            }
            return srcCache.html;
        }

        function hostOf(url) {
            try { return new URL(String(url), location.href).hostname.toLowerCase(); } catch (e) { return ""; }
        }
        const isLoot = (url) => LOOT_RE.test(hostOf(url));
        const isLinkv = (url) => LINKV_RE.test(hostOf(url));
        const isAd = (url) => AD_HOST_RE.test(hostOf(url));

        function flowUrl(url) {
            if (!url) return false;
            if (sameGateway(url)) return true;
            try {
                const u = new URL(String(url), location.href);
                if (u.protocol !== "https:" && u.protocol !== "http:") return false;
                if (isAd(url)) return false;
                if (isLoot(url) || isLinkv(url)) return true;
                return pageSource().indexOf(u.href) >= 0 || pageSource().indexOf(u.pathname) >= 0;
            } catch (e) { return false; }
        }

        /* find a lootlabs-family URL somewhere on this page (offer list, markup, JS) */
        function findLootAlt() {
            try {
                const html = pageSource();
                const matches = html.match(/https?:\/\/[^\s"'`<>\\)]+/g) || [];
                for (const raw of matches) {
                    const url = raw.replace(/[),.;]+$/, "");
                    if (isLoot(url) && !isAd(url)) return url;
                }
            } catch (e) {}
            try {
                for (const a of document.querySelectorAll("a[href]")) {
                    if (isLoot(a.href)) return a.href;
                }
            } catch (e) {}
            return null;
        }

        /* Navigation lock: once we (or the page through our window.open patch)
           start an in-tab navigation, nothing else may race it. */
        let navLockAt = 0;
        function noteNavStarted() { navLockAt = now(); }
        const navLockRecent = () => !!(navLockAt && now() - navLockAt < 250);

        /* fire() stamps this: the click interceptor touches ONLY our own clicks */
        let fireAt = 0;

        let savedNativeOpen = null;
        let onActivate = null;
        let armed = false;

        /* route linkvertise away when a lootlabs route exists on the page */
        function preferLoot(url) {
            if (!isLinkv(url)) return url;
            const alt = findLootAlt();
            if (alt && alt !== url) {
                log("linkvertise → lootlabs swap: " + alt.slice(0, 110));
                return alt;
            }
            log("linkvertise requested and no lootlabs alternative on page — allowing", "warn");
            return url;
        }

        /* ══════════════════════════════════════════════════════════════════════
           VERIFICATION PROVIDER CHOICE — Google account > Discord > Premium
           The provider is clicked exactly ONCE per ticket. When the gateway
           sends us back after the captcha, the Google account list must NOT
           pop up again: we never re-click the provider option and any fresh
           accounts.google.com window gets suppressed (after a short grace so
           the FIRST chooser — the one you verify in — always opens).
           ══════════════════════════════════════════════════════════════════════ */
        const PROV_GOOGLE_RE = /google/i;
        /* task-provider gate labels — the Delta iOS keysystem choice:
           "Lootlabs (1 step)" vs "or continue with linkvertise (2 step)". Lootlabs
           always wins; a linkvertise-labeled gate is never clicked while the page
           mentions any lootlabs route. */
        const LOOT_LABEL_RE = /lootlabs?|loot-?links?|loot-?dest|loot-?boost|loot-?reward|ultra-?links?|fast-?links?/i;
        const GATE_VERB_RE = /\b(?:steps?|continue|visit|start|begin|go|unlock|complete|proceed|enter|open|tap|click|get)\b/i;
        function isGoogleAcc(url) { return /(?:^|\.)accounts\.google\.com$/i.test(hostOf(url)); }
        function ticketOf() {
            try { return new URL(location.href).searchParams.get("d") || ""; } catch (e) { return ""; }
        }
        function gChoice() {
            const rec = store.get("mistalli.gchoice.v1", null);
            return rec && typeof rec === "object" && rec.at ? rec : { ticket: "", at: 0 };
        }
        function googleChosenFresh() {
            /* universal backstop window — a round ends EARLIER the moment the
               flow moves on (real gate clicked / key captured / ⚡), so a fresh
               "Unlock your session" is never blocked for long */
            const rec = gChoice();
            return !!(rec.at && now() - rec.at < 480000);
        }
        function chooserSuppressed() {
            /* grace: the first chooser (seconds after the pick) must open */
            return googleChosenFresh() && now() - gChoice().at > 8000;
        }
        function noteProviderChosen() {
            store.set("mistalli.gchoice.v1", { ticket: ticketOf(), at: now() });
            log("provider chosen: Google account verification (account list will not re-open)");
        }
        function noteFlowMovedOn(reason) {
            /* the verification round is over — the next unlock must click Google */
            const rec = gChoice();
            if (rec.at) {
                store.set("mistalli.gchoice.v1", { ticket: rec.ticket, at: 0 });
                log("provider round closed (" + reason + ") — next unlock clicks Google again");
            }
        }

        /* redirect watchdog — "every redirect is done correctly": if our intended
           navigation never landed, do it again, bounded (max 3 tries) */
        let pendingNav = { url: "", at: 0, tries: 0 };
        function noteIntendedNav(url) {
            if (pendingNav.url === url && now() - pendingNav.at < 6000) pendingNav.tries += 1;
            else pendingNav = { url, at: now(), tries: 1 };
        }

        /* SINGLE-FLIGHT NAVIGATION: every in-tab redirect this script makes goes
           through go(): one owner, instant (no timers), deduped, and it NEVER
           navigates to a #fragment / javascript: / same-document target (that
           cancels the page's own in-flight redirect). */
        let lastGo = { url: "", at: 0 };
        function sameDocument(abs) {
            return abs.origin + abs.pathname + abs.search === location.origin + location.pathname + location.search;
        }
        function go(url) {
            let abs;
            try { abs = new URL(String(url), location.href); } catch (e) { return false; }
            if (abs.protocol !== "http:" && abs.protocol !== "https:") return false;
            if (sameDocument(abs)) return false;
            const t = now();
            if (lastGo.url === abs.href && t - lastGo.at < 1500) return true;
            lastGo = { url: abs.href, at: t };
            noteNavStarted();
            noteIntendedNav(abs.href);
            navGuardNote(abs.href);
            try { page.location.assign(abs.href); return true; } catch (e) { return false; }
        }
        /* Navigation API: learn the instant ANY navigation (the page's or ours)
           begins, so nothing ever races it with a second one */
        try {
            const nav = page.navigation;
            if (nav && typeof nav.addEventListener === "function") {
                nav.addEventListener("navigate", function (e) {
                    try { if (e.hashChange || e.downloadRequest) return; noteNavStarted(); } catch (err) {}
                });
            }
        } catch (e) {}

        /* hard loop-breaker — bounce-loop fix: never re-attempt the same
           navigation more than twice per 30 s, even across page reloads */
        function navGuardAllows(url) {
            try {
                const rec = store.get("mistalli.navguard.v1", null);
                if (!rec || typeof rec !== "object") return true;
                if (now() - Number(rec.at || 0) > 60000) return true;
                if (String(rec.url || "") !== String(url)) return true;
                return Number(rec.count || 0) < 3;
            } catch (e) { return true; }
        }
        function navGuardNote(url) {
            try {
                const rec = store.get("mistalli.navguard.v1", null);
                const same = rec && typeof rec === "object" && String(rec.url || "") === String(url) && now() - Number(rec.at || 0) <= 60000;
                store.set("mistalli.navguard.v1", { url: String(url), at: now(), count: (same ? Number(rec.count || 0) : 0) + 1 });
            } catch (e) {}
        }
        let unloadAt = 0;
        try {
            page.addEventListener("pagehide", function () { unloadAt = now(); }, true);
            page.addEventListener("beforeunload", function () { unloadAt = now(); }, true);
            page.addEventListener("pageshow", function () { unloadAt = 0; }, true);
        } catch (e) {}
        function unloadInFlight() { return unloadAt > 0 && now() - unloadAt < 400; }

        /* task links (lootlabs / loot-link / linkvertise …) belong in their own
           tab: the gate page must stay alive to see the task complete. Opening
           them in-tab is what caused the Continue↔Lootlabs bounce loop. */
        function isTaskHost(url) {
            try { return isLoot(url) || isLinkv(url); } catch (e) { return false; }
        }
        function openTaskTab(abs) {
            try {
                /* Bypass X: one open per task URL per page — every presser's click
                   funnels through here and a second press must never spawn a
                   duplicate bypassx tab */
                const __key = String(abs);
                window.__bypassxTaskOnce = window.__bypassxTaskOnce || new Map();
                const __last = window.__bypassxTaskOnce.get(__key) || 0;
                if (now() - __last < 8000) return;
                window.__bypassxTaskOnce.set(__key, now());
            } catch (e) {}
            try {
                if (typeof GM_openInTab === "function") {
                    GM_openInTab(abs, { active: true, insert: true, setParent: true });
                    try { UI.status("task opened \u2014 finish it in the new tab", "busy"); } catch (e) {}
                    return;
                }
            } catch (e) {}
            /* GM_openInTab missing (grant absent) → a window.open here is
               silently blocked on mobile and the task NEVER opens (the
               Continue↔Lootlabs repeat loop). Fall back to an in-tab
               navigation that always moves the flow forward. */
            try { page.location.assign(abs); } catch (e) {}
        }

        /* clipboard blocked? retry at the next user gesture (learned from 4.txt) */
        function retryCopyOnGesture(text, field) {
            const types = ["pointerdown", "keydown", "focus"];
            const handler = () => {
                for (const ty of types) { try { page.removeEventListener(ty, handler, true); } catch (e) {} }
                copyText(text, field).then((ok) => {
                    if (ok) {
                        UI.toast("🔑 Key copied — " + String(text).slice(0, 10) + "…");
                        log("key copied on gesture", "ok");
                    }
                });
            };
            for (const ty of types) { try { page.addEventListener(ty, handler, true); } catch (e) {} }
            nSetTimeout.call(page, () => {
                for (const ty of types) { try { page.removeEventListener(ty, handler, true); } catch (e) {} }
            }, 120000);
        }

        function installNavUnblocker() {
            try {
                const nativeOpen = page.open;
                savedNativeOpen = nativeOpen;
                const patched = disguise(function open(url, name, features) {
                    if (!url || String(url) === "about:blank") return nativeOpen ? nativeOpen.apply(page, arguments) : null;
                    if (isAd(url)) { log("ad popup suppressed: " + String(url).slice(0, 90)); return null; }
                    if (isGoogleAcc(url) && chooserSuppressed()) {
                        log("google account chooser suppressed (already verified)", "warn");
                        return null;
                    }
                    if (now() < cleanOpenUntil) {
                        const nat = savedNativeOpen.call(page, url, name || "_blank");
                        if (nat) return nat;
                    }
                    if (flowUrl(url)) {
                        const dest = preferLoot(url);
                        try {
                            const abs = new URL(String(dest), location.href).href;
                            if (isTaskHost(abs)) {
                                log("task link → new tab: " + abs.slice(0, 120));
                                noteNavStarted();
                                openTaskTab(abs);
                                return page;
                            }
                            if (!navGuardAllows(abs)) {
                                log("popup suppressed (loop guard) → " + abs.slice(0, 90), "warn");
                                return null;
                            }
                            log("popup → same tab: " + abs.slice(0, 120));
                            if (go(abs)) return page;
                        } catch (e) {}
                    }
                    return nativeOpen ? nativeOpen.apply(page, arguments) : null;
                }, "open");
                page.open = patched;
            } catch (e) {}

            /* BUBBLE-phase click interceptor. Only our own synthetic clicks are
               ever touched (isTrusted + dispatch stamp): real user clicks and the
               page's own programmatic clicks get ZERO interference — meddling
               with those is what broke human verification before. */
            onActivate = (ev) => {
                try {
                    if (ev.isTrusted) return;
                    if (cleanFiring) {
                        /* clean key-step click (reference technique): the page
                           handles its own redirect — keep only the lootlabs
                           preference swap and the google-chooser suppression */
                        try {
                            const a2 = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
                            if (a2) {
                                const href2 = a2.href;
                                if (isGoogleAcc(href2) && chooserSuppressed()) {
                                    ev.preventDefault();
                                    log("google account list blocked (already verified)", "warn");
                                    return;
                                }
                                const sw = preferLoot(href2);
                                if (sw && sw !== href2) a2.href = sw;
                            }
                        } catch (e) {}
                        return;
                    }
                    if (!(fireAt && now() - fireAt < 400)) return;
                    const t = ev.target;
                    if (!t || !t.closest) return;
                    const a = t.closest("a[href], a[target], form[target]");
                    if (!a) return;
                    const isForm = a.tagName === "FORM";
                    const href = isForm ? (a.getAttribute("action") || location.href) : a.href;
                    const target = (a.getAttribute("target") || "").toLowerCase();
                    if (!href) return;

                    if (isGoogleAcc(href) && chooserSuppressed()) {
                        ev.preventDefault();
                        log("google account list blocked (already verified)", "warn");
                        return;
                    }

                    if (isAd(href) && (target === "_blank" || target === "_new")) {
                        ev.preventDefault();
                        log("ad _blank suppressed: " + href.slice(0, 90));
                        return;
                    }

                    /* the page already took this click (preventDefault): it owns the redirect */
                    if (ev.defaultPrevented) return;

                    let abs = null;
                    try { abs = new URL(String(preferLoot(href)), location.href); } catch (e) { ev.preventDefault(); return; }
                    const httpish = abs.protocol === "http:" || abs.protocol === "https:";
                    /* #fragment / javascript: gate links: kill ONLY the default action, the
                       page's own handler does the real work (never navigate there) */
                    if (!httpish || sameDocument(abs)) { ev.preventDefault(); return; }
                    /* the page's handler already started navigating: stay out of its way */
                    if (navLockRecent()) { ev.preventDefault(); return; }
                    if (isTaskHost(abs.href)) {
                        ev.preventDefault();
                        log("task link \u2192 new tab: " + abs.href.slice(0, 120));
                        noteNavStarted();
                        openTaskTab(abs.href);
                        return;
                    }
                    /* hard loop-breaker: if this target already bounced twice, let the browser follow href */
                    if (!unloadInFlight() && !navGuardAllows(abs.href)) {
                        log("nav guard: browser follows " + abs.href.slice(0, 90), "warn");
                        return;
                    }
                    const wanted = new URL(href, location.href).href;
                    const blank = target === "_blank" || target === "_new";
                    /* popup link or lootlabs swap -> same tab, instantly, once.
                       A plain same-tab link keeps the browser's native (fastest) navigation. */
                    if (blank || abs.href !== wanted) { ev.preventDefault(); go(abs.href); }
                } catch (e) {}
            };
            document.addEventListener("click", onActivate, false);
            document.addEventListener("auxclick", onActivate, false);
            document.addEventListener("submit", onActivate, false);
        }

        /* ── timer speed-up: ONLY the page app's own timers (stack-gated) ───── */
        /* learned from upstream (linus 6.0.1 — "works perfectly"): timer warps
           belong ONLY on the platorelay/booster gateway pages and must never
           run where a Cloudflare check can load. Range kept inside the
           upstream's proven envelope (<= 15 s) so no network timeout — the
           platorelay 30 s axios timeout above all — can ever be compressed. */
        const GATEWAY_HOST = /(^|\.)(auth\.?)?(platorelay\.(com|net|app|me|xyz|io|dev)|platoboost\.(com|net|app|me|xyz|io|dev))$/i;
        const WARP_MIN_DELAY = 500;
        const WARP_MAX_DELAY = 15000;
        const WARP_SCALE = 50;
        const WARP_SKIP_RE = /google|gstatic|recaptcha|hcaptcha|turnstile|challenges\.cloudflare|funcaptcha|arkose/i;
        function calledByPageApp() {
            try {
                const st = String((new Error()).stack || "");
                return st.indexOf(location.origin) >= 0 && !WARP_SKIP_RE.test(st);
            } catch (e) { return false; }
        }
        function installTimeWarp() {
            if (!GATEWAY_HOST.test(location.hostname.toLowerCase())) return;
            try {
                page.setTimeout = disguise(function setTimeout(handler, delay) {
                    const d = Number(delay);
                    if (!calledByPageApp()) return nSetTimeout.apply(page, arguments);
                    if (typeof handler !== "function" || !isFinite(d) || d < WARP_MIN_DELAY || d > WARP_MAX_DELAY) {
                        return nSetTimeout.apply(page, arguments);
                    }
                    const args = Array.prototype.slice.call(arguments, 2);
                    return nSetTimeout.call(page, handler, Math.max(16, Math.round(d / WARP_SCALE)), ...args);
                }, "setTimeout");
            } catch (e) {}
            try {
                page.setInterval = disguise(function setInterval(handler, delay) {
                    const d = Number(delay);
                    if (!calledByPageApp()) return nSetInterval.apply(page, arguments);
                    if (typeof handler !== "function" || !isFinite(d) || d < WARP_MIN_DELAY || d > 2000) {
                        return nSetInterval.apply(page, arguments);
                    }
                    const step = Math.max(50, Math.round(d / WARP_SCALE));
                    return nSetInterval.call(page, function () {
                        try { handler.apply(page, Array.prototype.slice.call(arguments, 2)); } catch (e) {}
                    }, step);
                }, "setInterval");
            } catch (e) {}
            log("page-app timers ×" + WARP_SCALE + " armed");
        }

        /* start compressing the gateway page's own countdown timers at document-start,
           before its app creates them (stack-gated: google / captcha scripts untouched) */
        try { if (CFG.fastTimers) installTimeWarp(); } catch (e) {}

        /* arm/disarm — a human-verification page gets NOTHING from us */
        function arm() {
            if (armed) return;
            armed = true;
            try { installNavUnblocker(); } catch (e) {}
            if (CFG.fastTimers) { try { installTimeWarp(); } catch (e) {} }
        }
        function disarm() {
            if (!armed) return;
            armed = false;
            try { if (savedNativeOpen) page.open = savedNativeOpen; } catch (e) {}
            if (onActivate) {
                try {
                    document.removeEventListener("click", onActivate, false);
                    document.removeEventListener("auxclick", onActivate, false);
                    document.removeEventListener("submit", onActivate, false);
                } catch (e) {}
            }
            try { page.setTimeout = nSetTimeout; page.setInterval = nSetInterval; } catch (e) {}
            log("disarmed — human verification page, script hands off everything", "warn");
        }

        /* ── calm key-step clicking (reference-driver technique) ───────────────
           A button mid-action must NEVER be clicked — clicking it restarts
           the site's handler (the Continue↔Lootlabs repeat loop). Steps are
           clicked at most twice per element, ≥2.2 s apart, max 3 clicks per
           URL per 10 s; clean clicks let the page handle its own redirects. */
        let cleanFiring = false;
        let cleanOpenUntil = 0;
        let clickStop = false;
        let pokeForceUntil = 0;
        function textOf(el) { try { return squash(el.textContent || el.value || ""); } catch (e) { return ""; } }
        function isBusy(el) {
            try {
                if (el.getAttribute && el.getAttribute("aria-busy") === "true") return true;
                const t = textOf(el);
                if (/loading|please\s*wait|working|opening|redirecting|processing|starting/i.test(t)) return true;
                if (el.querySelector && el.querySelector('[class*="spin"], [class*="loader"], [class*="progress"], [class*="pending"]')) return true;
            } catch (e) {}
            return false;
        }
        function isUsable(el) {
            try {
                if (!el || !el.isConnected) return false;
                const r = el.getBoundingClientRect();
                if (r.width === 0 && r.height === 0) return false;
                const cs = getComputedStyle(el);
                return cs.display !== "none" && cs.visibility !== "hidden" && cs.pointerEvents !== "none";
            } catch (e) { return true; }
        }
        const elClicks = new WeakMap();
        function clickAllowed(el) {
            const t = now();
            let rec = elClicks.get(el) || { n: 0, last: 0 };
            if (rec.n >= 2 || t - rec.last < 250) return "cool";
            rec.n += 1; rec.last = t;
            elClicks.set(el, rec);
            try {
                const raw = JSON.parse(sessionStorage.getItem("bypassx.click.v1") || "null");
                const rec2 = (!raw || raw.url !== location.href || t - raw.t > 10000)
                    ? { url: location.href, n: 0, t: t } : raw;
                rec2.n += 1; rec2.t = t;
                sessionStorage.setItem("bypassx.click.v1", JSON.stringify(rec2));
                return rec2.n <= 3 ? "ok" : "loop";
            } catch (e) { return "ok"; }
        }

        /* ── synthetic activation ────────────────────────────────────────────── */
        function fire(el) {
            if (!el) return false;
            cleanFiring = true;
            cleanOpenUntil = now() + 1200;
            fireAt = now();
            let ok = false;
            const rect = (() => { try { return el.getBoundingClientRect(); } catch (e) { return { left: 0, top: 0, width: 0, height: 0 }; } })();
            const base = {
                bubbles: true, cancelable: true, composed: true, view: page, detail: 1,
                button: 0, buttons: 1,
                clientX: rect.left + (rect.width || 0) / 2,
                clientY: rect.top + (rect.height || 0) / 2
            };
            const P = page.PointerEvent, M = page.MouseEvent;
            const seq = [];
            if (P) seq.push([P, "pointerover"], [P, "pointerenter"], [P, "pointerdown"]);
            if (M) seq.push([M, "mouseover"], [M, "mousedown"], [M, "focus"]);
            if (P) seq.push([P, "pointerup"]);
            if (M) seq.push([M, "mouseup"]);
            for (const [Ctor, type] of seq) {
                try { el.dispatchEvent(new Ctor(type, Object.assign({}, base, { buttons: /down/.test(type) ? 1 : 0 }))); } catch (e) {}
            }
            try { if (typeof el.click === "function") { el.click(); ok = true; } } catch (e) {}
            if (!ok) {
                try { el.dispatchEvent(new (M || Event)("click", base)); ok = true; } catch (e) {}
            }
            cleanFiring = false;
            return ok;
        }

        function forceEnable(el) {
            try { el.removeAttribute("disabled"); } catch (e) {}
            try { el.disabled = false; } catch (e) {}
            try { el.removeAttribute("aria-disabled"); el.setAttribute("aria-disabled", "false"); } catch (e) {}
            try { el.removeAttribute("data-disabled"); } catch (e) {}
            try { if (el.style && /pointer-events\s*:\s*none/i.test(el.getAttribute("style") || "")) el.style.pointerEvents = "auto"; } catch (e) {}
            try { el.classList.remove("disabled", "is-disabled", "pointer-events-none", "cursor-not-allowed"); } catch (e) {}
        }

        /* ══════════════════════════════════════════════════════════════════════
           2. MINI HUD — one pill, click-through, no panel
           ══════════════════════════════════════════════════════════════════════ */
        const UI = (() => {
            let host = null, root = null, refs = {}, built = false;
            const CSS = `
:host { all: initial; }
* { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.wrap { position: fixed; left: 14px; bottom: 14px; z-index: 2147483000; display: flex; flex-direction: column; gap: 8px; align-items: flex-start; pointer-events: none; }
.pill { display: flex; align-items: center; gap: 9px; padding: 8px 10px 8px 12px; border-radius: 999px; pointer-events: auto;
  background: rgba(20,22,28,.82); color: #eef1f6; font-size: 12.5px; line-height: 1.25;
  box-shadow: 0 1px 0 rgba(255,255,255,.14) inset, 0 10px 30px -10px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.09);
  backdrop-filter: blur(14px) saturate(1.6); max-width: min(78vw, 430px); }
.pill.dim { opacity: .55; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #5ac8b4; flex: none; box-shadow: 0 0 0 3px rgba(90,200,180,.18); }
.dot.busy { background: #f0b45a; box-shadow: 0 0 0 3px rgba(240,180,90,.18); animation: pulse 1.1s ease-in-out infinite; }
.dot.warn { background: #ff7b72; box-shadow: 0 0 0 3px rgba(255,123,114,.2); }
.dot.off  { background: #8b93a1; box-shadow: none; }
@keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
.brand { font-weight: 700; letter-spacing: -.01em; }
.brand span { font-weight: 500; opacity: .55; }
.status { opacity: .82; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 34ch; }
.btn { all: unset; cursor: pointer; border-radius: 8px; padding: 3px 7px; font-size: 12.5px; color: #eef1f6;
  background: rgba(255,255,255,.1); box-shadow: 0 0 0 1px rgba(255,255,255,.1) inset; }
.btn:hover { background: rgba(255,255,255,.2); }
.btn.on { background: #5ac8b4; color: #06231f; font-weight: 650; }
.toast { padding: 8px 12px; border-radius: 999px; background: rgba(20,22,28,.92); color: #eef1f6; font-size: 12.5px;
  box-shadow: 0 1px 0 rgba(255,255,255,.1), 0 12px 30px -12px rgba(0,0,0,.7); opacity: 0; transform: translateY(6px);
  transition: opacity .2s, transform .2s; pointer-events: none; max-width: min(78vw, 430px); }
.toast.show { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
`;
            function build() {
                if (built || !document.body) return;
                built = true;
                host = document.createElement("div");
                host.id = "bypassx-widget";
                host.setAttribute("data-bypassx", "hud");
                host.style.cssText = "all:initial;position:fixed;inset:auto auto 0 0;width:0;height:0;z-index:2147483000;";
                (document.body || document.documentElement).appendChild(host);
                root = host.attachShadow({ mode: "closed" });
                const style = document.createElement("style");
                style.textContent = CSS;
                root.appendChild(style);
                const wrap = document.createElement("div");
                wrap.className = "wrap";
                wrap.innerHTML = `
                  <div class="pill" data-pill>
                    <span class="dot" data-dot></span>
                    <span class="brand">🐱 Bypass X Void<span>.</span></span>
                    <span class="status" data-status>starting…</span>
                    <button class="btn" data-a="now" title="Click the gate now (Alt+Enter)">⚡</button>
                    <button class="btn" data-a="pause" title="Pause / resume (Alt+M)">❚❚</button>
                  </div>
                  <div class="toast" data-toast></div>`;
                root.appendChild(wrap);
                refs = {
                    wrap,
                    pill: wrap.querySelector("[data-pill]"),
                    dot: wrap.querySelector("[data-dot]"),
                    status: wrap.querySelector("[data-status]"),
                    toast: wrap.querySelector("[data-toast]")
                };
                wrap.addEventListener("click", (ev) => {
                    const t = ev.target && ev.target.closest ? ev.target.closest("[data-a]") : null;
                    if (!t) return;
                    const action = t.getAttribute("data-a");
                    if (action === "pause") Engine.setEnabled(!CFG.enabled);
                    else if (action === "now") Engine.poke();
                });
                if (!CFG.hud) wrap.style.display = "none";
            }
            let toastTimer = 0;
            function toast(text) {
                build();
                if (!built || !refs.toast) return;
                refs.toast.textContent = text;
                refs.toast.classList.add("show");
                nClearTimeout.call(page, toastTimer);
                toastTimer = nSetTimeout.call(page, () => { try { refs.toast.classList.remove("show"); } catch (e) {} }, 2600);
            }
            function status(text, kind) {
                build();
                if (!built) return;
                if (refs.status && refs.status.textContent !== text) refs.status.textContent = text;
                if (refs.dot) refs.dot.className = "dot" + (kind ? " " + kind : "");
                if (refs.pill) refs.pill.classList.toggle("dim", !CFG.enabled);
            }
            return { build, status, toast, get built() { return built; } };
        })();

        /* ══════════════════════════════════════════════════════════════════════
           3. ACTION DETECTION — with LOOTLABS-OVER-LINKVERTISE preference
           ══════════════════════════════════════════════════════════════════════ */
        const CLICKABLE_SEL = [
            "button", '[role="button"]', "a", "input[type=submit]", "input[type=button]", "input[type=image]",
            '[role="link"]', '[class*="btn" i]', '[class*="button" i]', "[onclick]", "summary", '[tabindex]:not([tabindex="-1"])'
        ].join(",");

        const RULES = [
            { id: "unlock", weight: 100, re: /^(?:unlock(?:\s+(?:content|key|now|link|access|reward))?|get\s+(?:my\s+)?(?:key|link|content)|create\s+(?:my\s+)?key|generate\s+(?:my\s+)?key|claim\s+(?:my\s+)?(?:key|reward|content)|reveal\s+(?:my\s+)?key|show\s+(?:my\s+)?key|finish|complete)$/i },
            { id: "verify", weight: 80, re: /^(?:verify(?:\s+(?:now|me|human))?|i['’]?m\s+not\s+a\s+robot|i\s+am\s+not\s+a\s+robot|human\s+verification|check)$/i },
            { id: "continue", weight: 60, re: /^(?:continue(?:\s+(?:to|in|with|reading)?.*)?|proceed|next(?:\s+step)?|start|begin|go|go\s+to\s+(?:the\s+)?(?:link|destination)|let'?s\s+go|tap\s+to\s+continue|click\s+(?:here\s+)?to\s+continue|unlock\s+next|open(?:\s+link)?|open(?:\s+the)?\s+destination|continue\s+to\s+(?:the\s+)?(?:link|destination)|proceed\s+to\s+(?:the\s+)?(?:link|destination)|access(?:\s+now)?|yes(?:\s+continue)?|ok(?:ay)?|done|finished|skip(?:\s+(?:this\s+)?(?:ad|wait|timer|countdown|step|seconds?))?|skip\s+and\s+(?:continue|proceed)|take\s+me\s+to\s+(?:the\s+)?(?:link|destination)|take\s+me\s+there)$/i },
            { id: "copy", weight: 40, re: /^(?:copy(?:\s+(?:key|code|to\s+clipboard))?)$/i }
        ];

        const DENY_RE = /(?:log\s*out|sign\s*out|sign\s*in|log\s*in|cookie|privacy|terms|policy|report|advert|sponsor|share|facebook|twitter|discord|google\s*play|app\s*store|subscribe|newsletter|home|back|close|cancel|dismiss|more\s+info|details|learn\s+more|read\s+more)/i;

        function cleanLabel(text) {
            return squash(text)
                .replace(/\s*[\(\[]?\s*(?:\d{1,2}:)?\d{1,3}(?:\.\d+)?\s*(?:s|sec|secs|seconds?|steps?|m|mins?|minutes?)?\s*[\)\]]?\s*$/i, "")
                .replace(/\s*[»→›>…!.·|]+\s*$/, "")
                .replace(/\s+/g, " ")
                .trim();
        }

        function labelOf(el) {
            let t = "";
            if (el.tagName === "INPUT") t = el.value || el.getAttribute("aria-label") || el.getAttribute("title") || "";
            else t = el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "";
            if (!squash(t)) t = el.getAttribute("value") || "";
            return squash(t);
        }

        function isVisible(el) {
            try {
                if (!el || !el.isConnected) return false;
                const r = el.getBoundingClientRect();
                if (!r || (!r.width && !r.height)) return false;
                const cs = getComputedStyle(el);
                if (!cs) return true;
                if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") return false;
                if (cs.pointerEvents === "none") return false;
                const op = cs.opacity;
                if (op !== "" && op != null && isFinite(Number(op)) && Number(op) === 0) return false;
                return true;
            } catch (e) { return false; }
        }

        function isBlocked(el) {
            if (!el) return true;
            if (el.disabled) return true;
            if (el.getAttribute && el.getAttribute("aria-disabled") === "true") return true;
            return false;
        }

        /* resolve where a gate would take us (href, data attrs, nearby markup) */
        function destOf(el) {
            try {
                const a = el.closest && el.closest("a[href]");
                if (a && a.href && !/^#|javascript:/i.test(a.getAttribute("href") || "")) return a.href;
                const attr = el.getAttribute("data-href") || el.getAttribute("data-url") || el.getAttribute("formaction") || "";
                if (/^https?:/i.test(attr)) return attr;
                const wrap = el.closest("li, .option, .task, .offer, form") || el.parentElement;
                const html = (wrap && wrap.innerHTML || "").slice(0, 4000);
                const m = html.match(/https?:\/\/[^\s"'`<>\\)]+/g) || [];
                for (const raw of m) {
                    const u = raw.replace(/[),.;]+$/, "");
                    if (isLoot(u) || isLinkv(u)) return u;
                }
            } catch (e) {}
            return "";
        }

        const MAX_SHADOW_SCAN = 3500;
        let shadowCache = { at: 0, roots: [] };
        function shadowRoots() {
            if (now() - shadowCache.at < 1500) return shadowCache.roots;
            const roots = [];
            let scanned = 0;
            try {
                for (const el of document.querySelectorAll("*")) {
                    if (scanned++ > MAX_SHADOW_SCAN) break;
                    if (el.shadowRoot) roots.push(el.shadowRoot);
                }
            } catch (e) {}
            shadowCache = { at: now(), roots };
            return roots;
        }
        function queryAllDeep(sel) {
            const out = [];
            try { out.push(...document.querySelectorAll(sel)); } catch (e) {}
            try { for (const root of shadowRoots()) { try { out.push(...root.querySelectorAll(sel)); } catch (e) {} } } catch (e) {}
            return out;
        }

        function scoreRoot(rootNode) {
            const out = [];
            let list = [];
            try { list = rootNode.querySelectorAll(CLICKABLE_SEL); } catch (e) { return out; }
            const lootExists = !!findLootAlt();
            for (const el of list) {
                try {
                    if (!el || !isVisible(el)) continue;
                    if (el.closest && el.closest("#bypassx-widget")) continue;
                    const raw = labelOf(el);
                    if (!raw || raw.length > 120) continue;
                    const cleaned = cleanLabel(raw);
                    if (!cleaned || DENY_RE.test(cleaned)) continue;
                    /* verification provider options: Google account wins; once
                       chosen, the account list never re-opens (skip them all) */
                    if (cleaned.length <= 60 && PROV_GOOGLE_RE.test(cleaned)) {
                        if (googleChosenFresh()) continue;
                        const provDisabled = isBlocked(el);
                        if (provDisabled && !CFG.forceEnable) continue;
                        out.push({ el, rule: { id: "provider", weight: 0 }, raw, cleaned, disabled: provDisabled, dest: destOf(el), score: 900, provider: "google" });
                        continue;
                    }
                    /* provider-labeled task gates: Lootlabs over everything, linkvertise last */
                    const lblText = cleaned + " " + raw;
                    if (GATE_VERB_RE.test(lblText) && LOOT_LABEL_RE.test(lblText)) {
                        const lootLblDisabled = isBlocked(el);
                        if (lootLblDisabled && !CFG.forceEnable) continue;
                        out.push({ el, rule: RULES[2], raw, cleaned, disabled: lootLblDisabled, dest: destOf(el), score: 200 });
                        continue;
                    }
                    if (GATE_VERB_RE.test(lblText) && /linkvertise/i.test(lblText)) {
                        if (lootExists || LOOT_LABEL_RE.test(pageSource())) continue;
                        const lvLblDisabled = isBlocked(el);
                        if (lvLblDisabled && !CFG.forceEnable) continue;
                        out.push({ el, rule: RULES[2], raw, cleaned, disabled: lvLblDisabled, dest: destOf(el), score: 55 });
                        continue;
                    }
                    let rule = null;
                    for (const r of RULES) { if (r.re.test(cleaned)) { rule = r; break; } }
                    if (!rule) {
                        if (/^\s*continue\b/i.test(cleaned)) rule = RULES[2];
                        else if (/^\s*unlock\b/i.test(cleaned)) rule = RULES[0];
                        else if (/^\s*verify\b/i.test(cleaned)) rule = RULES[1];
                    }
                    if (!rule || rule.id === "copy") continue;
                    const dest = destOf(el);
                    /* LOOTLABS OVER LINKVERTISE: a linkvertise offer is never
                       auto-clicked while a lootlabs route exists; lootlabs
                       offers win over everything else. */
                    if (dest && isLinkv(dest) && lootExists) continue;
                    if (isGoogleAcc(dest) && chooserSuppressed()) continue;
                    const disabled = isBlocked(el);
                    if (disabled && !CFG.forceEnable) continue;
                    let score = rule.weight - (disabled ? 15 : 0) - cleaned.length / 100;
                    if (dest && isLoot(dest)) score += 120;
                    out.push({ el, rule, raw, cleaned, disabled, dest, score });
                } catch (e) {}
            }
            return out;
        }

        function pickAction() {
            let pool = [];
            try { pool = scoreRoot(document); } catch (e) {}
            if (!pool.length) {
                try {
                    for (const frame of document.querySelectorAll("iframe")) {
                        try { const doc = frame.contentDocument; if (doc) pool.push(...scoreRoot(doc)); } catch (e) {}
                    }
                } catch (e) {}
            }
            if (!pool.length) {
                try { for (const root of shadowRoots()) pool.push(...scoreRoot(root)); } catch (e) {}
            }
            pool.sort((a, b) => b.score - a.score);
            return pool[0] || null;
        }

        /* ══════════════════════════════════════════════════════════════════════
           4. KEY CAPTURE
           ══════════════════════════════════════════════════════════════════════ */
        const KEY_FIELD_SEL = ['input[type="text"]', "input:not([type])", "textarea", "code", "pre", '[class*="key" i]', '[class*="token" i]', "[data-key]", "[data-token]", "kbd"].join(",");
        const KEY_SHAPE = /^[A-Za-z0-9_\-.]{16,300}$/;
        const captureCache = new Map();

        function pageMentionsKey() {
            try {
                const body = document.body;
                if (!body) return false;
                const text = (body.textContent || body.innerText || "").slice(0, 12000);
                return /(?:your\s+key|key\s*[:=]|api\s+key|key\s+system|copy|congrat|licen[cs]e|access\s+key|unlocked)/i.test(text);
            } catch (e) { return false; }
        }

        let keyScanAt = 0;
        function findKey() {
            if (now() - keyScanAt < 50) return null;
            keyScanAt = now();
            if (!pageMentionsKey()) return null;
            const preferred = [];
            for (const el of queryAllDeep(KEY_FIELD_SEL)) {
                if (el.closest && el.closest("#bypassx-widget")) continue;
                const raw = el.value != null && String(el.value).trim() ? el.value : (el.textContent || "");
                const text = squash(raw);
                if (text.length < 16 || text.length > 300) continue;
                if (!KEY_SHAPE.test(text)) continue;
                if (!/[A-Za-z]/.test(text) || !/\d/.test(text)) continue;
                if (/^https?:/i.test(text)) continue;
                const nearKeyWord = /key|token|licen[cs]e/i.test(labelOf(el.closest("div,label,li,section") || el) || "");
                preferred.push({ el, key: text, near: nearKeyWord, isField: el.tagName === "INPUT" || el.tagName === "TEXTAREA" });
            }
            preferred.sort((a, b) => (b.isField - a.isField) || (b.near - a.near) || (b.key.length - a.key.length));
            return preferred[0] || null;
        }

        async function copyText(text, field) {
            try { if (typeof GM_setClipboard === "function") { GM_setClipboard(text, "text"); return true; } } catch (e) {}
            try { if (typeof GM !== "undefined" && GM && typeof GM.setClipboard === "function") { await GM.setClipboard(text); return true; } } catch (e) {}
            try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
            try {
                if (!field) return false;
                const selectable = field.tagName === "INPUT" || field.tagName === "TEXTAREA";
                if (selectable) { field.focus(); field.select(); }
                else {
                    const range = document.createRange();
                    range.selectNodeContents(field);
                    const sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
                const ok = document.execCommand("copy");
                try { window.getSelection().removeAllRanges(); if (selectable) field.blur(); } catch (e) {}
                return ok;
            } catch (e) { return false; }
        }

        /* ══════════════════════════════════════════════════════════════════════
           5. CAPTCHA AWARENESS
           ══════════════════════════════════════════════════════════════════════ */
        const CAPTCHA_FRAME_RE = /(?:challenges\.cloudflare\.com|hcaptcha\.com|recaptcha|google\.com\/recaptcha|arkoselabs|funcaptcha)/i;
        const CAPTCHA_TOKEN_SEL = 'textarea[name="cf-turnstile-response"], input[name="cf-turnstile-response"], textarea[name="h-captcha-response"], input[name="h-captcha-response"], textarea[name="g-recaptcha-response"], input[name="g-recaptcha-response"]';
        const CAPTCHA_BOX_SEL = ".g-recaptcha[data-sitekey], .h-captcha[data-sitekey], .cf-turnstile, [data-sitekey], [class*='captcha' i] > iframe, [id*='captcha' i] > iframe";

        function captchaWidgetVisible() {
            try {
                for (const el of document.querySelectorAll(CAPTCHA_BOX_SEL)) {
                    if (el.isConnected && isVisible(el)) return true;
                }
                for (const f of document.querySelectorAll("iframe")) {
                    if (!CAPTCHA_FRAME_RE.test(f.src || "")) continue;
                    const r = f.getBoundingClientRect();
                    if ((r.width || 0) >= 96 && (r.height || 0) >= 40) return true;
                }
            } catch (e) {}
            return false;
        }

        function providerSolved() {
            try {
                const w0 = (typeof unsafeWindow !== "undefined" && unsafeWindow) ? unsafeWindow : window;
                if (/\/captcha/i.test(location.pathname) && typeof w0.TOKEN === "string" && w0.TOKEN.trim().length > 8) return true;
            } catch (e) {}
            try {
                const w = (typeof unsafeWindow !== "undefined" && unsafeWindow) ? unsafeWindow :
                    (typeof page !== "undefined" && page) ? page : window;
                for (const api of [w.turnstile, w.hcaptcha, w.grecaptcha]) {
                    if (!api || typeof api.getResponse !== "function") continue;
                    try {
                        const r = api.getResponse();
                        if (typeof r === "string" && r.length > 8) return true;
                    } catch (e) {}
                    try {
                        for (const el of document.querySelectorAll("[data-turnstile-id]")) {
                            const r2 = api.getResponse(el.getAttribute("data-turnstile-id"));
                            if (typeof r2 === "string" && r2.length > 8) return true;
                        }
                    } catch (e) {}
                }
            } catch (e) {}
            return false;
        }
        function captchaPending() {
            let fields = [];
            try { fields = [...document.querySelectorAll(CAPTCHA_TOKEN_SEL)]; } catch (e) {}
            if (fields.some((f) => squash(f.value))) return "solved";
            if (providerSolved()) return "solved";
            if (fields.length) return "pending";
            return captchaWidgetVisible() ? "pending" : "none";
        }

        /* ── "I am human" auto-click ─────────────────────────────────────────
           The checkbox lives inside a cross-origin provider frame, so the only
           reliable "click" is the provider's own JS API (hcaptcha.execute /
           turnstile.execute / grecaptcha.execute), tried directly and again in
           the page's own JS context, plus a best-effort synthetic tap on the
           checkbox frame. We START the check only: a passive checkbox passes
           on its own and the normal post-verify flow takes over; if a real
           challenge opens we go silent FOR GOOD — the human solves it, and we
           never touch the challenge itself. NB: hCaptcha's CHECKBOX frame is
           titled "Widget containing checkbox for hCaptcha security challenge" —
           the word "challenge" in a title/src must NOT count as an open
           challenge (that false positive permanently killed the kicker). */
        const CHALLENGE_SEL = "#challenge-container, iframe#challenge, iframe[src*='hcaptcha-challenge']";
        let checkKicks = 0;
        let lastKickAt = 0;
        let sawChallenge = false;
        let kickTouched = false;
        function challengeOpen() {
            try {
                for (const el of document.querySelectorAll(CHALLENGE_SEL)) {
                    const src = String(el.src || "");
                    if (/checkbox/i.test(src)) continue;
                    const r = el.getBoundingClientRect();
                    if ((r.width || 0) > 40 && (r.height || 0) > 40) return true;
                }
            } catch (e) {}
            return false;
        }
        function kickHumanCheck(t) {
            if (!CFG.autoHumanCheck || sawChallenge) return false;
            /* ONE touch, then hands off for good — re-clicking the widget
               re-renders/reloads the challenge ("keeps changing the captcha")
               and disturbs the human mid-solve */
            if (kickTouched) return t - lastKickAt < 8000;
            if (checkKicks >= 2) return false;
            if (t - lastKickAt < 3500) return t - lastKickAt < 8000;
            if (challengeOpen()) { sawChallenge = true; return false; }
            const tryApi = (obj) => {
                if (!obj || typeof obj.execute !== "function") return false;
                try { obj.execute(); return true; } catch (e) {
                    try { obj.execute(0); return true; } catch (e2) {
                        try {
                            const d = document.querySelector("[data-hcaptcha-widget-id], [data-widget-id]");
                            obj.execute(d ? (d.getAttribute("data-hcaptcha-widget-id") || d.getAttribute("data-widget-id")) : 0);
                            return true;
                        } catch (e3) {}
                    }
                }
                return false;
            };
            let started = tryApi(page.hcaptcha) || tryApi(page.turnstile) || tryApi(page.grecaptcha);
            if (!started) {
                /* page-context retry (sandbox identity quirks) — reports back
                   synchronously through an attribute */
                try {
                    const root = document.documentElement;
                    root.removeAttribute("data-mst-kick");
                    const s = document.createElement("script");
                    s.textContent = "try{var w=window.hcaptcha||window.turnstile;var g=window.grecaptcha;var ran=0;" +
                        "if(w&&w.execute){try{w.execute();ran=1}catch(e){try{w.execute(0);ran=1}catch(e2){}}}" +
                        "else if(g&&g.execute){try{g.execute();ran=1}catch(e){}}" +
                        "document.documentElement.setAttribute('data-mst-kick',ran?'1':'0')" +
                        "}catch(e){document.documentElement.setAttribute('data-mst-kick','0')}";
                    (document.head || document.documentElement).appendChild(s);
                    s.remove();
                    started = root.getAttribute("data-mst-kick") === "1";
                } catch (e) {}
            }
            if (!started) {
                /* last resort: best-effort synthetic tap on the provider frame */
                try {
                    for (const f of document.querySelectorAll("iframe")) {
                        const src = String(f.src || ""), title = String(f.title || "");
                        if (/challenge/i.test(src)) continue;
                        if (!/hcaptcha|turnstile|recaptcha|captcha/i.test(src + title)) continue;
                        try { fire(f); } catch (e) { try { f.click(); } catch (e2) {} }
                        started = true;
                        break;
                    }
                } catch (e) {}
            }
            checkKicks += 1;
            lastKickAt = t;
            if (started) {
                kickTouched = true;
                log("\"I am human\" clicked ONCE (" + checkKicks + "/2) — hands off now; solve any challenge yourself", "ok");
                UI.status("clicked \"I am human\" — your turn if a challenge opens", "busy");
            } else {
                log("\"I am human\" auto-click had no effect (no provider API reachable)", "warn");
                UI.status("couldn't auto-click — tap \"I am human\" once", "warn");
            }
            return true;
        }

        /* ══════════════════════════════════════════════════════════════════════
           6. ENGINE
           ══════════════════════════════════════════════════════════════════════ */
        const Engine = (() => {
            let lastUrl = location.href;
            let attempts = new WeakMap();
            let startedAt = now();
            let lastTick = 0;
            let lastAction = "";
            let noActionSince = now();
            let verifyLocked = false;
            let verifyWriteAt = 0;
            let postVerifyHoldUntil = 0;
            let loopHoldUntil = 0;
            let running = false;
            let observer = null;
            let pollId = 0;
            let mutationBudget = 0;
            const gateFlights = new Map();

            /* verification-loop breaker — survives reloads via GM storage */
            const BOUNCE_KEY = "mistalli.bounce.v1";
            function noteGateClick(url) {
                try {
                    const rec = store.get(BOUNCE_KEY, null) || { url: "", n: 0, at: 0 };
                    store.set(BOUNCE_KEY, { url, n: rec.url === url ? rec.n : 0, at: now() });
                } catch (e) {}
            }
            function noteNav(url) {
                try {
                    const rec = store.get(BOUNCE_KEY, null) || { url: "", n: 0, at: 0 };
                    if (rec.url === url && now() - rec.at < 25000) {
                        rec.n += 1;
                        rec.at = now();
                        store.set(BOUNCE_KEY, rec);
                        if (rec.n >= 2) {
                            const hold = Math.min(6000, 2000 * rec.n);
                            loopHoldUntil = now() + hold;
                            log("verification loop (back to " + url.replace(location.origin, "") + " ×" + rec.n + ") — auto-click paused " + Math.round(hold / 1000) + "s", "warn");
                            UI.status("loop detected — paused " + Math.round(hold / 1000) + "s", "warn");
                            UI.toast("Bypass X: the gateway keeps sending you back. Paused " + Math.round(hold / 1000) + "s — click the gate once by hand (⚡ forces it).");
                        }
                        return rec.n;
                    }
                    store.set(BOUNCE_KEY, { url, n: 0, at: now() });
                    return 0;
                } catch (e) { return 0; }
            }

            function resetForUrl(url) {
                lastUrl = url;
                attempts = new WeakMap();
                gateFlights.clear();
                lastAction = "";
                noActionSince = now();
                verifyLocked = false;
                const va = Number(store.get("mistalli.verifyAt", 0)) || 0;
                postVerifyHoldUntil = now() - va < 15000 ? now() + 20 : 0;
                stats.steps += 1;
                saveStats();
                log("url → " + url.replace(location.origin, ""));
                noteNav(url);
                if (!armed) { try { arm(); } catch (e) {} }
            }

            function remember(el) {
                return attempts.get(el) || { n: 0, at: 0 };
            }
            function budgetLeft(el) {
                return remember(el).n < CFG.maxClicks;
            }
            function markAttempt(el) {
                const rec = remember(el);
                rec.n += 1;
                rec.at = now();
                attempts.set(el, rec);
                return rec.n;
            }
            /* endgame burst: right after a verification solve the whole
               Continue → Done → Open destination chain should fire instantly */
            function justVerified() {
                const va = Number(store.get("mistalli.verifyAt", 0)) || 0;
                return now() - va < 15000;
            }
            function canClickNow(el) {
                const rec = remember(el);
                const waits = verifyLocked ? [0, 2200, 3200] : justVerified() ? [0, 50, 160] : [0, 130, 340];
                const wait = rec.n < waits.length ? waits[rec.n] : 250;
                return now() - rec.at >= wait;
            }

            function tryKey() {
                if (!CFG.autoCopy) return false;
                const found = findKey();
                if (!found) return false;
                if (captureCache.get(location.href) === found.key) return true;
                captureCache.set(location.href, found.key);
                stats.keys += 1;
                saveStats();
                noteFlowMovedOn("key captured");
                store.set("mistalli.lastKey", found.key);
                store.set("mistalli.lastKeyAt", new Date().toISOString());
                const history = store.get("mistalli.keyHistory", []) || [];
                history.unshift({ key: found.key, at: new Date().toISOString(), host: HOST, url: location.href });
                store.set("mistalli.keyHistory", history.slice(0, 40));
                copyText(found.key, found.el).then((ok) => {
                    if (ok) {
                        UI.status("Key copied ✓", "");
                        UI.toast("🔑 Key copied — " + found.key.slice(0, 10) + "…");
                        log("key copied (" + found.key.length + " chars)", "ok");
                    } else {
                        UI.status("Key found (copy blocked)", "warn");
                        UI.toast("Key found but the clipboard was blocked — click anywhere to retry");
                        log("key found, clipboard refused — retrying on next gesture", "warn");
                        retryCopyOnGesture(found.key, found.el);
                    }
                });
                return true;
            }

            function act(a) {
                if (!a) return false;
                const { el, rule, cleaned } = a;
                if (!isUsable(el)) return false;
                if (isBusy(el)) return false;
                if (now() >= pokeForceUntil) {
                    const verdict = clickAllowed(el);
                    if (verdict === "cool") return false;
                    if (verdict === "loop") {
                        log("click storm \u2014 pausing auto-clicks; ⚡ / Alt+Enter drives", "warn");
                        if (now() + 8000 > loopHoldUntil) loopHoldUntil = now() + 8000;
                        return false;
                    }
                }
                if (!budgetLeft(el)) {
                    if (lastAction !== "exhausted") {
                        lastAction = "exhausted";
                        log("click budget exhausted for \"" + cleaned + "\"", "warn");
                        UI.status("Button won't budge — press ⚡ / Alt+Enter", "warn");
                    }
                    return false;
                }
                if (!canClickNow(el)) return false;
                const gk = rule.id + ":" + cleaned.toLowerCase() + "|" + (a.dest || "");
                /* the same logical gate re-rendered as a NEW element a split second after we
                   clicked it = the page is still processing our click, not a new step */
                if (a.provider !== "google" && !verifyLocked) {
                    const gf = gateFlights.get(gk);
                    if (gf && now() - gf.at < (justVerified() ? 200 : 350)) return false;
                }
                if (a.disabled && CFG.forceEnable) {
                    log("force-enabling disabled \"" + cleaned + "\"");
                    forceEnable(el);
                }
                if (a.provider === "google") noteProviderChosen();
                else noteFlowMovedOn(rule.id + " \"" + cleaned.slice(0, 24) + "\"");
                const n = markAttempt(el);
                gateFlights.clear(); gateFlights.set(gk, { at: now() });
                lastAction = rule.id + ":" + cleaned;
                noteGateClick(location.href);
                fire(el);
                UI.status("clicked " + (cleaned.length > 26 ? cleaned.slice(0, 26) + "…" : cleaned) + " ×" + n, "busy");
                log("click #" + n + " → " + cleaned + " [" + rule.id + "]" + (a.dest ? " ⇒ " + a.dest.slice(0, 60) : ""));
                /* instant endgame: while freshly verified, pounce on the next
                   chain step (Done → Open destination) the moment it renders
                   instead of waiting for the next poll */
                if (justVerified()) {
                    try { nSetTimeout.call(page, function () { try { tick(true); } catch (e) {} }, 20); } catch (e) {}
                    try { nSetTimeout.call(page, function () { try { tick(true); } catch (e) {} }, 70); } catch (e) {}
                }
                return true;
            }

            let trailing = false;
            function schedTick() {
                if (trailing) return;
                trailing = true;
                nSetTimeout.call(page, function () { trailing = false; try { tick(true); } catch (e) {} }, Math.max(0, 8 - (now() - lastTick)));
            }

            function tick(force) {
                if (!CFG.enabled) { UI.status("paused", "off"); return; }
                const t = now();
                if (!force && t - lastTick < 8) { schedTick(); return; }
                lastTick = t;
                if (t - startedAt > (Number(CFG.idleStopMin) || DEFAULTS.idleStopMin) * 60000) {
                    UI.status("idle stop reached", "off");
                    return;
                }
                if (location.href !== lastUrl) resetForUrl(location.href);
                if (!document.body) { UI.status("waiting for DOM…", ""); return; }

                if (tryKey()) return;

                /* human verification: FULLY manual — disarm everything and wait */
                let capNow = "none";
                try { capNow = captchaPending(); } catch (e) {}
                if (capNow === "pending") {
                    if (!verifyLocked) { verifyLocked = true; log("verification page — hands off (manual)", "warn"); }
                    if (t - verifyWriteAt > 3000) {
                        verifyWriteAt = t;
                        try { store.set("mistalli.verifyAt", t); } catch (e) {}
                    }
                }
                if (verifyLocked && CFG.manualVerify) {
                    if (capNow === "pending") {
                        disarm();
                        noActionSince = t;
                        if (!kickHumanCheck(t)) UI.status("verification: solve it & continue manually", "warn");
                        return;
                    }
                    /* verification DONE (token solved / widget gone): re-arm and
                       auto-continue at once — Continue → Done → next checkpoint */
                    verifyLocked = false;
                    if (!armed) { try { arm(); } catch (e) {} }
                    try { store.set("mistalli.verifyAt", t); } catch (e) {}
                    postVerifyHoldUntil = now() + 20;
                    log("verification solved — auto-continue armed", "ok");
                    UI.status("verified ✓ — continuing…", "busy");
                }

                /* fresh off a verification? let the page process the token first */
                if (t < postVerifyHoldUntil) {
                    noActionSince = t;
                    UI.status("just verified — letting the page settle…", "busy");
                    return;
                }

                if (clickStop) {
                    UI.status("auto-clicks stopped — press ⚡ to drive this page", "warn");
                    return;
                }
                /* loop-breaker */
                if (now() < loopHoldUntil) {
                    UI.status("loop paused — " + Math.ceil((loopHoldUntil - now()) / 1000) + "s (click the gate once manually)", "warn");
                    return;
                }

                /* redirect watchdog — if our intended navigation never landed,
                   do it again (blatant, bounded: max 3 tries) */
                if (pendingNav.url && pendingNav.tries < 3 && now() - navLockAt > 1500 && navGuardAllows(pendingNav.url) && !unloadInFlight() &&
                    pendingNav.url !== location.href && t - pendingNav.at > 900 && t - pendingNav.at < 6000) {
                    pendingNav.at = t;
                    pendingNav.tries += 1;
                    navGuardNote(pendingNav.url);
                    log("redirect retry #" + pendingNav.tries + " → " + pendingNav.url.slice(0, 90), "warn");
                    try { page.location.assign(pendingNav.url); } catch (e) {}
                }

                const action = pickAction();
                if (action) {
                    noActionSince = t;
                    UI.status("gate: " + (cleanLabel(action.raw).slice(0, 26) || "?"), "busy");
                    if (CFG.autoClick) act(action);
                    return;
                }
                const idleFor = t - noActionSince;
                if (idleFor > 1500) UI.status("watching page…", "");
            }

            function loop() {
                try { tick(); } catch (e) { log("tick error: " + e.message, "error"); }
            }

            function start() {
                if (running) return;
                running = true;
                log("engine start on " + HOST);
                const va = Number(store.get("mistalli.verifyAt", 0)) || 0;
                if (now() - va < 15000) postVerifyHoldUntil = now() + 20;
                UI.build();
                UI.status("ready", "");
                pollId = nSetInterval.call(page, loop, 16);
                try {
                    observer = new MutationObserver(() => {
                        if (mutationBudget > 40) return;
                        mutationBudget += 1;
                        nSetTimeout.call(page, () => { mutationBudget = Math.max(0, mutationBudget - 1); }, 160);
                        loop();
                    });
                    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["disabled", "aria-disabled", "style", "class", "hidden"] });
                } catch (e) {}
                ["popstate", "hashchange"].forEach((ev) => window.addEventListener(ev, loop, true));
                try {
                    const wrapHistory = (name) => {
                        const orig = page.history[name];
                        if (typeof orig !== "function") return;
                        page.history[name] = disguise(function () {
                            const r = orig.apply(page.history, arguments);
                            nSetTimeout.call(page, loop, 0);
                            return r;
                        }, name);
                    };
                    wrapHistory("pushState");
                    wrapHistory("replaceState");
                } catch (e) {}
                window.addEventListener("keydown", (ev) => {
                    if (!ev.altKey) return;
                    const k = ev.key.toLowerCase();
                    if (k === "m") { ev.preventDefault(); setEnabled(!CFG.enabled); }
                    else if (k === "enter") { ev.preventDefault(); poke(); }
                }, true);
                nSetTimeout.call(page, loop, 10);
            }

            function setEnabled(v) {
                CFG.enabled = !!v;
                saveCfg();
                UI.status(CFG.enabled ? "resumed" : "paused", CFG.enabled ? "busy" : "off");
                UI.toast(CFG.enabled ? "Bypass X: auto-advance ON" : "Bypass X: auto-advance PAUSED");
                log("auto-advance " + (CFG.enabled ? "on" : "off"));
                if (CFG.enabled) { noActionSince = now(); loop(); }
            }

            function poke() {
                gateFlights.clear();
                noActionSince = 0;
                loopHoldUntil = 0;
                clickStop = false;
                pokeForceUntil = now() + 800;
                postVerifyHoldUntil = 0;
                try { store.set("mistalli.gchoice.v1", { ticket: ticketOf(), at: 0 }); } catch (e) {}
                tick(true);
                const a = pickAction();
                if (a) act(a);
                else UI.toast("Bypass X: nothing clickable found");
            }

            function copyLastKey() {
                const k = store.get("mistalli.lastKey", "");
                if (!k) { UI.toast("No key captured yet"); return; }
                copyText(k, null).then((ok) => UI.toast(ok ? "Last key copied: " + k.slice(0, 12) + "…" : "Copy failed"));
            }

            function copyLog() {
                copyText(logText(), null).then((ok) => UI.toast(ok ? "Log copied to clipboard" : "Copy failed — see console"));
                try { console.info(logText()); } catch (e) {}
            }

            return { start, tick, poke, setEnabled, copyLog, copyLastKey, resetForUrl, noteNav, get pendingOpen() { return null; } };
        })();

        /* ══════════════════════════════════════════════════════════════════════
           7. BOOT
           ══════════════════════════════════════════════════════════════════════ */
        function boot() {
            try { stats.sessions = (stats.sessions || 0) + 1; saveStats(); } catch (e) {}
            try { Engine.noteNav(location.href); } catch (e) {}
            try { arm(); } catch (e) {}
            Engine.start();
            if (typeof GM_registerMenuCommand === "function") {
                try {
                    GM_registerMenuCommand("Bypass X: pause / resume auto-advance", () => Engine.setEnabled(!CFG.enabled));
                    GM_registerMenuCommand("Bypass X: click the gate now", () => Engine.poke());
                    GM_registerMenuCommand("Bypass X: copy last key", () => Engine.copyLastKey());
                    GM_registerMenuCommand("Bypass X: copy debug log", () => Engine.copyLog());
                    GM_registerMenuCommand("Bypass X: reset settings", () => {
                        store.del(CFG_KEY);
                        UI.toast("Settings reset — reload the page");
                    });
                } catch (e) {}
            }
            UI.status(CFG.enabled ? "ready" : "paused", CFG.enabled ? "" : "off");
        }

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => { try { boot(); } catch (e) { log("boot error: " + e.message, "error"); } }, { once: true });
        } else {
            try { boot(); } catch (e) { log("boot error: " + e.message, "error"); }
        }

        /* debug handle */
        try {
            page.BypassXScript = {
                version: VERSION,
                cfg: CFG,
                stats: stats,
                log: LOG,
                engine: Engine,
                findKey,
                pickAction,
                captchaPending,
                findLootAlt,
                noteNav: (u) => Engine.noteNav(u)
            };
        } catch (e) {}
    })();
(() => {
    if (location.hostname !== "ads.luarmor.net" || window.self !== window.top) return;
    const ENABLED = "skipped_luarmor_auto_enabled";
    const LIMIT = 6;
    let enabled = false, started = false, observer = null, ticker = 0, stableKey = "", stableSince = 0;
    let status = null;
    try {
        enabled = GM_getValue(ENABLED, true) !== false;
    } catch (_) {}
    function setMessage(text) {
        if (!status) return;
        const label = enabled ? text + " — Stop" : text + " — Resume";
        if (status.textContent !== label) status.textContent = label;
    }
    function stop() {
        enabled = false;
        try {
            GM_setValue(ENABLED, false);
        } catch (_) {}
        if (observer) observer.disconnect();
        observer = null;
        if (ticker) clearInterval(ticker);
        ticker = 0;
        stableKey = "";
        setMessage("Luarmor auto paused");
    }
    function monitor() {
        if (!started || !enabled || observer) return;
        observer = new MutationObserver(run);
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: [ "disabled", "aria-disabled", "class", "style", "hidden" ]
        });
        ticker = setInterval(run, 30);
        run();
    }
    function resume() {
        try {
            GM_setValue(ENABLED, true);
        } catch (_) {
            enabled = false;
            setMessage("Unable to resume");
            return;
        }
        enabled = true;
        stableKey = "";
        setMessage("Luarmor auto enabled");
        monitor();
    }
    function progress() {
        const label = document.querySelector("#adprogressp");
        const match = label && (label.textContent || "").match(/\b(\d+)\s*\/\s*(\d+)\b/);
        const hub = (document.querySelector("#hubnamearea")?.textContent || "").trim().toLowerCase();
        if (!match || !hub) return null;
        const done = Number(match[1]), total = Number(match[2]);
        if (!Number.isInteger(done) || !Number.isInteger(total) || total < 1 || total > 50 || done < 0 || done > total) return null;
        return {
            done: done,
            total: total,
            hub: hub
        };
    }
    function prefix(p) {
        return "skipped.luarmor.v1:" + location.pathname + ":" + p.hub + ":" + p.total + ":";
    }
    function buttonKind(btn, p) {
        if (!btn || !p) return null;
        if (btn.id === "nextbtn" && p.done < p.total && /\bopenNextCheckpoint\s*\(/.test(btn.getAttribute("onclick") || "")) return "checkpoint:" + p.done;
        if (btn.id === "newkeybtn" && p.done === p.total && /\bnewKey\s*\(/.test(btn.getAttribute("onclick") || "")) return "newkey";
        return null;
    }
    function visible(el) {
        if (!el || !el.isConnected || el.hidden || el.getClientRects().length === 0) return false;
        for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
            const css = getComputedStyle(node);
            if (css.display === "none" || css.visibility === "hidden" || Number(css.opacity) === 0 || node.hidden || node.getAttribute("aria-hidden") === "true") return false;
        }
        return true;
    }
    function usable(btn) {
        if (btn && btn.dataset && btn.dataset.bypassxGate) return false;
        if (btn && btn.id === "go" && /\/captcha/i.test(location.pathname)) return false;
        if (!visible(btn) || btn.disabled || btn.getAttribute("aria-disabled") === "true" || btn.classList.contains("disabled")) return false;
        return getComputedStyle(btn).pointerEvents !== "none";
    }
    function captchaActive() {
        if (visible(document.querySelector("#captchafield"))) return true;
        return [ ...document.querySelectorAll('iframe[src*="hcaptcha.com"][src*="frame=challenge"]') ].some(visible);
    }
    function remember(p, kind) {
        try {
            sessionStorage.setItem(prefix(p) + kind, "1");
            return true;
        } catch (_) {
            return false;
        }
    }
    function marked(p, kind) {
        try {
            return sessionStorage.getItem(prefix(p) + kind) === "1";
        } catch (_) {
            return true;
        }
    }
    document.addEventListener("click", event => {
        const btn = event.target?.closest?.("#nextbtn, #newkeybtn");
        const p = progress(), kind = buttonKind(btn, p);
        if (kind) remember(p, kind);
    }, true);
    function run() {
        if (!enabled || !started || document.visibilityState !== "visible") return;
        const p = progress();
        if (!p || captchaActive()) {
            stableKey = "";
            return;
        }
        const btn = document.querySelector(p.done < p.total ? "#nextbtn" : "#newkeybtn");
        const kind = buttonKind(btn, p);
        if (!kind || !usable(btn)) {
            stableKey = "";
            return;
        }
        const page = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
        if (typeof page[p.done < p.total ? "openNextCheckpoint" : "newKey"] !== "function") {
            stableKey = "";
            return;
        }
        const key = prefix(p) + kind;
        if (marked(p, kind)) {
            stableKey = "";
            setMessage("Checkpoint already started");
            return;
        }
        if (stableKey !== key) {
            stableKey = key;
            stableSince = Date.now();
            return;
        }
        if (Date.now() - stableSince < 250) return;
        try {
            const countKey = "skipped.luarmor.auto.clicks";
            const count = Number(sessionStorage.getItem(countKey) || "0");
            if (!Number.isSafeInteger(count) || count >= LIMIT) {
                stop();
                setMessage("Safety limit reached");
                return;
            }
            if (!remember(p, kind)) {
                stop();
                setMessage("Storage unavailable");
                return;
            }
            sessionStorage.setItem(countKey, String(count + 1));
        } catch (_) {
            stop();
            return;
        }
        stableKey = "";
        setMessage("Action started once");
        try {
            btn.click();
        } catch (error) {
            console.error("[Luarmor auto] click failed", error);
        }
    }
    try {
        GM_registerMenuCommand("Luarmor: Pause automation", stop);
        GM_registerMenuCommand("Luarmor: Resume automation", resume);
        GM_registerMenuCommand("Luarmor: Rearm current checkpoint", () => {
            const p = progress();
            try {
                if (p) sessionStorage.removeItem(prefix(p) + (p.done < p.total ? "checkpoint:" + p.done : "newkey"));
                sessionStorage.removeItem("skipped.luarmor.auto.clicks");
                resume();
            } catch (_) {
                alert("Cannot rearm: storage unavailable.");
            }
        });
    } catch (_) {}
    function start() {
        if (started) return;
        started = true;
        status = document.createElement("button");
        status.type = "button";
        status.setAttribute("aria-label", "Pause or resume Luarmor automation");
        status.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483646;padding:10px 14px;border:1px solid #d9e0eb;border-radius:8px;background:#182232;color:white;font:14px sans-serif;cursor:pointer";
        status.addEventListener("click", () => enabled ? stop() : resume());
        document.body?.appendChild(status);
        setMessage(enabled ? "Luarmor auto enabled" : "Luarmor auto paused");
        monitor();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {
        once: true
    }); else start();
})();

(() => {
    const host = location.hostname;
    const domains = [ "lootdest.org", "loot-link.com", "loot-links.com", "links.lootlabs.gg", "ultra-links.net", "lootboost.net", "fast-links.org", "loot-reward.com" ];
    const captchaFrame = host === "nerventualken.com" && /^\/captcha(?:\/|$)/.test(location.pathname) && window.self !== window.top;
    if (!captchaFrame && !domains.some(d => host === d || host.endsWith("." + d))) return;
    const clicks = new WeakMap;
    const timer = setInterval(() => {
        if (document.visibilityState !== "visible") return;
        const button = document.querySelector("button#go");
        if (!button || !button.isConnected || button.disabled || button.getAttribute("aria-disabled") === "true" || !button.getClientRects().length) return;
        const style = getComputedStyle(button);
        if (style.display === "none" || style.visibility === "hidden" || style.pointerEvents === "none") return;
        const n = clicks.get(button) || 0;
        if (n >= 4000) return;
        clicks.set(button, n + 1);
        button.click();
    }, 50);
    window.addEventListener("pagehide", () => clearInterval(timer), {
        once: true
    });
})();

if (location.hostname !== "ads.luarmor.net" && location.hostname !== "nerventualken.com") {
    (() => {
        const host = location.hostname;
        const domains = [ "lootdest.org", "loot-link.com", "loot-links.com", "links.lootlabs.gg", "ultra-links.net", "lootboost.net", "fast-links.org", "loot-reward.com" ];
        if (!domains.some(d => host === d || host.endsWith("." + d))) return;
        const clickedTokens = new Set;
        const responseSelector = 'textarea[name="g-recaptcha-response"], textarea[name="h-captcha-response"], input[name="cf-turnstile-response"], textarea[name="cf-turnstile-response"]';
        const continueLabel = /^(continue|proceed|next|continue to destination)$/i;
        function scan(doc, depth = 0) {
            if (!doc || depth > 3) return;
            for (const field of doc.querySelectorAll(responseSelector)) {
                const token = (field.value || "").trim();
                if (!token || clickedTokens.has(token)) continue;
                const scope = field.closest('form, dialog, [role="dialog"]');
                if (!scope) continue;
                for (const button of scope.querySelectorAll('button, input[type="submit"], input[type="button"], [role="button"]')) {
                    const label = (button.value || button.textContent || button.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
                    const style = doc.defaultView.getComputedStyle(button);
                    if (!continueLabel.test(label) || button.disabled || button.getAttribute("aria-disabled") === "true" || style.display === "none" || style.visibility === "hidden" || style.pointerEvents === "none" || !button.getClientRects().length) continue;
                    clickedTokens.add(token);
                    button.click();
                    break;
                }
            }
            for (const frame of doc.querySelectorAll("iframe")) {
                try {
                    if (frame.contentDocument) scan(frame.contentDocument, depth + 1);
                } catch (_) {}
            }
        }
        const run = () => {
            try {
                scan(document);
            } catch (e) {
                console.debug("[LL auto-continue]", e);
            }
        };
        const timer = setInterval(run, 100);
        document.addEventListener("input", run, true);
        document.addEventListener("change", run, true);
        window.addEventListener("pagehide", () => clearInterval(timer), {
            once: true
        });
        setTimeout(() => clearInterval(timer), 18e4);
        run();
    })();
    (function() {
        const VITRE_CSS = ':root {\n  color-scheme: light dark;\n  --vt-hue: 250;\n\n  --vt-font: ui-sans-serif, system-ui, -apple-system, "SF Pro Text", "Segoe UI Variable Text", Roboto, "Helvetica Neue", sans-serif;\n  --vt-font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;\n\n  --vt-bg: light-dark(oklch(0.945 0.008 90), oklch(0.16 0.008 260));\n  --vt-ink: light-dark(oklch(0.2 0.012 260), oklch(0.97 0.004 260));\n  --vt-ink-2: light-dark(oklch(0.4 0.012 260), oklch(0.8 0.008 260));\n  --vt-ink-3: light-dark(oklch(0.5 0.012 260), oklch(0.74 0.008 260));\n\n  --vt-accent: light-dark(oklch(0.52 0.15 var(--vt-hue)), oklch(0.72 0.13 var(--vt-hue)));\n  --vt-accent-ink: light-dark(oklch(0.99 0 0), oklch(0.18 0.03 var(--vt-hue)));\n  --vt-ok: light-dark(oklch(0.55 0.13 155), oklch(0.76 0.14 155));\n  --vt-warn: light-dark(oklch(0.62 0.13 70), oklch(0.82 0.13 80));\n  --vt-danger: light-dark(oklch(0.55 0.19 25), oklch(0.72 0.16 25));\n\n  --vt-fill-thin: light-dark(oklch(1 0 0 / 0.24), oklch(0.3 0.01 260 / 0.26));\n  --vt-fill: light-dark(oklch(1 0 0 / 0.4), oklch(0.28 0.01 260 / 0.42));\n  --vt-fill-strong: light-dark(oklch(1 0 0 / 0.6), oklch(0.3 0.01 260 / 0.6));\n  --vt-fill-hover: light-dark(oklch(1 0 0 / 0.74), oklch(0.36 0.012 260 / 0.7));\n  --vt-inset: light-dark(oklch(0.3 0.02 260 / 0.08), oklch(0 0 0 / 0.26));\n  --vt-inset-hover: light-dark(oklch(0.3 0.02 260 / 0.12), oklch(1 0 0 / 0.08));\n  --vt-hair: light-dark(oklch(0.3 0.02 260 / 0.12), oklch(1 0 0 / 0.1));\n  --vt-scrim: light-dark(oklch(0.25 0.02 260 / 0.28), oklch(0 0 0 / 0.5));\n  --vt-knob: light-dark(oklch(1 0 0 / 0.96), oklch(0.96 0.004 260 / 0.94));\n\n  --vt-line: light-dark(oklch(1 0 0 / 0.55), oklch(1 0 0 / 0.1));\n  --vt-rim-hi: light-dark(oklch(1 0 0 / 0.95), oklch(1 0 0 / 0.2));\n  --vt-rim-lo: light-dark(oklch(1 0 0 / 0.4), oklch(1 0 0 / 0.05));\n  --vt-lens: light-dark(oklch(1 0 0 / 0.5), oklch(1 0 0 / 0.08));\n  --vt-spec: light-dark(oklch(1 0 0 / 0.95), oklch(1 0 0 / 0.38));\n  --vt-spec-lo: light-dark(oklch(1 0 0 / 0.5), oklch(1 0 0 / 0.16));\n  --vt-shade-1: light-dark(oklch(0.25 0.03 260 / 0.1), oklch(0 0 0 / 0.3));\n  --vt-shade-2: light-dark(oklch(0.25 0.03 260 / 0.16), oklch(0 0 0 / 0.4));\n  --vt-shade-3: light-dark(oklch(0.25 0.03 260 / 0.24), oklch(0 0 0 / 0.55));\n\n  --vt-s-1: light-dark(oklch(0.7 0.13 48), oklch(0.5 0.1 48));\n  --vt-s-2: light-dark(oklch(0.42 0.08 250), oklch(0.36 0.07 250));\n  --vt-s-3: light-dark(oklch(0.8 0.07 150), oklch(0.46 0.06 150));\n  --vt-s-4: light-dark(oklch(0.9 0.08 92), oklch(0.58 0.08 88));\n  --vt-s-5: light-dark(oklch(0.82 0.07 18), oklch(0.44 0.07 18));\n\n  --vt-blur: 24px;\n  --vt-sat: 1.8;\n\n  --vt-r-xs: 8px;\n  --vt-r-sm: 12px;\n  --vt-r-md: 18px;\n  --vt-r-lg: 26px;\n  --vt-r-xl: 34px;\n  --vt-r-pill: 999px;\n\n  --vt-rim:\n    inset 0 0 0 1px var(--vt-line),\n    inset 0 1px 1px var(--vt-rim-hi),\n    inset 0 -1px 1px var(--vt-rim-lo),\n    inset 0 0 22px -8px var(--vt-lens);\n  --vt-shadow-1: 0 1px 2px var(--vt-shade-1), 0 6px 16px -6px var(--vt-shade-2);\n  --vt-shadow-2: 0 2px 4px var(--vt-shade-1), 0 18px 40px -14px var(--vt-shade-2);\n  --vt-shadow-3: 0 4px 8px var(--vt-shade-1), 0 34px 70px -18px var(--vt-shade-3);\n\n  --vt-spring: linear(0, 0.2 6%, 0.65 14%, 0.97 24%, 1.06 32%, 1.07 38%, 1.03 50%, 1.005 62%, 1);\n  --vt-t-fast: 0.18s;\n  --vt-t-med: 0.45s;\n}\n\n:root[data-theme="light"] { color-scheme: light; }\n:root[data-theme="dark"] { color-scheme: dark; }\n\n:where(html) {\n  background: var(--vt-bg);\n  color: var(--vt-ink);\n  font-family: var(--vt-font);\n  font-size: 16px;\n  line-height: 1.5;\n  -webkit-font-smoothing: antialiased;\n  -webkit-text-size-adjust: 100%;\n  text-size-adjust: 100%;\n  scrollbar-width: thin;\n  scrollbar-color: var(--vt-ink-3) transparent;\n}\n:where(body) { margin: 0; min-height: 100dvh; font-size: 0.9375rem; }\n:where(*, *::before, *::after) { box-sizing: border-box; }\n:where(h1, h2, h3, h4) { margin: 0; font-weight: 650; letter-spacing: -0.022em; line-height: 1.15; text-wrap: balance; }\n:where(h1) { font-size: 2.25rem; }\n:where(h2) { font-size: 1.5rem; }\n:where(h3) { font-size: 1.125rem; letter-spacing: -0.012em; }\n:where(h4) { font-size: 0.9375rem; letter-spacing: 0; }\n:where(p) { margin: 0; text-wrap: pretty; }\n:where(a) { color: var(--vt-accent); text-underline-offset: 0.2em; }\n:where(hr) { border: 0; height: 1px; margin: 0; background: var(--vt-hair); }\n:where(code, kbd, samp) { font-family: var(--vt-font-mono); font-size: 0.875em; }\n:where(:focus-visible) { outline: 2px solid var(--vt-accent); outline-offset: 2px; }\n::selection { background: color-mix(in oklch, var(--vt-accent) 30%, transparent); }\n\nbody[data-vt-scene] { background: transparent; }\n.vt-scene { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }\n.vt-scene i { position: absolute; display: block; }\n.vt-scene i:nth-child(1) { left: -10vmin; bottom: -25vmin; width: 55vmin; height: 100vmin; border-radius: 999px; background: var(--vt-s-2); }\n.vt-scene i:nth-child(2) { right: -15vmin; top: -12vmin; width: 75vmin; height: 75vmin; border-radius: 50%; background: var(--vt-s-1); }\n.vt-scene i:nth-child(3) { left: 40%; bottom: -10vmin; width: 45vmin; height: 45vmin; border-radius: 50%; background: var(--vt-s-3); }\n.vt-scene i:nth-child(4) { left: 8%; top: 27%; width: 70vmin; height: 15vmin; border-radius: 999px; background: var(--vt-s-4); transform: rotate(-14deg); }\n.vt-scene i:nth-child(5) { right: 8%; bottom: 14%; width: 25vmin; height: 25vmin; border-radius: 50%; background: var(--vt-s-5); }\n.vt-scene i:nth-child(6) { right: 22%; bottom: 8%; width: 30vmin; height: 30vmin; border-radius: 6vmin; background: var(--vt-s-2); }\n\n.vt-muted { color: var(--vt-ink-2); }\n.vt-faint { color: var(--vt-ink-3); }\n.vt-caption { font-size: 0.8125rem; color: var(--vt-ink-3); }\n.vt-num { font-variant-numeric: tabular-nums; }\n\n.vt-icon {\n  width: 1.25rem;\n  height: 1.25rem;\n  flex: none;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.75;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n.vt-glass {\n  position: relative;\n  isolation: isolate;\n  background: var(--vt-fill);\n  -webkit-backdrop-filter: blur(var(--vt-blur)) saturate(var(--vt-sat));\n  backdrop-filter: blur(var(--vt-blur)) saturate(var(--vt-sat));\n  border-radius: var(--vt-r-lg);\n  box-shadow: var(--vt-rim), var(--vt-shadow-2);\n}\n.vt-glass--thin { --vt-fill: var(--vt-fill-thin); --vt-blur: 12px; }\n.vt-glass--thick { --vt-fill: var(--vt-fill-strong); --vt-blur: 40px; }\n\n.vt-glass::before,\n.vt-btn::before {\n  content: "";\n  position: absolute;\n  inset: 0;\n  padding: 1px;\n  border-radius: inherit;\n  background: linear-gradient(140deg, var(--vt-spec) 0%, transparent 34%, transparent 66%, var(--vt-spec-lo) 100%);\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  -webkit-mask-composite: xor;\n  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);\n  pointer-events: none;\n}\n\nhtml[data-vt-lens] .vt-lens {\n  --vt-blur: 5px;\n  --vt-sat: 1.6;\n  --vt-lens-bezel: 26px;\n  --vt-lens-scale: 64;\n  -webkit-backdrop-filter: var(--vt-lens-url, blur(0px)) blur(var(--vt-blur)) saturate(var(--vt-sat));\n  backdrop-filter: var(--vt-lens-url, blur(0px)) blur(var(--vt-blur)) saturate(var(--vt-sat));\n}\n\n.vt-card { padding: 1.25rem; }\n.vt-card > :where(h2, h3, h4) + * { margin-top: 0.5rem; }\n\n.vt-btn {\n  position: relative;\n  isolation: isolate;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 0.5rem;\n  min-height: 2.5rem;\n  padding: 0 1.15rem;\n  border: 0;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-fill-strong);\n  -webkit-backdrop-filter: blur(16px) saturate(var(--vt-sat));\n  backdrop-filter: blur(16px) saturate(var(--vt-sat));\n  box-shadow: var(--vt-rim), var(--vt-shadow-1);\n  color: var(--vt-ink);\n  font: inherit;\n  font-weight: 560;\n  line-height: 1;\n  text-decoration: none;\n  white-space: nowrap;\n  cursor: pointer;\n  user-select: none;\n  -webkit-tap-highlight-color: transparent;\n  transition:\n    transform var(--vt-t-med) var(--vt-spring),\n    background-color var(--vt-t-fast),\n    box-shadow var(--vt-t-fast);\n}\n.vt-btn:hover { background: var(--vt-fill-hover); }\n.vt-btn:active { transform: scale(0.95); }\n.vt-btn:disabled,\n.vt-btn[aria-disabled="true"] { opacity: 0.45; pointer-events: none; }\n.vt-btn--primary {\n  background: color-mix(in oklch, var(--vt-accent) 92%, transparent);\n  color: var(--vt-accent-ink);\n}\n.vt-btn--primary:hover { background: var(--vt-accent); }\n.vt-btn--danger { color: var(--vt-danger); }\n.vt-btn--ghost {\n  background: transparent;\n  box-shadow: none;\n  -webkit-backdrop-filter: none;\n  backdrop-filter: none;\n}\n.vt-btn--ghost::before { display: none; }\n.vt-btn--ghost:hover { background: var(--vt-inset-hover); }\n.vt-btn--sm { min-height: 2rem; padding: 0 0.85rem; font-size: 0.8125rem; }\n.vt-btn--lg { min-height: 3rem; padding: 0 1.5rem; font-size: 1rem; }\n.vt-btn--icon { width: 2.5rem; padding: 0; }\n.vt-btn--icon.vt-btn--sm { width: 2rem; }\n\n.vt-btn-group { display: inline-flex; gap: 0.5rem; flex-wrap: wrap; }\n\n.vt-glass :is(.vt-btn, .vt-input, .vt-select, .vt-textarea, .vt-segmented) {\n  -webkit-backdrop-filter: none;\n  backdrop-filter: none;\n}\n\n.vt-input,\n.vt-select,\n.vt-textarea {\n  width: 100%;\n  min-height: 2.75rem;\n  padding: 0 1rem;\n  border: 0;\n  border-radius: var(--vt-r-md);\n  background: var(--vt-inset);\n  box-shadow: inset 0 1px 2px var(--vt-shade-1), inset 0 0 0 1px var(--vt-hair);\n  color: var(--vt-ink);\n  font: inherit;\n  transition: background-color var(--vt-t-fast), box-shadow var(--vt-t-fast);\n}\n.vt-textarea { min-height: 6rem; padding: 0.75rem 1rem; resize: vertical; }\n.vt-select {\n  appearance: none;\n  padding-right: 2.5rem;\n  background-image: url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 16 16\' fill=\'none\' stroke=\'%23888\' stroke-width=\'1.75\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m4 6 4 4 4-4\'/%3E%3C/svg%3E");\n  background-repeat: no-repeat;\n  background-position: right 0.9rem center;\n}\n.vt-input::placeholder,\n.vt-textarea::placeholder { color: var(--vt-ink-3); }\n.vt-input:hover,\n.vt-select:hover,\n.vt-textarea:hover { background-color: var(--vt-inset-hover); }\n.vt-input:focus-visible,\n.vt-select:focus-visible,\n.vt-textarea:focus-visible {\n  outline: 2px solid var(--vt-accent);\n  outline-offset: 1px;\n}\n\n.vt-field { display: grid; gap: 0.375rem; }\n.vt-label { font-size: 0.8125rem; font-weight: 560; color: var(--vt-ink-2); }\n\n.vt-switch {\n  appearance: none;\n  position: relative;\n  flex: none;\n  width: 3.25rem;\n  height: 2rem;\n  margin: 0;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-inset);\n  box-shadow: inset 0 1px 3px var(--vt-shade-2), inset 0 0 0 1px var(--vt-hair);\n  cursor: pointer;\n  transition: background-color 0.3s;\n  -webkit-tap-highlight-color: transparent;\n}\n.vt-switch::after {\n  content: "";\n  position: absolute;\n  top: 0.2rem;\n  left: 0.2rem;\n  width: 1.6rem;\n  height: 1.6rem;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-knob);\n  box-shadow: 0 1px 1px var(--vt-shade-1), 0 3px 8px var(--vt-shade-2), inset 0 1px 0 oklch(1 0 0 / 0.8);\n  transition: transform var(--vt-t-med) var(--vt-spring), width 0.25s var(--vt-spring);\n}\n.vt-switch:checked { background: var(--vt-accent); }\n.vt-switch:checked::after { transform: translateX(1.25rem); }\n.vt-switch:active::after { width: 2.1rem; }\n.vt-switch:checked:active::after { transform: translateX(0.75rem); }\n.vt-switch:disabled { opacity: 0.45; pointer-events: none; }\n\n.vt-check,\n.vt-radio {\n  appearance: none;\n  position: relative;\n  flex: none;\n  width: 1.375rem;\n  height: 1.375rem;\n  margin: 0;\n  background: var(--vt-inset);\n  box-shadow: inset 0 1px 2px var(--vt-shade-1), inset 0 0 0 1px var(--vt-hair);\n  cursor: pointer;\n  transition: background-color var(--vt-t-fast), transform var(--vt-t-med) var(--vt-spring);\n}\n.vt-check { border-radius: 7px; }\n.vt-radio { border-radius: var(--vt-r-pill); }\n.vt-check:checked,\n.vt-radio:checked { background: var(--vt-accent); }\n.vt-check:active,\n.vt-radio:active { transform: scale(0.88); }\n.vt-check::after {\n  content: "";\n  position: absolute;\n  left: 50%;\n  top: 46%;\n  width: 0.3rem;\n  height: 0.6rem;\n  border: solid var(--vt-accent-ink);\n  border-width: 0 2px 2px 0;\n  transform: translate(-50%, -50%) rotate(45deg) scale(0);\n  transition: transform var(--vt-t-med) var(--vt-spring);\n}\n.vt-check:checked::after { transform: translate(-50%, -50%) rotate(45deg) scale(1); }\n.vt-radio::after {\n  content: "";\n  position: absolute;\n  inset: 0.4rem;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-accent-ink);\n  transform: scale(0);\n  transition: transform var(--vt-t-med) var(--vt-spring);\n}\n.vt-radio:checked::after { transform: scale(1); }\n\n.vt-choice { display: flex; align-items: center; gap: 0.75rem; cursor: pointer; }\n\n.vt-slider {\n  appearance: none;\n  width: 100%;\n  height: 2rem;\n  margin: 0;\n  background: transparent;\n  cursor: pointer;\n  --vt-pct: 50%;\n}\n.vt-slider::-webkit-slider-runnable-track {\n  height: 0.5rem;\n  border-radius: var(--vt-r-pill);\n  background: linear-gradient(to right, var(--vt-accent) var(--vt-pct), var(--vt-inset) var(--vt-pct));\n  box-shadow: inset 0 1px 2px var(--vt-shade-1);\n}\n.vt-slider::-webkit-slider-thumb {\n  appearance: none;\n  width: 1.75rem;\n  height: 1.75rem;\n  margin-top: -0.625rem;\n  border: 0;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-knob);\n  box-shadow: 0 1px 1px var(--vt-shade-1), 0 3px 10px var(--vt-shade-2), inset 0 1px 0 oklch(1 0 0 / 0.8);\n  transition: transform var(--vt-t-med) var(--vt-spring);\n}\n.vt-slider:active::-webkit-slider-thumb { transform: scale(1.12); }\n.vt-slider::-moz-range-track {\n  height: 0.5rem;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-inset);\n}\n.vt-slider::-moz-range-progress {\n  height: 0.5rem;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-accent);\n}\n.vt-slider::-moz-range-thumb {\n  width: 1.75rem;\n  height: 1.75rem;\n  border: 0;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-knob);\n  box-shadow: 0 1px 1px var(--vt-shade-1), 0 3px 10px var(--vt-shade-2);\n}\n\n.vt-segmented {\n  --vt-thumb-x: 0px;\n  --vt-thumb-w: 0px;\n  position: relative;\n  display: inline-flex;\n  padding: 0.25rem;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-inset);\n  box-shadow: inset 0 1px 3px var(--vt-shade-1), inset 0 0 0 1px var(--vt-hair);\n}\n.vt-segmented input {\n  position: absolute;\n  opacity: 0;\n  pointer-events: none;\n}\n.vt-segmented label {\n  position: relative;\n  z-index: 1;\n  padding: 0.45rem 1rem;\n  border-radius: var(--vt-r-pill);\n  color: var(--vt-ink-2);\n  font-weight: 560;\n  cursor: pointer;\n  transition: color var(--vt-t-fast);\n}\n.vt-segmented label:has(input:checked) {\n  color: var(--vt-ink);\n  background: var(--vt-fill-strong);\n  box-shadow: var(--vt-rim), var(--vt-shadow-1);\n}\n.vt-segmented label:has(input:focus-visible) { outline: 2px solid var(--vt-accent); outline-offset: 2px; }\n.vt-segmented.is-ready label:has(input:checked) { background: none; box-shadow: none; }\n.vt-segmented.is-ready::before {\n  content: "";\n  position: absolute;\n  top: 0.25rem;\n  bottom: 0.25rem;\n  left: 0;\n  width: var(--vt-thumb-w);\n  transform: translateX(var(--vt-thumb-x));\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-fill-strong);\n  box-shadow: var(--vt-rim), var(--vt-shadow-1);\n  transition: transform var(--vt-t-med) var(--vt-spring), width var(--vt-t-med) var(--vt-spring);\n}\n\n.vt-badge {\n  --c: var(--vt-ink-2);\n  display: inline-flex;\n  align-items: center;\n  gap: 0.375rem;\n  padding: 0.2rem 0.65rem;\n  border-radius: var(--vt-r-pill);\n  background: color-mix(in oklch, var(--c) 16%, transparent);\n  color: color-mix(in oklch, var(--c) 78%, var(--vt-ink));\n  font-size: 0.75rem;\n  font-weight: 600;\n  line-height: 1.4;\n}\n.vt-badge--accent { --c: var(--vt-accent); }\n.vt-badge--ok { --c: var(--vt-ok); }\n.vt-badge--warn { --c: var(--vt-warn); }\n.vt-badge--danger { --c: var(--vt-danger); }\n\n.vt-progress {\n  appearance: none;\n  display: block;\n  width: 100%;\n  height: 0.5rem;\n  border: 0;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-inset);\n  overflow: hidden;\n}\n.vt-progress::-webkit-progress-bar { background: transparent; }\n.vt-progress::-webkit-progress-value {\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-accent);\n  transition: width var(--vt-t-med) var(--vt-spring);\n}\n.vt-progress::-moz-progress-bar { border-radius: var(--vt-r-pill); background: var(--vt-accent); }\n\n.vt-nav {\n  position: sticky;\n  top: 0.75rem;\n  z-index: 20;\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  min-height: 3.5rem;\n  margin: 0.75rem;\n  padding: 0.5rem 0.75rem 0.5rem 1.25rem;\n  border-radius: var(--vt-r-pill);\n}\n.vt-nav-spacer { flex: 1; }\n\n.vt-sidebar {\n  display: flex;\n  flex-direction: column;\n  gap: 0.25rem;\n  padding: 0.75rem;\n  border-radius: var(--vt-r-xl);\n}\n.vt-nav-item {\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  min-height: 2.75rem;\n  padding: 0 0.9rem;\n  border: 0;\n  border-radius: var(--vt-r-md);\n  background: transparent;\n  color: var(--vt-ink-2);\n  font: inherit;\n  font-weight: 560;\n  text-align: left;\n  text-decoration: none;\n  cursor: pointer;\n  transition: background-color var(--vt-t-fast), color var(--vt-t-fast), transform var(--vt-t-med) var(--vt-spring);\n}\n.vt-nav-item:hover { background: var(--vt-inset-hover); color: var(--vt-ink); }\n.vt-nav-item:active { transform: scale(0.97); }\n.vt-nav-item[aria-current="page"] {\n  background: var(--vt-fill-strong);\n  box-shadow: var(--vt-rim), var(--vt-shadow-1);\n  color: var(--vt-ink);\n}\n\n.vt-dock {\n  position: fixed;\n  left: 50%;\n  bottom: max(1rem, env(safe-area-inset-bottom));\n  z-index: 30;\n  display: flex;\n  gap: 0.25rem;\n  padding: 0.375rem;\n  border-radius: var(--vt-r-pill);\n  transform: translateX(-50%);\n}\n.vt-dock .vt-nav-item {\n  flex-direction: column;\n  justify-content: center;\n  gap: 0.125rem;\n  min-width: 4.25rem;\n  min-height: 3.25rem;\n  padding: 0 0.75rem;\n  border-radius: var(--vt-r-pill);\n  font-size: 0.6875rem;\n}\n\n.vt-list { margin: 0; padding: 0; list-style: none; }\n.vt-list > li {\n  display: flex;\n  align-items: center;\n  gap: 0.875rem;\n  min-height: 3.5rem;\n  padding: 0.5rem 0;\n}\n.vt-list > li + li { border-top: 1px solid var(--vt-hair); }\n.vt-list-main { flex: 1; min-width: 0; }\n\n.vt-table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }\n.vt-table th {\n  padding: 0.5rem 0.75rem;\n  color: var(--vt-ink-3);\n  font-size: 0.8125rem;\n  font-weight: 560;\n  text-align: left;\n}\n.vt-table td { padding: 0.75rem; border-top: 1px solid var(--vt-hair); }\n\n.vt-modal {\n  width: min(30rem, calc(100vw - 2rem));\n  padding: 1.5rem;\n  border: 0;\n  border-radius: var(--vt-r-xl);\n  background: var(--vt-fill-strong);\n  -webkit-backdrop-filter: blur(40px) saturate(var(--vt-sat));\n  backdrop-filter: blur(40px) saturate(var(--vt-sat));\n  box-shadow: var(--vt-rim), var(--vt-shadow-3);\n  color: var(--vt-ink);\n  opacity: 0;\n  transform: translateY(10px) scale(0.97);\n  transition:\n    opacity 0.25s,\n    transform var(--vt-t-med) var(--vt-spring),\n    overlay 0.25s allow-discrete,\n    display 0.25s allow-discrete;\n}\n.vt-modal[open] { opacity: 1; transform: none; }\n.vt-modal::backdrop {\n  background: var(--vt-scrim);\n  -webkit-backdrop-filter: blur(4px);\n  backdrop-filter: blur(4px);\n  opacity: 0;\n  transition: opacity 0.25s, overlay 0.25s allow-discrete, display 0.25s allow-discrete;\n}\n.vt-modal[open]::backdrop { opacity: 1; }\n@starting-style {\n  .vt-modal[open] { opacity: 0; transform: translateY(10px) scale(0.97); }\n  .vt-modal[open]::backdrop { opacity: 0; }\n}\n.vt-modal-actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1.5rem; }\n\n.vt-toast {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.75rem;\n  padding: 0.75rem 1.25rem;\n  border-radius: var(--vt-r-pill);\n}\n\n.vt-menu {\n  display: grid;\n  gap: 0.125rem;\n  min-width: 12rem;\n  padding: 0.375rem;\n  border-radius: var(--vt-r-lg);\n}\n\n.vt-avatar {\n  display: inline-grid;\n  place-items: center;\n  flex: none;\n  width: 2.5rem;\n  height: 2.5rem;\n  border-radius: var(--vt-r-pill);\n  background: var(--vt-inset);\n  box-shadow: inset 0 0 0 1px var(--vt-hair);\n  color: var(--vt-ink-2);\n  font-size: 0.8125rem;\n  font-weight: 650;\n}\n\n@media (pointer: coarse) {\n  .vt-btn { min-height: 2.75rem; }\n  .vt-btn--sm { min-height: 2.25rem; }\n}\n\n@media (prefers-contrast: more) {\n  :root {\n    --vt-line: light-dark(oklch(0.3 0.02 260 / 0.5), oklch(1 0 0 / 0.5));\n    --vt-hair: light-dark(oklch(0.3 0.02 260 / 0.4), oklch(1 0 0 / 0.4));\n    --vt-fill: light-dark(oklch(1 0 0 / 0.8), oklch(0.2 0.01 260 / 0.85));\n    --vt-fill-strong: light-dark(oklch(1 0 0 / 0.9), oklch(0.22 0.01 260 / 0.92));\n    --vt-ink-3: light-dark(oklch(0.38 0.012 260), oklch(0.82 0.008 260));\n  }\n}\n\n@media (prefers-reduced-transparency: reduce) {\n  :root {\n    --vt-blur: 0px;\n    --vt-sat: 1;\n    --vt-fill-thin: light-dark(oklch(0.97 0.004 260), oklch(0.22 0.01 260));\n    --vt-fill: light-dark(oklch(0.98 0.004 260), oklch(0.24 0.01 260));\n    --vt-fill-strong: light-dark(oklch(0.99 0.003 260), oklch(0.28 0.01 260));\n    --vt-fill-hover: light-dark(oklch(1 0 0), oklch(0.32 0.01 260));\n  }\n}\n\n@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {\n  :root {\n    --vt-fill-thin: light-dark(oklch(0.97 0.004 260 / 0.92), oklch(0.22 0.01 260 / 0.92));\n    --vt-fill: light-dark(oklch(0.98 0.004 260 / 0.94), oklch(0.24 0.01 260 / 0.94));\n    --vt-fill-strong: light-dark(oklch(0.99 0.003 260 / 0.96), oklch(0.28 0.01 260 / 0.96));\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  :root { --vt-t-fast: 0s; --vt-t-med: 0s; }\n  .vt-btn,\n  .vt-nav-item,\n  .vt-switch::after,\n  .vt-modal { transition-duration: 0s; }\n}\n\n:root, :host { --vt-hue: 174; }\n';
        window.__VITRE_CSS__ = VITRE_CSS;
        window.__injectVitreCSS = function(target) {
            const root = target || document.head || document.documentElement;
            if (!root || root.querySelector?.("#vt-theme-style")) return;
            const s = document.createElement("style");
            s.id = "vt-theme-style";
            s.textContent = VITRE_CSS;
            root.appendChild(s);
        };
        if (document.head) window.__injectVitreCSS(document.head); else document.addEventListener("DOMContentLoaded", () => window.__injectVitreCSS(document.head), {
            once: true
        });
    })();
    (() => {
        const root = document.documentElement;
        const KEY = "vt-theme";
        const read = () => {
            try {
                return localStorage.getItem(KEY);
            } catch {
                return null;
            }
        };
        const apply = mode => {
            if (mode === "light" || mode === "dark") root.dataset.theme = mode; else delete root.dataset.theme;
        };
        const effective = () => root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        const setTheme = mode => {
            try {
                if (mode === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, mode);
            } catch {}
            apply(mode);
            document.dispatchEvent(new CustomEvent("vt-themechange", {
                detail: effective()
            }));
        };
        if (read()) apply(read());
        const syncSegmented = el => {
            const checked = el.querySelector("input:checked");
            if (!checked) return;
            const label = checked.closest("label");
            el.style.setProperty("--vt-thumb-x", label.offsetLeft + "px");
            el.style.setProperty("--vt-thumb-w", label.offsetWidth + "px");
            el.classList.add("is-ready");
        };
        const syncSlider = el => {
            const min = Number(el.min || 0);
            const max = Number(el.max || 100);
            const pct = (Number(el.value) - min) / (max - min) * 100;
            el.style.setProperty("--vt-pct", pct + "%");
        };
        const lensOK = !!navigator.userAgentData?.brands?.some(b => b.brand === "Chromium") && !matchMedia("(prefers-reduced-transparency: reduce)").matches;
        let lensId = 0;
        const seen = new WeakSet;
        let defs;
        const lensMap = (w, h, r, bezel) => {
            const k = .5;
            const cw = Math.max(2, Math.round(w * k));
            const ch = Math.max(2, Math.round(h * k));
            const canvas = document.createElement("canvas");
            canvas.width = cw;
            canvas.height = ch;
            const ctx = canvas.getContext("2d");
            const img = ctx.createImageData(cw, ch);
            for (let y = 0; y < ch; y++) {
                for (let x = 0; x < cw; x++) {
                    const px = (x + .5) / k;
                    const py = (y + .5) / k;
                    const sx = px < w / 2 ? -1 : 1;
                    const sy = py < h / 2 ? -1 : 1;
                    const qx = Math.abs(px - w / 2) - (w / 2 - r);
                    const qy = Math.abs(py - h / 2) - (h / 2 - r);
                    const dist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
                    const depth = -dist;
                    let dx = 0;
                    let dy = 0;
                    if (depth < bezel) {
                        let nx;
                        let ny;
                        if (qx > 0 && qy > 0) {
                            const len = Math.hypot(qx, qy) || 1;
                            nx = sx * qx / len;
                            ny = sy * qy / len;
                        } else if (qx > qy) {
                            nx = sx;
                            ny = 0;
                        } else {
                            nx = 0;
                            ny = sy;
                        }
                        const t = Math.max(0, depth) / bezel;
                        const m = (1 - t) * (1 - t);
                        dx = -nx * m;
                        dy = -ny * m;
                    }
                    const i = (y * cw + x) * 4;
                    img.data[i] = 128 + 127 * dx;
                    img.data[i + 1] = 128 + 127 * dy;
                    img.data[i + 2] = 128;
                    img.data[i + 3] = 255;
                }
            }
            ctx.putImageData(img, 0, 0);
            return canvas.toDataURL();
        };
        const lensFit = el => {
            const w = Math.round(el.offsetWidth);
            const h = Math.round(el.offsetHeight);
            if (!w || !h) return;
            const cs = getComputedStyle(el);
            const r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2);
            const bezel = Math.min(parseFloat(cs.getPropertyValue("--vt-lens-bezel")) || 16, w / 2, h / 2);
            const scale = parseFloat(cs.getPropertyValue("--vt-lens-scale")) || 32;
            const id = el.dataset.vtLensId || "vt-lens-" + ++lensId;
            el.dataset.vtLensId = id;
            let f = document.getElementById(id);
            if (!f) {
                f = document.createElementNS("http://www.w3.org/2000/svg", "filter");
                f.id = id;
                defs.appendChild(f);
            }
            f.setAttribute("filterUnits", "userSpaceOnUse");
            f.setAttribute("x", 0);
            f.setAttribute("y", 0);
            f.setAttribute("width", w);
            f.setAttribute("height", h);
            f.setAttribute("color-interpolation-filters", "sRGB");
            f.innerHTML = '<feImage href="' + lensMap(w, h, r, bezel) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="m"/>' + '<feDisplacementMap in="SourceGraphic" in2="m" scale="' + scale + '" xChannelSelector="R" yChannelSelector="G"/>';
            el.style.setProperty("--vt-lens-url", "url(#" + id + ")");
        };
        const initLens = () => {
            if (!lensOK) return;
            if (!defs) {
                const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                svg.setAttribute("width", 0);
                svg.setAttribute("height", 0);
                svg.style.position = "absolute";
                svg.setAttribute("aria-hidden", "true");
                defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
                svg.appendChild(defs);
                document.body.appendChild(svg);
                root.dataset.vtLens = "";
            }
            document.querySelectorAll(".vt-lens").forEach(el => {
                if (seen.has(el)) return;
                seen.add(el);
                lensFit(el);
                let raf = 0;
                new ResizeObserver(() => {
                    cancelAnimationFrame(raf);
                    raf = requestAnimationFrame(() => lensFit(el));
                }).observe(el);
            });
        };
        const initScene = () => {
            if (!document.body.hasAttribute("data-vt-scene") || document.querySelector(".vt-scene")) return;
            const scene = document.createElement("div");
            scene.className = "vt-scene";
            scene.setAttribute("aria-hidden", "true");
            scene.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i>";
            document.body.prepend(scene);
        };
        const init = () => {
            initScene();
            initLens();
            document.querySelectorAll(".vt-segmented").forEach(el => {
                syncSegmented(el);
                el.addEventListener("change", () => syncSegmented(el));
                new ResizeObserver(() => syncSegmented(el)).observe(el);
            });
            document.querySelectorAll(".vt-slider").forEach(el => {
                syncSlider(el);
                el.addEventListener("input", () => syncSlider(el));
            });
            document.querySelectorAll("[data-vt-theme-toggle]").forEach(el => {
                el.addEventListener("click", () => setTheme(effective() === "dark" ? "light" : "dark"));
            });
            document.querySelectorAll("[data-vt-open]").forEach(el => {
                el.addEventListener("click", () => document.querySelector(el.dataset.vtOpen)?.showModal());
            });
            document.querySelectorAll("[data-vt-close]").forEach(el => {
                el.addEventListener("click", () => el.closest("dialog")?.close());
            });
        };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
        window.Vitre = {
            setTheme: setTheme,
            theme: effective,
            mode: () => read() || root.dataset.theme || "system",
            refresh: init
        };
    })();
    !function() {
        "use strict";
        if (/^(?:[a-z0-9-]+\.)*(?:linkvertise\.(?:com|net|download)|link-to\.net|direct-link\.net|link-target\.net|link-hub\.net|link-center\.net|file-link\.net|up-to-down\.net|bypass\.vip)$/i.test((location.hostname || "").toLowerCase())) return;
        let __bypassOnce = !1;
        try {
            if (GM_getValue("evBypassDetectionOnce", !1)) {
                __bypassOnce = !0;
                GM_setValue("evBypassDetectionOnce", !1);
            }
        } catch (e) {}
        const __brutal = () => !__bypassOnce;
        const e = "3.9.91", t = Math.random().toString(36).substring(2, 15), n = "https://skipped.lol/", o = n + "api/bypassx/negotiate", a = n + "api/bypassx/init", i = n + "api/bypassx/lv", r = unsafeWindow.WebSocket;
        let s = null;
        const l = Element.prototype.addEventListener, c = location.hostname, d = c.includes("work.ink") ? "workink" : c.includes("lootdest.org") || c.includes("fast-links.org") || c.includes("ultra-links.net") || c.includes("lootboost.net") || c.includes("loot-reward.com") || c.includes("links.lootlabs.gg") || c.includes("loot-links.com") || c.includes("loot-link.com") ? "lootlabs" : false ? "linkvertise" : c.includes("lockr.so") || c.includes("lockr.net") ? "lockr" : c.includes("rekonise.com") ? "rekonise" : "t.tenlets.com" === c ? "tenlets" : "play.ogame.gameforge.com" === c ? "ogame" : c.includes("red-square.space") || c.includes("kys.linkvertise.lol") || c.includes("red-square-fallback.luarmor.lol") ? "snipe" : "unknown";
        function u(e) {
            let t = "";
            for (let n = 0; n < e; n++) t += "0123456789abcdef"[Math.floor(16 * Math.random())];
            return t;
        }
        function p() {
            return u(8) + "-" + u(4) + "-" + u(4) + "-" + u(4) + "-" + u(12);
        }
        function m() {
            return "https://play.ogame.gameforge.com/?kid=" + (String(Math.floor(9e4 * Math.random()) + 1e4), 
            "a-00107-a" + String(Math.floor(9e3 * Math.random()) + 1e3) + "-" + String(Math.floor(9e3 * Math.random()) + 1e3) + "-c" + u(7) + "&gfsid=5082_") + p() + "&clickid=" + u(32);
        }
        if ("tenlets" === d) {
            try {
                window.stop();
            } catch (e) {}
            try {
                location.replace(m());
            } catch (e) {
                try {
                    location.href = m();
                } catch (e) {}
            }
            return;
        }
        if ("ogame" === d) {
            try {
                window.stop();
            } catch (e) {}
            return void setTimeout(() => {
                try {
                    window.close();
                } catch (e) {}
            }, 30);
        }
        let f = null;
        "workink" === d && (unsafeWindow.WebSocket = function(e, t) {
            const n = String(e), o = new URL(n, location.href);
            return "work.ink" === o.hostname || o.hostname.endsWith(".work.ink") ? ("/_api/v2/ws" === o.pathname && (f = n), 
            {
                readyState: 3,
                send: () => {},
                close: () => {},
                addEventListener: () => {},
                removeEventListener: () => {},
                onopen: null,
                onclose: null,
                onmessage: null,
                onerror: null
            }) : new r(e, t);
        }, unsafeWindow.WebSocket.prototype = r.prototype, unsafeWindow.WebSocket.CONNECTING = 0, 
        unsafeWindow.WebSocket.OPEN = 1, unsafeWindow.WebSocket.CLOSING = 2, unsafeWindow.WebSocket.CLOSED = 3);
        let v = !1, h = !1, g = !1, b = null, y = null, w = null, k = null, x = null, _ = null;
        const S = [];
        let T = null, C = null, E = null, M = null, I = null;
        const P = new Map;
        let L = "none", A = !1, $ = null, N = null, q = null, O = null, z = null, U = null;
        function W() {
            if ("workink" !== d) return null;
            if (U && U.host && U.host.isConnected) return U;
            const e = document.createElement("div");
            return e.id = "z61936395d1", (document.body || document.documentElement).appendChild(e), 
            U = e.attachShadow({
                mode: "closed"
            }), window.__injectVitreCSS?.(U), U;
        }
        function B(e) {
            return (W() || document).getElementById(e);
        }
        function G(e) {
            const t = W();
            t ? t.appendChild(e) : document.body.appendChild(e);
        }
        function V() {
            if (z && z.isConnected) return z;
            let e = B("z2baeff64d4");
            if (!e) {
                e = document.createElement("p"), e.id = "z2baeff64d4", e.textContent = "Time Taken: 0.0s";
                const n = B("z7e72fe9c99");
                if (n) n.appendChild(e); else {
                    const n = (t = "#zf700f17074 .z8fa02b1407", (W() || document).querySelector(t));
                    n ? n.insertBefore(e, n.firstChild) : G(e);
                }
            }
            var t;
            return z = e, e;
        }
        function J(e) {
            return (Math.max(0, 0 | e) / 1e3).toFixed(1) + "s";
        }
        function D() {
            if (q) return;
            O = performance.now();
            V();
            const e = () => {
                (z && z.isConnected ? z : V()).textContent = "Time Taken: " + J(performance.now() - O);
            };
            e(), q = setInterval(e, 33);
        }
        function R() {
            if (q && (clearInterval(q), q = null), null != O) {
                const e = performance.now() - O, t = z && z.isConnected ? z : B("z2baeff64d4");
                return t && (t.textContent = "Time Taken: " + J(e)), j("elapsedMs", Math.round(e)), 
                J(e);
            }
            return null;
        }
        const H = {
            url: location.href,
            hostname: c,
            domain: d,
            sessionId: t,
            scriptVersion: e,
            startedAt: (new Date).toISOString()
        };
        function j(e, t) {
            try {
                H[e] = t;
            } catch (n) {
                H[e] = String(t);
            }
        }
        function F() {
            const e = B("zcf88fe7534");
            e && "1" !== e.dataset.z5b93f69957 && (e.dataset.z5b93f69957 = "1", l.call(e, "click", t => {
                t.stopImmediatePropagation();
                const n = function() {
                    const e = [];
                    for (const t of Object.keys(H)) {
                        let n = H[t];
                        if ("string" == typeof n) e.push(t + ": " + n); else try {
                            e.push(t + ": " + JSON.stringify(n, null, 2));
                        } catch {
                            e.push(t + ": [unserializable]");
                        }
                    }
                    return e.join("\n\n");
                }(), o = () => {
                    const t = e.textContent;
                    e.textContent = "Copied!", setTimeout(() => {
                        e.textContent = t;
                    }, 1500);
                }, a = () => {
                    const t = e.textContent;
                    e.textContent = "Copy failed", setTimeout(() => {
                        e.textContent = t;
                    }, 1500);
                };
                try {
                    navigator.clipboard.writeText(n).then(o).catch(() => {
                        try {
                            const e = document.createElement("textarea");
                            e.value = n, e.style.cssText = "position:fixed;left:-9999px;top:-9999px;", document.body.appendChild(e), 
                            e.select(), document.execCommand("copy"), e.remove(), o();
                        } catch {
                            a();
                        }
                    });
                } catch {
                    a();
                }
            }, !0));
        }
        if (unsafeWindow.z2ab57a496e) return;
        unsafeWindow.z2ab57a496e = !0;
        const K = 20, Y = 30, Q = 10, X = !0, Z = !0, ee = !0, te = !1, ne = 3, oe = 15, ae = "#5ac8b4", ie = 1, re = "high", se = "", le = () => ({
            minimumTimeWorkink: GM_getValue("minimumTimeWorkink", GM_getValue("minimumTime", GM_getValue("safetyDelay", K))),
            minimumTimeLinkvertise: GM_getValue("minimumTimeLinkvertise", Y),
            minimumTimeLootlabs: GM_getValue("minimumTimeLootlabs", Q),
            topoBackground: GM_getValue("topoBackground", X),
            openNewTab: GM_getValue("openNewTab", Z),
            lvSafety: GM_getValue("lvSafety", ee),
            lvHistoryTrick: GM_getValue("lvHistoryTrick", te),
            topoBlur: GM_getValue("topoBlur", ne),
            topoLines: Math.max(4, Math.min(15, GM_getValue("topoLines", oe))),
            accentColor: GM_getValue("accentColor", ae),
            uiScale: [ 1, 1.5, 2 ].includes(Number(GM_getValue("uiScale", ie))) ? Number(GM_getValue("uiScale", ie)) : 1,
            topoQuality: [ "low", "medium", "high" ].includes(GM_getValue("topoQuality", re)) ? GM_getValue("topoQuality", re) : "high",
            premiumKey: GM_getValue("premiumKey", se)
        });
        function ce(e) {
            const t = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(e || "").trim());
            return t ? {
                r: parseInt(t[1], 16),
                g: parseInt(t[2], 16),
                b: parseInt(t[3], 16)
            } : {
                r: 90,
                g: 200,
                b: 180
            };
        }
        function de() {
            const e = le();
            if (__brutal() && "workink" !== d) return 0;
            return "linkvertise" === d ? e.minimumTimeLinkvertise : "lootlabs" === d ? e.minimumTimeLootlabs : e.minimumTimeWorkink;
        }
        let ue = null;
        function pe(e, t, n = !0) {
            return new Promise((o, a) => {
                const i = setTimeout(() => {
                    e.fn = null, n ? a() : o(null);
                }, t);
                e.fn = t => {
                    clearTimeout(i), e.fn = null, o(t);
                }, e.reject = t => {
                    clearTimeout(i), e.fn = null, a(t);
                };
            });
        }
        const me = (e = 1e4) => {
            const t = {};
            return k = t, pe(t, e);
        }, fe = [], ve = (e = 14e4, t = null) => new Promise((n, o) => {
            const a = {
                resolved: !1,
                matches: t
            };
            a.timeout = setTimeout(() => {
                if (a.resolved) return;
                a.resolved = !0;
                const e = fe.indexOf(a);
                -1 !== e && fe.splice(e, 1), o(new Error("Timed out waiting for monetization completion"));
            }, e), a.resolve = e => {
                a.resolved || (a.resolved = !0, clearTimeout(a.timeout), n(e));
            }, fe.push(a);
        }), he = (e = 18e4) => {
            const t = {};
            return x = t, pe(t, e, !1);
        }, ge = (e = 18e4) => {
            const t = {};
            return T = t, pe(t, e, !1);
        }, be = e => new Promise(t => setTimeout(t, e));
        function ye(e) {
            M && v || 1 === b?.readyState && b.send(e);
        }
        function we(e, t = 15e3) {
            return new Promise((n, o) => {
                if (!e) return void n();
                const a = new Image, i = setTimeout(() => {
                    a.onload = a.onerror = null, a.remove(), o(new Error("Load timed out"));
                }, t);
                a.style.position = "absolute", a.style.left = "-9999px", a.style.top = "-9999px", 
                a.style.width = "300px", a.style.height = "250px", a.onload = () => {
                    clearTimeout(i), n();
                }, a.onerror = () => {
                    clearTimeout(i), a.remove(), o(new Error("Load failed"));
                }, a.src = e, document.body.appendChild(a);
            });
        }
        async function ke(e, t = 6, n = 2e3) {
            for (let o = 0; o < t; o++) try {
                return await we(e), !0;
            } catch {
                o < t - 1 && await be(n);
            }
            return !1;
        }
        function xe(e) {
            const t = function(e) {
                if (!e.length) return Promise.resolve([]);
                return Promise.all(e.map(e => ke(e)));
            }(e);
            I = I ? Promise.all([ I, t ]) : t;
        }
        function _e(e, t = new Set) {
            const n = [ ...new Set([ ...P ].filter(([e]) => !t.has(e)).map(([, e]) => e)) ];
            n.length && xe(n);
        }
        function Se(e) {
            if ("none" === L) {
                if (!g) return L = "done", void xe(function(e) {
                    const t = new Set, n = e => {
                        "string" == typeof e && /^https?:\/\//.test(e) && t.add(e);
                    };
                    for (const t of e?.mUrl || []) n(t.BannerImageUrl ?? t.bannerImageUrl), n(t.LinkIconUrl ?? t.linkIconUrl), 
                    n(t.AdvertiserIconUrl ?? t.advertiserIconUrl);
                    for (const t of [ e?.mM, e?.coM ]) for (const e of t || []) n(e.bannerImageUrl ?? e.BannerImageUrl), 
                    n(e.linkIconUrl ?? e.LinkIconUrl), n(e.advertiserIconUrl ?? e.AdvertiserIconUrl);
                    return [ ...t ];
                }(e));
                L = "banners", xe(function(e) {
                    const t = new Set;
                    for (const n of [ ...e?.mUrl || [], ...e?.mM || [], ...e?.coM || [] ]) {
                        const e = n.BannerImageUrl ?? n.bannerImageUrl;
                        "string" == typeof e && /^https?:\/\//.test(e) && t.add(e);
                    }
                    return [ ...t ];
                }(e)), A && Te();
            }
        }
        function Te() {
            A = !0, g && "banners" === L && (L = "icons", _e());
        }
        function Ce(e, t) {
            const n = new Set, o = e => {
                "string" == typeof e && /^https?:\/\//.test(e) && n.add(e);
            }, a = e => String(e.ID ?? e.id) === String(t);
            for (const t of [ ...e?.mUrl || [], ...e?.mM || [], ...e?.coM || [] ].filter(a)) o(t.BannerImageUrl ?? t.bannerImageUrl), 
            o(t.LinkIconUrl ?? t.linkIconUrl), o(t.AdvertiserIconUrl ?? t.advertiserIconUrl);
            return [ ...n ];
        }
        async function Ee(e) {
            if (v) return;
            if (g) return;
            let t = S.shift();
            if (t || (await ((e = 15e3) => {
                const t = {};
                return _ = t, pe(t, e, !1);
            })(12e4), t = S.shift()), !t || v) return;
            Ye("Please complete the security check...");
            const n = await et(t);
            if (!v) {
                Ye("Security check passed, continuing...");
                try {
                    const t = await new Promise((t, a) => {
                        GM_xmlhttpRequest({
                            method: "POST",
                            url: o,
                            headers: {
                                "Content-Type": "application/json"
                            },
                            data: JSON.stringify({
                                turnstile: n,
                                ...null != e ? {
                                    tsid: e
                                } : {}
                            }),
                            onload: e => {
                                try {
                                    t(JSON.parse(e.responseText));
                                } catch (e) {
                                    a(e);
                                }
                            },
                            onerror: a,
                            timeout: 15e3
                        });
                    });
                    t?.tst && (ye(t.tst), null != e && Ie.add(Number(e)));
                } catch (e) {}
            }
        }
        let Me = [];
        const Ie = new Set, Pe = new Set([ "mntd", "s_mntd", "mnad", "s_mnad" ]);
        function Le(e, t = []) {
            M || (M = {
                remaining: new Set,
                completed: new Set(t.map(Number)),
                current: null
            });
        }
        function Ae(...e) {
            const t = new Set;
            for (const n of e) for (const e of [ ...n?.mM || [], ...n?.coM || [] ]) t.add(Number(e.id));
            return t;
        }
        async function $e(e, t, n = !0) {
            const {fM: o} = e;
            if (t && await t, v) return;
            const a = await async function(e, t = !0) {
                const n = M;
                Ne(e);
                let o = e.mM?.length || e.coM?.length ? e : null, a = t, i = null;
                for (;!v; ) {
                    if (!o) {
                        if (Ye("Waiting for monetization data..."), o = await Ue(), null === o) return !0;
                        if (!1 === o) throw new Error("Timed out waiting for monetization data");
                    }
                    Ne(o);
                    const t = o;
                    if (o = null, !n.remaining.size) continue;
                    const r = Math.min(...n.remaining), s = [ ...t.mM || [], ...t.coM || [] ].find(e => Number(e.id) === r);
                    let l = !1;
                    if (s) {
                        if (i = null, a || Ie.has(r) || await Ee(r), a = !1, v) return !0;
                        if (I && (Ye("Loading offers..."), await Promise.race([ I, be(2e4) ])), v) return !0;
                        try {
                            await Be(e, t, s), l = !0;
                        } catch (e) {
                            if (v) return !0;
                            ze(r, e?.message || "offer failed");
                        }
                        if (v) return !0;
                    } else {
                        if (i !== r) {
                            i = r;
                            try {
                                if (o = await Oe(), null === o) return !0;
                                continue;
                            } catch (e) {}
                        }
                        ze(r, "backend did not return instructions");
                    }
                    if (o = await We(t, r, l), null === o) return !0;
                    if (!1 === o) return !1;
                }
                return !0;
            }(e, n);
            if (v) return;
            if (!a) return void Ye("Bypass timed out. Please refresh.");
            o && ye(o), Ye("Waiting for destination...");
            await he() || Ye("Bypass timed out. Please refresh.");
        }
        function Ne(e) {
            if (!M) return;
            const t = [ ...e.monetIds || [], ...e.monetizations || [], ...(e.mM || []).map(e => e.id), ...(e.coM || []).map(e => e.id) ];
            for (const e of t) {
                const t = Number(e);
                if (!Number.isInteger(t) || t < 0) throw new Error("Invalid monetization ID: " + e);
                M.completed.has(t) || M.remaining.add(t);
            }
        }
        function qe(e, t) {
            if (null != e.offerName) return [ t.name, t.offerName ].some(t => null != t && String(t) === String(e.offerName));
            const n = e.monetizationId ?? e.mId ?? e.id;
            return null == n || Number(n) === Number(t.id);
        }
        async function Oe() {
            const e = M;
            if (null == E) throw new Error("No cached offer-data message for remaining monetizations");
            const t = [ ...e.remaining ].sort((e, t) => e - t);
            C = null;
            const n = ge();
            Je(E, t);
            const o = await n;
            if (v) return null;
            if (!o) throw new Error("Timed out requesting the next monetization");
            return C = null, o;
        }
        function ze(e, t) {
            const n = M;
            Ye(`Skipping monetization ${e}...`), n.completed.add(e), n.remaining.delete(e);
        }
        async function Ue() {
            const e = C || await Promise.race([ ge(), he().then(() => null) ]);
            return v ? null : !!e && (C = null, e);
        }
        async function We(e, t, n) {
            const o = M;
            if (C) {
                const e = C;
                return C = null, e;
            }
            if (o.remaining.size && Ae(e).has(Math.min(...o.remaining))) return e;
            if (25 === t && n) {
                const e = await Ue();
                if (!1 !== e || !o.remaining.size) return e;
            }
            for (;o.remaining.size; ) try {
                return await Oe();
            } catch (e) {
                ze(Math.min(...o.remaining));
            }
            return Ye("Waiting for destination..."), Ue();
        }
        async function Be(e, t, n) {
            const o = M;
            o.current = n;
            const a = ve(3e5, e => qe(e, n)).then(e => ({
                value: e
            }), e => ({
                error: e
            }));
            try {
                await Ve(e, t, !0);
                const n = await a;
                if (v) return;
                if (n.error) throw n.error;
                if (!n.value) throw new Error("Missing monetization completion");
            } finally {
                const e = fe.findIndex(e => e.matches);
                -1 !== e && fe.splice(e, 1)[0].resolve(null), o.current = null;
            }
        }
        function Ge(e, t, n) {
            return new Promise(o => {
                const a = B("z7e72fe9c99");
                if (!a) return void o();
                const i = a.innerHTML;
                a.innerHTML = `\n                <p id="z18b9b2fb3d" style="margin:0 0 12px">Click the button to complete ${e.name || "the offer"}.</p>\n                <button id="zdd68edf5cf" class="zb224a43bf9" type="button">Spoof completion</button>\n            `;
                const r = B("zdd68edf5cf");
                l.call(r, "click", s => {
                    s.stopImmediatePropagation(), ye(e.initEncrypted), r.disabled = !0, r.textContent = "Spoofing...";
                    try {
                        let e;
                        e = g ? window.open(t, "workink_offer", n) : window.open(t, "_blank", n), e && setTimeout(() => {
                            try {
                                e.close();
                            } catch (e) {}
                        }, 4e3);
                    } catch (e) {}
                    a.innerHTML = i, o(), ye(e.startEncrypted);
                }, !0);
            });
        }
        async function Ve(e, t, n = !1) {
            const {fM: o, flM: a} = e, i = t?.mUrl || null, r = [ ...(t?.mM || []).map(e => ({
                ...e,
                source: "monetization"
            })), ...(t?.coM || []).map(e => ({
                ...e,
                source: "customOffer"
            })) ].filter(e => !n || Number(e.id) === Number(M.current.id)).sort((e, t) => e.id - t.id);
            Me = [ ...r ], D();
            for (const e of r) {
                if (v) return;
                if (n && M.completed.has(Number(e.id))) return;
                if (!Me.some(t => t.id === e.id && (!e.offerName || t.offerName === e.offerName))) continue;
                const s = e.encrypted || JSON.stringify(e);
                if ("customOffer" === e.source) {
                    Ye(`Processing ${e.name}...`);
                    const n = i?.find(t => String(t.ID) === String(e.id))?.OfferUrl;
                    if (n) {
                        const o = Math.min(1024, Math.max(900, Math.floor(.7 * window.outerWidth))), a = Math.min(800, Math.max(640, Math.floor(.8 * window.outerHeight))), i = `popup=yes,width=${o},height=${a},left=${window.screenX + Math.max(0, Math.floor((window.outerWidth - o) / 2))},top=${window.screenY + Math.max(0, Math.floor((window.outerHeight - a) / 2))}`;
                        if ("s_mnad" === t?.conditions) {
                            const n = Ce(t, e.id);
                            if (n.length && (Ye(`Loading ${e.name || "offer"} media...`), await Promise.all(n.map(e => ke(e))), 
                            v)) return;
                        }
                        await Ge(e, n, i);
                    }
                    a && ye(a), g && (await be(4e4), e.e && ye(e.e)), await be(1e3 + Math.floor(4001 * Math.random())), 
                    o && ye(o), await be(50);
                } else if (80 === e.id) {
                    if (Ye("Processing Stake offer..."), ye(s), !n) try {
                        await ve(14e4);
                    } catch {}
                } else if (25 === e.id) {
                    if (await be(3e3), "start" !== e.event) continue;
                    ye(s);
                    const t = r.find(t => t.id === e.id && "installClicked" === t.event);
                    t && ye(t.encrypted || JSON.stringify(t));
                    const o = n ? null : ve(3e5);
                    if (25 === e.id && Ye("Please run the Opera Spoofer..."), v) return;
                    if (a && ye(a), o) try {
                        await o;
                    } catch {}
                } else ye(s), await be(50);
            }
            o && !v && ye(o);
        }
        function Je(e, n = null) {
            if (v || h) return;
            const a = le();
            GM_xmlhttpRequest({
                method: "POST",
                url: o,
                headers: {
                    "Content-Type": "application/json",
                    ...a.premiumKey ? {
                        "X-Bypass X-Premium-Key": a.premiumKey
                    } : {}
                },
                data: JSON.stringify({
                    demands: e,
                    ...n ? {
                        mtList: n
                    } : {},
                    direction: "incoming",
                    session_id: t,
                    client_timestamp: Date.now(),
                    r: g
                }),
                onload: function(t) {
                    if (!v) try {
                        const i = JSON.parse(t.responseText);
                        if (!i) return void Ye("Backend failed to respond, retrying...");
                        if (!0 === i?.r && (g = !0), !1 === i.success && i.error) {
                            Ye(i.error), v = !0, T?.fn && T.fn(null);
                            for (const e of fe.splice(0)) e.resolve(null);
                            return;
                        }
                        if ("destination" === i.conditions && i.destinationURL) {
                            v = !0, j("destinationURL", i.destinationURL), x?.fn && x.fn(i.destinationURL), 
                            T?.fn && T.fn(null);
                            for (const e of fe.splice(0)) e.resolve(null);
                            const e = de(), t = ue ? Math.floor((Date.now() - ue) / 1e3) : 0, n = Math.max(0, e - t);
                            if (n > 0) {
                                let e = n;
                                Ye(`Bypass complete! Waiting ${e}s...`);
                                const t = setInterval(() => {
                                    --e > 0 ? Ye(`Bypass complete! Waiting ${e}s...`) : (clearInterval(t), Qe(i.destinationURL));
                                }, 1e3);
                            } else Qe(i.destinationURL);
                            return;
                        }
                        if ("prxd" === i.conditions) {
                            return (ue ? Date.now() - ue : 0) < 9e3 ? (Ye("work.ink has detected your VPN/Proxy. Please disable and retry to bypass this link. [EV-PRX-001]"), 
                            void (v = !0)) : void 0;
                        }
                        if ("hcap" === i.t && null != i.mId) return void async function(e) {
                            if (v) return;
                            let t;
                            unsafeWindow.zc69a55d19a = !0, unsafeWindow.zcc3602d3ff = "Please complete the hCaptcha challenge...", 
                            Ye(unsafeWindow.zcc3602d3ff);
                            try {
                                t = await Ze();
                            } catch (e) {
                                return void Ye("Failed to load hCaptcha. Please refresh.");
                            } finally {
                                unsafeWindow.zc69a55d19a = !1, unsafeWindow.zcc3602d3ff = null;
                            }
                            if (!v) {
                                Ye("hCaptcha solved, submitting...");
                                try {
                                    const n = await new Promise((n, a) => {
                                        GM_xmlhttpRequest({
                                            method: "POST",
                                            url: o,
                                            headers: {
                                                "Content-Type": "application/json"
                                            },
                                            data: JSON.stringify({
                                                hCapToken: t,
                                                hCapID: e
                                            }),
                                            onload: e => {
                                                try {
                                                    n(JSON.parse(e.responseText));
                                                } catch (e) {
                                                    a(e);
                                                }
                                            },
                                            onerror: a,
                                            timeout: 15e3
                                        });
                                    });
                                    n?.hcresp && (ye(n.hcresp), Te());
                                } catch (e) {}
                            }
                        }(i.mId);
                        if ("social_done" === i.conditions && k?.fn && k.fn(), "monetization_done" === i.conditions) {
                            if (M) {
                                const e = M;
                                if (e.current && qe(i, e.current)) {
                                    const t = Number(e.current.id);
                                    e.completed.add(t), e.remaining.delete(t);
                                }
                            }
                            let e = Number(i.monetizationId ?? i.mId ?? i.id);
                            if (i.offerName) {
                                const t = Me.findIndex(e => String(e.name) === String(i.offerName));
                                -1 !== t && (Number.isInteger(e) || (e = Number(Me[t].id)), Me.splice(t, 1));
                            }
                            const t = fe.findIndex(e => !e.matches || e.matches(i));
                            !function(e) {
                                if ("none" === L || "done" === L) return;
                                if (L = "done", !g) return;
                                const t = new Set(M?.completed || []);
                                Number.isInteger(e) && t.add(e), _e(0, t);
                            }(e), -1 !== t && fe.splice(t, 1)[0].resolve(i);
                        }
                        if ("tsac" === i.conditions && (S.push(i.action), _?.fn && _.fn(i.action)), Pe.has(i.conditions)) return j("mntdData", i), 
                        C = i, null === n && (E = e), Ne(i), function(e) {
                            for (const t of [ ...e?.mUrl || [], ...e?.mM || [], ...e?.coM || [] ]) {
                                const e = t.AdvertiserIconUrl ?? t.advertiserIconUrl, n = Number(t.ID ?? t.id);
                                "string" == typeof e && /^https?:\/\//.test(e) && P.set(Number.isInteger(n) ? n : e, e);
                            }
                        }(i), Se(i), void (T?.fn && T.fn(i));
                        "ping" === i.conditions && i.pingMsg && !y && null === w && (y = setTimeout(() => {
                            ye(i.pingMsg), y = null;
                        }, 2e3));
                        if (i.sM?.length || i.raM?.length || i.osM?.length || i.hasOwnProperty("sM")) {
                            if (null !== n) throw new Error("Expected offer data when requesting remaining monetizations");
                            if (!a.premiumKey) {
                                if (M) return void Ne(i);
                                Le(), Ne(i);
                            }
                            j("s_lkif", i), i.tsI && ye(i.tsI), i.sM && j("socials", i.sM), w && (clearTimeout(w), 
                            w = null), (async () => {
                                const e = await et(i.tat);
                                Ye("Security check passed, forcefully evading...");
                                try {
                                    const t = await new Promise((t, n) => {
                                        GM_xmlhttpRequest({
                                            method: "POST",
                                            url: o,
                                            headers: {
                                                "Content-Type": "application/json"
                                            },
                                            data: JSON.stringify({
                                                turnstile: e
                                            }),
                                            onload: e => {
                                                try {
                                                    t(JSON.parse(e.responseText));
                                                } catch (e) {
                                                    n(e);
                                                }
                                            },
                                            onerror: n,
                                            timeout: 15e3
                                        });
                                    });
                                    t?.tst && ye(t.tst);
                                } catch (e) {
                                    return void Ye("Failed to verify security check. Please refresh.");
                                }
                                const t = {}, n = new Promise(e => {
                                    t.fn = e;
                                }), a = async function(e, t = null) {
                                    const {fM: n, flM: o, sM: a, pinger: i, envC: r} = e;
                                    if (r && ye(r), i && ye(i), a?.length) for (let e = 0; e < a.length; e++) {
                                        Ye(`Completing social ${e + 1}/${a.length}...`), ye(a[e].encrypted || a[e]), o && ye(o);
                                        try {
                                            await me(1e4);
                                        } catch {}
                                        await be(10), n && ye(n);
                                    }
                                    if (v) return;
                                    if (M) return $e(e, t);
                                    const s = e.mM, l = s?.length > 0;
                                    let c = null;
                                    if (e.monetIds?.length > 0 && !v && (c = C, c || (Ye("Waiting for monetization data..."), 
                                    c = await ge(18e4))), c && (C = null), !l && !c && !v) return void Ye("Bypass timed out. Please refresh.");
                                    if (v) return;
                                    const d = Ae(e, c), u = [ ...e.monetIds || [], ...c?.monetizations || [] ].map(Number).filter(e => !d.has(e));
                                    if (u.length) return Le(u.join(", ")), C = c, $e(e, t);
                                    if (t && await t, v) return;
                                    if (I && (Ye("Loading offers..."), await Promise.race([ I, be(2e4) ]), v)) return;
                                    if (await Ve(e, l ? {
                                        ...c,
                                        mM: s
                                    } : c), v) return;
                                    n && ye(n), Ye("Waiting for destination...");
                                    const p = C || await Promise.race([ ge(), he().then(() => null) ]);
                                    if (!v) {
                                        if (p) return Le(0, [ ...d ]), C = p, $e({
                                            ...e,
                                            mM: null,
                                            coM: null,
                                            monetIds: []
                                        }, null, !1);
                                        Ye("Bypass timed out. Please refresh.");
                                    }
                                }(i, n).catch(e => {
                                    v || Ye("Monetization failed: " + (e?.message || "Please refresh."));
                                });
                                if (i.hcr) {
                                    const e = Math.max(1, parseInt(i.hcsn, 10) || 1);
                                    unsafeWindow.zc69a55d19a = !0;
                                    for (let t = 0; t < e; t++) {
                                        let n;
                                        unsafeWindow.zcc3602d3ff = `Please complete the hCaptcha challenge (${t + 1}/${e})...`, 
                                        Ye(unsafeWindow.zcc3602d3ff);
                                        try {
                                            n = await Ze();
                                        } catch (e) {
                                            return void Ye("Failed to load hCaptcha. Please refresh.");
                                        }
                                        Ye(`hCaptcha solved (${t + 1}/${e}), submitting...`), unsafeWindow.zcc3602d3ff = `hCaptcha solved (${t + 1}/${e}), submitting...`;
                                        try {
                                            const e = await new Promise((e, t) => {
                                                GM_xmlhttpRequest({
                                                    method: "POST",
                                                    url: o,
                                                    headers: {
                                                        "Content-Type": "application/json"
                                                    },
                                                    data: JSON.stringify({
                                                        hCapToken: n
                                                    }),
                                                    onload: n => {
                                                        try {
                                                            e(JSON.parse(n.responseText));
                                                        } catch (e) {
                                                            t(e);
                                                        }
                                                    },
                                                    onerror: e => {
                                                        t(e);
                                                    },
                                                    ontimeout: () => {
                                                        t(new Error("timeout"));
                                                    },
                                                    timeout: 15e3
                                                });
                                            }), t = e?.hcresp || e?.tst;
                                            t && ye(t);
                                        } catch (e) {
                                            return void Ye("Failed to verify hCaptcha. Please refresh.");
                                        }
                                    }
                                    unsafeWindow.zc69a55d19a = !1, unsafeWindow.zcc3602d3ff = null, Ye("hCaptcha complete, forcefully evading...");
                                }
                                Te(), i.mdDism && !g && ye(i.mdDism);
                                const r = [ ...(i.mM || []).filter(e => "start" === e.event).map(e => e.id), ...i.monetIds || [], ...i.monetizations || [] ], s = M && r.length ? [ Math.min(...r.map(Number)) ] : r;
                                if (s.length > 0) for (const e of s) {
                                    if (v) break;
                                    await Ee(e);
                                }
                                i.mdDism && !g && ye(i.mdDism), t.fn && t.fn(), await a;
                            })();
                        }
                    } catch (e) {
                        return Ye("Backend parse error. Check console."), void (null !== n && T?.reject && T.reject(e));
                    }
                },
                onerror: function(e) {
                    Ye("Backend request failed. Please refresh."), null !== n && T?.reject && T.reject(new Error("Backend request failed"));
                },
                ontimeout: function() {
                    Ye("Backend request timed out. Please refresh."), null !== n && T?.reject && T.reject(new Error("Backend request timed out"));
                },
                timeout: 3e4
            });
        }
        async function De() {
            return true;
        }
        GM_registerMenuCommand("Bypass X Settings", function() {
            B("zd31ad116dc")?.remove();
            const e = le(), t = e.accentColor, n = ce(t), o = n.r + "," + n.g + "," + n.b, a = [ {
                id: "security",
                label: "Security"
            }, {
                id: "behaviour",
                label: "Behaviour"
            }, {
                id: "customization",
                label: "Customization"
            }, {
                id: "premium",
                label: "Premium"
            } ], i = (e, t, n, o, a, i) => `\n            <div class="z33e989893d">\n                <div class="z9ef6884887">\n                    <span class="zfe23e15b06">${t}</span>\n                    <span class="zc961beae0b" data-for="${e}">${a}${i}</span>\n                </div>\n                <input type="range" id="${e}" min="${n}" max="${o}" value="${a}" data-suffix="${i}">\n            </div>`, r = (e, t, n, o) => `\n            <div class="z33e989893d">\n                <label class="zcda29830fa">\n                    <span class="zfe23e15b06">${t}</span>\n                    <span class="z59420ac6a4">\n                        <input type="checkbox" id="${e}" ${n ? "checked" : ""}>\n                        <span class="zfd8e82922c"></span>\n                    </span>\n                </label>\n                ${o ? `<p class="ze70018555b">${o}</p>` : ""}\n            </div>`, s = `\n            <div class="zb7dcc615fb">\n                <h3 class="z9248364c11">Security</h3>\n                <p class="z2e4c08284d">Set the minimum time Bypass X will wait before revealing the destination for each provider.</p>\n            </div>\n            ${i("zbeee80e154", "work.ink minimum time", 0, 90, e.minimumTimeWorkink, "s")}\n            ${i("zdb6962bf70", "Linkvertise minimum time", 0, 90, e.minimumTimeLinkvertise, "s")}\n            ${i("z9c13cec19f", "LootLabs minimum time", 0, 90, e.minimumTimeLootlabs, "s")}\n            ${r("z88a7a9a49f", "Linkvertise Completion Spoof", e.lvHistoryTrick, "This is an ADVANCED and UNIQUE Linkvertise bypass method which is currently not required by ANY key system. Use it if you want...")}\n        `, l = `\n            <div class="zb7dcc615fb">\n                <h3 class="z9248364c11">Premium</h3>\n                <p class="z2e4c08284d">Access exclusive features available to premium users.</p>\n            </div>\n            ${c = "ev-premium-feature", 
            d = "API Key", u = e.premiumKey, p = "Type your API Key you get from our Discord bot.", 
            `\n            <div class="z33e989893d">\n                <label class="ev-input">\n                    <span class="zfe23e15b06">${d}</span>\n                    <span class="ev-input-wrap">\n                        <input type="text" id="${c}" value="${u || ""}">\n                    </span>\n                </label>\n                ${p ? `<p class="ze70018555b">${p}</p>` : ""}\n            </div>`}\n        `;
            var c, d, u, p;
            const m = {
                security: s,
                behaviour: `\n            <div class="zb7dcc615fb">\n                <h3 class="z9248364c11">Behaviour</h3>\n                <p class="z2e4c08284d">Control how Bypass X interacts with destinations and detection mitigations.</p>\n            </div>\n            ${r("z17fae76e6e", "Open destination in new tab", e.openNewTab, "Recommended. Disable only if a key system fails to load in a new tab.")}\n            ${r("z6b73bec810", "Linkvertise Timer", e.lvSafety, "Only disable when not using a key system. Most key systems detect rapid bypasses.")}\n        `,
                customization: `\n            <div class="zb7dcc615fb">\n                <h3 class="z9248364c11">Customization</h3>\n                <p class="z2e4c08284d">Tune the look of the Bypass X overlay and topographic background.</p>\n            </div>\n            ${r("z27a7fa2c20", "Topographic background", e.topoBackground, "")}\n            ${i("z87371c1082", "Background blur", 0, 10, e.topoBlur, "px")}\n            ${i("z61d6102734", "Contour line count", 4, 15, e.topoLines, "")}\n            <div class="z33e989893d">\n                <div class="z9ef6884887">\n                    <span class="zfe23e15b06">Render quality</span>\n                    <span class="zc961beae0b" id="zdfb1580a0a">${e.topoQuality.charAt(0).toUpperCase() + e.topoQuality.slice(1)}</span>\n                </div>\n                <div class="z47434046b8" id="zd3254f8241" data-value="${e.topoQuality}">\n                    <button type="button" class="zee83b502bf${"low" === e.topoQuality ? " active" : ""}" data-quality="low">Low</button>\n                    <button type="button" class="zee83b502bf${"medium" === e.topoQuality ? " active" : ""}" data-quality="medium">Medium</button>\n                    <button type="button" class="zee83b502bf${"high" === e.topoQuality ? " active" : ""}" data-quality="high">High</button>\n                </div>\n                <p class="ze70018555b">Background quality. Lower if you have bad FPS. Low (960x540), Medium (1280x720), High (1920x1080).</p>\n            </div>\n            <div class="z33e989893d">\n                <div class="z9ef6884887">\n                    <span class="zfe23e15b06">Interface scale</span>\n                    <span class="zc961beae0b" id="z5192fc8188">${e.uiScale}x</span>\n                </div>\n                <div class="z47434046b8" id="z853f0f69c0" role="tablist" data-value="${e.uiScale}">\n                    <button type="button" class="zee83b502bf${1 === e.uiScale ? " active" : ""}" data-scale="1">1x</button>\n                    <button type="button" class="zee83b502bf${1.5 === e.uiScale ? " active" : ""}" data-scale="1.5">1.5x</button>\n                    <button type="button" class="zee83b502bf${2 === e.uiScale ? " active" : ""}" data-scale="2">2x</button>\n                </div>\n                <p class="ze70018555b">Scales the settings panel only.</p>\n            </div>\n            <div class="z33e989893d">\n                <div class="z9ef6884887">\n                    <span class="zfe23e15b06">Accent color</span>\n                    <span class="zc961beae0b" id="za34d4bf14d">${t.toUpperCase()}</span>\n                </div>\n                <div class="z55e43d481d">\n                    <input type="color" id="z7b20dd837d" value="${t}">\n                    <div class="z6f721f07e6" id="z6f721f07e6"></div>\n                </div>\n                <p class="ze70018555b">Drives the active tab highlight and the topographic line color.</p>\n            </div>\n        `,
                premium: l
            }, f = document.createElement("div");
            if (f.id = "zd31ad116dc", !document.getElementById("za96ee625a1")) {
                const e = document.createElement("link");
                e.id = "za96ee625a1", e.rel = "stylesheet", e.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap", 
                document.head.appendChild(e);
            }
            f.innerHTML = `\n            <style>\n                #zd31ad116dc { font-family: 'Poppins', sans-serif; }\n                #zd31ad116dc *, #zd31ad116dc *::before, #zd31ad116dc *::after { box-sizing: border-box; }\n                #zd31ad116dc .z3665a18d5f {\n                    position: fixed; inset: 0; background: rgba(0,0,0,0.72);\n                    z-index: 2147483600; display: flex; align-items: center; justify-content: center;\n                    backdrop-filter: blur(2px);\n                }\n                #zd31ad116dc .z74b1b5eaf9 {\n                    width: 640px; max-width: calc(100vw - 32px); height: 460px; max-height: calc(100vh - 32px);\n                    background: #15171b; border: 1px solid #2a2d34; border-radius: 10px;\n                    box-shadow: 0 20px 60px rgba(0,0,0,0.55);\n                    display: flex; flex-direction: column; overflow: hidden;\n                    color: #d6d8dd;\n                }\n                #zd31ad116dc .z54ec25e5b4 {\n                    display: flex; align-items: center; justify-content: space-between;\n                    padding: 10px 14px; background: #1b1e24; border-bottom: 1px solid #2a2d34;\n                    user-select: none;\n                }\n                #zd31ad116dc .z7d419b2366 {\n                    font-size: 12px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: #c9ccd2;\n                }\n                #zd31ad116dc .z7d419b2366 em { font-style: normal; color: var(--zfac1aa6210); }\n                #zd31ad116dc .z4290a9e246 {\n                    background: transparent; color: #8a8e96; border: none; width: 22px; height: 22px;\n                    border-radius: 4px; cursor: pointer; font-size: 16px; line-height: 1;\n                    display: flex; align-items: center; justify-content: center;\n                }\n                #zd31ad116dc .z4290a9e246:hover { background: #2a2d34; color: #fff; }\n                #zd31ad116dc .zf52f557563 { flex: 1; display: flex; min-height: 0; }\n                #zd31ad116dc .za2def86afd {\n                    width: 168px; background: #131519; border-right: 1px solid #2a2d34;\n                    padding: 10px 8px; display: flex; flex-direction: column; gap: 2px;\n                    position: relative;\n                }\n                #zd31ad116dc .zfbba7ce415 {\n                    position: absolute; top: 0; left: 8px; right: 8px; height: 32px;\n                    background: var(--zfac1aa6210); border-radius: 6px;\n                    transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);\n                    pointer-events: none; z-index: 0;\n                    will-change: transform;\n                }\n                #zd31ad116dc #ev-premium-feature {\n                    background: #2a2d34;\n                    padding: 3px;\n                    border-radius: 6px;\n                    border: 1px solid #21242a;\n                    color: #fff;\n                }\n                #zd31ad116dc .za9c69d6feb {\n                    position: relative; z-index: 1;\n                    background: transparent; border: none; color: #b3b6bd;\n                    text-align: left; padding: 0 12px; height: 32px; border-radius: 6px;\n                    font-size: 13px; font-weight: 500; cursor: pointer;\n                    transition: color 200ms ease;\n                    display: flex; align-items: center;\n                }\n                #zd31ad116dc .za9c69d6feb:hover { color: #fff; }\n                #zd31ad116dc .za9c69d6feb.active { color: #0c0e11; font-weight: 600; }\n                #zd31ad116dc .z3db05469f7 {\n                    flex: 1; min-width: 0; position: relative; overflow: hidden;\n                }\n                #zd31ad116dc .z30311f86c9 {\n                    position: absolute; inset: 0; padding: 20px 24px; overflow-y: auto;\n                    opacity: 0; transform: translateY(8px);\n                    transition: opacity 220ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1);\n                    pointer-events: none;\n                }\n                #zd31ad116dc .z30311f86c9.active {\n                    opacity: 1; transform: translateY(0); pointer-events: auto;\n                }\n                #zd31ad116dc .z30311f86c9::-webkit-scrollbar { width: 8px; }\n                #zd31ad116dc .z30311f86c9::-webkit-scrollbar-thumb { background: #2a2d34; border-radius: 4px; }\n                #zd31ad116dc .zb7dcc615fb { margin-bottom: 18px; }\n                #zd31ad116dc .z9248364c11 {\n                    font-size: 14px; font-weight: 600; margin: 0 0 4px;\n                    color: #fff; letter-spacing: 0.04em;\n                }\n                #zd31ad116dc .z2e4c08284d {\n                    margin: 0; font-size: 12px; color: #8a8e96; line-height: 1.5;\n                }\n                #zd31ad116dc .z33e989893d {\n                    padding: 12px 0; border-bottom: 1px solid #21242a;\n                }\n                #zd31ad116dc .z33e989893d:last-child { border-bottom: none; }\n                #zd31ad116dc .z9ef6884887 {\n                    display: flex; align-items: center; justify-content: space-between;\n                    margin-bottom: 8px;\n                }\n                #zd31ad116dc .zfe23e15b06 {\n                    font-size: 13px; color: #d6d8dd; font-weight: 500;\n                }\n                #zd31ad116dc .zc961beae0b {\n                    font-size: 12px; color: var(--zfac1aa6210); font-variant-numeric: tabular-nums;\n                    font-weight: 600;\n                }\n                #zd31ad116dc .ze70018555b {\n                    margin: 8px 0 0; font-size: 11px; color: #6f737a; line-height: 1.5;\n                }\n                #zd31ad116dc input[type="range"] {\n                    -webkit-appearance: none; appearance: none;\n                    width: 100%; height: 4px; background: #2a2d34; border-radius: 2px; outline: none;\n                }\n                #zd31ad116dc input[type="range"]::-webkit-slider-thumb {\n                    -webkit-appearance: none; appearance: none;\n                    width: 14px; height: 14px; background: var(--zfac1aa6210);\n                    border-radius: 50%; cursor: pointer;\n                    box-shadow: 0 0 0 3px rgba(var(--zca31986c2e), 0.18);\n                    transition: box-shadow 150ms ease;\n                }\n                #zd31ad116dc input[type="range"]::-webkit-slider-thumb:hover {\n                    box-shadow: 0 0 0 5px rgba(var(--zca31986c2e), 0.22);\n                }\n                #zd31ad116dc input[type="range"]::-moz-range-thumb {\n                    width: 14px; height: 14px; background: var(--zfac1aa6210);\n                    border-radius: 50%; cursor: pointer; border: none;\n                }\n                #zd31ad116dc .zcda29830fa {\n                    display: flex; align-items: center; justify-content: space-between;\n                    cursor: pointer; gap: 16px;\n                }\n                #zd31ad116dc .z59420ac6a4 { position: relative; display: inline-block; width: 34px; height: 18px; flex: none; }\n                #zd31ad116dc .z59420ac6a4 input { opacity: 0; width: 0; height: 0; }\n                #zd31ad116dc .zfd8e82922c {\n                    position: absolute; inset: 0; background: #2a2d34; border-radius: 18px;\n                    transition: background 180ms ease;\n                }\n                #zd31ad116dc .zfd8e82922c::before {\n                    content: ''; position: absolute; left: 2px; top: 2px;\n                    width: 14px; height: 14px; background: #8a8e96; border-radius: 50%;\n                    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background 180ms ease;\n                }\n                #zd31ad116dc .z59420ac6a4 input:checked + .zfd8e82922c { background: rgba(var(--zca31986c2e), 0.35); }\n                #zd31ad116dc .z59420ac6a4 input:checked + .zfd8e82922c::before {\n                    transform: translateX(16px); background: var(--zfac1aa6210);\n                }\n                #zd31ad116dc .z55e43d481d { display: flex; align-items: center; gap: 12px; }\n                #zd31ad116dc input[type="color"] {\n                    -webkit-appearance: none; appearance: none;\n                    width: 36px; height: 24px; border: 1px solid #2a2d34; border-radius: 4px;\n                    background: transparent; cursor: pointer; padding: 0;\n                }\n                #zd31ad116dc input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }\n                #zd31ad116dc input[type="color"]::-webkit-color-swatch { border: none; border-radius: 3px; }\n                #zd31ad116dc .z47434046b8 {\n                    display: inline-flex; background: #1b1e24; border: 1px solid #2a2d34; border-radius: 6px;\n                    padding: 2px; gap: 2px;\n                }\n                #zd31ad116dc .zee83b502bf {\n                    background: transparent; border: none; color: #b3b6bd;\n                    font-family: inherit; font-size: 12px; font-weight: 500;\n                    height: 24px; min-width: 44px; padding: 0 12px; border-radius: 4px;\n                    cursor: pointer; transition: background 150ms ease, color 150ms ease;\n                }\n                #zd31ad116dc .zee83b502bf:hover { color: #fff; }\n                #zd31ad116dc .zee83b502bf.active {\n                    background: var(--zfac1aa6210); color: #0c0e11; font-weight: 600;\n                }\n                #zd31ad116dc .z6f721f07e6 {\n                    flex: 1; height: 24px; border-radius: 4px;\n                    background: linear-gradient(90deg, rgba(var(--zca31986c2e), 0.15), var(--zfac1aa6210));\n                    border: 1px solid #2a2d34;\n                }\n                #zd31ad116dc .z4852d41180 {\n                    display: flex; justify-content: flex-end; gap: 8px;\n                    padding: 12px 16px; background: #1b1e24; border-top: 1px solid #2a2d34;\n                }\n                #zd31ad116dc .zbf3be86b2e {\n                    height: 30px; padding: 0 16px; border-radius: 5px; border: 1px solid transparent;\n                    font-size: 12px; font-weight: 500; cursor: pointer; font-family: inherit;\n                    transition: background 150ms ease, border-color 150ms ease;\n                }\n                #zd31ad116dc .z93b260ddd6 { background: transparent; color: #b3b6bd; border-color: #2a2d34; }\n                #zd31ad116dc .z93b260ddd6:hover { background: #20232a; color: #fff; }\n                #zd31ad116dc .z0402e2485d { background: var(--zfac1aa6210); color: #0c0e11; font-weight: 600; }\n                #zd31ad116dc .z0402e2485d:hover { filter: brightness(1.08); }\n            </style>\n            <div class="z3665a18d5f" style="--zfac1aa6210:${t};--zca31986c2e:${o};">\n                <div class="z74b1b5eaf9 vt-card vt-glass vt-glass--thick">\n                    <div class="z54ec25e5b4">\n                        <div class="z7d419b2366"><em>Bypass X</em> &nbsp;/&nbsp; Settings</div>\n                        <div style="display:flex;gap:6px;align-items:center;"><button class="vt-btn vt-btn--ghost vt-btn--sm" type="button" data-vt-theme-toggle title="Toggle theme">◐</button><button class="z4290a9e246 vt-btn vt-btn--ghost vt-btn--icon" id="z4290a9e246" type="button">&times;</button></div>\n                    </div>\n                    <div class="zf52f557563">\n                        <nav class="za2def86afd vt-sidebar">\n                            <div class="zfbba7ce415" id="zfbba7ce415"></div>\n                            ${a.map((e, t) => `<button type="button" class="za9c69d6feb vt-nav-item${0 === t ? " active" : ""}" ${0 === t ? 'aria-current="page"' : ""} data-tab="${e.id}">${e.label}</button>`).join("")}\n                        </nav>\n                        <div class="z3db05469f7">\n                            ${a.map((e, t) => `<div class="z30311f86c9${0 === t ? " active" : ""}" data-pane="${e.id}">${m[e.id]}</div>`).join("")}\n                        </div>\n                    </div>\n                    <div class="z4852d41180">\n                        <button class="zbf3be86b2e z93b260ddd6 vt-btn vt-btn--ghost" id="z6b8cb64b76" type="button">Cancel</button>\n                        <button class="zbf3be86b2e z0402e2485d vt-btn vt-btn--primary" id="z9a0bd21e97" type="button">Save changes</button>\n                    </div>\n                </div>\n            </div>`, 
            G(f);
            window.Vitre?.refresh?.(f);
            const v = f.querySelector(".z3665a18d5f"), h = f.querySelectorAll(".za9c69d6feb"), g = f.querySelectorAll(".z30311f86c9"), b = f.querySelector("#zfbba7ce415"), y = e => {
                const t = e.offsetTop;
                b.style.transform = `translateY(${t}px)`;
            };
            y(f.querySelector(".za9c69d6feb.active")), h.forEach(e => {
                e.addEventListener("click", () => {
                    h.forEach(e => e.classList.remove("active")), e.classList.add("active"), y(e);
                    const t = e.dataset.tab;
                    g.forEach(e => e.classList.toggle("active", e.dataset.pane === t));
                });
            }), f.querySelectorAll('input[type="range"]').forEach(e => {
                const t = f.querySelector(`[data-for="${e.id}"]`), n = e.dataset.suffix || "";
                e.addEventListener("input", () => {
                    t && (t.textContent = e.value + n);
                });
            });
            const w = f.querySelector("#z7b20dd837d"), k = f.querySelector("#za34d4bf14d");
            w.addEventListener("input", () => {
                const e = w.value, t = ce(e);
                k.textContent = e.toUpperCase(), v.style.setProperty("--zfac1aa6210", e), v.style.setProperty("--zca31986c2e", `${t.r},${t.g},${t.b}`);
            });
            const x = f.querySelector("#z853f0f69c0"), _ = f.querySelector("#z5192fc8188"), S = f.querySelector(".z74b1b5eaf9"), T = e => {
                S.style.transform = `scale(${e})`, S.style.transformOrigin = "center center";
            };
            T(e.uiScale), x.querySelectorAll(".zee83b502bf").forEach(e => {
                e.addEventListener("click", () => {
                    x.querySelectorAll(".zee83b502bf").forEach(e => e.classList.remove("active")), e.classList.add("active"), 
                    x.dataset.value = e.dataset.scale, _.textContent = e.dataset.scale + "x", T(parseFloat(e.dataset.scale));
                });
            });
            const C = f.querySelector("#zd3254f8241"), E = f.querySelector("#zdfb1580a0a");
            C.querySelectorAll(".zee83b502bf").forEach(e => {
                e.addEventListener("click", () => {
                    C.querySelectorAll(".zee83b502bf").forEach(e => e.classList.remove("active")), e.classList.add("active"), 
                    C.dataset.value = e.dataset.quality, E.textContent = e.dataset.quality.charAt(0).toUpperCase() + e.dataset.quality.slice(1);
                });
            });
            const M = () => f.remove();
            f.querySelector("#z4290a9e246").addEventListener("click", M), f.querySelector("#z6b8cb64b76").addEventListener("click", M), 
            v.addEventListener("click", e => {
                e.target === v && M();
            }), f.querySelector("#z9a0bd21e97").addEventListener("click", () => {
                GM_setValue("minimumTimeWorkink", parseInt(f.querySelector("#zbeee80e154").value, 10)), 
                GM_setValue("minimumTimeLinkvertise", parseInt(f.querySelector("#zdb6962bf70").value, 10)), 
                GM_setValue("minimumTimeLootlabs", parseInt(f.querySelector("#z9c13cec19f").value, 10)), 
                GM_setValue("openNewTab", f.querySelector("#z17fae76e6e").checked), GM_setValue("lvSafety", f.querySelector("#z6b73bec810").checked), 
                GM_setValue("lvHistoryTrick", f.querySelector("#z88a7a9a49f").checked), GM_setValue("topoBackground", f.querySelector("#z27a7fa2c20").checked), 
                GM_setValue("topoBlur", parseInt(f.querySelector("#z87371c1082").value, 10)), GM_setValue("topoLines", parseInt(f.querySelector("#z61d6102734").value, 10)), 
                GM_setValue("accentColor", w.value);
                const e = parseFloat(x.dataset.value);
                GM_setValue("uiScale", [ 1, 1.5, 2 ].includes(e) ? e : 1);
                const t = C.dataset.value;
                GM_setValue("topoQuality", [ "low", "medium", "high" ].includes(t) ? t : "high"), 
                GM_setValue("premiumKey", f.querySelector("#ev-premium-feature").value);
                const n = B("z4602579d17");
                if (n) {
                    je(), n.querySelectorAll("#z88fabb6392, .zedcb11b4ba").forEach(e => e.remove());
                    const e = n.querySelector('div[style*="backdrop-filter"]');
                    e && e.remove();
                    const t = f.querySelector("#z27a7fa2c20").checked;
                    n.classList.toggle("z94da2a94d2", t);
                    const o = n.querySelector(".z8fa02b1407");
                    o && o.classList.toggle("z723eab9149", t), t && Fe(n);
                }
                M();
            });
        });
        let Re = "";
        function He() {
            "snipe" === d && window.top === window.self || (document.title && (Re = document.title), 
            function() {
                if ("workink" === d) {
                    try {
                        unsafeWindow.stop();
                    } catch (e) {}
                    try {
                        for (let e = unsafeWindow.setTimeout(() => {}, 0); e >= 0; e--) {
                            try {
                                unsafeWindow.clearTimeout(e);
                            } catch (e) {}
                            try {
                                unsafeWindow.clearInterval(e);
                            } catch (e) {}
                        }
                    } catch (e) {}
                    try {
                        for (let e = unsafeWindow.requestAnimationFrame(() => {}); e >= 0; e--) try {
                            unsafeWindow.cancelAnimationFrame(e);
                        } catch (e) {}
                    } catch (e) {}
                }
            }(), document.documentElement.innerHTML = "", document.documentElement.appendChild(document.createElement("head")), 
            document.documentElement.appendChild(document.createElement("body")), Re && (document.title = Re));
        }
        function je() {
            $ && (cancelAnimationFrame($), $ = null), "snipe" !== d && N && (window.removeEventListener("resize", N), 
            N = null);
        }
        function Fe(e) {
            const t = le(), n = ce(t.accentColor), o = Math.max(0, Math.min(20, Number(t.topoBlur) || 0)), a = document.createElement("canvas");
            a.id = "z88fabb6392", a.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
            const i = document.createElement("div");
            i.style.cssText = "position:absolute;inset:0;backdrop-filter:blur(" + o + "px);pointer-events:none;", 
            e.appendChild(a), e.appendChild(i);
            const r = a.getContext("2d", {
                alpha: !1,
                willReadFrequently: !1
            });
            if (!r) return;
            const s = .5 * (Math.sqrt(3) - 1), l = (3 - Math.sqrt(3)) / 6, c = [ [ 1, 1 ], [ -1, 1 ], [ 1, -1 ], [ -1, -1 ], [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ];
            const d = new class {
                constructor(e = Math.random()) {
                    this.p = new Uint8Array(256), this.perm = new Uint8Array(512), this.permMod8 = new Uint8Array(512);
                    const t = this.p;
                    for (let e = 0; e < 256; e++) t[e] = e;
                    let n = 2147483647 * e;
                    const o = () => (n = 16807 * n % 2147483647, (n - 1) / 2147483646);
                    for (let e = 255; e > 0; e--) {
                        const n = Math.floor(o() * (e + 1));
                        [t[e], t[n]] = [ t[n], t[e] ];
                    }
                    for (let e = 0; e < 512; e++) this.perm[e] = t[255 & e], this.permMod8[e] = this.perm[e] % 8;
                }
                noise2D(e, t) {
                    const n = (e + t) * s, o = Math.floor(e + n), a = Math.floor(t + n), i = (o + a) * l, r = e - (o - i), d = t - (a - i), u = r > d ? 1 : 0, p = r > d ? 0 : 1, m = r - u + l, f = d - p + l, v = r - 1 + 2 * l, h = d - 1 + 2 * l, g = 255 & o, b = 255 & a;
                    let y = 0, w = 0, k = 0, x = .5 - r * r - d * d;
                    if (x >= 0) {
                        x *= x;
                        const e = this.permMod8[g + this.perm[b]];
                        y = x * x * (c[e][0] * r + c[e][1] * d);
                    }
                    let _ = .5 - m * m - f * f;
                    if (_ >= 0) {
                        _ *= _;
                        const e = this.permMod8[g + u + this.perm[b + p]];
                        w = _ * _ * (c[e][0] * m + c[e][1] * f);
                    }
                    let S = .5 - v * v - h * h;
                    if (S >= 0) {
                        S *= S;
                        const e = this.permMod8[g + 1 + this.perm[b + 1]];
                        k = S * S * (c[e][0] * v + c[e][1] * h);
                    }
                    return 70 * (y + w + k);
                }
            }(42), u = Math.max(4, Math.min(15, Number(t.topoLines) || 15)), p = 15, m = 4e-4, f = {
                low: [ 960, 540 ],
                medium: [ 1280, 720 ],
                high: [ 1920, 1080 ]
            }, [v, h] = f[t.topoQuality] || f.high;
            a.width = v, a.height = h, a.style.objectFit = "cover";
            const g = Math.ceil(v / p) + 1, b = Math.ceil(h / p) + 1, y = new Float32Array(g * b), w = (e, t) => d.noise2D(e, t), k = (e, t, n) => {
                let o = 0;
                return o += w(e * m + .15 * n, t * m + .1 * n), o += .5 * w(e * m * 2 + -.08 * n, t * m * 2 + .18 * n), 
                o += .25 * w(e * m * 4 + .2 * n, t * m * 4 + -.06 * n), o / 1.75;
            }, x = [ [ -1, -1, -1, -1 ], [ 3, 2, -1, -1 ], [ 2, 1, -1, -1 ], [ 3, 1, -1, -1 ], [ 0, 1, -1, -1 ], [ 0, 1, 3, 2 ], [ 0, 2, -1, -1 ], [ 0, 3, -1, -1 ], [ 0, 3, -1, -1 ], [ 0, 2, -1, -1 ], [ 0, 3, 2, 1 ], [ 0, 1, -1, -1 ], [ 3, 1, -1, -1 ], [ 2, 1, -1, -1 ], [ 3, 2, -1, -1 ] ], _ = e => {
                const t = b - 1, n = g - 1;
                for (let o = 0; o < t; o++) {
                    const t = o * g, a = t + g, i = o * p;
                    for (let o = 0; o < n; o++) {
                        const n = y[t + o], s = y[t + o + 1], l = y[a + o + 1], c = y[a + o];
                        let d = 0;
                        if (n >= e && (d |= 8), s >= e && (d |= 4), l >= e && (d |= 2), c >= e && (d |= 1), 
                        0 === d || 15 === d) continue;
                        const u = o * p;
                        let m = s - n;
                        m < 1e-8 && m > -1e-8 && (m = 0);
                        let f = l - s;
                        f < 1e-8 && f > -1e-8 && (f = 0);
                        let v = l - c;
                        v < 1e-8 && v > -1e-8 && (v = 0);
                        let h = c - n;
                        h < 1e-8 && h > -1e-8 && (h = 0);
                        const g = u + (0 === m ? .5 : (e - n) / m) * p, b = i, w = u + p, k = i + (0 === f ? .5 : (e - s) / f) * p, _ = u + (0 === v ? .5 : (e - c) / v) * p, S = i + p, T = u, C = i + (0 === h ? .5 : (e - n) / h) * p, E = x[d];
                        for (let e = 0; e < 4; e += 2) {
                            const t = E[e];
                            if (t < 0) break;
                            const n = E[e + 1];
                            let o, a, i, s;
                            switch (t) {
                              case 0:
                                o = g, a = b;
                                break;

                              case 1:
                                o = w, a = k;
                                break;

                              case 2:
                                o = _, a = S;
                                break;

                              default:
                                o = T, a = C;
                            }
                            switch (n) {
                              case 0:
                                i = g, s = b;
                                break;

                              case 1:
                                i = w, s = k;
                                break;

                              case 2:
                                i = _, s = S;
                                break;

                              default:
                                i = T, s = C;
                            }
                            r.moveTo(o, a), r.lineTo(i, s);
                        }
                    }
                }
            }, S = performance.now(), T = e => {
                if (!a.isConnected) return void je();
                const t = 6e-5 * (e - S);
                r.fillStyle = "#0a0a12", r.fillRect(0, 0, v, h);
                for (let e = 0; e < b; e++) {
                    const n = e * g, o = e * p;
                    for (let e = 0; e < g; e++) y[n + e] = k(e * p, o, t);
                }
                r.lineCap = "round", r.lineJoin = "round";
                const o = u - 1;
                for (let e = 0; e < u; e++) {
                    const t = e / o * 1.8 - .9, a = e / u;
                    r.strokeStyle = "rgba(" + n.r + ", " + n.g + ", " + n.b + ", " + (.12 + .45 * a).toFixed(2) + ")", 
                    r.lineWidth = 2.5 + 1.8 * a, r.beginPath(), _(t), r.stroke();
                }
                $ = requestAnimationFrame(T);
            };
            $ = requestAnimationFrame(T);
        }
        function Ke() {
            je();
            const e = le(), t = e.topoBackground;
            if (!document.getElementById("za96ee625a1")) {
                const e = document.createElement("link");
                e.id = "za96ee625a1", e.rel = "stylesheet", e.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap", 
                document.head.appendChild(e);
            }
            const n = document.createElement("style");
            n.textContent = '#zf700f17074,#zf700f17074 *{font-family:Poppins,sans-serif!important;-webkit-user-select:auto;user-select:auto}#zf700f17074{pointer-events:auto}#zf700f17074 button,#zf700f17074 a{pointer-events:auto!important;cursor:pointer!important}@keyframes fi{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}@keyframes ev-spin{to{transform:rotate(360deg)}}.z98e3c983c3{position:fixed;top:0;left:0;width:100%;height:100%;z-index:999999;display:flex;justify-content:center;align-items:center;color:white;overflow:hidden;background:#1a1a1a}.z94da2a94d2{background:#0a0a12}.z8fa02b1407{width:400px;max-width:calc(100vw - 40px);text-align:center;position:relative;z-index:10;pointer-events:auto;animation:fi 0.65s cubic-bezier(0.22,1,0.36,1) forwards;background:rgba(18,22,30,0.97);border:1px solid rgba(255,255,255,0.08);border-radius:22px;box-shadow:0 24px 64px rgba(0,0,0,0.45)}.z723eab9149{background:rgba(8,12,20,0.68)!important;backdrop-filter:blur(28px) saturate(1.5);border-color:rgba(255,255,255,0.1)!important;box-shadow:0 32px 80px rgba(0,0,0,0.6),inset 0 1px 0 rgba(255,255,255,0.07)!important}.z5c581ff096{padding:26px 28px 20px;border-bottom:1px solid rgba(255,255,255,0.07)}.z334b97d6c5{padding:28px 28px 24px}.z5d345208e8{padding:8px 28px 16px;border-top:1px solid rgba(255,255,255,0.06)}.z748ff630d8{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:8px}.zf3ae9704ff{font-size:42px;font-weight:600;color:#fff}.z2805b3ce88{font-size:16px;color:rgba(255,255,255,0.32);letter-spacing:0.01em;margin:0}.z2805b3ce88 a{color:rgba(255,255,255,0.42);text-decoration:none;transition:color 0.2s}.z2805b3ce88 a:hover{color:var(--zfac1aa6210,#5ac8b4)}.z9460ef5cce{display:flex;flex-direction:column;align-items:center;gap:14px;min-height:90px;justify-content:center}.z32f5bde783{position:relative;width:38px;height:38px;flex:none}.z04fca24d53{position:absolute;inset:0;border-radius:50%;border:2.5px solid rgba(255,255,255,0.07);border-top-color:var(--zfac1aa6210,#5ac8b4);animation:ev-spin 0.8s linear infinite}#z18b9b2fb3d{font-size:14px;color:var(--zfac1aa6210,#5ac8b4);line-height:1.65;margin:0;transition:color 0.25s}#z2baeff64d4{font-size:12px;color:rgba(255,255,255,0.27);letter-spacing:0.06em;margin:0;pointer-events:none;font-variant-numeric:tabular-nums}.z4917569771{display:block;color:var(--zfac1aa6210,#5ac8b4);font-size:13px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:16px}.z4ebc120a67{display:inline-flex;align-items:center;gap:5px;background:rgba(255,82,82,0.08);border:1px solid rgba(255,82,82,0.22);color:#ff8a80;font-size:11px;border-radius:7px;padding:5px 14px;margin-bottom:14px;letter-spacing:0.04em}.zb224a43bf9{display:flex;width:100%;align-items:center;justify-content:center;gap:9px;background:var(--zfac1aa6210,#5ac8b4);color:#061210;text-decoration:none;border:none;padding:15px 24px;font-size:14.5px;font-weight:700;border-radius:13px;cursor:pointer;letter-spacing:0.05em;box-shadow:0 4px 12px rgba(var(--zca31986c2e,90,200,180),0.15);transition:transform 0.18s cubic-bezier(0.22,1,0.36,1),box-shadow 0.18s,filter 0.18s;position:relative;z-index:9999;overflow:hidden;box-sizing:border-box}.zb224a43bf9::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,0.14) 0%,transparent 55%);pointer-events:none;border-radius:inherit}.zb224a43bf9:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(var(--zca31986c2e,90,200,180),0.22);filter:brightness(1.07)}.zb224a43bf9:active{transform:scale(0.98);filter:brightness(0.94)}#zcf88fe7534{background:transparent;color:rgba(255,255,255,0.22);border:none;padding:5px 10px;font-size:11px;border-radius:6px;cursor:pointer;letter-spacing:0.03em;transition:color 0.2s}#zf590f2b623,#z05d82bf652{position:fixed!important;top:50%!important;left:50%!important;transform:translate(-50%,-50%) translateY(50px)!important;z-index:9999990!important;pointer-events:auto!important}', 
            function(e) {
                const t = W();
                t ? t.appendChild(e) : document.head.appendChild(e);
            }(n);
            const o = document.createElement("div");
            o.id = "zf700f17074";
            const a = t ? "z8fa02b1407 z723eab9149 vt-card vt-glass vt-glass--thick" : "z8fa02b1407 vt-card vt-glass vt-glass--thick", i = t ? "z98e3c983c3 z94da2a94d2" : "z98e3c983c3", r = e.accentColor || "#5ac8b4", s = ce(r), l = s.r + "," + s.g + "," + s.b;
            o.innerHTML = '<div id="z4602579d17" class="' + i + '"><div class="' + a + '"><div class="z5c581ff096"><div class="z748ff630d8"><span class="zf3ae9704ff">Bypass X</span></div><p class="z2805b3ce88">by <a href="https://skipped.lol/" target="_blank" rel="noopener">skipped.lol</a></p></div><div class="z334b97d6c5"><div id="z7e72fe9c99" class="z9460ef5cce"><div class="z32f5bde783"><div class="z04fca24d53"></div></div><p id="z18b9b2fb3d">Bypassing your link...</p></div></div><div class="z5d345208e8" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;"><button id="zcf88fe7534" class="vt-btn vt-btn--ghost vt-btn--sm" type="button">Copy session data</button><button id="ev-bypass-detection-btn" class="vt-btn vt-btn--primary vt-btn--sm" type="button" title="Relance une fois sans mode brutal (avec délai de sécurité)">Bypass detection</button></div></div></div>', 
            G(o);
            const c = B("z4602579d17");
            if (c && (c.style.setProperty("--zfac1aa6210", r), c.style.setProperty("--zca31986c2e", l)), 
            F(), (() => {
                const b = B("ev-bypass-detection-btn");
                b && !b.dataset.bound && (b.dataset.bound = "1", b.addEventListener("click", () => {
                    try {
                        GM_setValue("evBypassDetectionOnce", !0);
                    } catch (e) {}
                    location.reload();
                }));
            })(), t) {
                const e = B("z4602579d17");
                e && Fe(e);
            }
            ue = Date.now(), "workink" !== d && "linkvertise" !== d ? D() : V();
        }
        function Ye(e) {
            try {
                Array.isArray(H.statusLog) || (H.statusLog = []), H.statusLog.push((new Date).toISOString() + " " + String(e));
            } catch {}
            if (unsafeWindow.zc69a55d19a && e !== unsafeWindow.zcc3602d3ff) return;
            const t = B("z18b9b2fb3d") || B("z7e72fe9c99");
            t && (t.textContent = e);
        }
        function Qe(e) {
            const t = R(), n = t ? `Bypassed in ${t}!` : "Bypass complete!", o = B("z7e72fe9c99");
            if (o) {
                const t = le().openNewTab ? "_blank" : "_self";
                o.innerHTML = `\n                <span class="z4917569771">${n}</span>\n                <a id="z25fc58ecfa" href="${e}" target="${t}" rel="noopener" referrerpolicy="origin" class="zb224a43bf9">Open Destination</a>\n            `;
                const a = B("z25fc58ecfa");
                l.call(a, "click", n => {
                    if (n.stopImmediatePropagation(), window.top !== window.self) try {
                        window.top.postMessage({
                            zad57a4438a: !0,
                            url: e
                        }, "*");
                    } catch (e) {}
                    "_blank" === t ? window.open(e, "_blank", "noopener") : window.location.href = e;
                }, !0);
                if (__brutal() && "workink" !== d) {
                    try {
                        if (window.top !== window.self) window.top.postMessage({
                            zad57a4438a: !0,
                            url: e
                        }, "*"); else location.assign(e);
                    } catch (err) {
                        location.assign(e);
                    }
                }
            }
        }
        function Xe(e) {
            const t = R(), n = t ? `Bypassed in ${t}!` : "Bypass complete!", o = B("z7e72fe9c99");
            if (!o) return;
            o.innerHTML = `\n            <span class="z4917569771">${n}</span>\n            <button id="z31e8523e60" class="zb224a43bf9">Copy to Clipboard</button>\n        `;
            const a = B("z31e8523e60");
            l.call(a, "click", t => {
                t.stopImmediatePropagation(), navigator.clipboard.writeText(e).then(() => {
                    a.textContent = "Copied!", setTimeout(() => {
                        a.textContent = "Copy to Clipboard";
                    }, 2e3);
                }).catch(() => {
                    a.textContent = "Copy failed", setTimeout(() => {
                        a.textContent = "Copy to Clipboard";
                    }, 2e3);
                });
            }, !0);
        }
        function Ze() {
            return new Promise((e, t) => {
                if (!document.getElementById("z80bf5cc53f")) {
                    const e = document.createElement("script");
                    e.id = "z80bf5cc53f", e.src = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=on&sentry=false", 
                    e.async = !0, e.defer = !0, e.onerror = () => t(new Error("hCaptcha script failed to load")), 
                    document.head.appendChild(e);
                }
                const n = B("z05d82bf652");
                n && n.remove();
                const o = document.createElement("div");
                o.id = "z05d82bf652", o.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) translateY(50px);z-index:9999990;pointer-events:auto;", 
                G(o);
                const a = setInterval(() => {
                    if (void 0 !== unsafeWindow.hcaptcha && "function" == typeof unsafeWindow.hcaptcha.render) {
                        clearInterval(a);
                        try {
                            unsafeWindow.hcaptcha.render(o, {
                                sitekey: "74184788-498a-4910-ba14-be9c2acc3f98",
                                theme: "dark",
                                callback: t => {
                                    try {
                                        o.remove();
                                    } catch (e) {}
                                    e(t);
                                },
                                "error-callback": e => {
                                    try {
                                        o.remove();
                                    } catch (e) {}
                                    t(new Error("hCaptcha error: " + e));
                                },
                                "expired-callback": () => {}
                            });
                        } catch (e) {
                            o.remove(), t(e);
                        }
                    }
                }, 100);
            });
        }
        function et(e) {
            return new Promise(t => {
                if (!document.getElementById("zfa694ba100")) {
                    const e = document.createElement("script");
                    e.id = "zfa694ba100", e.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", 
                    e.async = !0, e.defer = !0, document.head.appendChild(e);
                }
                const n = B("zf590f2b623");
                n && n.remove();
                const o = document.createElement("div");
                o.id = "zf590f2b623", o.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) translateY(50px);z-index:9999990;pointer-events:auto;", 
                G(o), Ye("Please complete the security check below...");
                const a = setInterval(() => {
                    if (void 0 === unsafeWindow.turnstile) return;
                    clearInterval(a);
                    const n = {
                        sitekey: "0x4AAAAAAAJoXhmMXwq7jgK9",
                        theme: "dark",
                        callback: e => {
                            o.remove(), t(e);
                        }
                    };
                    e && (n.action = e), unsafeWindow.turnstile.render(o, n);
                }, 100);
            });
        }
        function tt({label: e, notice: t, placeholder: n, buttonLabel: o, type: a}) {
            return new Promise(i => {
                const r = B("z7e72fe9c99");
                if (!r) return void i("");
                const s = t ? `<p style="font-size:12px;color:#ff9800;margin:0 0 12px;line-height:1.5;opacity:0.9;">${t}</p>` : "";
                r.innerHTML = `\n                <p style="font-size:14px;color:var(--zfac1aa6210,#5ac8b4);margin:0 0 12px;">${e}</p>\n                ${s}\n                <input id="z1018ae8417" type="${a || "text"}" placeholder="${n || ""}" autocomplete="off" style="width:100%;padding:12px 14px;font-family:inherit;font-size:14px;color:#fff;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-radius:10px;outline:none;box-sizing:border-box;margin-bottom:12px;">\n                <button id="z75c0194a52" class="zb224a43bf9" type="button">${o || "Continue"}</button>\n                <p id="za728f9f398" style="font-size:11px;color:#ff8a80;margin:8px 0 0;min-height:14px;"></p>\n            `;
                const c = B("z1018ae8417"), d = B("z75c0194a52"), u = B("za728f9f398");
                try {
                    c.focus();
                } catch {}
                const p = () => {
                    const e = (c.value || "").trim();
                    e ? i(e) : u.textContent = "Required.";
                };
                l.call(d, "click", e => {
                    e.stopImmediatePropagation(), p();
                }, !0), l.call(c, "keydown", e => {
                    "Enter" === e.key && (e.preventDefault(), p());
                }, !0);
            });
        }
        async function nt() {
            let e = null, o = null;
            if ("workink" === d) {
                if (Ke(), setInterval(() => {
                    document.querySelectorAll('[class*="fc-"]').forEach(e => e.remove());
                }, 200), !await De()) return;
                let i = null;
                try {
                    i = localStorage.getItem("customerToken");
                } catch (e) {}
                if (!i) return void await async function() {
                    Ye("Preparing premium account...");
                    const e = async (e, t) => {
                        const n = await fetch(e, {
                            credentials: "include",
                            headers: {
                                "Content-Type": "application/json",
                                Accept: "application/json"
                            },
                            ...t
                        }), o = await n.text();
                        let a = null;
                        try {
                            a = JSON.parse(o);
                        } catch {}
                        return {
                            ok: n.ok,
                            status: n.status,
                            text: o,
                            body: a
                        };
                    };
                    Ye("Complete the security check to unlock premium...");
                    const t = await et("premium_login");
                    Ye("Provisioning temporary email...");
                    const o = le(), a = await new Promise(e => {
                        GM_xmlhttpRequest({
                            method: "POST",
                            url: n + "api/bypassx/et",
                            headers: {
                                "Content-Type": "application/json",
                                ...o.premiumKey ? {
                                    "X-Bypass X-Premium-Key": o.premiumKey
                                } : {}
                            },
                            data: JSON.stringify({}),
                            onload: t => {
                                try {
                                    e(JSON.parse(t.responseText));
                                } catch {
                                    e(null);
                                }
                            },
                            onerror: () => e(null),
                            ontimeout: () => e(null),
                            timeout: 2e4
                        });
                    }), i = a?.email, r = "manual" === i, s = a?.eid;
                    if (!(r || i && s)) throw Ye("Failed to provision email. Please refresh."), new Error("/et missing email or eid");
                    let l;
                    j("premiumMode", r ? "manual" : "auto");
                    let c, d = null;
                    if (r) {
                        let n;
                        l = await tt({
                            label: "Enter your email address to log in:",
                            notice: "You must have access to this email. Work.ink will send you a 2FA code.",
                            placeholder: "you@example.com",
                            buttonLabel: "Send code",
                            type: "email"
                        }), j("premiumEmail", l), Ye("Sending 2FA code to your email...");
                        try {
                            n = await e("https://work.ink/_api/v2/premium/sendLoginCode", {
                                method: "POST",
                                body: JSON.stringify({
                                    email: l,
                                    turnstileToken: t
                                })
                            });
                        } catch (e) {
                            throw Ye("Failed to request login code (network). Please refresh."), e;
                        }
                        if (!n.ok || !0 !== n.body?.mailSent) throw Ye("Failed to request login code (" + n.status + "). Please refresh."), 
                        new Error("sendLoginCode failed");
                        d = await tt({
                            label: "Enter the 2FA code sent to your email:",
                            placeholder: "123456",
                            buttonLabel: "Verify",
                            type: "text"
                        });
                    } else {
                        let o;
                        l = i, j("premiumEmail", l), j("premiumPollId", s), Ye("Requesting premium login code...");
                        try {
                            o = await e("https://work.ink/_api/v2/premium/sendLoginCode", {
                                method: "POST",
                                body: JSON.stringify({
                                    email: l,
                                    turnstileToken: t
                                })
                            });
                        } catch (e) {
                            throw Ye("Failed to request login code (network). Please refresh."), e;
                        }
                        if (!o.ok || !0 !== o.body?.mailSent) throw Ye("Failed to request login code (" + o.status + "). Please refresh."), 
                        new Error("sendLoginCode failed");
                        Ye("Waiting for the login email...");
                        const a = 20;
                        for (let e = 1; e <= a; e++) {
                            const t = await new Promise(e => {
                                GM_xmlhttpRequest({
                                    method: "POST",
                                    url: n + "api/bypassx/rt",
                                    headers: {
                                        "Content-Type": "application/json"
                                    },
                                    data: JSON.stringify({
                                        id: s
                                    }),
                                    onload: t => {
                                        try {
                                            e(JSON.parse(t.responseText));
                                        } catch {
                                            e(null);
                                        }
                                    },
                                    onerror: () => e(null),
                                    ontimeout: () => e(null),
                                    timeout: 15e3
                                });
                            });
                            if (t?.code) {
                                d = t.code;
                                break;
                            }
                            Ye(`Waiting for email code... (${e}/${a})`), await be(3e3);
                        }
                        if (!d) throw Ye("Timed out waiting for email code. Please refresh."), new Error("rt poll timeout");
                    }
                    Ye("Logging into premium account...");
                    try {
                        c = await e("https://work.ink/_api/v2/premium/login", {
                            method: "POST",
                            body: JSON.stringify({
                                email: l,
                                code: d
                            })
                        });
                    } catch (e) {
                        throw Ye("Premium login failed (network). Please refresh."), e;
                    }
                    const u = c.body?.token;
                    if (!c.ok || !u) throw Ye("Premium login failed (" + c.status + "). Please refresh."), 
                    new Error("login failed");
                    try {
                        localStorage.setItem("customerToken", u);
                    } catch (e) {}
                    try {
                        const e = new Date;
                        e.setHours(e.getHours() + 47), document.cookie = "wpsession=" + encodeURIComponent(u) + "; expires=" + e.toUTCString() + "; path=/";
                    } catch (e) {}
                    Ye("Activating premium session...");
                    try {
                        await fetch("https://work.ink/_api/v2/premium/paymentProvider?token=" + encodeURIComponent(u), {
                            method: "GET",
                            credentials: "include"
                        });
                    } catch (e) {}
                    Ye("Premium ready, reloading page..."), await be(600), location.reload(), await new Promise(() => {});
                }();
                try {
                    const e = new Date;
                    e.setHours(e.getHours() + 47), document.cookie = "wpsession=" + encodeURIComponent(i) + "; expires=" + e.toUTCString() + "; path=/";
                } catch (e) {}
                j("premiumJwtInUse", !0), Ye("If you get stuck here, you're potentially trying to bypass using a VPN/Proxy and work.ink probably blocked your connection!"), 
                e = await async function() {
                    return new Promise(e => {
                        const t = setInterval(() => {
                            const n = document.querySelector('form.monocle-enriched input[name="monocle"]');
                            n && n.value && n.value.length > 0 && (clearInterval(t), e(n.value));
                        }, 200);
                    });
                }();
                try {
                    const n = await new Promise((n, o) => {
                        GM_xmlhttpRequest({
                            method: "POST",
                            url: a,
                            headers: {
                                "Content-Type": "application/json"
                            },
                            data: JSON.stringify({
                                mcl: e,
                                session_id: t
                            }),
                            onload: e => {
                                try {
                                    n(JSON.parse(e.responseText));
                                } catch (e) {
                                    o(e);
                                }
                            },
                            onerror: o,
                            timeout: 1e4
                        });
                    });
                    s = n, j("initResponse", s);
                } catch (e) {}
                Ye("Waiting for work.ink connection details...");
                try {
                    o = await async function() {
                        return f || new Promise((e, t) => {
                            const n = setInterval(() => {
                                f && (clearInterval(n), clearTimeout(o), e(f));
                            }, 100), o = setTimeout(() => {
                                clearInterval(n), t(new Error("Timed out waiting for the page-generated work.ink WebSocket URL"));
                            }, 2e4);
                        });
                    }();
                } catch (e) {
                    return void Ye("Failed to capture work.ink connection details. Please refresh.");
                }
            }
            if (He(), await be(1e3), He(), Ke(), "workink" === d && function() {
                const e = Event.prototype.preventDefault;
                Event.prototype.preventDefault = function() {
                    if (!this.target?.closest?.("#zf700f17074") && !this.target?.closest?.("#zd31ad116dc")) return e.call(this);
                };
                const t = Event.prototype.stopPropagation, n = Event.prototype.stopImmediatePropagation;
                Event.prototype.stopPropagation = function() {
                    if (!this.target?.closest?.("#zf700f17074") && !this.target?.closest?.("#zd31ad116dc")) return t.call(this);
                }, Event.prototype.stopImmediatePropagation = function() {
                    if (!this.target?.closest?.("#zf700f17074") && !this.target?.closest?.("#zd31ad116dc")) return n.call(this);
                }, setInterval(() => {
                    document.querySelectorAll('[class*="fc-"]').forEach(e => e.remove());
                }, 200);
            }(), await De()) {
                Ye("Connecting to work.ink...");
                try {
                    !function(e) {
                        b = new r(e), w = setTimeout(() => {
                            v || Ye("work.ink failed to respond. Please refresh.");
                        }, 2e4), b.onopen = () => {
                            s && (s.mcl && ye(s.mcl), s.pinger && ye(s.pinger)), Ye("Connected, waiting for link info...");
                        }, b.onmessage = e => {
                            "string" == typeof e.data && Je(e.data);
                        }, b.onerror = e => {
                            v || Ye("Connection error. Please refresh.");
                        }, b.onclose = e => {
                            if (1005 === e.code && !v) {
                                try {
                                    localStorage.removeItem("customerToken");
                                } catch {}
                                try {
                                    document.cookie = "wpsession=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                                } catch {}
                                try {
                                    GM_setValue("bypassx_premium_url", null), GM_setValue("bypassx_premium_jwt", null);
                                } catch {}
                                return Ye("Session expired, reloading..."), void setTimeout(() => location.reload(), 50);
                            }
                            v || Ye(`Connection closed: ${e.code}`);
                        };
                    }(o);
                } catch (e) {
                    Ye("Failed to initialize. Please refresh.");
                }
            }
        }
        function ot(e) {
            document.getElementById("z31d688d6a7")?.remove();
            const t = document.createElement("div");
            t.id = "z31d688d6a7", t.style.cssText = "position:fixed;top:30%;left:50%;transform:translate(-50%,-50%);z-index:9999990;width:500px;height:500px;max-width:calc(100vw - 40px);max-height:calc(100vh - 40px);background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.55);pointer-events:auto;";
            const n = document.createElement("iframe");
            return n.src = e, n.frameBorder = "0", n.style.cssText = "width:100%;height:100%;border:none;display:block;", 
            t.appendChild(n), document.body.appendChild(t), Ye("Please complete the security check below..."), 
            t;
        }
        async function at() {
            const e = () => {
                try {
                    const e = unsafeWindow.p;
                    if (e && e.TID) return JSON.parse(JSON.stringify(e));
                } catch (e) {}
                return null;
            };
            await new Promise(t => {
                const end = Date.now() + 10200;
                let timer;
                const check = () => {
                    if (e() || "1" === document.documentElement.getAttribute("data-ll-p-ready") || Date.now() >= end) {
                        clearInterval(timer);
                        t();
                        return;
                    }
                    const a = document.createElement("script");
                    a.textContent = "document.documentElement.setAttribute('data-ll-p-ready', (typeof p !== 'undefined' && p && p.TID) ? '1' : '0');", 
                    document.documentElement.appendChild(a), a.remove();
                    if ("1" === document.documentElement.getAttribute("data-ll-p-ready") || e() || Date.now() >= end) {
                        clearInterval(timer);
                        t();
                    }
                };
                timer = setInterval(check, 25);
                check();
            });
            const t = document.createElement("script");
            t.textContent = "document.documentElement.setAttribute('data-ll-p', (typeof p !== 'undefined' && p) ? JSON.stringify(p) : 'null');", 
            document.documentElement.appendChild(t), t.remove();
            const n = document.documentElement.getAttribute("data-ll-p");
            let o = null;
            try {
                o = n ? JSON.parse(n) : null;
            } catch (e) {}
            if (o || (o = e(), o && console.log("[LL] Read p via unsafeWindow (injected scripts appear blocked)")), 
            !o) return void console.error("[LL] p variable never became available (data-ll-p-ready=" + document.documentElement.getAttribute("data-ll-p-ready") + ")");
            j("lootlabs_pData", o);
            Ke();
            Ye("Preparing Lootlabs...");
            const paramsPromise = fetch("//" + o.CDN_DOMAIN + "/?tid=" + o.TID + "&params_only=1").then(r => {
                if (!r.ok) throw new Error("Lootlabs parameters HTTP " + r.status);
                return r.text();
            }).then(text => ({
                text: text
            }), error => ({
                error: error
            }));
            let slowBotd = false;
            try {
                slowBotd = sessionStorage.getItem("skippedLootlabsSlowOnce") === "1";
                sessionStorage.removeItem("skippedLootlabsSlowOnce");
            } catch (e) {}
            let fastBotdTimeout = false;
            await new Promise(e => {
                const end = Date.now() + (slowBotd ? 10400 : 400);
                let timer;
                const check = () => {
                    const o = document.createElement("script");
                    o.textContent = "document.documentElement.setAttribute('data-ll-botd-ready', document.botd ? '1' : '0');", 
                    document.documentElement.appendChild(o), o.remove();
                    if ("1" === document.documentElement.getAttribute("data-ll-botd-ready") || Date.now() >= end) {
                        fastBotdTimeout = !slowBotd && "1" !== document.documentElement.getAttribute("data-ll-botd-ready");
                        clearInterval(timer);
                        const t = document.createElement("script");
                        t.textContent = "\n                        document.documentElement.setAttribute('data-ll-botd', JSON.stringify(document.botd || null));\n                        document.documentElement.setAttribute('data-ll-botds', document.session || '');\n                    ", 
                        document.documentElement.appendChild(t), t.remove(), e();
                    }
                };
                timer = setInterval(check, 25);
                check();
            });
            if (document.documentElement.getAttribute("data-ll-botds")) {
                const e = document.createElement("script");
                e.textContent = "navigator.sendBeacon('/verify', JSON.stringify({ session: document.session }));", 
                document.documentElement.appendChild(e), e.remove();
            }
            const a = __brutal() ? 0 : "lootlabs" === d && window.top !== window.self ? 30 : de();
            a > 0 && await new Promise(e => {
                let t, n = a, o = !1;
                const i = () => {
                    const a = document.getElementById("z7e72fe9c99");
                    if (!a) return void Ye(`Waiting ${n}s before starting bypass...`);
                    a.innerHTML = `\n                        <p id="z18b9b2fb3d" style="margin:0 0 12px">Waiting ${n}s before starting bypass...</p>\n                        <button id="zf38d78b2c4" class="zb224a43bf9" type="button">Skip wait (bypass may fail)</button>\n                    `;
                    const i = document.getElementById("zf38d78b2c4");
                    i && l.call(i, "click", n => {
                        n.stopImmediatePropagation(), o || (o = !0, clearInterval(t), e());
                    }, !0);
                };
                i(), t = setInterval(() => {
                    o || (--n > 0 ? i() : (clearInterval(t), e()));
                }, 1e3);
            }), Ye("Processing your link...");
            let params = await paramsPromise;
            if (params.error) throw params.error;
            let r = "[" + params.text.slice(1, -2) + "]", s = JSON.parse(r);
            j("lootlabs_llJson", s);
            let c = "https://" + s[29] + "/tc", u = String(Math.floor(9 * Math.random() + 1) + Array(16).fill().map(() => Math.floor(10 * Math.random())).join("") + Math.floor(10 * Math.random())), p = null;
            try {
                p = localStorage.getItem("ll_cookie_id");
            } catch (e) {}
            if (!p) {
                p = String(Math.floor(9e8 * Math.random()) + 1e8);
                try {
                    localStorage.setItem("ll_cookie_id", p);
                } catch (e) {}
            }
            let m = "";
            try {
                const e = localStorage.getItem("taboola_user_sync");
                if (e) {
                    const t = JSON.parse(e);
                    t.expiry && (new Date).getTime() <= t.expiry && (m = t.value);
                }
            } catch (e) {}
            let f = {
                tid: o.TID,
                bl: [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53 ],
                session: u,
                max_tasks: 1,
                design_id: 135,
                cur_url: window.location.href,
                doc_ref: document.referrer,
                tier_id: o.TIER_ID,
                num_of_tasks: "1",
                is_loot: !0,
                rkey: o.KEY,
                cookie_id: p,
                offer: o.OFFER || "0",
                ver: "v1",
                test_unlocker_app: -1,
                allow_unlocker: !0,
                show_unlocker: !1 !== o.SHOW_UNLOCKER,
                desktop_design: 0,
                unlocker_only: 0,
                additional_info: {}
            };
            const v = document.documentElement.getAttribute("data-ll-botd");
            v && "null" !== v && (f.botd = v);
            const h = document.documentElement.getAttribute("data-ll-botds");
            h && (f.botds = h), f.taboola_user_sync = m;
            const g = new URLSearchParams(window.location.search).get("puid");
            g && (f.puid = g);
            const b = JSON.stringify(f), y = document.createElement("script");
            y.textContent = `\n            (async () => {\n                try {\n                    window.z83e5f3acdb = true;\n                    const resp = await fetch(${JSON.stringify(c)}, {\n                        method: 'POST',\n                        headers: { 'Content-Type': 'application/json' },\n                        credentials: 'include',\n                        mode: 'cors',\n                        redirect: 'follow',\n                        body: ${JSON.stringify(b)}\n                    });\n                    const text = await resp.text();\n                    document.documentElement.setAttribute('data-ll-tc-status', String(resp.status));\n                    document.documentElement.setAttribute('data-ll-tc-response', text);\n                } catch(e) {\n                    document.documentElement.setAttribute('data-ll-tc-status', 'error');\n                    document.documentElement.setAttribute('data-ll-tc-response', e.message);\n                }\n            })();\n        `, 
            document.documentElement.appendChild(y), y.remove();
            const w = await new Promise(e => {
                const t = setInterval(() => {
                    const n = document.documentElement.getAttribute("data-ll-tc-status");
                    n && (clearInterval(t), clearTimeout(cap), e({
                        status: n,
                        response: document.documentElement.getAttribute("data-ll-tc-response")
                    }));
                }, 25);
                const cap = setTimeout(() => {
                    clearInterval(t);
                    e({ status: "timeout", response: null });
                }, 3e4);
            }), k = async e => {
                if (fastBotdTimeout) {
                    try {
                        sessionStorage.setItem("skippedLootlabsSlowOnce", "1");
                        Ye(e + "; retrying with the normal verification wait...");
                        window.location.reload();
                        return;
                    } catch (err) {}
                }
                Ye(e + ". Please refresh and retry.");
                console.error("[LL]", e);
            };
            if ("200" !== w.status) return void await k("Request failed (" + w.status + ")");
            let x;
            try {
                x = JSON.parse(w.response);
            } catch (e) {
                return void await k("Invalid response");
            }
            if (j("lootlabs_categories", x), !x.length) return void await k("No tasks available");
            if (x.filter(e => 41 !== e.task_id && e.postback_url).forEach(e => {
                var t;
                t = e.postback_url, GM_xmlhttpRequest({
                    method: "GET",
                    url: t,
                    headers: {
                        Accept: "*/*",
                        "Accept-Language": "en-GB,en;q=0.9",
                        Referer: location.origin + "/",
                        Origin: location.origin
                    },
                    onload: e => console.log("[LL] Postback sent:", t, "| status:", e.status),
                    onerror: e => console.log("[LL] Postback failed:", t, e)
                });
            }), x = x.filter(e => 41 === e.task_id), j("lootlabs_categories_filtered", x), !x.length) return void await k("Required task not available");
            try {
                /* action-pixel preload (upstream linus 6.0.1 trick): loading the
                   task pixels immediately registers completion faster server-side,
                   cutting the "Processing link" wait from seconds to sub-second */
                const pix = x.map(e => e.action_pixel_url).filter(u => typeof u === "string" && /^https?:/i.test(u));
                (function pingPixels(list) {
                    for (const u of list) {
                        (function ping(u, n) {
                            try {
                                const img = new Image();
                                img.onload = img.onerror = function () { try { img.onload = img.onerror = null; } catch (e) {} };
                                img.src = u;
                                if (n > 1) setTimeout(function () { ping(u, n - 1); }, 2000);
                            } catch (e) {}
                        })(u, 4);
                    }
                })(pix);
            } catch (e) {}
            const _ = x.map(e => e.urid), S = x.map(e => e.task_id), T = x[0].urid.toString(), C = Number(T.substr(-5)) % 3, E = s[9], M = "https://" + C + "." + E, I = s[29], P = x[0].session_id || u;
            for (let e = 0; e < x.length; e++) {
                const t = x[e], n = "https://enaightdecipie.com?event=task_clicked&session_id=" + P + "&info=" + (e + 1);
                try {
                    const e = document.createElement("script");
                    e.textContent = `navigator.sendBeacon(${JSON.stringify(n)});`, document.documentElement.appendChild(e), 
                    e.remove();
                } catch (e) {}
                const o = M + "/st?uid=" + t.urid + "&cat=" + t.task_id;
                try {
                    const e = document.createElement("script");
                    e.textContent = `navigator.sendBeacon(${JSON.stringify(o)});`, document.documentElement.appendChild(e), 
                    e.remove();
                } catch (e) {}
                41 === t.task_id && t.ad_url && ot(t.ad_url);
            }
            Ye("Waiting for completion, this can take upto 2 minutes...");
            for (let e = 0; e < x.length; e++) {
                const t = x[e];
                if (void 0 !== t.auto_complete_seconds) {
                    const e = t.auto_complete_seconds, n = M + "/p?uid=" + t.urid;
                    const fire = () => {
                        const e = document.createElement("script");
                        e.textContent = `navigator.sendBeacon(${JSON.stringify(n)});`, document.documentElement.appendChild(e), 
                        e.remove();
                    };
                    /* Bypass X: ping completion now AND at the declared time — the early
                       ping is what keeps "Processing your link" sub-second; the
                       declared-time ping remains for backends that enforce their own
                       minimum */
                    setTimeout(fire, 250);
                    setTimeout(fire, 1e3 * e);
                }
            }
            const L = "wss://" + C + "." + E + "/c?uid=" + _.join(",") + "&cat=" + S.join(",") + "&key=" + o.KEY + "&session_id=" + P + "&is_loot=1&tid=" + o.TID;
            function A(e, t = 5) {
                const n = atob(e), o = n.substring(0, t), a = n.substring(t);
                let i = "";
                for (let e = 0; e < a.length; e++) i += String.fromCharCode(a.charCodeAt(e) ^ o.charCodeAt(e % o.length));
                return i;
            }
            let $ = null;
            const N = document.createElement("script");
            N.textContent = `\n            (function() {\n                var ws = new WebSocket(${JSON.stringify(L)});\n                ws.onopen = function() {\n                    ws.send('0');\n                    setInterval(function() { if (ws.readyState === WebSocket.OPEN) ws.send('0'); }, 10000);\n                };\n                ws.onmessage = function(e) {\n                    document.documentElement.setAttribute('data-ll-ws-msg', e.data);\n                    document.documentElement.dispatchEvent(new CustomEvent('ll-ws-msg'));\n                };\n                ws.onerror = function(e) { };\n                ws.onclose = function(e) { };\n            })();\n        `, 
            document.documentElement.appendChild(N), N.remove();
            const q = new Set;
            let O = !1;
            const z = e => {
                "snipe" !== d ? O || (O = !0, Qe(e)) : window.location.href = e;
            };
            document.documentElement.addEventListener("ll-ws-msg", function() {
                const e = document.documentElement.getAttribute("data-ll-ws-msg");
                if (!e) return;
                if (e.includes("r:") && ($ = e.replace("r:", ""), q.size >= x.length || 1 === x[0].test_choose && q.size >= 2)) {
                    const e = A($);
                    return void z(e);
                }
                if ("Refresh Page" === e) return void window.location.reload();
                const t = e.split(",");
                if (t.length >= 2) {
                    const e = t[0], n = t[1], a = t[2];
                    q.add(e);
                    const i = document.getElementById("z31d688d6a7");
                    i && i.remove();
                    try {
                        window.localStorage.setItem("t_" + n, JSON.stringify({
                            value: 1,
                            expiry: null
                        }));
                    } catch (e) {}
                    const r = "https://" + I + "/td?ac=" + (a || "auto_complete") + "&urid=" + e + "&&cat=" + n + "&tid=" + o.TID;
                    try {
                        const e = document.createElement("script");
                        e.textContent = `fetch(${JSON.stringify(r)}, { method: 'GET', redirect: 'follow', credentials: 'include', mode: 'cors' }).then(function(r){ return r.text(); });`, 
                        document.documentElement.appendChild(e), e.remove();
                    } catch (e) {}
                    if ((q.size >= x.length || 1 === x[0].test_choose && q.size >= 2) && $) {
                        const e = A($);
                        z(e);
                    }
                }
            });
        }
        const {hostname: it, pathname: rt} = location;
        if ("workink" === d) {
            if ("work.ink" === it && ("/" === rt || "" === rt || rt.startsWith("/_api/v2/destination")) || "paste.work.ink" === it || rt.startsWith("/token/") || "outgoing.work.ink" === it) return;
            !function() {
                const e = setInterval(() => {
                    document.title.includes("403") || document.title.includes("404") || document.body?.textContent?.includes("You are not a robot, right?") || (clearInterval(e), 
                    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", nt) : nt());
                }, 500);
            }();
        } else if ("lootlabs" === d) {
            if ("/" === rt || "" === rt || rt.startsWith("/auth/")) return;
            const e = document.createElement("script");
            e.textContent = "\n            (function() {\n                var origFetch = window.fetch;\n                window.z83e5f3acdb = false;\n                window.fetch = function() {\n                    var url = typeof arguments[0] === 'string' ? arguments[0] : (arguments[0] && arguments[0].url);\n                    if (url && url.indexOf('/tc') !== -1 && arguments[1] && arguments[1].method === 'POST' && !window.z83e5f3acdb) {\n                        return new Promise(function() {});\n                    }\n                    return origFetch.apply(this, arguments);\n                };\n            })();\n        ", 
            document.documentElement.appendChild(e), e.remove();
            const t = () => {
                at().catch(e => {
                    console.error("[LL] Startup failed", e);
                    Ye("Lootlabs error. Please refresh.");
                });
            };
            "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", t, {
                once: !0
            }) : t();
        } else if (false && "linkvertise" === d) {
            if ("/" === rt || "" === rt) return;
            !async function() {
                let lvWarm = null;
                if (__brutal() && !le().lvHistoryTrick) {
                    try {
                        let warmUrl = unsafeWindow.location.href, warmHash = "";
                        if (warmUrl.includes("/dynamic")) {
                            const raw = new URL(warmUrl).searchParams.get("r");
                            if (raw) try {
                                warmHash = decodeURIComponent(raw);
                            } catch (e) {
                                warmHash = raw;
                            }
                            warmUrl = warmUrl.replace(/[?&]o=sharing/g, "");
                        }
                        if (/^https?:\/\//.test(warmUrl)) lvWarm = new Promise(resolve => {
                            try {
                                GM_xmlhttpRequest({
                                    method: "POST",
                                    url: i,
                                    headers: {
                                        "Content-Type": "application/json"
                                    },
                                    data: JSON.stringify({
                                        URL: warmUrl,
                                        userAndHash: warmHash
                                    }),
                                    timeout: 6e4,
                                    onload: r => resolve({
                                        kind: "onload",
                                        response: r
                                    }),
                                    onerror: r => resolve({
                                        kind: "onerror",
                                        response: r
                                    }),
                                    ontimeout: r => resolve({
                                        kind: "ontimeout",
                                        response: r
                                    }),
                                    onabort: r => resolve({
                                        kind: "onerror",
                                        response: r
                                    })
                                });
                            } catch (error) {
                                resolve({
                                    kind: "onerror",
                                    response: error
                                });
                            }
                        });
                    } catch (e) {
                        console.debug("[LV] Fast preparation unavailable", e);
                    }
                }
                function lvRequest(options) {
                    if (!lvWarm) {
                        GM_xmlhttpRequest(options);
                        return;
                    }
                    const pending = lvWarm;
                    lvWarm = null;
                    pending.then(result => options[result.kind](result.response));
                }
                if (He(), await be(1e3), He(), Ke(), !await De()) return;
                __brutal() ? Ye("Brutal · starting now") : le().lvSafety ? Ye(`Linkvertise safety enabled, starting bypass in ${le().lvHistoryTrick ? 30 : de()}s to bypassx detections...`) : Ye("Starting bypass...");
                let e = "", t = unsafeWindow.location.href;
                try {
                    if (t.includes("/dynamic")) {
                        const n = new URL(t).searchParams.get("r");
                        if (n) try {
                            e = decodeURIComponent(n);
                        } catch (t) {
                            e = n;
                        }
                        t = t.replace(/[?&]o=sharing/g, "");
                    }
                } catch (e) {
                    return Ye("Failed to prepare Linkvertise link. Please refresh."), void (v = !0);
                }
                if (!t || !/^https?:\/\//.test(t)) return console.error("[BYPASS X] Invalid Linkvertise URL:", t), 
                Ye("Invalid Linkvertise URL detected. Please refresh."), void (v = !0);
                const n = __brutal() ? 0 : le().lvSafety ? le().lvHistoryTrick ? 3e4 : 1e3 * de() : 1e3;
                if (le().lvHistoryTrick) {
                    const e = "https://t.tenlets.com/cmp/5HJS1LH/2C9Z88Q/?source_id=VL_" + p() + "&sub1=" + p() + "&sub2=" + function(e) {
                        let t = "";
                        for (;t.length < e; ) t += Math.random().toString(36).slice(2);
                        return t.slice(0, e);
                    }(24) + "&sub3=701469fa3861ba4be3.19037598", t = document.getElementById("z7e72fe9c99");
                    if (t) {
                        const n = t.innerHTML;
                        t.innerHTML = `\n                    <span style="display:block;margin-bottom:12px;opacity:0.8;">Completion spoof required before bypass. You can disable this in Bypass X Settings.</span>\n                    <a id="z52e053b8ab" href="${e}" target="_blank" rel="noopener" style="\n                        display:inline-block;\n                        background:linear-gradient(135deg,var(--zfac1aa6210,#5ac8b4) 0%,#3aaa92 100%);\n                        color:#fff;\n                        text-decoration:none;\n                        padding:12px 28px;\n                        font-size:15px;\n                        font-weight:600;\n                        border-radius:8px;\n                        cursor:pointer;\n                        font-family:'Poppins',sans-serif;\n                        box-shadow:0 4px 15px rgba(90,200,180,0.35);\n                        transition:transform 0.15s,box-shadow 0.15s;\n                    ">Click to spoof completion</a>\n                `;
                        const o = document.getElementById("z52e053b8ab");
                        o && (l.call(o, "mouseenter", () => {
                            o.style.transform = "scale(1.05)", o.style.boxShadow = "0 6px 20px rgba(90,200,180,0.5)";
                        }), l.call(o, "mouseleave", () => {
                            o.style.transform = "scale(1)", o.style.boxShadow = "0 4px 15px rgba(90,200,180,0.35)";
                        }), await new Promise(e => {
                            l.call(o, "click", () => {
                                t.innerHTML = n, e();
                            }, {
                                once: !0
                            });
                        }));
                    }
                }
                setTimeout(() => {
                    D(), Ye("Starting bypass...");
                    const n = o => {
                        lvRequest({
                            method: "POST",
                            url: i,
                            headers: {
                                "Content-Type": "application/json"
                            },
                            data: JSON.stringify({
                                URL: t,
                                userAndHash: e
                            }),
                            timeout: 6e4,
                            onerror: function(e) {
                                o < 2 ? (Ye("Connection hiccup, retrying... (" + o + "/2)"), setTimeout(() => n(o + 1), 2e3)) : Ye("Backend request failed. Check your connection and refresh.");
                            },
                            ontimeout: function() {
                                o < 2 ? (Ye("Request timed out, retrying... (" + o + "/2)"), setTimeout(() => n(o + 1), 2e3)) : Ye("Backend request timed out. Please refresh.");
                            },
                            onload: function(n) {
                                if (n.status < 200 || n.status >= 300) return void Ye("Backend returned an error. Please refresh and try again.");
                                if (Ye("Processing Linkvertise link, this can take up to 30 seconds. Stuck here? Refresh the page, Bypass X probably failed to bypass the link..."), 
                                !n.responseText) return void Ye("Backend returned an empty response. Please refresh.");
                                let o = null;
                                try {
                                    o = JSON.parse(n.responseText);
                                } catch (e) {
                                    return void Ye("Backend returned invalid data. Please refresh and retry.");
                                }
                                if (o && "object" == typeof o) if (j("linkvertise_url", t), j("linkvertise_userAndHash", e), 
                                j("linkvertise_response", o), o.error) Ye(String(o.error)); else {
                                    if (Ye("Link bypassed! Getting it ready..."), "paste" === o.type) return "string" == typeof o.resp && o.resp.length ? (Xe(o.resp), 
                                    void (v = !0)) : (console.error("[BYPASS X] Invalid paste payload:", o), void Ye("Bypass succeeded but response was invalid. Please refresh."));
                                    if ("url" === o.type) {
                                        const e = o.resp;
                                        return "string" == typeof e && /^https?:\/\//.test(e) ? (function(e) {
                                            const t = R(), n = t ? `Bypassed in ${t}!` : "Bypass complete!", o = B("z7e72fe9c99");
                                            if (!o) return;
                                            const a = le().openNewTab ? "_blank" : "_self";
                                            let i = !1;
                                            o.innerHTML = `\n            <span class="z4917569771">${n}</span>\n            <div id="ze1f09ad4e5" class="z4ebc120a67">Link expires in 9s</div>\n            <a id="z25fc58ecfa" href="${e}" target="${a}" rel="noopener" referrerpolicy="origin" class="zb224a43bf9">Open Destination</a>\n        `;
                                            const r = B("z25fc58ecfa"), s = B("ze1f09ad4e5"), c = () => !i && (i = !0, clearInterval(u), 
                                            o.innerHTML = '<p style="color:#ff8a80;font-size:14px;margin:0;line-height:1.6;">This hash has already been used.<br>Refresh the page to bypass again.</p>', 
                                            !0);
                                            l.call(r, "click", t => {
                                                i ? t.preventDefault() : (t.preventDefault(), t.stopImmediatePropagation(), c(), 
                                                "_blank" === a ? window.open(e, "_blank", "noopener") : window.location.href = e);
                                            }, !0), l.call(r, "auxclick", e => {
                                                if (1 === e.button) {
                                                    if (i) return void e.preventDefault();
                                                    c();
                                                }
                                            }, !0);
                                            let d = 9;
                                            const u = setInterval(() => {
                                                d = Math.round(10 * (d - 1)) / 10, s && (s.textContent = `Link expires in ${d}s`), 
                                                d <= 0 && (clearInterval(u), i = !0, o.innerHTML = '<p style="color:#ff8a80;font-size:14px;margin:0;line-height:1.6;">Your hash expired.<br>Refresh the page and bypass your link again.</p>');
                                            }, 1e3);
                                            if (__brutal()) {
                                                try {
                                                    i = !0;
                                                    clearInterval(u);
                                                    location.assign(e);
                                                } catch (err) {
                                                    location.assign(e);
                                                }
                                            }
                                        }(e), void (v = !0)) : (console.error("[BYPASS X] Invalid destination URL payload:", o), 
                                        void Ye("Bypass succeeded but destination URL was invalid. Please refresh."));
                                    }
                                    Ye("Bypass response was not recognized. Please refresh and retry.");
                                } else Ye("Backend returned an invalid payload. Please refresh.");
                            }
                        });
                    };
                    n(1);
                }, n), setInterval(() => {
                    document.querySelectorAll('[class*="fc-"]').forEach(e => e.remove());
                }, 200);
            }();
        } else if ("snipe" === d) {
            if ("/taskCompleted" === rt) return;
            const e = /z-index\s*:\s*2\s*;/i;
            let t = null;
            const n = t => !(!t || "IFRAME" !== t.tagName) && e.test(t.getAttribute("style") || ""), o = () => {
                const e = document.getElementsByTagName("iframe");
                for (let o = 0; o < e.length; o++) {
                    const a = e[o];
                    if (n(a)) {
                        t = a;
                        try {
                            window.z5e89b0f733 = a;
                        } catch (e) {}
                        return;
                    }
                }
            }, a = () => {
                setTimeout(o, 5e3);
            };
            "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", a, {
                once: !0
            }) : a(), window.addEventListener("message", e => {
                const n = e && e.data;
                if (!n || "object" != typeof n || !0 !== n.zad57a4438a) return;
                if (!t || e.source !== t.contentWindow) return;
                const o = "string" == typeof n.url ? n.url.trim() : "";
                /^https?:\/\//.test(o);
            });
        } else if ("rekonise" === d) {
            if ("/" === rt || "" === rt) return;
            !async function() {
                let e;
                const t = setTimeout(async () => {
                    if (e = document.getElementById("ng-state"), e) {
                        He(), Ke(), Ye("Starting bypass, please be patient. This can take upto 10 seconds...");
                        const n = JSON.parse(e.textContent);
                        let o, a, i, r = "", s = "";
                        for (const e in n) for (const t in n[e]) if ("b" === t) for (const l in n[e][t]) {
                            if ("actions" === l) {
                                const s = n[e][t][l];
                                for (const e in s) {
                                    for (const t in s[e]) "value" === t && (o = s[e][t]), "type" === t && (a = s[e][t]), 
                                    "unlockId" === t && (i = s[e][t]);
                                    await (async () => {
                                        GM_xmlhttpRequest({
                                            method: "POST",
                                            url: "https://api.rekonise.com/traffic/action-completed",
                                            headers: {
                                                "Content-Type": "application/json"
                                            },
                                            data: JSON.stringify({
                                                actionType: a,
                                                actionValue: o,
                                                slug: r
                                            }),
                                            onload: function(e) {
                                                e.status;
                                            }
                                        });
                                    })();
                                }
                            }
                            "slug" === l && (r = n[e][t][l]), "unlock_token" === l && (s = n[e][t][l]);
                        }
                        Ye("Waiting for unlock, this can take upto 10 seconds..."), await be(5e3);
                        let l = 0;
                        const c = 10, d = () => {
                            l++, GM_xmlhttpRequest({
                                method: "GET",
                                url: "https://api.rekonise.com/social-unlocks/" + r + "/unlock?token=" + s,
                                onload: function(e) {
                                    if (200 === e.status) {
                                        const t = JSON.parse(e.responseText);
                                        if (t.url) return void Qe(t.url);
                                        if (t.snippet) return void Xe(t.snippet.content);
                                        if (t.file) return void Qe(t.file);
                                    } else {
                                        if (!(l < c)) return void Ye("Unlock failed. Please refresh and try again.");
                                        setTimeout(d, 1e3);
                                    }
                                },
                                onerror: function() {
                                    l < c ? setTimeout(d, 1e3) : Ye("Unlock failed. Please refresh and try again.");
                                }
                            });
                        };
                        d(), clearInterval(t);
                    }
                }, 1e3);
            }();
        } else if ("lockr" === d) {
            if ("/" === rt || "" === rt) return;
            const e = async () => {
                const e = rt.split("/").filter(Boolean)[0], t = location.hostname.endsWith("lockr.net") ? "lockr.net" : "lockr.so", n = localStorage.getItem("lockr:capClientId"), o = sessionStorage.getItem("lockr:lockerSession:" + e), a = `https://${t}/api/v1/lockers/${e}/view?lang=en-GB&cap_client_id=${n}&session_id=${o}`;
                if (He(), Ke(), !await De()) return;
                Ye("Starting bypass....");
                const i = await new Promise((e, t) => {
                    GM_xmlhttpRequest({
                        method: "GET",
                        url: a,
                        headers: {
                            Accept: "*/*"
                        },
                        onload: function(n) {
                            try {
                                const t = JSON.parse(n.responseText);
                                e(t);
                            } catch (e) {
                                t(e);
                            }
                        },
                        onerror: function(e) {
                            Ye("Failed to fetch lockr.so backend response. Please refresh."), t(e);
                        }
                    });
                }), {token: r, tasks: s, user_id: l, session_id: c, setup: d} = i.data;
                Ye("Bypassing tasks, please be patient...");
                for (let o = 0; o < s.length; o++) {
                    const a = s[o], i = [ {
                        taskId: a.id,
                        device: "DESKTOP",
                        country: "GB",
                        position: o + 1,
                        network: a.network,
                        setup: d,
                        session_id: c,
                        cap_client_id: n,
                        pageId: e,
                        publisherId: l
                    } ];
                    await new Promise(n => {
                        GM_xmlhttpRequest({
                            method: "POST",
                            url: `https://${t}/${e}`,
                            headers: {
                                "Content-Type": "application/json"
                            },
                            data: JSON.stringify(i),
                            onload: function(e) {
                                n();
                            },
                            onerror: function(e) {
                                Ye("Failed to fetch lockr.so failed to complete task. Please report this in the Discord."), 
                                n();
                            }
                        });
                    });
                    const u = `https://${t}/api/v1/lockers/${e}/task?token=${r}`;
                    await new Promise(e => {
                        const t = setInterval(() => {
                            GM_xmlhttpRequest({
                                method: "GET",
                                url: u,
                                headers: {
                                    Accept: "*/*"
                                },
                                onload: function(n) {
                                    try {
                                        const o = JSON.parse(n.responseText);
                                        o.data && !0 === o.data.success && (clearInterval(t), e());
                                    } catch (e) {
                                        return void Ye("Failed to fetch lockr.so failed to complete task. Please report this in the Discord.");
                                    }
                                },
                                onerror: function(e) {
                                    Ye("Failed to fetch lockr.so failed to complete task. Please report this in the Discord.");
                                }
                            });
                        }, 5e3);
                    });
                }
                Ye("Bypassed all tasks! Waiting for " + t + " to send the destination...");
                const u = `https://${t}/api/v1/lockers/${e}/unlock?token=${r}`;
                Qe(await new Promise(e => {
                    const t = setInterval(() => {
                        GM_xmlhttpRequest({
                            method: "GET",
                            url: u,
                            headers: {
                                Accept: "*/*"
                            },
                            onload: function(n) {
                                try {
                                    const o = JSON.parse(n.responseText);
                                    o.data && o.data.target && (clearInterval(t), e(o.data.target));
                                } catch (e) {
                                    return void Ye("Failed to fetch lockr.so failed to get final destination. Please refresh and retry.");
                                }
                            },
                            onerror: function(e) {
                                Ye("Failed to fetch lockr.so failed to get final destination. Please refresh and retry.");
                            }
                        });
                    }, 5e3);
                }));
            };
            "complete" === document.readyState ? e() : window.addEventListener("load", e);
        }
    }();
}

/* ══════════════════════════════════════════════════════════════════════════
   cfcard-fast v3 · finish the Cloudflare gate card + its follow-up steps
   ──────────────────────────────────────────────────────────────────────────
   The turnstile widget is NEVER touched (no taps, no execute(), no code
   inside provider frames — synthetic taps get flagged). The slowness lives
   in everything AROUND the check:
     1. the widget's script arrives late            → warm it (network hint)
     2. the card sits off-screen, auto-check stalls → scroll it into view
     3. the check passes and "Continue" waits for a human
                                                   → press the page's OWN
                                                     Continue the instant the
                                                     token lands (≤2 presses,
                                                     never inside the widget,
                                                     never a busy button)
     4. the follow-up flow steps ("Done", "Continue", "Open destination") sit
        waiting for taps → press each page-level step ONCE the instant it is
        enabled — but ONLY on the providers' own task pages (the Bypass X card
        owns the page), never on keysystem/gateway pages where the engine
        drives its own steps, never while the Bypass X card is busy
        (processing/bypassing), never disabled/busy, never inside a widget,
        never the safety-countdown skip, never social/invite/ad links.

   v3 scoping (the v2.0.15 lesson: a presser that runs everywhere fights the
   engine's own clicks → handler restarts → broken redirects and slower
   flows). Phase C requires ALL of:
       • task host (lootlabs.gg / work.ink / linkvertise family),
       • the Bypass X card anchor (#z7e72fe9c99 / #z4602579d17 / #z18b9b2fb3d),
       • the Bypass X status is NOT busy (processing|bypassing|preparing|
         starting|waiting Ns — "Waiting for completion" is a GO),
       • a check already happened (token seen / gate passed).
   Shared by Mist-Alli and All Round Bypasser Zen (single-run guard).
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
    "use strict";
    if (window.top !== window.self) return;
    try { if (window.__arbCfcardFast) return; window.__arbCfcardFast = true; } catch (e) {}

    const LOG = [];
    try { window.__arbCfcardFastLog = LOG; } catch (e) {}

    /* 1 · warm the widget's script (pure network hint — never executes it) */
    const warmed = new Set();
    function warm(src) {
        try {
            if (!src || warmed.has(src)) return;
            warmed.add(src);
            const l = document.createElement("link");
            l.rel = "preload";
            l.as = "script";
            l.href = src;
            (document.head || document.documentElement).appendChild(l);
        } catch (e) {}
    }
    warm("https://challenges.cloudflare.com/turnstile/v0/api.js");
    function scanWarm() {
        try {
            for (const s of document.querySelectorAll('script[src*="challenges.cloudflare.com"]')) warm(s.src);
        } catch (e) {}
    }
    try {
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scanWarm);
        else scanWarm();
    } catch (e) {}

    const IN_WIDGET = "iframe, .cf-turnstile, #challenge, [data-sitekey], .h-captcha, [data-hcaptcha-widget-id], [data-turnstile-id]";
    const GATE_TEXT = /confirm you are human|complete the quick check|verify (that )?you are human|protected by cloudflare/i;
    const BTN_RE = /^(continue|proceed|done|next|start|skip|open\s+destination)\b/i;
    const FLOW_RE = /^(done|continue|proceed|next|finish|open\s+destination)\b/i;
    const BUSY_RE = /verif(y|ying)|loading|please\s*wait|working|processing|starting/i;
    /* the safety-countdown skip (#zf38d78b2c4) is a deliberate anti-detection
       wait on the retry path — never auto-press it; social/invite destinations
       and ad-ish buttons are never auto-pressed (standing rules) */
    const NEVER_IDS = /zf38d78b2c4/i;
    const SOCIAL_RE = /discord|t\.me|telegram|twitter\.com|x\.com|youtube|youtu\.be|instagram|facebook|reddit|mailto:|\/invite\//i;
    const AD_RE = /google|sign\s*in|log\s*in|subscribe|download|install|allow|free|offer|claim|buy|shop/i;
    /* phase C lives ONLY on the providers' task pages, anchored to the Bypass X
       card, and holds while the embed is busy */
    const TASK_HOST = /(?:^|\.)(?:lootlabs\.gg|work\.ink|linkvertise\.(?:com|net|download)|link-to\.net|direct-link\.net|link-target\.net|link-hub\.net|link-center\.net|file-link\.net|up-to-down\.net)$/i;
    const EMBED_BUSY_RE = /\bprocessing\b|bypassing|preparing|starting|waiting\s+\d+s/i;

    function token() {
        try {
            const w0 = (typeof unsafeWindow !== "undefined" && unsafeWindow) ? unsafeWindow : window;
            if (/\/captcha/i.test(location.pathname) && typeof w0.TOKEN === "string" && w0.TOKEN.trim().length > 8) return w0.TOKEN.trim();
        } catch (e) {}
        try {
            for (const el of document.querySelectorAll('[name="cf-turnstile-response"]')) {
                const v = el && el.value ? String(el.value) : "";
                if (v.length > 8) return v;
            }
        } catch (e) {}
        /* custom verification cards keep the token out of the standard
           response field — the provider APIs still know the solved state
           (read-only: we never poke or re-run the check) */
        try {
            const w = (typeof unsafeWindow !== "undefined" && unsafeWindow) ? unsafeWindow : window;
            for (const api of [w.turnstile, w.hcaptcha, w.grecaptcha]) {
                if (!api || typeof api.getResponse !== "function") continue;
                try {
                    const r = api.getResponse();
                    if (typeof r === "string" && r.length > 8) return r;
                } catch (e) {}
                try {
                    for (const el of document.querySelectorAll("[data-turnstile-id]")) {
                        const r2 = api.getResponse(el.getAttribute("data-turnstile-id"));
                        if (typeof r2 === "string" && r2.length > 8) return r2;
                    }
                } catch (e) {}
            }
        } catch (e) {}
        return "";
    }
    function widget() {
        try { return document.querySelector(".cf-turnstile, [data-sitekey], #challenge, .h-captcha"); } catch (e) { return null; }
    }
    function gateVisible() {
        try {
            if (widget()) return true;
            const b = document.body;
            return !!b && GATE_TEXT.test((b.textContent || "").slice(0, 20000));
        } catch (e) { return false; }
    }

    /* PC fix · popup-blocker-proof destination opener. Desktop Chrome
       blocks window.open() without a real user gesture — GM_openInTab is
       exempt and opens a focused foreground tab. Honors the embed's own
       openNewTab setting (same GM key). */
    function openDestination(href) {
        try {
            let newTab = true;
            try { if (typeof GM_getValue === "function") newTab = GM_getValue("openNewTab", true) !== false; } catch (e) {}
            if (newTab && typeof GM_openInTab === "function") {
                try { GM_openInTab(String(href), { active: true, insert: true }); return; } catch (e) {}
            }
            if (newTab) {
                try { const w2 = window.open(String(href), "_blank", "noopener"); if (w2) return; } catch (e) {}
            }
        } catch (e) {}
        try { location.href = String(href); } catch (e) {}
    }
    /* ═══ Bypass X · one guarded destination opener shared by every trigger ══ */
    window.__bypassxOpenDest = function (url, el, force) {
        try {
            if (el && el.setAttribute) { try { el.setAttribute("data-bypassx-reveal", "1"); } catch (e) {} }
            const u = String(url || "").trim();
            if (!/^https?:\/\//i.test(u)) return;
            /* social and invite links are never auto-opened */
            if (/discord\.(gg|io)|t\.me\/|twitter\.com\/i\/|x\.com\/i\/|(^|\/\/)(www\.)?(instagram|facebook|youtube)\./i.test(u)) return;
            if (window.__bypassxDestOnce) return;
            /* the socket-revealed destination is the module's own to open (its
               brutal path navigates this very tab in the same instant) — every
               other trigger stands down until settle() decides */
            if (!force && window.__bypassxWsDest === u) return;
            window.__bypassxDestOnce = true;
            window.__bypassxDestUrl = u;
            openDestination(u);
        } catch (e) {}
    };
    /* ═══ Bypass X · instant destination: socket reveal + anchor sniper ═══════
       The lootlabs completion socket delivers the final destination as an
       "r:<xored payload>" message and the module then renders its reveal card,
       waiting for a click. Bypass X decodes the payload and opens the destination
       at the millisecond it is known; the sniper covers every other path by
       firing the moment a reveal anchor renders. One open per page
       (window.__bypassxDestOnce). */
    (function bypassxInstantDest() {
        try {
            const decode = function (e, t) {
                t = t || 5;
                const n = atob(e), o = n.substring(0, t), a = n.substring(t);
                let i = "";
                for (let k = 0; k < a.length; k++) i += String.fromCharCode(a.charCodeAt(k) ^ o.charCodeAt(k % o.length));
                return i;
            };
            try {
                document.documentElement.addEventListener("ll-ws-msg", function () {
                    try {
                        const e = document.documentElement.getAttribute("data-ll-ws-msg");
                        if (!e) return;
                        const i = e.indexOf("r:");
                        if (i < 0) return;
                        const u = decode(e.slice(i + 2));
                        if (!/^https?:\/\//i.test(u) || window.__bypassxWsDest) return;
                        window.__bypassxWsDest = u;
                        /* one open, decided after the module's own reveal has had its
                           instant turn: its brutal path navigates this very tab in the
                           same event — if it did, location.href already changed and we
                           stand down. If it rendered only a card (safe mode / workink),
                           we open it. The 1500 ms pass is a safety net. */
                        const href0 = location.href;
                        const settle = function () {
                            try {
                                if (window.top !== window.self) return;
                                if (location.href !== href0) return;
                                window.__bypassxOpenDest(u, null, true);
                            } catch (err) {}
                        };
                        setTimeout(settle, 100);
                        setTimeout(settle, 1500);
                    } catch (err) {}
                });
            } catch (e) {}
            const SEL = "a#z25fc58ecfa[href], a#zcc07329946[href]";
            const check = function () {
                try {
                    for (const a of document.querySelectorAll(SEL)) {
                        if (a.hasAttribute("data-bypassx-reveal")) continue;
                        window.__bypassxOpenDest(a.getAttribute("href") || "", a);
                        if (window.__bypassxDestOnce) return;
                    }
                } catch (e) {}
            };
            setInterval(check, 50);
            try {
                new MutationObserver(check).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
            } catch (e) {}
        } catch (e) {}
    })();
    /* any handler (embed or site) whose window.open gets killed by the
       popup blocker falls back to GM_openInTab — http(s) targets only */
    try {
        const nativeOpen = window.open;
        window.open = function (u, ...rest) {
            try { if (window.__bypassxDestOnce && String(u) === window.__bypassxDestUrl) return { closed: false, close() {} }; } catch (e) {}
            let w2 = null;
            try { w2 = nativeOpen.call(window, u, ...rest); } catch (e) {}
            if (!w2 && /^https?:/i.test(String(u || ""))) {
                try {
                    if (typeof GM_openInTab === "function") {
                        GM_openInTab(String(u), { active: true, insert: true });
                        return { closed: false, close() {} };
                    }
                } catch (e) {}
                try { location.href = String(u); return { closed: false, close() {} }; } catch (e) {}
            }
            return w2;
        };
    } catch (e) {}

    /* shared press eligibility — the guards that make a press safe */
    function usable(el) {
        if (el && el.dataset && el.dataset.bypassxGate) return false;
        if (el && el.id === "go" && /\/captcha/i.test(location.pathname)) return false;
        try {
            if (!el || !el.tagName) return false;
            if (el.closest && el.closest(IN_WIDGET)) return false;
            if (el.id && NEVER_IDS.test(String(el.id))) return false;
            if (el.tagName === "A") {
                const h = el.getAttribute("href") || "";
                if (/^https?:/i.test(h) && SOCIAL_RE.test(h)) return false;
            }
            const label = (el.textContent || el.value || "").replace(/\s+/g, " ").trim();
            if (!label || label.length > 48) return false;
            if (BUSY_RE.test(label)) return false;
            if (el.disabled) return false;
            if (el.getAttribute && (el.getAttribute("aria-disabled") === "true" || el.getAttribute("aria-busy") === "true")) return false;
            if (el.querySelector && el.querySelector('[class*="spin"], [class*="loader"], [class*="progress"], [class*="pending"]')) return false;
            const r = el.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return false;
            return label;
        } catch (e) { return false; }
    }
    const SELECTOR = "button, a, [role=button], input[type=button], input[type=submit]";
    /* every element we clicked — each one at most once */
    const pressedEls = new WeakSet();
    const tokenEls = new WeakSet();
    const flowLabels = new Map();

    /* 2 · keep the card in view — the auto-check runs promptly when the
       widget isn't stuck off-screen (mobile pages are tall) */
    let scrolled = false;
    function ensureView() {
        if (scrolled) return;
        const w = widget();
        if (!w) return;
        scrolled = true;
        try {
            const card = w.closest("div, section, form") || w;
            card.scrollIntoView({ block: "center" });
        } catch (e) { try { w.scrollIntoView(); } catch (e2) {} }
    }

    /* 3 · press the page's own Continue when the check's token lands (v1).
       Gate-scoped: it only ever acts while the verification card is up.
       v1 retry semantics kept: up to 2 presses of the same button, ≥250ms
       apart; flow phase never re-presses these (tokenEls). */
    let presses = 0, lastPress = 0;
    function pressContinue() {
        if (presses >= 2 || stopped) return;
        if (!token()) return;
        const now = Date.now();
        if (presses === 1 && now - lastPress < 250) return;
        try {
            for (const el of document.querySelectorAll(SELECTOR)) {
                try {
                    const label = usable(el);
                    if (!label || !BTN_RE.test(label)) continue;
                    presses += 1;
                    lastPress = now;
                    LOG.push("token-continue:" + label);
                    tokenEls.add(el);
                    el.click();
                    return;
                } catch (e) {}
            }
        } catch (e) {}
    }

    /* 4 · flow-step presser — Done → Continue → Open destination, each once,
       the instant it is enabled. Triple-scoped (host + Bypass X card + not-busy)
       so it can never fight the engine on keysystem pages. */
    let flowPresses = 0, lastFlowActivity = 0, revealClicked = false;
    function flowActive() {
        return gateEver && (presses > 0 || !!token() || !gateVisible());
    }
    function phaseCReady() {
        try {
            if (!TASK_HOST.test(location.hostname)) return false;
            const card = document.getElementById("z7e72fe9c99") || document.getElementById("z4602579d17") || document.getElementById("z18b9b2fb3d");
            if (!card) return false;
            const st = document.getElementById("z18b9b2fb3d");
            if (st && EMBED_BUSY_RE.test((st.textContent || "").trim())) return false;
        } catch (e) { return false; }
        return flowActive();
    }
    function pressFlow() {
        if (stopped || flowPresses >= 6) return;
        if (!phaseCReady()) return;
        try {
            /* step buttons first (Done → Continue → Open destination), the
               destination reveal last — the page's own order */
            for (const el of document.querySelectorAll(SELECTOR)) {
                try {
                    if (pressedEls.has(el) || tokenEls.has(el)) continue;
                    if (el.id && String(el.id) === "z25fc58ecfa") continue;
                    const label = usable(el);
                    if (!label || !FLOW_RE.test(label)) continue;
                    if (AD_RE.test(label)) continue;
                    const key = label.toLowerCase();
                    if (flowLabels.has(key)) continue;
                    flowLabels.set(key, 1);
                    flowPresses += 1;
                    lastFlowActivity = Date.now();
                    LOG.push("flow:" + label);
                    pressedEls.add(el);
                    el.click();
                    return;
                } catch (e) {}
            }
            /* the Bypass X destination reveal — navigate ourselves: the embed's
               handler uses window.open (popup-blocked on PC) and the anchor's
               own _blank default would risk a duplicate background tab */
            const rev = document.querySelector("a#z25fc58ecfa");
            if (rev && !rev.hasAttribute("data-bypassx-reveal") && !revealClicked && !pressedEls.has(rev) && flowActive()) {
                const href = rev.getAttribute("href") || "";
                if (/^https?:\/\//i.test(href) && usable(rev)) {
                    revealClicked = true;
                    flowPresses += 1;
                    lastFlowActivity = Date.now();
                    LOG.push("reveal:" + href.slice(0, 80));
                    pressedEls.add(rev);
                    window.__bypassxOpenDest(href, rev);
                    return;
                }
            }
        } catch (e) {}
    }

    /* one quiet poll + one throttled observer — nothing chatty (a busy page
       is exactly what makes the widget's check slow). Everything disconnects
       when the work is done or the flow has gone quiet. */
    let lastRun = 0, stopped = false, gateEver = false, started = Date.now();
    function stopAll() {
        if (stopped) return;
        stopped = true;
        try { ob.disconnect(); } catch (e) {}
        try { clearInterval(poll); } catch (e) {}
    }
    function tick() {
        if (stopped) return;
        const now = Date.now();
        if (now - lastRun < 100) return;
        lastRun = now;
        try {
            const gate = gateVisible();
            if (gate) gateEver = true;
            if (gate) {
                ensureView();
                scanWarm();
                pressContinue();
            }
            pressFlow();
            /* completion: the flow went quiet after doing its work, or the
               page is a dead end — drop the observers either way */
            const quiet = now - Math.max(lastFlowActivity, lastPress);
            if (revealClicked || (flowPresses > 0 && !gate && !token() && quiet > 45000) || now - started > 180000) {
                stopAll();
            }
            if (presses >= 2 && flowPresses >= 6) stopAll();
        } catch (e) {}
    }
    const ob = new MutationObserver(tick);
    try {
        ob.observe(document.documentElement, {
            childList: true, subtree: true, attributes: true,
            attributeFilter: ["class", "disabled", "aria-disabled", "style"]
        });
    } catch (e) {}
    const poll = setInterval(tick, 100);
    tick();
})();

/* ════════════════════════════════════════════════════════════════════════
   LUARMOR CALLBACK SELF-HEAL (Mist-Alli 2.0.16-luarmor)
   ------------------------------------------------------------------------
   ads.luarmor.net validates every checkpoint callback URL strictly and
   answers {"success":false,"message":"Invalid callback URI (…)"} when the
   arriving URL is malformed or unregistered — leaving a dead black page.
   This module is the ONLY change to the script. It:
     · remembers every luarmor page this browser reached cleanly,
     · on the error page auto-retries ONCE with a remembered clean URL when
       one matches the same callback (truncation/encoding repair),
     · otherwise auto-goes BACK so the hub flow can continue,
     · falls back to a one-tap Back / Retry card,
     · one auto-heal per minute — never a redirect loop.
   ════════════════════════════════════════════════════════════════════════ */
(function () {
    "use strict";
    if (window.top !== window.self) return;
    if (!/(^|\.)ads\.luarmor\.net$/i.test(location.hostname || "")) return;

    const ERR_RE = /^\{\s*"success"\s*:\s*false/;
    const MSG_RE = /Invalid callback URI/i;
    const SEEN_KEY = "luarmorfix.seen.v1";
    const HEAL_KEY = "luarmorfix.heal.v1";

    function bodyText() {
        try { return ((document.body && document.body.textContent) || "").slice(0, 500).trim(); } catch (e) { return ""; }
    }
    function isErrorPage() {
        const t = bodyText();
        return ERR_RE.test(t) && MSG_RE.test(t);
    }
    function readSeen() {
        try { return JSON.parse(sessionStorage.getItem(SEEN_KEY) || "[]") || []; } catch (e) { return []; }
    }
    function pushSeen(url) {
        try {
            const now = Date.now();
            const seen = readSeen().filter(e => e && typeof e.url === "string" && now - e.t < 30 * 60 * 1000);
            if (!seen.some(e => e.url === url)) seen.push({ t: now, url: url });
            while (seen.length > 8) seen.shift();
            sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
        } catch (e) {}
    }
    function nav(url) {
        try { window.__luarmorNav = url; } catch (e) {}
        try { location.replace(url); } catch (e) { try { location.href = url; } catch (e2) {} }
    }
    function showCard() {
        try {
            if (document.getElementById("luarmorfix-card")) return;
            const d = document.createElement("div");
            d.id = "luarmorfix-card";
            d.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;background:#182232;color:#eee;padding:12px 14px;border:1px solid #d9e0eb;border-radius:8px;font:14px/1.4 system-ui,sans-serif;text-align:center";
            const p = document.createElement("p");
            p.style.cssText = "margin:0 0 8px";
            p.textContent = "Luarmor rejected this callback (usually a mangled link). Retry the page, or go back and reopen the link:";
            const back = document.createElement("button");
            back.type = "button";
            back.textContent = "Back";
            back.style.cssText = "margin:0 8px 0 0;padding:8px 14px;border:1px solid #d9e0eb;border-radius:6px;background:#22304a;color:#fff;font:14px sans-serif;cursor:pointer";
            back.addEventListener("click", () => { try { history.back(); } catch (e) {} });
            const retry = document.createElement("button");
            retry.type = "button";
            retry.textContent = "Retry";
            retry.style.cssText = "padding:8px 14px;border:1px solid #d9e0eb;border-radius:6px;background:#2b6cb0;color:#fff;font:14px sans-serif;cursor:pointer";
            retry.addEventListener("click", () => nav(location.href));
            d.appendChild(p);
            d.appendChild(back);
            d.appendChild(retry);
            (document.body || document.documentElement).appendChild(d);
        } catch (e) {}
    }
    function heal() {
        try {
            if (document.getElementById("luarmorfix-card")) return;
            const now = Date.now();
            let rec = null;
            try { rec = JSON.parse(sessionStorage.getItem(HEAL_KEY) || "null"); } catch (e) {}
            if (rec && typeof rec.t === "number" && now - rec.t <= 60000) { showCard(); return; }
            try { sessionStorage.setItem(HEAL_KEY, JSON.stringify({ t: now, path: location.pathname })); } catch (e) {}
            /* repair candidate: a remembered clean URL for the SAME callback
               where one path is a prefix of the other (truncation in flight) */
            const here = location.pathname || "";
            let twin = "";
            for (const e of readSeen()) {
                try {
                    const p = (new URL(e.url)).pathname || "";
                    if (p && here && (p.indexOf(here) === 0 || here.indexOf(p) === 0)) twin = e.url;
                } catch (err) {}
            }
            if (twin && twin !== location.href) { nav(twin); return; }
            try { history.back(); } catch (e) {}
            showCard();
        } catch (e) {}
    }
    function scan() {
        if (!isErrorPage()) { pushSeen(location.href); return; }
        heal();
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", scan, { once: true });
    } else scan();
})();

/* PC fix 2026-12-05 · guarded "please reload / refresh" recovery v2.
   v1 reloaded while the Bypass X request was still in flight and aborted it
   ("Request failed (error)" after ~17 s). The gate's / card's own remedy is
   now followed only when nothing is running: the request has settled (or
   never started) and the card is not busy — and only for text that is
   actually rendered (a <script> source containing the words does not count).
   At most once per 10 minutes. Reload only; the human check stays human. */
(function checkLoadRecovery() {
    try {
        const KEY = "bypassx.chkreload.v1";
        const NEEDLE = /could not load the check|please refresh and retry|timeout of \d+ms exceeded/i;
        const FATAL = /backend request (failed|timed out)|bypass timed out|bypass response was not recognized|backend returned (an error|an empty|invalid)/i;
        const BUSY = /\bprocessing\b|bypassing|preparing|starting|waiting|up to 2 minutes|upto 2 minutes/i;
        function renderedText() {
            try {
                const it = document.body && document.body.innerText;
                if (typeof it === "string" && it) return it;
            } catch (e) {}
            try {
                const c = document.body.cloneNode(true);
                for (const n of c.querySelectorAll("script,style,noscript,template")) n.remove();
                return c.textContent || "";
            } catch (e) { return ""; }
        }
        let hits = 0;
        const iv = setInterval(function () {
            try {
                const raw = String((document.body && document.body.textContent) || "");
                if (!NEEDLE.test(raw)) { hits = 0; return; }
                if (!NEEDLE.test(renderedText())) { hits = 0; return; }
                /* never abort the Bypass X request while it is in flight */
                try {
                    if (window.z83e5f3acdb === true && !document.documentElement.hasAttribute("data-ll-tc-status")) { hits = 0; return; }
                } catch (e) { return; }
                /* never abort a running task phase ("Waiting for completion…") */
                const st = document.getElementById("z18b9b2fb3d");
                if (st && BUSY.test(String(st.textContent || ""))) { hits = 0; return; }
                hits += 1;
                if (hits < 4) return;
                hits = 0;
                const now = Date.now();
                let last = 0;
                try { last = Number(sessionStorage.getItem(KEY) || 0) || 0; } catch (e) {}
                if (now - last < 600000) return;
                try { sessionStorage.setItem(KEY, String(now)); } catch (e) {}
                /* upstream pattern: a fatal backend failure retries once in the
                   page's own safe mode (its Bypass-detection flag, set
                   programmatically — the button itself is never clicked) */
                try { if (FATAL.test(raw) && typeof GM_setValue === "function") GM_setValue("evBypassDetectionOnce", true); } catch (e) {}
                clearInterval(iv);
                location.reload();
            } catch (e) {}
        }, 500);
    } catch (e) {}
})();


/* ═══ Bypass X · check-script rescue ══════════════════════════════════════
   The #1 PC failure: the page's own load of the check provider
   (challenges.cloudflare.com/turnstile/v0/api.js) never arrives and the
   gate dies with "Could not load the check". v2 fires ONLY once the page's
   loader is provably dead (its own failure text) — or after 25 s of
   silence — then CANCELS any stuck provider tags and executes the OFFICIAL
   api.js fetched through the userscript channel. Cancelling first means the
   provider can never boot twice (the "Verification failed" widget bug).
   The widget then renders through the REAL provider and the human solves
   it exactly as intended. Nothing is solved, skipped or spoofed — this
   only helps the check appear. Two attempts per session, never while the
   provider exists. */
(function checkScriptRescue() {
    try {
        const KEY = "bypassx.rescue.v1";
        const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        let busy = false, gateSince = 0;
        const iv = setInterval(function () {
            try {
                const w = (typeof unsafeWindow !== "undefined" && unsafeWindow) || window;
                if (w.turnstile && typeof w.turnstile.render === "function") { gateSince = 0; return; }
                if (busy) return;
                let tries = 0;
                try { tries = Number(sessionStorage.getItem(KEY) || 0) || 0; } catch (e) {}
                if (tries >= 2) return;
                const body = String((document.body && document.body.textContent) || "").slice(0, 20000);
                const dead = /could not load the check/i.test(body);
                const gate = !!document.querySelector(".cf-turnstile, [data-sitekey], #zf590f2b623") ||
                    /confirm you are human|complete the quick check/i.test(body);
                const now = Date.now();
                if (!gate && !dead) { gateSince = 0; return; }
                if (!gateSince) { gateSince = now; return; }
                let grace = 25000;
                try { if (typeof w.__bypassxRescueGrace === "number") grace = w.__bypassxRescueGrace; } catch (e) {}
                if (!dead && now - gateSince < grace) return;
                gateSince = now;
                busy = true;
                try { sessionStorage.setItem(KEY, String(tries + 1)); } catch (e) {}
                try { console.log("[Bypass X] check provider dead on screen — rescuing via userscript channel"); } catch (e) {}
                /* cancel the page's stuck loader first — api.js must boot once */
                try {
                    for (const s of document.querySelectorAll("script[src*='challenges.cloudflare.com']")) {
                        try { s.onload = s.onerror = null; } catch (e) {}
                        try { s.remove(); } catch (e) {}
                    }
                } catch (e) {}
                const inject = function (text) {
                    try {
                        if (w.turnstile && typeof w.turnstile.render === "function") return;
                        const el = document.createElement("script");
                        el.textContent = String(text || "");
                        (document.head || document.documentElement).appendChild(el);
                        el.remove();
                    } catch (e) {}
                };
                try {
                    if (typeof GM_xmlhttpRequest === "function") {
                        GM_xmlhttpRequest({
                            method: "GET", url: SRC, anonymous: true,
                            onload: function (r) { try { inject(r && r.responseText); } catch (e) {} busy = false; },
                            onerror: function () { busy = false; },
                            ontimeout: function () { busy = false; }
                        });
                    } else {
                        fetch(SRC).then(function (r) { return r.text(); }).then(inject).catch(function () {}).then(function () { busy = false; });
                    }
                } catch (e) { busy = false; }
            } catch (e) {}
        }, 500);
    } catch (e) {}
})();

/* ═══ Bypass X · status badge ═════════════════════════════════════════════
   Tiny read-only corner badge reflecting the live stage. pointer-events are
   off so it can never intercept a click. Its only job: make any stall
   readable from a screenshot — "Bypass X 1.0.1 · <stage>". */
(function bypassxHud() {
    try {
        const el = document.createElement("div");
        el.id = "bypassx-hud";
        el.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:2147483646;pointer-events:none;" +
            "font:11px/1.5 ui-monospace,Consolas,monospace;color:#5ac8b4;background:rgba(10,14,20,.82);" +
            "border:1px solid rgba(90,200,180,.35);border-radius:8px;padding:5px 9px;max-width:46vw;opacity:.92";
        el.textContent = "Bypass X Bypass · active";
        const mount = function () { try { (document.body || document.documentElement).appendChild(el); } catch (e) {} };
        if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount, { once: true });
        const t0 = Date.now();
        setInterval(function () {
            try {
                const w = (typeof unsafeWindow !== "undefined" && unsafeWindow) || window;
                const card = document.getElementById("z18b9b2fb3d");
                const ct = String((card && card.textContent) || "");
                const body = String((document.body && document.body.textContent) || "").slice(0, 20000);
                let stage = "watching";
                if (/bypassed in|bypass complete/i.test(ct)) stage = "destination opened ✓";
                else if (/request failed/i.test(ct)) stage = "request failed — auto-retry when idle";
                else if (/waiting for completion/i.test(ct)) stage = "tasks tracking — do not close";
                else if (/bypassing|processing|preparing|starting/i.test(ct)) stage = "bypass running";
                else if (/verification failed/i.test(body)) stage = "check errored — retry when idle";
                else if (/could not load the check/i.test(body)) stage = (w.turnstile ? "check failed — reload when idle" : "check script blocked — rescuing…");
                else if (/confirm you are human|complete the quick check|protected by cloudflare/i.test(body)) stage = (document.querySelector("iframe[src*='challenges.cloudflare'], .cf-turnstile iframe") ? "human check on screen — SOLVE IT" : (w.turnstile ? "check rendering…" : "check script blocked — rescuing…"));
                else if (/waiting\s+\d+s|redirecting/i.test(ct)) stage = "countdown";
                let frame = "";
                try { if (window.top !== window.self) frame = " · frame"; } catch (e) { frame = " · frame"; }
                el.textContent = "Bypass X Bypass · " + stage + frame + " · " + Math.round((Date.now() - t0) / 1000) + "s";
            } catch (e) {}
        }, 800);
    } catch (e) {}
})();

/* ═══ Bypass X · human attention alert (learned from upstream linus 6.0.1) ═══
   When the check waits on the HUMAN, say so loudly: tab-title flash, a
   best-effort beep, window focus. The check stays human — this only makes
   sure the human notices it. */
(function humanAlert() {
    try {
        let last = 0;
        setInterval(function () {
            try {
                const body = String((document.body && document.body.textContent) || "").slice(0, 20000);
                if (!/confirm you are human|complete the quick check/i.test(body)) return;
                const w = (typeof unsafeWindow !== "undefined" && unsafeWindow) || window;
                let solved = false;
                try {
                    for (const f of document.querySelectorAll('[name="cf-turnstile-response"], [name="h-captcha-response"], [name="g-recaptcha-response"]')) {
                        if (f.value && String(f.value).trim().length > 8) { solved = true; break; }
                    }
                    if (!solved && typeof w.TOKEN === "string" && w.TOKEN.trim().length > 8) solved = true;
                } catch (e) {}
                if (solved) return;
                const now = Date.now();
                if (now - last < 10000) return;
                last = now;
                try {
                    const prev = String(document.title || "").replace(/^(\u26A0 Solve the check \u00B7 )+/, "");
                    document.title = "\u26A0 Solve the check \u00B7 " + prev;
                } catch (e) {}
                try { navigator.vibrate && navigator.vibrate(200); } catch (e) {}
                try {
                    const C = window.AudioContext || window.webkitAudioContext;
                    const x = new C(), o = x.createOscillator(), g = x.createGain();
                    o.connect(g); g.connect(x.destination);
                    g.gain.value = 0.08; o.frequency.value = 880;
                    o.start();
                    setTimeout(function () { try { o.stop(); x.close(); } catch (e) {} }, 180);
                } catch (e) {}
                try { window.focus(); } catch (e) {}
                try {
                    const box = document.querySelector('.cf-turnstile, .h-captcha, .g-recaptcha, [data-sitekey], iframe[src*="challenges.cloudflare"], iframe[src*="hcaptcha"], iframe[src*="recaptcha"]');
                    if (box && box.scrollIntoView) box.scrollIntoView({ block: "center", behavior: "smooth" });
                } catch (e) {}
            } catch (e) {}
        }, 400);
    } catch (e) {}
})();

/* ═══ Bypass X · overlay cleaner (learned from upstream linus 6.0.1) ══════
   The upstream strips stray fc-* overlays that can sit over the page and eat
   clicks. Ours skips anything inside our own UI. */
(function fcStrip() {
    try {
        setInterval(function () {
            try {
                for (const e of document.querySelectorAll('[class^="fc-"], [class*=" fc-"]')) {
                    try {
                        if (e.id === "bypassx-hud") continue;
                        if (e.closest && e.closest("#bypassx-hud")) continue;
                        e.remove();
                    } catch (err) {}
                }
            } catch (e) {}
        }, 500);
    } catch (e) {}
})();
