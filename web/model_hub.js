import { app } from "../../scripts/app.js";

const STYLE_ID = "smh-panel-styles";
const DRAWER_ID = "smh-drawer";
const APP_NAME = "Model Hub";
const NODE_NAME = "soursilver-comfy-model-hub";
const APP_VERSION = "0.91.0";

const ICONS = {
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
    folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    cancel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m6.3 6.3 11.4 11.4"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4l2.9 5.88 6.5.94-4.7 4.58 1.11 6.47L12 17.2l-5.81 3.07 1.11-6.47-4.7-4.58 6.5-.94L12 2.4z"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>`,
    github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-2.02c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.42.36.78 1.06.78 2.14v3.17c0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>`,
    hf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/></svg>`,
    civitai: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 20.5 7 20.5 17 12 22 3.5 17 3.5 7 12 2"/><path d="M15 9.8a4 4 0 1 0 0 4.4"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
};

function sourceIconSvg(val) {
    if (val === "github") return `<span class="smh-opt-ico gh">${ICONS.github}</span>`;
    if (val === "huggingface") return `<span class="smh-opt-ico hf">${ICONS.hf}</span>`;
    if (val === "civitai_red" || val === "civitai.red") return `<span class="smh-opt-ico red">${ICONS.civitai}</span>`;
    if (val === "civitai_com" || val === "civitai.com") return `<span class="smh-opt-ico blue">${ICONS.civitai}</span>`;
    return `<span class="smh-opt-ico">${ICONS.globe}</span>`;
}

function getFileExt(name) {
    if (!name || typeof name !== "string") return "";
    const parts = name.split(".");
    if (parts.length < 2) return "";
    const ext = parts.pop().trim().toLowerCase();
    return ext && ext.length <= 14 ? ext : "";
}

function joinFsPath(base, ...parts) {
    const cleanBase = String(base || "").replace(/[\\/]+$/, "");
    const sep = cleanBase.includes("\\") ? "\\" : "/";
    const extras = parts
        .flatMap((p) => String(p || "").replace(/\\/g, "/").split("/"))
        .filter((p) => p && p !== ".");
    if (!cleanBase) return extras.join("/");
    return extras.length ? `${cleanBase}${sep}${extras.join(sep)}` : cleanBase;
}

function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
        button:has(.smh-actionbar-icon) { color: #6eb88d !important; }

        #${DRAWER_ID} {
            position: fixed; top: 52px; right: 16px; bottom: 16px; width: 452px;
            max-width: calc(100vw - 32px); z-index: 99999;
            background: #1a1b1d;
            color: #dcdee2;
            border: 1px solid #2e3035;
            border-radius: 14px;
            box-shadow: 0 24px 64px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 255, 255, 0.03) inset;
            display: none; flex-direction: column; overflow: hidden;
            font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            font-size: 12.5px;
            color-scheme: dark;
        }
        #${DRAWER_ID}.open { display: flex; }
        #${DRAWER_ID} *, .smh-dd-menu * { box-sizing: border-box; }
        #${DRAWER_ID} svg, .smh-dd-menu svg { width: 14px; height: 14px; flex-shrink: 0; display: block; }

        /* Scrollbars */
        #${DRAWER_ID} ::-webkit-scrollbar,
        .smh-dd-menu::-webkit-scrollbar { width: 6px; height: 6px; }
        #${DRAWER_ID} ::-webkit-scrollbar-track,
        .smh-dd-menu::-webkit-scrollbar-track { background: transparent; }
        #${DRAWER_ID} ::-webkit-scrollbar-thumb,
        .smh-dd-menu::-webkit-scrollbar-thumb { background: #33363b; border-radius: 999px; }
        #${DRAWER_ID} ::-webkit-scrollbar-thumb:hover,
        .smh-dd-menu::-webkit-scrollbar-thumb:hover { background: #464a52; }

        /* Header */
        .smh-header {
            padding: 14px 16px 13px;
            border-bottom: 1px solid #2a2c30;
            background: #1e1f22;
        }
        .smh-title-row {
            display: flex; align-items: center; justify-content: space-between;
            margin-bottom: 12px; gap: 10px;
        }
        .smh-title-group { display: flex; align-items: center; gap: 9px; min-width: 0; }
        .smh-title {
            font-size: 16.5px; font-weight: 700; color: #ededf0;
            letter-spacing: -0.02em; line-height: 1.1;
        }
        .smh-version {
            display: inline-flex; align-items: center; gap: 5px;
            padding: 2px 8px; border-radius: 999px;
            background: #25272b; border: 1px solid #35383e;
            color: #9ea2aa; font-size: 10.5px; font-weight: 600;
            letter-spacing: 0.01em; line-height: 1.3;
        }
        .smh-version-dot {
            width: 5px; height: 5px; border-radius: 999px;
            background: #6eb88d; box-shadow: 0 0 6px rgba(110, 184, 141, 0.7);
        }

        /* Segmented Tabs */
        .smh-tabs {
            display: flex; gap: 4px; padding: 3px;
            background: #151618; border: 1px solid #2b2d32; border-radius: 9px;
        }
        .smh-tab {
            flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
            padding: 7px 10px; border: 1px solid transparent; border-radius: 6px;
            background: transparent; color: #90949c; cursor: pointer;
            font-size: 12px; font-weight: 600; transition: all 0.15s ease;
        }
        .smh-tab svg { width: 13px; height: 13px; opacity: 0.85; }
        .smh-tab:hover { color: #e4e6ea; background: rgba(255, 255, 255, 0.04); }
        .smh-tab.active {
            background: linear-gradient(180deg, #43855f 0%, #356e4d 100%);
            border-color: rgba(110, 184, 141, 0.42);
            color: #ffffff;
            box-shadow: 0 2px 10px rgba(61, 125, 89, 0.34);
        }
        .smh-tab.active svg { opacity: 1; }

        /* Active Downloads Bar */
        .smh-active-bar {
            padding: 13px 16px 2px;
            background: #1a1b1d;
            display: none; flex-direction: column; gap: 10px;
        }
        .smh-dl-card {
            background: linear-gradient(180deg, #252927 0%, #202322 100%);
            border: 1px solid #35473d;
            border-radius: 12px;
            padding: 13px 14px;
            display: flex; flex-direction: column; gap: 10px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32), 0 1px 0 rgba(255, 255, 255, 0.03) inset;
        }
        .smh-dl-top { display: flex; align-items: flex-start; gap: 10px; }
        .smh-dl-icon {
            width: 24px; height: 24px; margin-top: 1px;
            display: flex; align-items: center; justify-content: center;
            color: #7cc49a; flex-shrink: 0;
        }
        .smh-dl-icon svg { width: 19px; height: 19px; }
        .smh-dl-meta { flex: 1; min-width: 0; }
        .smh-dl-title-line { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .smh-dl-name {
            font-weight: 700; font-size: 12.5px; color: #ededf0;
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .smh-dl-path {
            color: #8e939b; font-size: 11px; margin-top: 2px;
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .smh-ext-pill {
            flex-shrink: 0; padding: 2px 8px; border-radius: 999px;
            background: #2b2f33; border: 1px solid #3d4349;
            color: #a6abb3; font-size: 10px; font-weight: 600;
        }
        .smh-progress-wrap {
            width: 100%; height: 6px; border-radius: 999px;
            background: #2c3034; overflow: hidden;
        }
        .smh-progress-fill {
            height: 100%; border-radius: 999px;
            background: linear-gradient(90deg, #4a9369 0%, #78c799 100%);
            box-shadow: 0 0 10px rgba(110, 184, 141, 0.42);
            transition: width 0.2s ease;
        }
        .smh-dl-footer {
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
        }
        .smh-dl-stats {
            color: #9ea2aa; font-size: 11.5px; font-variant-numeric: tabular-nums;
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        /* Body & Sections */
        .smh-body {
            flex: 1; overflow-y: auto; padding: 14px 16px 18px;
            display: flex; flex-direction: column; gap: 13px;
        }
        .smh-section { display: flex; flex-direction: column; gap: 6px; }
        .smh-row { display: flex; gap: 8px; align-items: center; }

        /* Inputs */
        .smh-input-wrap { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; }
        .smh-input-ico {
            position: absolute; left: 11px; color: #757982;
            pointer-events: none; display: flex; align-items: center;
        }
        .smh-input-ico svg { width: 14px; height: 14px; }
        .smh-input, .smh-select {
            width: 100%; height: 36px; padding: 0 11px;
            border-radius: 8px; border: 1px solid #32353b;
            background: #151618; color: #e8eaed;
            font-size: 12.5px; font-family: inherit;
            transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
        }
        .smh-input-wrap .smh-input { padding-left: 33px; }
        .smh-input::placeholder { color: #676b73; }
        .smh-input:hover, .smh-select:hover { border-color: #42464e; }
        .smh-input:focus, .smh-select:focus {
            outline: none; border-color: #6eb88d;
            box-shadow: 0 0 0 3px rgba(110, 184, 141, 0.16);
            background: #181a1c;
        }
        .smh-select option { background: #222427; color: #e8eaed; }

        /* Custom Stylized Dropdowns */
        .smh-select-native { display: none !important; }
        .smh-dd { position: relative; width: 100%; min-width: 0; }
        .smh-dd-trigger {
            width: 100%; height: 36px; padding: 0 10px 0 11px;
            border-radius: 8px; border: 1px solid #32353b;
            background: #151618; color: #e8eaed;
            font-size: 12.5px; font-weight: 500; font-family: inherit;
            display: flex; align-items: center; justify-content: space-between; gap: 7px;
            cursor: pointer; text-align: left;
            transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
        }
        .smh-dd-trigger:hover { border-color: #444850; background: #1c1d20; }
        .smh-dd-trigger.open,
        .smh-dd-trigger:focus-visible {
            outline: none; border-color: #6eb88d;
            box-shadow: 0 0 0 3px rgba(110, 184, 141, 0.16);
            background: #1d201f;
        }
        .smh-dd-val {
            display: flex; align-items: center; gap: 7px;
            min-width: 0; flex: 1; overflow: hidden;
        }
        .smh-dd-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .smh-dd-caret {
            color: #8b8f97; display: flex; align-items: center;
            transition: transform 0.16s ease, color 0.15s ease;
        }
        .smh-dd-trigger.open .smh-dd-caret { transform: rotate(180deg); color: #7cc49a; }

        .smh-opt-ico { display: inline-flex; align-items: center; color: #9ea2aa; flex-shrink: 0; }
        .smh-opt-ico.gh { color: #e8eaed; }
        .smh-opt-ico.hf { color: #e6a944; }
        .smh-opt-ico.red { color: #db6b5e; }
        .smh-opt-ico.blue { color: #6eb88d; }

        .smh-dd-menu {
            position: fixed; z-index: 100005;
            background: #232528;
            border: 1px solid #383b42;
            border-radius: 10px;
            padding: 5px;
            box-shadow: 0 16px 40px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.03) inset;
            max-height: 248px; overflow-y: auto;
            display: flex; flex-direction: column; gap: 2px;
            font-family: Inter, system-ui, -apple-system, sans-serif;
            animation: smh-dd-in 0.11s ease-out;
        }
        @keyframes smh-dd-in {
            from { opacity: 0; transform: translateY(-4px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .smh-dd-option {
            width: 100%; border: none; background: transparent; color: #cfd2d7;
            padding: 7px 9px; border-radius: 7px; cursor: pointer;
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            font-size: 12px; font-weight: 500; font-family: inherit; text-align: left;
            transition: background 0.12s ease, color 0.12s ease;
        }
        .smh-dd-option:hover, .smh-dd-option:focus-visible {
            outline: none; background: #2e3136; color: #f1f2f4;
        }
        .smh-dd-option.selected {
            background: rgba(110, 184, 141, 0.18); color: #84cca2; font-weight: 600;
        }
        .smh-dd-option-main {
            display: flex; align-items: center; gap: 8px;
            min-width: 0; flex: 1;
        }
        .smh-dd-option-label {
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .smh-dd-check { color: #6eb88d; opacity: 0; display: flex; }
        .smh-dd-option.selected .smh-dd-check { opacity: 1; }

        /* Buttons */
        .smh-btn {
            height: 36px; padding: 0 13px; border-radius: 8px;
            border: 1px solid #35383e; background: #25272b; color: #dfe1e5;
            cursor: pointer; font-size: 12px; font-weight: 600; font-family: inherit;
            white-space: nowrap; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
            transition: all 0.15s ease;
        }
        .smh-btn:hover:not(:disabled) {
            background: #2e3035; border-color: #464a52; color: #ffffff;
        }
        .smh-btn.sm { height: 29px; padding: 0 10px; font-size: 11.5px; border-radius: 7px; }
        .smh-btn.icon-only { width: 32px; height: 32px; padding: 0; }
        .smh-btn.header-btn { height: 32px; padding: 0 11px; }
        .smh-btn.primary {
            background: linear-gradient(180deg, #43855f 0%, #356e4d 100%);
            border-color: rgba(110, 184, 141, 0.42); color: #ffffff;
            box-shadow: 0 2px 10px rgba(53, 110, 77, 0.34);
        }
        .smh-btn.primary:hover:not(:disabled) {
            background: linear-gradient(180deg, #4e966c 0%, #3e7c58 100%);
            border-color: rgba(132, 204, 162, 0.55);
        }
        .smh-btn.danger {
            background: linear-gradient(180deg, #c44d42 0%, #a53c33 100%);
            border-color: rgba(224, 112, 102, 0.42); color: #ffffff;
            box-shadow: 0 2px 8px rgba(165, 60, 51, 0.32);
        }
        .smh-btn.danger:hover:not(:disabled) {
            background: linear-gradient(180deg, #d4594d 0%, #b8443a 100%);
        }
        .smh-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        /* Cards & Results */
        .smh-card {
            border: 1px solid #2e3035; border-radius: 11px; padding: 12px;
            background: #242629; display: flex; flex-direction: column; gap: 9px;
        }
        .smh-card.inspect {
            border-color: rgba(110, 184, 141, 0.5);
            background: linear-gradient(180deg, #252a28 0%, #212423 100%);
            box-shadow: 0 0 0 1px rgba(110, 184, 141, 0.14), 0 10px 26px rgba(0, 0, 0, 0.36);
        }
        .smh-results-head {
            display: flex; align-items: center; justify-content: space-between;
            gap: 8px; margin-top: 2px;
        }
        .smh-results-title { color: #9a9ea6; font-size: 12px; font-weight: 500; }
        .smh-count-pill {
            padding: 2px 9px; border-radius: 999px;
            background: #25272b; border: 1px solid #35383e;
            color: #a6abb3; font-size: 11px; font-weight: 600; white-space: nowrap;
        }
        .smh-results-list { display: flex; flex-direction: column; gap: 9px; }

        .smh-result {
            cursor: pointer; padding: 11px 12px;
            transition: border-color 0.15s ease, background 0.15s ease, transform 0.12s ease;
        }
        .smh-result:hover {
            border-color: #6eb88d; background: #2a2c30;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.32);
        }
        .smh-result-top { display: flex; gap: 12px; align-items: center; }
        .smh-card.inspect .smh-result-top { align-items: flex-start; }
        .smh-thumb {
            width: 56px; height: 56px; border-radius: 10px;
            object-fit: cover; flex-shrink: 0;
            background: #17181a; border: 1px solid #34373d;
        }
        .smh-res-title {
            font-size: 13.5px; font-weight: 700; color: #ededf0;
            word-break: break-word; line-height: 1.25;
        }
        .smh-res-sub { color: #9498a0; font-size: 11.5px; margin-top: 2px; }
        .smh-res-meta {
            margin-top: 7px; display: flex; gap: 6px;
            flex-wrap: wrap; align-items: center;
        }

        /* Path Preview */
        .smh-path-box {
            display: flex; align-items: center; gap: 7px;
            padding: 7px 10px; border-radius: 7px;
            background: #151618; border: 1px solid #2b2e33;
            color: #96c7aa; font-size: 11px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            word-break: break-all; line-height: 1.35;
        }
        .smh-path-box svg { color: #6eb88d; width: 13px; height: 13px; flex-shrink: 0; }

        /* Badges & Pills */
        .smh-badge {
            display: inline-flex; align-items: center; gap: 4px;
            padding: 2px 8px; border-radius: 6px;
            font-size: 11px; font-weight: 600; line-height: 1.35;
            background: #2d3035; border: 1px solid #3c4047; color: #d0d3d8;
        }
        .smh-badge svg { width: 11px; height: 11px; }
        .smh-badge.red {
            background: rgba(196, 77, 66, 0.2);
            border-color: rgba(219, 107, 94, 0.38); color: #f0a79f;
        }
        .smh-badge.blue {
            background: rgba(217, 107, 56, 0.18);
            border-color: rgba(224, 124, 74, 0.38); color: #f0b18e;
        }
        .smh-badge.hf {
            background: rgba(230, 169, 68, 0.16);
            border-color: rgba(230, 169, 68, 0.36); color: #f2cc7e;
        }
        .smh-badge.gh {
            background: #2c2f34; border-color: #3d4148; color: #d4d7dc;
        }
        .smh-badge.star {
            background: rgba(230, 169, 68, 0.14);
            border-color: rgba(230, 169, 68, 0.34); color: #ebb452;
            font-weight: 700;
        }
        .smh-badge.dl {
            background: rgba(110, 184, 141, 0.14);
            border-color: rgba(110, 184, 141, 0.34); color: #84cca2;
            font-weight: 700;
        }
        .smh-badge.ok {
            background: rgba(110, 184, 141, 0.16);
            border-color: rgba(110, 184, 141, 0.38); color: #84cca2;
        }
        .smh-badge.err {
            background: rgba(196, 77, 66, 0.22);
            border-color: rgba(219, 107, 94, 0.42); color: #f2a9a2;
        }

        /* Labels, Text & Messages */
        .smh-muted { color: #93979f; font-size: 11.5px; }
        .smh-label {
            font-size: 10.5px; font-weight: 700; color: #979ba3;
            text-transform: uppercase; letter-spacing: 0.06em;
            margin-bottom: 4px; display: block;
        }
        .smh-desc {
            font-size: 11.5px; line-height: 1.5; color: #cfd2d7;
            white-space: pre-wrap; max-height: 118px; overflow-y: auto;
            padding: 9px 10px; border-radius: 8px;
            background: #17181a; border: 1px solid #2e3035;
        }
        .smh-msg {
            display: flex; align-items: center; gap: 8px;
            padding: 9px 11px; border-radius: 8px; font-size: 11.5px;
            background: #222725;
            border: 1px solid #35473d;
            color: #d8e5dd; word-break: break-word; line-height: 1.35;
        }
        .smh-msg-ico { display: flex; color: #6eb88d; flex-shrink: 0; }
        .smh-msg.error {
            background: rgba(165, 60, 51, 0.2);
            border-color: rgba(219, 107, 94, 0.42);
            color: #f4beb8;
        }
        .smh-msg.error .smh-msg-ico { color: #e07066; }

        .smh-ext-link {
            display: inline-flex; align-items: center; gap: 4px;
            font-size: 11px; font-weight: 600; color: #7cc49a; text-decoration: none;
        }
        .smh-ext-link svg { width: 11px; height: 11px; }
        .smh-ext-link:hover { color: #9ad8b4; text-decoration: underline; }
        #${DRAWER_ID} a { color: #7cc49a; text-decoration: none; }
        #${DRAWER_ID} a:hover { text-decoration: underline; }
    `;
    document.head.appendChild(style);
}

