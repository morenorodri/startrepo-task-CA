// // import { fetchJson, urlFor } from "./api";
// import { parseList } from "./parse";
// import { renderList } from "./render";
// import type { ListItem } from "./types";
// import "./style.css";

// // Vilken data som laddas: ?source=events (standard) | trasig | sl | broken
// // Vilken hållplats, när källan är sl: ?site=1002
// // Hur långsamt nätet låtsas vara: ?latency=1500 (millisekunder, standard 800)
// const params = new URLSearchParams(location.search);
// // const url = urlFor(params.get("source"), params.get("site") ?? "1002");
// const latency = Number(params.get("latency") ?? 800);

// // ---------- 1. el – alla delar av sidan som vi uppdaterar ----------

// function find(selector: string): HTMLElement {
//   const found = document.querySelector<HTMLElement>(selector);
//   if (!found) throw new Error(`Hittar inte ${selector} i index.html`);
//   return found;
// }

// function findButton(selector: string): HTMLButtonElement {
//   const found = document.querySelector(selector);
//   if (!(found instanceof HTMLButtonElement)) throw new Error(`${selector} är inte en knapp`);
//   return found;
// }

// const el = {
//   loadButton: findButton("#load-button"),
//   loadLabel: find(".load-button__label"),
//   status: find("#status"),
//   list: find("#list"),
// };

// // ---------- 2. state – allt appen vet just nu ----------

// // state innehåller bara appens egna typer, aldrig unknown.
// // Exemplet vet väldigt lite. Vilka lägen kan din app vara i, och vad vet den i varje läge?
// const state: { items: ListItem[]; skipped: number } = {
//   items: [],
//   skipped: 0,
// };

// // ---------- 3. Actions – de enda funktionerna som ändrar något ----------

// // Ritar det som finns i state just nu.
// function render(): void {
//   renderList(el.list, state.items);

//   const skipped = state.skipped > 0 ? ` ${state.skipped} gick inte att använda.` : "";
//   el.status.textContent = `Visar ${state.items.length} rader.${skipped}`;
// }

// type ButtonState = "idle" | "loading" | "success" | "error";

// const BUTTON_LABEL: Record<ButtonState, string> = {
//   idle: "Ladda data",
//   loading: "Laddar…",
//   success: "Klart!",
//   error: "Försök igen",
// };

// let resetTimer: number | undefined;

// // TypeScript säger bara vilket läge knappen är i. style.css bestämmer hur läget ser ut.
// function setButtonState(buttonState: ButtonState): void {
//   el.loadButton.dataset.state = buttonState;
//   el.loadLabel.textContent = BUTTON_LABEL[buttonState];
//   el.loadButton.disabled = buttonState === "loading";

//   // "Klart!" är ett ögonblick: tillbaka till vila efter 1,5 sekunder.
//   window.clearTimeout(resetTimer);
//   if (buttonState === "success") {
//     resetTimer = window.setTimeout(() => setButtonState("idle"), 1500);
//   }
// }

// // Hela vägen, i tre rader: hämta utifrån, gå över gränsen, spara i state.
// async function load(): Promise<void> {
//   setButtonState("loading");

//   try {
//     // const data = await fetchJson(url, latency); // utifrån: unknown
//     const parsed = parseList(data); // gränsen: unknown in, appens typer ut
//     state.items = parsed.items; // appen: härifrån litar vi på typerna
//     state.skipped = parsed.skipped;

//     render();
//     setButtonState("success");
//   } catch (error) {
//     // Det som kastas är också unknown.
//     const message = error instanceof Error ? error.message : String(error);
//     setButtonState("error");
//     el.status.textContent = `Kunde inte ladda data (${message}).`;
//   }
// }

// // ---------- 4. Wiring – lyssna på vad användaren vill, anropa en action ----------

// el.loadButton.addEventListener("click", () => void load());



import { fetchJSON } from "./api";
import { parseDepartures, parseNewSites, parseShortcutLab } from "./parse";
import type { TimingMinutes } from "./types";
import { findSite } from "./utils";


const DEPARTURES_URL = "https://transport.integration.sl.se/v1/sites/{siteId}/departures";
const SITES_PATH = "/data/sites.json";
const SIM_SearchedName = "Tystbergavägen";
const SIM_InputNumber: TimingMinutes = {
    walkMinutes: 5,
    runBufferMinutes: 3,
    nowMs: Date.now(),
};

async function main() {
    const sitesJSON = await fetchJSON(SITES_PATH);
    const validatedSites = parseNewSites(sitesJSON);
    const siteId = findSite(validatedSites, SIM_SearchedName);
    
    if (siteId !== undefined) {
    // shortcut label, missing action
    const validatedShortcutLab = parseShortcutLab(siteId, SIM_SearchedName, SIM_InputNumber); 
    console.log(validatedShortcutLab);
    }

    const depaturesUrl = DEPARTURES_URL.replace("{siteId}", String(siteId));
    const departuresJSON = await fetchJSON(depaturesUrl);
    
    // departure list
    const validatedDepartures = parseDepartures(departuresJSON, SIM_InputNumber);
    console.log(validatedDepartures);
}

main();