# Fishing minigame — current rules

## Controls and presentation

The fishing menu is a 2 × 2 grid: Cast, Rock throw, Dynamite, Spell. Battles use the same styling and layout: Fight, Mercy, Investigate, Flee. The ocean fades from dark blue near the surface to black at depth. During an active battle the background becomes fully black; victory, mercy, or fleeing restores the ocean backdrop. Catch portraits have static display lights: mint for common, blue for rare, gold for legendary, violet for mythic, amber for surprises, and rose for encounters.

New action buttons wait one second before becoming available. Using an action locks the other action buttons for one second, so switching buttons cannot bypass the cooldown. This includes target selection, mercy choices, attack/save responses, and terrarium controls. Keyboard form submissions use the same lock. The live bobber and return-to-map navigation remain responsive.

Fishing controls do not trigger the app's usual scroll-to-top behavior. Starting a cast focuses the bobber for keyboard play without scrolling the page.

## Long-session performance

Battle history retains the latest 50 turns, including the current turn, while the turn counter continues increasing. Older entries are discarded. Closed history panels do not mount their contents, and individual past turns expand on demand.

Large groups display 12 creatures per page, and large enemy turns display 12 response checks per page. All creatures remain in the encounter and all checks still need to be resolved; these are display limits, not limits on swarm spawning or attacks. Defeated and spared targets no longer display animated thumbnails. Selecting an automatic replacement target brings its page into view.

Terrarium dimensions are measured on resize rather than on every animation frame.

## Fishing methods

| Method | Nothing | Common | Surprise | Rare | Fight | Legendary | Mythic |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cast | 0% | 53% | 5% | 23% | 12% | 6% | 1% |
| Rock throw | 80% | 19% | 0% | 1% | 0% | 0% | 0% |
| Dynamite | 0% | 38% | 20% | 23% | 12% | 6% | 1% |
| Spell | 0% | 33% | 7% | 26.5% | 24% | 8% | 1.5% |

Only casting plays the bobber minigame. Hold/tap, Space, or Enter to lift; release to sink. Keep the hidden catch inside the moving band until progress reaches 100%; at 0%, it escapes. Fish move faster at higher difficulty. The other three methods resolve immediately, followed by the action cooldown.

Dynamite increases surprises at the expense of common catches while keeping the other outcome probabilities unchanged. Spell doubles fights and increases every other non-common outcome.

There are 145 common fish, 16 rare fish, and 9 legendary fish in the current pools. Newly supplied fish and matching GIF versions are included. Rare and legendary fish can be kept in a five-resident terrarium, saved using browser cookies. When full, choose which resident to replace.

Surprises include a boot, a message in a bottle, a car, a crate containing 1–500 gold, and a Super Card message. A Mythic Mystery Box contains a random legendary item from the six configured shops; it is not a terrarium fish.

## Encounters

Encounter chances below are conditional on hooking a fight; they are not overall fishing probabilities.

| Creature | CR | Share of encounters |
| --- | ---: | ---: |
| Slime | 2 | 30% |
| Crab Swarm | 3 | 22% |
| Tinker Crab | 5 | 15% |
| Soul Stealer Crab | 9 | 10% |
| Queen Crab | 11 | 8% |
| Anahita | 14 | 5% |
| Duke Fishron | 17 | 4% |
| Kyogre | 18 | 2.5% |
| Shadow Lugia | 19 | 2% |
| Leviathan | 21 | 1% |
| Primal Kyogre | 22 | 0.5% |

Fight uses the existing D&D-style combat: enter damage dealt after defenses, select a target when several enemies are present, and resolve the enemies' attacks and saving throws before taking another turn. Natural 1s automatically miss, natural 20s automatically crit, and other attacks ask whether their total hits. HP, character defenses, spell slots, and resources on the player's character sheet are tracked manually; the game tracks creature HP and its own encounter state.

Investigate takes a turn whether it succeeds or fails. Its DC is 10 + floor(CR / 2). A successful player-entered Investigation check reveals that target's stat block for the current encounter. The creature and other living enemies respond normally. Flee ends the encounter without rewards.

