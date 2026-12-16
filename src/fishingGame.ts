import { encounters, equip } from "./fishingEncounters";
import type { Tribe } from "./types";
import box from "./images/Fishing/FishMysterBox.gif";
import { tribeApplegarthGuild } from "./New Inventory/tribeApplegarthGuild";
import { tribeArchivesGuild } from "./New Inventory/tribeArchivesGuild1";
import { tribeAuctionHouse } from "./New Inventory/tribeAuctionHouse";
import { tribeBulletsBuffsBeyond } from "./New Inventory/tribeBulletsBuffsBeyond";
import { tribeEvansEnchantingEmporium } from "./New Inventory/tribeEvansEnchantingEmporium";
import { tribeNME } from "./New Inventory/tribeNME";

const shops: Tribe[] = [tribeApplegarthGuild, tribeArchivesGuild, tribeAuctionHouse, tribeBulletsBuffsBeyond, tribeEvansEnchantingEmporium, tribeNME];
export function itemsOfRarity(rarity: string) {
  return shops.flatMap(shop => shop.items
    .filter(item => item.rarity?.trim().toLowerCase() === rarity)
    .map(item => ({ shop: shop.name, item })));
}
export const prizes = itemsOfRarity("legendary");

// Percent of hooked fights, ordered by increasing challenge rating.
const fightWeights: Record<number, number> = {
  2: 30, 3: 22, 5: 15, 9: 10, 11: 8, 14: 5, 17: 4, 18: 2.5, 19: 2, 21: 1, 22: .5
};
export const fightTable = [...encounters].sort((a, b) => a.cr - b.cr)
  .map(enemy => ({ enemy, weight: fightWeights[enemy.cr] }));
const totalWeight = fightTable.reduce((sum, entry) => sum + entry.weight, 0);

export function pickEncounter(roll = Math.random()) {
  let threshold = 0;
  for (const { enemy, weight } of fightTable) {
    threshold += weight;
    if (roll * totalWeight < threshold) return enemy;
  }
  return fightTable[fightTable.length - 1].enemy;
}

// Number of uncommon, rare, very rare and legendary items per non-crab victory.
const rewardCounts: Record<number, number[]> = {
  2:  [1, 0, 0, 0],
  14: [0, 2, 1, 0],
  17: [0, 2, 2, 0],
  18: [0, 1, 2, 1],
  19: [0, 0, 3, 1],
  21: [0, 0, 3, 2],
  22: [0, 0, 3, 3],
};

