import { useState } from "react";
import { Item } from "./types";
import "./shopSearch.css";

export function useShopSearch() {
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState("");
  const [type, setType] = useState("");
  const [attunement, setAttunement] = useState("");
  const active = Boolean(query || rarity || type || attunement);
  function filterItems<T extends Item>(items: T[], omit?: "rarity" | "type" | "attunement"): T[] {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return items.filter(item => {
      const text = [item.name, item.description, item.rarity ?? "Common", item.itemType ?? "Item"].join(" ").toLowerCase();
      return words.every(word => text.includes(word)) &&
        (omit === "rarity" || !rarity || (item.rarity ?? "Common") === rarity) &&
        (omit === "type" || !type || (item.itemType ?? "Item") === type) &&
        (omit === "attunement" || !attunement || (item.attunment === true) === (attunement === "required"));
    });
  }
  function searchControls(items: Item[]) {
    const matches = filterItems(items).length;
    // Each dropdown reflects the search and the other selected filters.
    const rarities = Array.from(new Set(filterItems(items, "rarity").map(i => i.rarity ?? "Common"))).sort();
    const types = Array.from(new Set(filterItems(items, "type").map(i => i.itemType ?? "Item"))).sort();
    const attunements = new Set(filterItems(items, "attunement").map(i => i.attunment === true ? "required" : "none"));
    return <div className="shop-search" role="search" aria-label="Search shop inventory">
      <label>Search items<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Name, description, rarity…" /></label>
      <label>Rarity<select value={rarity} onChange={e => setRarity(e.target.value)}><option value="">All rarities</option>{rarity && !rarities.includes(rarity) && <option value={rarity} disabled>{rarity} (no matches)</option>}{rarities.map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Item type<select value={type} onChange={e => setType(e.target.value)}><option value="">All types</option>{type && !types.includes(type) && <option value={type} disabled>{type} (no matches)</option>}{types.map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Attunement<select value={attunement} onChange={e => setAttunement(e.target.value)}><option value="">Any</option>{(attunements.has("required") || attunement === "required") && <option value="required" disabled={!attunements.has("required")}>Required{!attunements.has("required") ? " (no matches)" : ""}</option>}{(attunements.has("none") || attunement === "none") && <option value="none" disabled={!attunements.has("none")}>Not required{!attunements.has("none") ? " (no matches)" : ""}</option>}</select></label>
      <button type="button" disabled={!active} onClick={() => { setQuery(""); setRarity(""); setType(""); setAttunement(""); }}>Clear filters</button>
      <p role="status">{matches} of {items.length} items{matches === 0 ? " — No matching items. Try changing your filters." : ""}</p>
    </div>;
  }
  return { filterItems, searchControls };
}
