// // Gränsen. Här går datan utifrån över till appens egna typer.
// //
// // In kommer unknown: svaret från fetch, och det som låg i localStorage.
// // Ut kommer typerna från types.ts, eller ett besked om att datan inte gick att använda.
// //
// // Gränsen gör två saker:
// //
// //   1. Kontrollerar. Är det ett objekt? Finns fälten? Har de rätt typ?
// //      Det är här dina type guards bor.
// //
// //   2. Översätter. Datan utifrån byggs om till appens språk.
// //      Ta bara med det appen använder, och ge det appens egna namn.
// //
// // Ingen annan fil läser rådata. Allt innanför gränsen litar på typerna,
// // och behöver därför inte kontrollera något en gång till.

// import type { ListItem, ParsedList } from "./types";

// // ---------- Exemplet ----------
// //
// // Exemplet känner bara igen evenemang, och tar bara med id och titel.
// // Prova ?source=trasig och ?source=sl och se vad gränsen säger.
// //
// // Två beslut är redan tagna här. Är de rätt för din app?
// //   - Saknas hela listan kastas ett fel, och appen visar felläget.
// //   - Är en enda rad trasig hoppas den över, och resten visas.

// export function parseList(data: unknown): ParsedList {
//   if (typeof data !== "object" || data === null) {
//     throw new Error("datan är inte ett objekt");
//   }
//   if (!("events" in data) || !Array.isArray(data.events)) {
//     throw new Error("datan innehåller ingen lista med evenemang");
//   }

//   // Array.isArray säger bara att det är en lista, inte vad som ligger i den.
//   const rawItems: unknown[] = data.events;

//   const items: ListItem[] = [];
//   let skipped = 0;

//   for (const raw of rawItems) {
//     const item = parseItem(raw);
//     if (item === null) {
//       skipped += 1;
//     } else {
//       items.push(item);
//     }
//   }

//   return { items, skipped };
// }

// // Kontrollerar en rad och översätter den. Lämnar tillbaka null om raden inte går att använda.
// function parseItem(raw: unknown): ListItem | null {
//   if (typeof raw !== "object" || raw === null) return null;
//   if (!("id" in raw) || typeof raw.id !== "number") return null;
//   if (!("title" in raw) || typeof raw.title !== "string") return null;

//   // Bara det appen använder följer med in. Resten av datan stannar utanför.
//   return { id: raw.id, title: raw.title };
// }



import type { NewSites } from "./types";

// Runtime-validering (typvakt) säkerställer att 
// osäker API-data (unknown) faktiskt 
// matchar strukturen NewSites[] innan den används.

// 1. isRecord - Kollar om värdet är ett vanligt objekt
// site is Record<string, unknown> är 
// en type predicate (typvakt): 
// om funktionen returnerar true vet 
// TypeScript att site är ett nyckel-värde-objekt.
function isRecord(site: unknown): site is Record<string, unknown> {
    return typeof site === "object" && site !== null && !Array.isArray(site);
}

// 2. isNewSites – Kollar att fälten har rätt typ
// Kräver först att site är ett objekt via isRecord.
// Kontrollerar att id är ett ändligt tal (utesluter NaN och Infinity).
// Kontrollerar att name är en sträng.
function isNewSite(site: unknown): site is NewSites {
    if (!isRecord(site)) return false;
    if (typeof site.id !== "number" || !Number.isFinite(site.id)) return false;
    if (typeof site.name !== "string") return false;

    return true;
}

// 3. parseNewSites – Validerar arrayen och bygger ren data
// Stoppar direkt om input inte är en array.
// Loopar igenom varje element med map och kastar ett fel med index om något element inte klarar isNewSites.
// Returnerar en ny array med bara { id, name } (strippar bort eventuella extra fält från API:et).
export function parseNewSites(input: unknown): NewSites[] {
    if (!Array.isArray(input)) throw new Error("Expected an array from the API");

    return input.map((site, index) => {
        if (!isNewSite(site)) throw new Error(`Invalid object at index ${index}`);

        return { id: site.id, name: site.name };
    });
}