export function victoryLoot(cr: number) {
  const counts = rewardCounts[cr];
  if (counts) {
    return ["uncommon", "rare", "very rare", "legendary"].flatMap((rarity, i) => {
      if (!counts[i]) return [];
      const choices = itemsOfRarity(rarity);
      return Array.from({ length: counts[i] }, () =>
        choices.splice(Math.floor(Math.random() * choices.length), 1)[0]);
    });
  }
  // The Queen retains the original reward in addition to her allies' drops.
  const pool = itemsOfRarity("uncommon");
  const drops = Array.from({ length: 3 }, () =>
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return [...drops, pick(itemsOfRarity(Math.random() < .25 ? "very rare" : "rare"))];
}

export const fishPools = [
  [
    { name: "Alvacore", image: require("./images/Fishing/CommonFishAlvacore.png") },
    { name: "Anchovy", image: require("./images/Fishing/CommonFishAnchovy.png") },
    { name: "Angler", image: require("./images/Fishing/CommonFishAngler.png") },
    { name: "Blue Discus", image: require("./images/Fishing/CommonFishBlueDiscus.png") },
    { name: "Bream", image: require("./images/Fishing/CommonFishBream.png") },
    { name: "Bullhead", image: require("./images/Fishing/CommonFishBullhead.png") },
    { name: "Carp", image: require("./images/Fishing/CommonFishCarp.png") },
    { name: "Catfish", image: require("./images/Fishing/CommonFishCatfish.png") },
    { name: "Chub", image: require("./images/Fishing/CommonFishChub.png") },
    { name: "Clown Fish", image: require("./images/Fishing/CommonFishClownFish.webp") },
    { name: "Cod", image: require("./images/Fishing/CommonFishCod.webp") },
    { name: "Crimsonfish", image: require("./images/Fishing/CommonFishCrimsonfish.png") },
    { name: "Dorado", image: require("./images/Fishing/CommonFishDorado.png") },
    { name: "Eel", image: require("./images/Fishing/CommonFishEel.png") },
    { name: "Flounder", image: require("./images/Fishing/CommonFishFlounder.png") },
    { name: "Glacier Fish", image: require("./images/Fishing/CommonFishGlacierFish.png") },
    { name: "Goby", image: require("./images/Fishing/CommonFishGoby.png") },
    { name: "Halibut", image: require("./images/Fishing/CommonFishHalibut.png") },
    { name: "Herring", image: require("./images/Fishing/CommonFishHerring.png") },
    { name: "Ice Pip", image: require("./images/Fishing/CommonFishIce_Pip.png") },
    { name: "Largemouth Bass", image: require("./images/Fishing/CommonFishLargemouth_Bass.png") },
    { name: "Lava Eel", image: require("./images/Fishing/CommonFishLava_Eel.png") },
    { name: "Legend", image: require("./images/Fishing/CommonFishLegend.png") },
    { name: "Legend 2", image: require("./images/Fishing/CommonFishLegend_2.png") },
    { name: "Lingcod", image: require("./images/Fishing/CommonFishLingcod.png") },
    { name: "Lionfish", image: require("./images/Fishing/CommonFishLionfish.png") },
    { name: "Midnight Squid", image: require("./images/Fishing/CommonFishMidnightSquid.png") },
    { name: "Midnight Carp", image: require("./images/Fishing/CommonFishMidnight_Carp.png") },
    { name: "Ms. Angler", image: require("./images/Fishing/CommonFishMs._Angler.png") },
    { name: "Mutant Carp", image: require("./images/Fishing/CommonFishMutant_Carp.png") },
    { name: "Octopus", image: require("./images/Fishing/CommonFishOctopus.png") },
    { name: "Perch", image: require("./images/Fishing/CommonFishPerch.png") },
    { name: "Pike", image: require("./images/Fishing/CommonFishPike.png") },
    { name: "Pufferfish", image: require("./images/Fishing/CommonFishPufferfish.webp") },
    { name: "Radioactive Carp", image: require("./images/Fishing/CommonFishRadioactive_Carp.png") },
    { name: "Rainbow Trout", image: require("./images/Fishing/CommonFishRainbow_Trout.png") },
    { name: "Red Mullet", image: require("./images/Fishing/CommonFishRed_Mullet.png") },
    { name: "Red Snapper", image: require("./images/Fishing/CommonFishRed_Snapper.png") },
    { name: "Salmon", image: require("./images/Fishing/CommonFishSalmon.png") },
    { name: "Sandfish", image: require("./images/Fishing/CommonFishSandfish.png") },
    { name: "Sardine", image: require("./images/Fishing/CommonFishSardine.png") },
    { name: "Scorpion Carp", image: require("./images/Fishing/CommonFishScorpion_Carp.png") },
    { name: "Sea Cucumber", image: require("./images/Fishing/CommonFishSea_Cucumber.png") },
    { name: "Shad", image: require("./images/Fishing/CommonFishShad.png") },
    { name: "Slimejack", image: require("./images/Fishing/CommonFishSlimejack.png") },
    { name: "Smallmouth Bass", image: require("./images/Fishing/CommonFishSmallmouth_Bass.png") },
    { name: "Smoked Fish", image: require("./images/Fishing/CommonFishSmoked_Fish.png") },
    { name: "Son of Crimsonfish", image: require("./images/Fishing/CommonFishSon_of_Crimsonfish.png") },
    { name: "Spook Fish", image: require("./images/Fishing/CommonFishSpook_Fish.png") },
    { name: "Squid", image: require("./images/Fishing/CommonFishSquid.png") },
    { name: "Stingray", image: require("./images/Fishing/CommonFishStingray.png") },
    { name: "Stone Fish", image: require("./images/Fishing/CommonFishStoneFish.png") },
    { name: "Sturgeon", image: require("./images/Fishing/CommonFishSturgeon.png") },
    { name: "Sunfish", image: require("./images/Fishing/CommonFishSunfish.png") },
    { name: "Super Cucumber", image: require("./images/Fishing/CommonFishSuper_Cucumber.png") },
    { name: "The Cooler Glacier Fish", image: require("./images/Fishing/CommonFishTheCoolerGlacierFish.png") },
    { name: "Tiger Trout", image: require("./images/Fishing/CommonFishTiger_Trout.png") },
    { name: "Tilapia", image: require("./images/Fishing/CommonFishTilapia.png") },
    { name: "Tuna", image: require("./images/Fishing/CommonFishTuna.png") },
    { name: "Void Salmon", image: require("./images/Fishing/CommonFishVoid_Salmon.png") },
    { name: "Walleye", image: require("./images/Fishing/CommonFishWalleye.png") },
    { name: "Woodskip", image: require("./images/Fishing/CommonFishWoodskip.png") },
  ],
  [
    { name: "Buizel", image: require("./images/Fishing/RareFishBuizel.png") },
    { name: "Clauncher", image: require("./images/Fishing/RareFishClauncher.png") },
    { name: "Magikarp", image: require("./images/Fishing/RareFishMagikarp.png") },
    { name: "Milotic", image: require("./images/Fishing/RareFishMilotic.png") },
    { name: "Mudkip", image: require("./images/Fishing/RareFishMudkip.png") },
    { name: "Oshawott", image: require("./images/Fishing/RareFishOshawott.png") },
    { name: "Poliwag", image: require("./images/Fishing/RareFishPoliwag.png") },
    { name: "Spheal", image: require("./images/Fishing/RareFishSpheal.png") },
    { name: "Undying Fish", image: require("./images/Fishing/RareFishUndyingFish.png") },
    { name: "Wooper", image: require("./images/Fishing/RareFishWooper.png") },
  ],
  [
    { name: "Phione", image: require("./images/Fishing/LegendaryFishPhione.png") },
    { name: "Shiny Clauncher", image: require("./images/Fishing/LegendaryFishShinyClauncher.png") },
    { name: "Shiny Magikarp", image: require("./images/Fishing/LegendaryFishShinyMagikarp.png") },
    { name: "Shiny Milotic", image: require("./images/Fishing/LegendaryFishShinyMilotic.png") },
    { name: "Shiny Mudkip", image: require("./images/Fishing/LegendaryFishShinyMudkip.png") },
    { name: "Shiny Oshawott", image: require("./images/Fishing/LegendaryFishShinyOshawott.png") },
    { name: "Shiny Poliwag", image: require("./images/Fishing/LegendaryFishShinyPoliwag.png") },
    { name: "Shiny Spheal", image: require("./images/Fishing/LegendaryFishShinySpheal.png") },
    { name: "Shiny Wooper", image: require("./images/Fishing/LegendaryFishShinyWooper.png") },
  ],
];
function pick<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

export const surprises = [
  { name: "Boot", image: require("./images/Fishing/FishRandomBoot.webp"), message: "Oh, better luck next time!" },
  { name: "Message in a Bottle", image: require("./images/Fishing/FishRandomMessageInBottle.webp"), message: "Is it a love letter? A cry for help? Or something else? Too bad it’s written in Sylven." },
  { name: "Car", image: require("./images/Fishing/RandomFishCar.png"), message: "Woah, you reeled that in all by yourself? Crazy! Too bad most of its parts are missing." },
  { name: "Crate", image: require("./images/Fishing/FishRandomCreate.webp") },
  { name: "Super Card", image: require("./images/Fishing/FishRandomSuperCard.webp"), message: "Message the DM with the code F!5H-1N-D-B7G" },
];

export const collectibles = [...fishPools[1], ...fishPools[2]];

export type Catch = {
  message?: string;
  tier: string; name: string; image: string; difficulty: number;
  enemy?: typeof encounters[number]; reward?: typeof prizes[number];
};

export function hook(roll = Math.random()): Catch {
  if (roll >= .99) return { tier: "Mythic", name: "Mystery Box", image: box, difficulty: 3, reward: pick(prizes) };
  if (roll >= .53 && roll < .58) {
    const item = pick(surprises);
    const gold = item.message ? 0 : 1 + Math.floor(Math.random() * 500);
    const message = item.message ?? "You found " + gold + (gold === 1 ? " piece" : " pieces") + " of gold!";
    return { tier: "Surprise", ...item, message, difficulty: pick([0, 1, 2, 3]) };
  }
  if (roll >= .81 && roll < .93) {
    const enemy = equip(pickEncounter());
    return { tier: "Encounter", name: enemy.name, image: enemy.image, difficulty: pick([0, 1, 2, 3]), enemy };
  }
  const difficulty = roll < .58 ? 0 : roll < .81 ? 1 : 2;
  return { tier: ["Common", "Rare", "Legendary"][difficulty], difficulty, ...pick(fishPools[difficulty]) };
}

export function startRound() {
  return { y: 50, fishX: 50, direction: 1, velocity: 0, fish: 50, target: 50, timer: .45, progress: 35 };
}

// Only vertical overlap affects catch progress. The icon bounces across the band.
export function advance(state: ReturnType<typeof startRound>, dt: number, held: boolean, level: number) {
  state.timer -= dt;
  if (state.timer <= 0) {
    // A resting bobber at either edge should never catch a fish unattended.
    state.target = 27 + Math.random() * 46;
    state.timer = [2, 1.35, .95, .67][level] + Math.random() * .38;
  }
  state.fishX += state.direction * [16, 30, 48, 70][level] * dt;
  if (state.fishX >= 73 || state.fishX <= 15) {
    state.fishX = Math.max(15, Math.min(73, state.fishX));
    state.direction *= -1;
  }
  const step = [15, 23, 29, 33][level] * dt;
  state.fish += Math.max(-step, Math.min(step, state.target - state.fish));
  state.velocity = Math.max(-62, Math.min(62, state.velocity + (held ? -210 : 150) * dt));
  state.y = Math.max(13, Math.min(87, state.y + state.velocity * dt));
  if (state.y === 13 || state.y === 87) state.velocity = 0;
  const inside = Math.abs(state.fish - state.y) <= 13;
  state.progress = Math.max(0, Math.min(100, state.progress + dt * (inside ? 19 - level * 2 : -8 - level)));
  return inside;
}