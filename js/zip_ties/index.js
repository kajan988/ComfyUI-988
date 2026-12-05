import { app } from "/scripts/app.js";
import { api } from "/scripts/api.js";
import { start } from "./canvas.mjs";

/*
 * Zip ties 988 — drag across links with Z held to tie them into a ribbon.
 * Ported from Open Manager's Quality-of-Life "Zip ties" patch. The whole
 * feature lives behind one enable setting so it can be turned off, and the
 * nodes that rely on it can be disabled alongside it.
 */

const SETTINGS = {
    enabled: "988.ZipTies.Enabled",
};

const CATEGORY = ["🦇988", "Zip Ties"];

let stop = null;
let wanted = true;
let waiting = false;

function begin() {
    wanted = true;
    if (stop || waiting) return;
    if (!app.canvas) {
        waiting = true;
        requestAnimationFrame(() => {
            waiting = false;
            if (wanted) begin();
        });
        return;
    }
    try {
        stop = start();
    } catch (error) {
        console.warn("[988] Zip ties: could not start", error);
    }
}

function end() {
    wanted = false;
    if (!stop) return;
    try {
        stop();
    } catch (error) {
        console.warn("[988] Zip ties: could not stop", error);
    }
    stop = null;
}

async function readEnabled() {
    try {
        const value = await api.getSetting(SETTINGS.enabled);
        if (value !== undefined && value !== null) return value !== false;
    } catch (e) {
        // Not stored yet (first run) — fall back to the default.
    }
    return true;
}

app.registerExtension({
    name: "988.ZipTies",

    settings: [
        {
            id: SETTINGS.enabled,
            name: "Enable zip ties",
            type: "boolean",
            defaultValue: true,
            category: CATEGORY,
            tooltip:
                "Drag across links with Z held to tie them into a ribbon; with Shift as well " +
                "into a straight one. Drag across a tie, or double-click it, to remove it. " +
                "Ties move by dragging, turn with Alt held, and take a colour from their " +
                "right-click menu.",
            onChange: (value) => {
                if (value) begin();
                else end();
            },
        },
    ],

    async setup() {
        if (await readEnabled()) begin();
        else wanted = false;
    },
});