Every damaging hit a Crab Swarm survives while below 6 HP summons another full-health swarm. This is repeatable, not a one-time threshold trigger, and has no spawn cap. A killing blow does not summon another swarm. Spared and defeated swarms cannot spawn or attack.

Queen Crab summons two allied crabs each time damage crosses below 75%, 50%, and 25% HP. Defeating the Queen ends the fight against her allies; sparing her sends her subjects away with her. Tinker Crab keeps its selected shop weapon throughout an encounter.

## Mercy

Choose an action first, roll its named skill, then enter the total including modifiers. DCs, yield values, and accumulated mercy are hidden from the player. Success adds the option's yield; failure adds none. Mercy automatically spares the target at 100%. Partial success describes a favorable reaction, never a departure. Departure text is added only when the target is actually spared.

Successful mercy pauses the targeted creature's response. Failed bows and kneeling attempts also make the Queen hold her attack out of honor. Other failed checks allow a response. Other living creatures still attack when only the targeted creature pauses. Each mercy attempt counts as a turn, including a turn where no creature attacks.

The following table documents the hidden rules for the owner. They are not displayed in the mercy menu.

| Creature | First option: +25% | Second option: +50% | Third option: +100% | DCs |
| --- | --- | --- | --- | --- |
| Slime | Feed a previous catch — Animal Handling | Bounce together — Performance | Pet it — Animal Handling | 5 / 10 / 15 |
| Crab Swarm | Offer a hand — Animal Handling | Promise to become a crab — Persuasion | Start a rave — Performance | 6 / 11 / 16 |
| Tinker Crab | Teach mechanics — Investigation | Compliment its weapon — Persuasion | Offer a weapon — Persuasion | 7 / 12 / 17 |
| Soul Stealer Crab | Suggest emo bands — Performance | Discuss existence — Religion | Bare your soul — Persuasion | 8 / 13 / 18 |
| Queen Crab | Compliment her — Persuasion | Bow — History | Kneel — Persuasion | 9 / 14 / 19 |
| Anahita | Promise not to litter — Nature | Flirt — Persuasion | Cast a healing spell — Luck | 10 / 15 / 20 |
| Duke Fishron | Make pig sounds — Deception | B: details pending | Offer a truffle — Animal Handling | 11 / 16 / 21 |
| Kyogre | A: details pending | B: details pending | C: details pending | 12 / 17 / 22 |
| Shadow Lugia | A: details pending | B: details pending | C: details pending | 13 / 18 / 23 |
| Leviathan | A: details pending | B: details pending | C: details pending | 14 / 19 / 24 |
| Primal Kyogre | A: details pending | B: details pending | C: details pending | 15 / 20 / 25 |

Luck is the custom check specified for Anahita's healing action; enter its total manually. Actions requiring a catch, weapon, healing spell, or truffle require confirmation that the player has and will use the resource. The game does not deduct resources from an external character sheet.

The remaining placeholders are explicitly labeled "details pending" and retain generic reactions. Their provisional skills are Animal Handling / Performance / Persuasion for A / B / C; Duke Fishron's B uses Performance. These are not newly supplied creature-specific actions.

## Rewards

Spared creatures drop no items. Each spared target awards a random integer from 1–100 multiplied by its CR, with the encounter's total mercy reward capped at 800 coins. Sparing the Queen ends the encounter and does not generate separate rewards for departing subjects.

Defeated creatures use the existing loot tables:

| Creature | Loot |
| --- | --- |
| Slime | 1 uncommon item |
| Crab Swarm | None |
| Tinker Crab | Its equipped weapon |
| Soul Stealer Crab | 1 uncommon item |
| Queen Crab | 3 uncommon items plus 1 rare item (25% chance that last item is very rare) |
| Anahita | 2 rare + 1 very rare |
| Duke Fishron | 2 rare + 2 very rare |
| Kyogre | 1 rare + 2 very rare + 1 legendary |
| Shadow Lugia | 3 very rare + 1 legendary |
| Leviathan | 3 very rare + 2 legendary |
| Primal Kyogre | 3 very rare + 3 legendary |

Allied crab drops in a Queen encounter are doubled. In a mixed fight, spared creatures yield coins and defeated creatures yield their normal loot. Rewards are shown for the player to record; the game does not maintain a persistent coin wallet or character inventory.
