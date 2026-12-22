import type { NewSites } from "./types";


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