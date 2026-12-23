import type { NewSites, TimingMinutes, TimingStatus } from "./types";


// Funktionen letar upp en sajt med 
// namnet searchName i listan validatedSites 
// och returnerar dess id (som ett tal)
// eller undefined om ingen matchar.

// validatedSites: readonly NewSites[]
// En skrivskyddad array 
// (får inte muteras i funktionen) av NewSites-objekt.

// : number | undefined
// Returtypen: ett id av typen number, 
// eller undefined om träff saknas.

// return site?.id
// Optional chaining: returnerar site.id 
// om en sajt hittades, annars undefined.

export function findSite(
    validatedSites: readonly NewSites[], 
    searchedName: string
): number | undefined {
    
    const site = validatedSites.find(site => 
        site.name.toLowerCase() === searchedName.toLowerCase()
    ); 
    
    return site?.id
}




function parseTimeStampMs(value: string): number | null {
    if (!value || value === "undefined") return null;
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? null : ms  ;
}

export function getTimingStatus(
    scheduled: string, 
    expected: string, 
    optMin: TimingMinutes
): TimingStatus {
    const rawWalk = Number.isFinite(optMin.walkMinutes) ? optMin.walkMinutes : 0;
    const walkMinutes = Math.max(0, rawWalk);
    const runBufferMinutes = optMin.runBufferMinutes ?? 2;
    const nowMs = optMin.nowMs ?? Date.now();

    const departuresMs = parseTimeStampMs(expected) ?? parseTimeStampMs(scheduled);
    if (departuresMs === null) {
        return "okänd"
    }

    const minutesUntilDepature = (departuresMs - nowMs) / 60_000;
    const marginMinutes = minutesUntilDepature - walkMinutes;

    if (marginMinutes < 0) return "missar";
    if (marginMinutes <= runBufferMinutes) return "spring";
    return "hinner";
}