const esc = (s) => String(s ?? "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "'");

function fmtBytes(b) {
    if (!b || b <= 0) return "Unknown size";
    const u = ["B", "KB", "MB", "GB", "TB"];
    let i = 0, v = b;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return `${v.toFixed(i >= 2 ? 2 : 0)} ${u[i]}`;
}

function fmtNum(n) {
    if (!n) return "0";
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return String(n);
}

function sourceBadge(src) {
    if (src === "civitai.red") return `<span class="smh-badge red">civitai.red</span>`;
    if (src === "civitai.com") return `<span class="smh-badge blue">civitai.com</span>`;
    if (src === "huggingface") return `<span class="smh-badge hf">HuggingFace</span>`;
    if (src === "github") return `<span class="smh-badge gh">GitHub</span>`;
    return `<span class="smh-badge">${esc(src || "Direct")}</span>`;
}

function metricBadge(source, downloads) {
    if (source === "github") {
        return `<span class="smh-badge star">${ICONS.star}<span>${esc(fmtNum(downloads))}</span></span>`;
    }
    return `<span class="smh-badge dl">${ICONS.download}<span>${esc(fmtNum(downloads))}</span></span>`;
}

async function apiJson(path, opts = {}) {
    const resp = await fetch(path, {
        ...opts,
        headers: { ...(opts.body ? { "Content-Type": "application/json" } : {}), ...(opts.headers || {}) },
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
    return data;
}

let drawerInstance = null;

function buildDrawer() {
    injectStyles();
    const drawer = document.createElement("div");
    drawer.id = DRAWER_ID;

    const headerEl = document.createElement("div");
    headerEl.className = "smh-header";
    const activeBarEl = document.createElement("div");
    activeBarEl.className = "smh-active-bar";
    const bodyEl = document.createElement("div");
    bodyEl.className = "smh-body";
    drawer.append(headerEl, activeBarEl, bodyEl);
    document.body.appendChild(drawer);

    const state = {
        tab: "search", searchSource: "all", searchQuery: "", urlInput: "",
        results: [], inspected: null, selectedFileIdx: 0,
        customFilename: "", filenameEdited: false,
        selectedFolder: "checkpoints", customFolder: "", selectedTargetDir: "",
        folders: [], folderPaths: {}, roots: [], extraYamlFiles: [],
        defaultModelsDir: "", activeRootDir: "",
        activeDownloads: new Map(), history: [],
        config: {
            civitai_api_key: "",
            hf_token: "",
            github_token: "",
            civitai_domain: "civitai.red",
            models_root_mode: "auto",
        },
        statusMsg: "", statusError: false, loading: false,
    };

    let pollTimer = null;
    let activeDropdownClose = null;

    function closeOpenDropdown() {
        if (activeDropdownClose) {
            const fn = activeDropdownClose;
            activeDropdownClose = null;
            fn();
        }
    }

    function getTargetOptionsForFolder(folder) {
        if (!folder || folder === "__custom__") return [];
        return state.folderPaths[folder]?.all || [];
    }

    function syncSelectedTargetDir() {
        if (state.selectedFolder === "__custom__") {
            state.selectedTargetDir = "";
            return;
        }
        const opts = getTargetOptionsForFolder(state.selectedFolder);
        if (!opts.length) {
            state.selectedTargetDir = "";
        } else if (!opts.includes(state.selectedTargetDir)) {
            state.selectedTargetDir = state.folderPaths[state.selectedFolder]?.default || opts[0];
        }
    }

    function computeDestPreview() {
        if (state.selectedFolder === "__custom__") {
            const cleaned = (state.customFolder || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
            if (!cleaned) return state.activeRootDir || state.defaultModelsDir || "models/";
            const parts = cleaned.split("/").filter((p) => p && p !== ".");
            const top = parts[0];
            const rest = parts.slice(1);
            const knownBase = state.folderPaths[top]?.default;
            if (knownBase) return joinFsPath(knownBase, ...rest);
            return joinFsPath(state.activeRootDir || state.defaultModelsDir || "models", ...parts);
        }
        return (
            state.selectedTargetDir
            || state.folderPaths[state.selectedFolder]?.default
            || joinFsPath(state.activeRootDir || state.defaultModelsDir || "models", state.selectedFolder)
        );
    }

    function enhanceSelects(root) {
        closeOpenDropdown();
        root.querySelectorAll("select.smh-select").forEach((selectEl) => {
            if (selectEl.dataset.smhEnhanced) return;
            selectEl.dataset.smhEnhanced = "1";
            const useSourceIcons = selectEl.id === "smh-source-select";

            const wrapper = document.createElement("div");
            wrapper.className = "smh-dd";
            if (selectEl.style.width) wrapper.style.width = selectEl.style.width;
            if (selectEl.style.flexShrink) wrapper.style.flexShrink = selectEl.style.flexShrink;

            const trigger = document.createElement("button");
            trigger.type = "button";
            trigger.className = "smh-dd-trigger";
            trigger.setAttribute("aria-haspopup", "listbox");
            trigger.setAttribute("aria-expanded", "false");

            const syncTrigger = () => {
                const opt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
                const label = opt ? opt.textContent : "";
                const val = opt ? opt.value : "";
                trigger.title = label;
                trigger.innerHTML = `
                    <span class="smh-dd-val">
                        ${useSourceIcons ? sourceIconSvg(val) : ""}
                        <span class="smh-dd-text">${esc(label)}</span>
                    </span>
                    <span class="smh-dd-caret">${ICONS.chevron}</span>
                `;
            };
            syncTrigger();

            selectEl.classList.add("smh-select-native");
            selectEl.parentNode.insertBefore(wrapper, selectEl);
            wrapper.appendChild(trigger);

            const openMenu = () => {
                if (trigger.classList.contains("open")) {
                    closeOpenDropdown();
                    return;
                }
                closeOpenDropdown();

                const menu = document.createElement("div");
                menu.className = "smh-dd-menu";
                menu.setAttribute("role", "listbox");

                Array.from(selectEl.options).forEach((opt) => {
                    const item = document.createElement("button");
                    item.type = "button";
                    item.className = `smh-dd-option ${opt.value === selectEl.value ? "selected" : ""}`;
                    item.setAttribute("role", "option");
                    item.setAttribute("aria-selected", String(opt.value === selectEl.value));
                    item.title = opt.textContent;
                    item.innerHTML = `
                        <span class="smh-dd-option-main">
                            ${useSourceIcons ? sourceIconSvg(opt.value) : ""}
                            <span class="smh-dd-option-label">${esc(opt.textContent)}</span>
                        </span>
                        <span class="smh-dd-check">${ICONS.check}</span>
                    `;
                    item.onclick = (ev) => {
                        ev.stopPropagation();
                        const changed = selectEl.value !== opt.value;
                        selectEl.value = opt.value;
                        syncTrigger();
                        closeOpenDropdown();
                        if (changed) {
                            selectEl.dispatchEvent(new Event("change", { bubbles: true }));
                        }
                        trigger.focus();
                    };
                    menu.appendChild(item);
                });

                document.body.appendChild(menu);

                const rect = trigger.getBoundingClientRect();
                const minWidth = useSourceIcons ? Math.max(rect.width, 154) : rect.width;
                const width = Math.min(minWidth, window.innerWidth - 24);
                const left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12);
                const spaceBelow = window.innerHeight - rect.bottom - 12;
                const spaceAbove = rect.top - 12;
                const menuHeight = Math.min(menu.scrollHeight || 220, 248);

                menu.style.width = `${width}px`;
                menu.style.left = `${left}px`;
                if (spaceBelow < menuHeight && spaceAbove > spaceBelow) {
                    menu.style.bottom = `${window.innerHeight - rect.top + 6}px`;
                    menu.style.maxHeight = `${Math.max(120, Math.min(248, spaceAbove))}px`;
                } else {
                    menu.style.top = `${rect.bottom + 6}px`;
                    menu.style.maxHeight = `${Math.max(120, Math.min(248, spaceBelow))}px`;
                }

                trigger.classList.add("open");
                trigger.setAttribute("aria-expanded", "true");

                const onDocClick = (ev) => {
                    if (!menu.contains(ev.target) && !trigger.contains(ev.target)) closeOpenDropdown();
                };
                const onKey = (ev) => {
                    if (ev.key === "Escape") {
                        ev.preventDefault();
                        ev.stopPropagation();
                        closeOpenDropdown();
                        trigger.focus();
                    }
                };
                const onScrollOrResize = (ev) => {
                    if (ev.target && menu.contains(ev.target)) return;
                    closeOpenDropdown();
                };

                document.addEventListener("mousedown", onDocClick, true);
                window.addEventListener("keydown", onKey, true);
                window.addEventListener("resize", onScrollOrResize);
                bodyEl.addEventListener("scroll", onScrollOrResize);

                activeDropdownClose = () => {
                    menu.remove();
                    trigger.classList.remove("open");
                    trigger.setAttribute("aria-expanded", "false");
                    document.removeEventListener("mousedown", onDocClick, true);
                    window.removeEventListener("keydown", onKey, true);
                    window.removeEventListener("resize", onScrollOrResize);
                    bodyEl.removeEventListener("scroll", onScrollOrResize);
                };
            };

            trigger.onclick = (e) => {
                e.stopPropagation();
                openMenu();
            };
            selectEl.addEventListener("change", syncTrigger);
        });
    }

    function setMessage(msg, isError = false) {
        state.statusMsg = msg;
        state.statusError = isError;
        renderBody();
    }

    function renderHeader() {
        headerEl.innerHTML = `
            <div class="smh-title-row">
                <div class="smh-title-group">
                    <span class="smh-title">${esc(APP_NAME)}</span>
                    <span class="smh-version"><span class="smh-version-dot"></span>v${esc(APP_VERSION)}</span>
                </div>
                <div class="smh-row">
                    <button class="smh-btn header-btn" id="smh-refresh-btn" title="Refresh ComfyUI model lists & extra_model_paths.yaml">
                        ${ICONS.refresh}<span>Refresh</span>
                    </button>
                    <button class="smh-btn icon-only" id="smh-close-btn" title="Close (Esc)">
                        ${ICONS.close}
                    </button>
                </div>
            </div>
            <div class="smh-tabs">
                <button class="smh-tab ${state.tab === "search" ? "active" : ""}" data-tab="search">
                    ${ICONS.search}<span>Search / URL</span>
                </button>
                <button class="smh-tab ${state.tab === "history" ? "active" : ""}" data-tab="history">
                    ${ICONS.history}<span>History</span>
                </button>
                <button class="smh-tab ${state.tab === "settings" ? "active" : ""}" data-tab="settings">
                    ${ICONS.settings}<span>Settings</span>
                </button>
            </div>
        `;
        headerEl.querySelector("#smh-close-btn").onclick = () => {
            closeOpenDropdown();
            drawer.classList.remove("open");
        };
        headerEl.querySelector("#smh-refresh-btn").onclick = async () => {
            if (typeof app.refreshComboInNodes === "function") await app.refreshComboInNodes();
            await refreshFolders();
            setMessage("ComfyUI model lists and folder paths refreshed.");
        };
        headerEl.querySelectorAll(".smh-tab").forEach((btn) => {
            btn.onclick = async () => {
                closeOpenDropdown();
                state.tab = btn.dataset.tab;
                state.statusMsg = "";
                if (state.tab === "history") await refreshHistory();
                if (state.tab === "settings") await Promise.all([refreshConfig(), refreshFolders()]);
                renderHeader();
                renderBody();
            };
        });
    }

    function renderActiveBar() {
        const items = Array.from(state.activeDownloads.values());
        if (!items.length) {
            activeBarEl.style.display = "none";
            activeBarEl.innerHTML = "";
            return;
        }
        activeBarEl.style.display = "flex";
        activeBarEl.innerHTML = items.map((dl) => {
            const pct = dl.percent || 0;
            const speed = dl.speed_bps ? `${fmtBytes(dl.speed_bps)}/s` : dl.status;
            const sizeText = dl.total ? `${fmtBytes(dl.downloaded)} of ${fmtBytes(dl.total)} (${pct}%)` : fmtBytes(dl.downloaded);
            const running = dl.status === "downloading" || dl.status === "starting";
            const ext = getFileExt(dl.filename || dl.title);
            const destLabel = dl.dest_dir || `models/${dl.folder}`;
            return `
                <div class="smh-dl-card">
                    <div class="smh-dl-top">
                        <div class="smh-dl-icon">${ICONS.file}</div>
                        <div class="smh-dl-meta">
                            <div class="smh-dl-title-line">
                                <span class="smh-dl-name" title="${esc(dl.filename || dl.title)}">${esc(dl.filename || dl.title)}</span>
                                ${ext ? `<span class="smh-ext-pill">${esc(ext)}</span>` : ""}
                            </div>
                            <div class="smh-dl-path" title="${esc(destLabel)}">${esc(destLabel)}</div>
                        </div>
                    </div>
                    <div class="smh-progress-wrap"><div class="smh-progress-fill" style="width:${Math.min(100, pct)}%"></div></div>
                    <div class="smh-dl-footer">
                        <span class="smh-dl-stats">${esc(sizeText)} • ${esc(speed)}</span>
                        ${running
                            ? `<button class="smh-btn danger sm" data-cancel="${esc(dl.id)}">${ICONS.cancel}<span>Cancel</span></button>`
                            : `<span class="smh-badge ${dl.status === "completed" ? "ok" : "err"}">${esc(dl.status)}</span>`}
                    </div>
                    ${dl.error ? `<div class="smh-muted" style="color:#fca5a5;">${esc(dl.error)}</div>` : ""}
                </div>
            `;
        }).join("");

        activeBarEl.querySelectorAll("[data-cancel]").forEach((btn) => {
            btn.onclick = () => apiJson("/comfy_model_hub/cancel", {
                method: "POST", body: JSON.stringify({ task_id: btn.dataset.cancel }),
            });
        });
    }

    function applyInspected(info) {
        state.inspected = info;
        const files = info.files || [];
        const selIdx = files.findIndex((f) => f.selected);
        state.selectedFileIdx = selIdx >= 0 ? selIdx : 0;
        const selFile = files[state.selectedFileIdx];
        state.customFilename = selFile ? (selFile.filename || "") : "";
        state.filenameEdited = false;

        const suggested = info.suggested_folder || "checkpoints";
        if (state.folders.includes(suggested)) {
            state.selectedFolder = suggested;
            state.customFolder = "";
        } else {
            state.selectedFolder = "__custom__";
            state.customFolder = suggested;
        }
        syncSelectedTargetDir();
    }

    function renderStatusMsg() {
        if (!state.statusMsg) return "";
        return `
            <div class="smh-msg ${state.statusError ? "error" : ""}">
                <span class="smh-msg-ico">${state.statusError ? ICONS.alert : ICONS.check}</span>
                <span>${esc(state.statusMsg)}</span>
            </div>
        `;
    }

    function renderSearchTab() {
        let html = renderStatusMsg();
        html += `
            <div class="smh-section">
                <span class="smh-label">Paste Civitai / Hugging Face / GitHub URL</span>
                <div class="smh-row">
                    <div class="smh-input-wrap">
                        <span class="smh-input-ico">${ICONS.link}</span>
                        <input class="smh-input" id="smh-url-input" placeholder="https://civitai.red/..., huggingface.co/..., github.com/..." value="${esc(state.urlInput)}"/>
                    </div>
                    <button class="smh-btn primary" id="smh-url-load" ${state.loading ? "disabled" : ""}>Load</button>
                </div>
            </div>
            <div class="smh-section">
                <span class="smh-label">Search Models</span>
                <div class="smh-row">
                    <select class="smh-select" id="smh-source-select" style="width:124px; flex-shrink:0;">
                        <option value="all" ${state.searchSource === "all" ? "selected" : ""}>All Sites</option>
                        <option value="civitai_red" ${state.searchSource === "civitai_red" ? "selected" : ""}>Civitai.red</option>
                        <option value="civitai_com" ${state.searchSource === "civitai_com" ? "selected" : ""}>Civitai.com</option>
                        <option value="huggingface" ${state.searchSource === "huggingface" ? "selected" : ""}>HuggingFace</option>
                        <option value="github" ${state.searchSource === "github" ? "selected" : ""}>GitHub</option>
                    </select>
                    <div class="smh-input-wrap">
                        <span class="smh-input-ico">${ICONS.search}</span>
                        <input class="smh-input" id="smh-search-input" placeholder="e.g. wan2.2, flux lora, seedvr2, esrgan..." value="${esc(state.searchQuery)}"/>
                    </div>
                    <button class="smh-btn primary" id="smh-search-btn" ${state.loading ? "disabled" : ""}>Search</button>
                </div>
            </div>
        `;

        if (state.inspected) {
            const m = state.inspected;
            const files = m.files || [];
            syncSelectedTargetDir();
            const targetOpts = getTargetOptionsForFolder(state.selectedFolder);

            const folderOptions = [
                ...state.folders.map((f) => `<option value="${esc(f)}" ${state.selectedFolder === f ? "selected" : ""}>${esc(f)}</option>`),
                `<option value="__custom__" ${state.selectedFolder === "__custom__" ? "selected" : ""}>+ Custom folder...</option>`,
            ].join("");
            const fileOptions = files.map((f, idx) => {
                const label = f.repo_path ? `${f.repo_path} (${fmtBytes(f.size_bytes)})` : `[${f.version_name}] ${f.filename} (${fmtBytes(f.size_bytes)})`;
                return `<option value="${idx}" ${idx === state.selectedFileIdx ? "selected" : ""}>${esc(label)}</option>`;
            }).join("");
            const targetOptionsHtml = targetOpts.map((p) => {
                const isDef = state.defaultModelsDir && p.toLowerCase().startsWith(state.defaultModelsDir.toLowerCase());
                const tag = isDef ? "[ComfyUI Default] " : "[Extra Path] ";
                return `<option value="${esc(p)}" ${state.selectedTargetDir === p ? "selected" : ""}>${esc(tag + p)}</option>`;
            }).join("");

            html += `
                <div class="smh-card inspect">
                    <div class="smh-row" style="justify-content:space-between; align-items:flex-start;">
                        <div class="smh-result-top" style="flex:1; min-width:0;">
                            ${m.thumbnail ? `<img class="smh-thumb" src="${esc(m.thumbnail)}" />` : ""}
                            <div style="min-width:0; flex:1;">
                                <div class="smh-res-title">${esc(m.title)}</div>
                                <div class="smh-res-sub">by ${esc(m.author)} • ${esc(m.type)}${m.base_model && m.source !== "github" ? ` • ${esc(m.base_model)}` : ""}</div>
                                <div class="smh-res-meta">
                                    ${sourceBadge(m.source)}
                                    ${metricBadge(m.source, m.downloads)}
                                    <a class="smh-ext-link" href="${esc(m.page_url)}" target="_blank" rel="noopener">Open Page ${ICONS.external}</a>
                                </div>
                            </div>
                        </div>
                        <button class="smh-btn icon-only" id="smh-close-inspect" title="Close details">${ICONS.close}</button>
                    </div>
                    ${m.description ? `<div class="smh-desc">${esc(m.description)}</div>` : ""}
                    <div>
                        <span class="smh-label">File / Version (${files.length})</span>
                        <select class="smh-select" id="smh-file-select">${fileOptions || "<option>No downloadable files found</option>"}</select>
                    </div>
                    <div>
                        <span class="smh-label">Filename (optional — edit to rename)</span>
                        <div class="smh-row">
                            <input class="smh-input" id="smh-filename-input" placeholder="Default filename..." value="${esc(state.customFilename)}"/>
                            <button class="smh-btn" id="smh-filename-reset" title="Reset to original filename">Reset</button>
                        </div>
                    </div>
                    <div>
                        <span class="smh-label">Destination Folder (Suggested: ${esc(m.suggested_folder)})</span>
                        <select class="smh-select" id="smh-folder-select">${folderOptions}</select>
                    </div>
                    ${targetOpts.length > 1 ? `
                        <div>
                            <span class="smh-label">Target Location (${targetOpts.length} configured paths)</span>
                            <select class="smh-select" id="smh-target-dir-select">${targetOptionsHtml}</select>
                        </div>
                    ` : ""}
                    <div id="smh-custom-folder-wrap" style="display:${state.selectedFolder === "__custom__" ? "block" : "none"};">
                        <span class="smh-label">Custom Subfolder (relative to active models root)</span>
                        <input class="smh-input" id="smh-custom-folder-input" placeholder="e.g. SEEDVR2 or loras/wan22" value="${esc(state.customFolder)}"/>
                    </div>
                    <div class="smh-path-box" title="Exact destination directory on disk">
                        ${ICONS.folder}
                        <span id="smh-dest-preview">${esc(computeDestPreview())}</span>
                    </div>
                    <button class="smh-btn primary" id="smh-start-download" ${!files.length ? "disabled" : ""}>
                        ${ICONS.download}<span>Download</span>
                    </button>
                </div>
            `;
        }

        if (state.results.length) {
            html += `
                <div class="smh-results-head">
                    <span class="smh-results-title">Results (${state.results.length}) — click to load info & files</span>
                    <span class="smh-count-pill">${state.results.length} Result${state.results.length === 1 ? "" : "s"}</span>
                </div>
                <div class="smh-results-list">
                    ${state.results.map((r, i) => `
                        <div class="smh-card smh-result" data-res-idx="${i}">
                            <div class="smh-result-top">
                                ${r.thumbnail ? `<img class="smh-thumb" src="${esc(r.thumbnail)}" loading="lazy" />` : ""}
                                <div style="min-width:0; flex:1;">
                                    <div class="smh-res-title">${esc(r.title)}</div>
                                    <div class="smh-res-sub">by ${esc(r.author)} • ${esc(r.type)}${r.base_model && r.source !== "github" ? ` • ${esc(r.base_model)}` : ""}</div>
                                    <div class="smh-res-meta">
                                        ${sourceBadge(r.source)}
                                        ${metricBadge(r.source, r.downloads)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        }

        bodyEl.innerHTML = html;

        const urlInput = bodyEl.querySelector("#smh-url-input");
        const doInspectUrl = async () => {
            state.urlInput = urlInput.value.trim();
            if (!state.urlInput) return;
            state.loading = true;
            setMessage("Loading page info...");
            try {
                applyInspected(await apiJson("/comfy_model_hub/inspect", { method: "POST", body: JSON.stringify({ url: state.urlInput }) }));
                state.statusMsg = "";
            } catch (e) { state.statusMsg = e.message; state.statusError = true; }
            finally { state.loading = false; renderBody(); }
        };
        bodyEl.querySelector("#smh-url-load").onclick = doInspectUrl;
        urlInput.onkeydown = (e) => { if (e.key === "Enter") doInspectUrl(); };

        const srcSelect = bodyEl.querySelector("#smh-source-select");
        const qInput = bodyEl.querySelector("#smh-search-input");
        srcSelect.onchange = () => { state.searchSource = srcSelect.value; };

        const doSearch = async () => {
            state.searchSource = srcSelect.value;
            state.searchQuery = qInput.value.trim();
            if (!state.searchQuery) return;
            state.loading = true;
            setMessage("Searching...");
            try {
                const qs = new URLSearchParams({ query: state.searchQuery, source: state.searchSource, limit: "10" });
                const data = await apiJson(`/comfy_model_hub/search?${qs.toString()}`);
                state.results = data.results || [];
                state.statusMsg = data.errors?.length ? `Warnings: ${data.errors.join(" | ")}` : state.results.length ? "" : "No models found.";
                state.statusError = Boolean(data.errors?.length);
            } catch (e) { state.statusMsg = e.message; state.statusError = true; }
            finally { state.loading = false; renderBody(); }
        };
        bodyEl.querySelector("#smh-search-btn").onclick = doSearch;
        qInput.onkeydown = (e) => { if (e.key === "Enter") doSearch(); };

        bodyEl.querySelectorAll("[data-res-idx]").forEach((card) => {
            card.onclick = async () => {
                const item = state.results[Number(card.dataset.resIdx)];
                if (!item) return;
                state.loading = true;
                setMessage(`Loading ${item.title}...`);
                try {
                    applyInspected(await apiJson("/comfy_model_hub/inspect", { method: "POST", body: JSON.stringify({ source: item.source, id: item.id }) }));
                    state.statusMsg = "";
                    bodyEl.scrollTop = 0;
                } catch (e) { state.statusMsg = e.message; state.statusError = true; }
                finally { state.loading = false; renderBody(); }
            };
        });

        if (state.inspected) {
            bodyEl.querySelector("#smh-close-inspect").onclick = () => { state.inspected = null; renderBody(); };

            const fileSel = bodyEl.querySelector("#smh-file-select");
            const fnameIn = bodyEl.querySelector("#smh-filename-input");
            const fnameReset = bodyEl.querySelector("#smh-filename-reset");
            const destPreview = bodyEl.querySelector("#smh-dest-preview");

            fileSel.onchange = () => {
                state.selectedFileIdx = Number(fileSel.value);
                const f = (state.inspected.files || [])[state.selectedFileIdx];
                state.customFilename = f ? (f.filename || "") : "";
                state.filenameEdited = false;
                fnameIn.value = state.customFilename;
            };

            fnameIn.oninput = () => {
                const f = (state.inspected.files || [])[state.selectedFileIdx];
                state.customFilename = fnameIn.value;
                state.filenameEdited = Boolean(fnameIn.value.trim() && fnameIn.value.trim() !== (f?.filename || ""));
            };

            fnameReset.onclick = () => {
                const f = (state.inspected.files || [])[state.selectedFileIdx];
                state.customFilename = f ? (f.filename || "") : "";
                state.filenameEdited = false;
                fnameIn.value = state.customFilename;
            };

            const folderSel = bodyEl.querySelector("#smh-folder-select");
            const targetDirSel = bodyEl.querySelector("#smh-target-dir-select");
            const customIn = bodyEl.querySelector("#smh-custom-folder-input");

            folderSel.onchange = () => {
                state.selectedFolder = folderSel.value;
                state.selectedTargetDir = "";
                syncSelectedTargetDir();
                renderBody();
            };

            if (targetDirSel) {
                targetDirSel.onchange = () => {
                    state.selectedTargetDir = targetDirSel.value;
                    if (destPreview) destPreview.textContent = computeDestPreview();
                };
            }

            customIn.oninput = () => {
                state.customFolder = customIn.value;
                if (destPreview) destPreview.textContent = computeDestPreview();
            };

            bodyEl.querySelector("#smh-start-download").onclick = async () => {
                const file = (state.inspected.files || [])[state.selectedFileIdx];
                if (!file) return;
                if (state.selectedFolder === "__custom__" && !state.customFolder.trim()) {
                    setMessage("Please enter a custom folder name.", true);
                    return;
                }
                const customNameToSend = state.filenameEdited ? state.customFilename.trim() : "";
                try {
                    const res = await apiJson("/comfy_model_hub/download", {
                        method: "POST",
                        body: JSON.stringify({
                            url: file.download_url,
                            filename: file.filename,
                            custom_filename: customNameToSend,
                            folder: state.selectedFolder,
                            custom_folder: state.selectedFolder === "__custom__" ? state.customFolder.trim() : "",
                            target_dir: state.selectedFolder === "__custom__" ? "" : (state.selectedTargetDir || ""),
                            source: state.inspected.source,
                            title: state.inspected.title,
                            page_url: state.inspected.page_url,
                        }),
                    });
                    if (res.download) {
                        state.activeDownloads.set(res.download.id, res.download);
                        renderActiveBar();
                        startPolling();
                    }
                    setMessage(`Download initiated: ${res.download?.filename || customNameToSend || file.filename}`);
                } catch (e) { setMessage(e.message, true); }
            };
        }

        enhanceSelects(bodyEl);
    }

    function renderHistoryTab() {
        let html = `
            <div class="smh-row" style="justify-content:space-between;">
                <div class="smh-row">
                    <span class="smh-res-title">Download History</span>
                    <span class="smh-count-pill">${state.history.length}</span>
                </div>
                <button class="smh-btn danger sm" id="smh-clear-hist" ${!state.history.length ? "disabled" : ""}>Clear All</button>
            </div>
        `;
        if (!state.history.length) {
            html += `<div class="smh-card smh-muted">No downloads recorded yet.</div>`;
        } else {
            html += `<div class="smh-results-list">` + state.history.map((h) => {
                const dt = h.timestamp ? new Date(h.timestamp * 1000).toLocaleString() : "";
                const loc = h.dest_dir || `models/${h.folder}`;
                return `
                    <div class="smh-card">
                        <div class="smh-row" style="justify-content:space-between; align-items:flex-start;">
                            <strong style="word-break:break-all; color:#f8fafc; font-size:12.5px;">${esc(h.filename || h.title)}</strong>
                            <span class="smh-badge ${h.status === "completed" ? "ok" : "err"}">${esc(h.status)}</span>
                        </div>
                        <div class="smh-muted" style="word-break:break-all;">${esc(loc)} • ${fmtBytes(h.size_bytes)}</div>
                        <div class="smh-row" style="justify-content:space-between;">
                            <div class="smh-row" style="gap:7px;">${sourceBadge(h.source)} <span class="smh-muted">${esc(dt)}</span></div>
                            <div class="smh-row">
                                ${h.page_url ? `<a class="smh-ext-link" href="${esc(h.page_url)}" target="_blank" rel="noopener">Page ${ICONS.external}</a>` : ""}
                                <button class="smh-btn icon-only" style="width:26px; height:26px;" data-del-hist="${esc(h.id)}" title="Remove">${ICONS.close}</button>
                            </div>
                        </div>
                        ${h.error ? `<div class="smh-muted" style="color:#fca5a5;">${esc(h.error)}</div>` : ""}
                    </div>
                `;
            }).join("") + `</div>`;
        }
        bodyEl.innerHTML = html;
        bodyEl.querySelector("#smh-clear-hist").onclick = async () => {
            await apiJson("/comfy_model_hub/history", { method: "DELETE" });
            await refreshHistory(); renderBody();
        };
        bodyEl.querySelectorAll("[data-del-hist]").forEach((btn) => {
            btn.onclick = async () => {
                await apiJson(`/comfy_model_hub/history?id=${encodeURIComponent(btn.dataset.delHist)}`, { method: "DELETE" });
                await refreshHistory(); renderBody();
            };
        });
    }

    function renderSettingsTab() {
        const rootOptions = [
            `<option value="auto" ${(state.config.models_root_mode || "auto") === "auto" ? "selected" : ""}>Auto (Prefer extra_model_paths.yaml)</option>`,
            ...state.roots.map((r) => {
                const label = `Extra [${r.name}]: ${r.models_root || r.base_path}`;
                return `<option value="${esc(r.id)}" ${state.config.models_root_mode === r.id ? "selected" : ""}>${esc(label)}</option>`;
            }),
            `<option value="comfy_default" ${state.config.models_root_mode === "comfy_default" ? "selected" : ""}>ComfyUI Default (${esc(state.defaultModelsDir || "models/")})</option>`,
        ].join("");

        const yamlSummary = state.extraYamlFiles.length
            ? `Detected: ${state.extraYamlFiles.join(", ")}`
            : "No extra_model_paths.yaml detected — using ComfyUI's default models directory.";

        let html = renderStatusMsg();
        html += `
            <div class="smh-card">
                <span class="smh-label">Model Storage Location (extra_model_paths.yaml)</span>
                <select class="smh-select" id="smh-models-root-mode">${rootOptions}</select>
                <div class="smh-path-box" title="Active root used for downloads">
                    ${ICONS.folder}
                    <span>${esc(state.activeRootDir || state.defaultModelsDir || "models/")}</span>
                </div>
                <span class="smh-muted" style="word-break:break-all;">${esc(yamlSummary)}</span>
            </div>
            <div class="smh-card">
                <span class="smh-label">Civitai API Key (works for civitai.com & civitai.red)</span>
                <div class="smh-row">
                    <input type="password" class="smh-input" id="smh-civitai-key" value="${esc(state.config.civitai_api_key)}" placeholder="Paste Civitai API key..."/>
                    <button class="smh-btn" id="smh-toggle-civitai">Show</button>
                </div>
                <span class="smh-muted">Saved in custom_nodes/${esc(NODE_NAME)}/data/config.json.</span>
            </div>
            <div class="smh-card">
                <span class="smh-label">Hugging Face Token (Optional — for gated models)</span>
                <div class="smh-row">
                    <input type="password" class="smh-input" id="smh-hf-token" value="${esc(state.config.hf_token)}" placeholder="hf_..."/>
                    <button class="smh-btn" id="smh-toggle-hf">Show</button>
                </div>
            </div>
            <div class="smh-card">
                <span class="smh-label">GitHub Token (Optional — private repos & higher rate limits)</span>
                <div class="smh-row">
                    <input type="password" class="smh-input" id="smh-gh-token" value="${esc(state.config.github_token)}" placeholder="ghp_... or github_pat_..."/>
                    <button class="smh-btn" id="smh-toggle-gh">Show</button>
                </div>
            </div>
            <div class="smh-card">
                <span class="smh-label">Default Civitai Domain</span>
                <select class="smh-select" id="smh-default-domain">
                    <option value="civitai.red" ${state.config.civitai_domain === "civitai.red" ? "selected" : ""}>civitai.red (SFW + NSFW)</option>
                    <option value="civitai.com" ${state.config.civitai_domain === "civitai.com" ? "selected" : ""}>civitai.com (SFW only)</option>
                </select>
            </div>
            <button class="smh-btn primary" id="smh-save-settings">Save Settings</button>
        `;
        bodyEl.innerHTML = html;

        const rootModeSel = bodyEl.querySelector("#smh-models-root-mode");
        const civIn = bodyEl.querySelector("#smh-civitai-key");
        const hfIn = bodyEl.querySelector("#smh-hf-token");
        const ghIn = bodyEl.querySelector("#smh-gh-token");
        const domSel = bodyEl.querySelector("#smh-default-domain");

        const bindToggle = (btnSel, inputEl) => {
            bodyEl.querySelector(btnSel).onclick = (e) => {
                inputEl.type = inputEl.type === "password" ? "text" : "password";
                e.target.textContent = inputEl.type === "password" ? "Show" : "Hide";
            };
        };
        bindToggle("#smh-toggle-civitai", civIn);
        bindToggle("#smh-toggle-hf", hfIn);
        bindToggle("#smh-toggle-gh", ghIn);

        bodyEl.querySelector("#smh-save-settings").onclick = async () => {
            try {
                const res = await apiJson("/comfy_model_hub/config", {
                    method: "POST",
                    body: JSON.stringify({
                        civitai_api_key: civIn.value.trim(),
                        hf_token: hfIn.value.trim(),
                        github_token: ghIn.value.trim(),
                        civitai_domain: domSel.value,
                        models_root_mode: rootModeSel.value,
                    }),
                });
                state.config = res.config;
                await refreshFolders();
                setMessage("Settings saved.");
            } catch (e) { setMessage(e.message, true); }
        };

        enhanceSelects(bodyEl);
    }

    function renderBody() {
        closeOpenDropdown();
        if (state.tab === "search") renderSearchTab();
        else if (state.tab === "history") renderHistoryTab();
        else renderSettingsTab();
    }

    async function refreshFolders() {
        try {
            const data = await apiJson("/comfy_model_hub/folders");
            state.folders = data.folders || [];
            state.folderPaths = data.folder_paths || {};
            state.roots = data.roots || [];
            state.extraYamlFiles = data.extra_yaml_files || [];
            state.defaultModelsDir = data.default_models_dir || "";
            state.activeRootDir = data.active_root_dir || state.defaultModelsDir;
            syncSelectedTargetDir();
        } catch (e) {
            state.statusMsg = `Backend error (${e.message}). Restart ComfyUI.`;
            state.statusError = true;
        }
    }
    async function refreshConfig() { try { state.config = await apiJson("/comfy_model_hub/config"); } catch {} }
    async function refreshHistory() { try { state.history = (await apiJson("/comfy_model_hub/history")).history || []; } catch {} }

    async function refreshActive() {
        try {
            const list = (await apiJson("/comfy_model_hub/downloads")).downloads || [];
            const prevHadActive = state.activeDownloads.size > 0;
            state.activeDownloads.clear();
            for (const dl of list) state.activeDownloads.set(dl.id, dl);
            renderActiveBar();
            if (!list.length && pollTimer) {
                clearInterval(pollTimer);
                pollTimer = null;
                if (prevHadActive) {
                    await refreshFolders();
                    await refreshHistory();
                    if (typeof app.refreshComboInNodes === "function") app.refreshComboInNodes();
                    if (state.tab === "history") renderBody();
                }
            }
        } catch {}
    }

    function startPolling() {
        if (!pollTimer) pollTimer = setInterval(refreshActive, 500);
    }

    app.api?.addEventListener?.("comfy_model_hub.progress", async (event) => {
        const dl = event.detail;
        if (!dl || !dl.id) return;
        state.activeDownloads.set(dl.id, dl);
        renderActiveBar();
        if (dl.status === "completed" || dl.status === "failed" || dl.status === "cancelled") {
            if (dl.status === "completed") {
                await refreshFolders();
                if (typeof app.refreshComboInNodes === "function") app.refreshComboInNodes();
            }
            await refreshHistory();
            if (state.tab === "history") renderBody();
            setTimeout(() => { state.activeDownloads.delete(dl.id); renderActiveBar(); }, 3500);
        }
    });

    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("open")) {
            if (activeDropdownClose) {
                closeOpenDropdown();
                return;
            }
            drawer.classList.remove("open");
        }
    });

    async function syncAll() {
        renderHeader();
        await Promise.all([refreshFolders(), refreshConfig(), refreshActive(), refreshHistory()]);
        if (state.activeDownloads.size) startPolling();
        renderBody();
    }

    syncAll();

    return {
        toggle() {
            const opening = !drawer.classList.contains("open");
            if (!opening) closeOpenDropdown();
            drawer.classList.toggle("open", opening);
            if (opening) syncAll();
        },
    };
}

function toggleDrawer() {
    if (!drawerInstance) drawerInstance = buildDrawer();
    drawerInstance.toggle();
}

app.registerExtension({
    name: NODE_NAME,
    actionBarButtons: [
        {
            icon: "pi pi-download smh-actionbar-icon",
            label: APP_NAME,
            tooltip: `${APP_NAME} — Download models from Civitai / Civitai.red, Hugging Face & GitHub`,
            onClick: () => toggleDrawer(),
        },
    ],
    setup() {
        injectStyles();
        console.log(`[${NODE_NAME}] ${APP_NAME} Top Action Bar button registered.`);
    },
});