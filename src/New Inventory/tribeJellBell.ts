import { Item, Tribe } from "../types";

export interface JellBellItem extends Item {
  priceText?: string;
}

export const tribeJellBell: Tribe & { items: JellBellItem[] } = {
  name: "Jell Bell",
  owner: "James",
  percentAngry: 0,
  priceVariability: 8,
  insults: [
          "These count as companions, and remember you can only have one companion at a time. If you have more than one, you will need to send them to your base/home. If that's not possible, then you can't get one. Any pets or mounts you receive will start as babies or children, and I thought having them grow alongside you as you progress in your journey would be fun. Let me know before or after a session if you'd like your little buddy to age up. I want this to be an enjoyable experience for both of us. Keep this in mind: when they do grow up, their maximum health will double, and all stats will get +2 to every raw stat. Finally, they'll gain an extra 5 feet in whatever type of movement they have. Remember that younger companions also have a better chance of learning new actions or getting unique effects, like consistently consuming strength potions. Your baby can hold more passengers or have a +6 Strength stat while it's just a little guy.",
          "These count as companions, and remember you can only have one companion at a time. If you have more than one, you will need to send them to your base/home. If that's not possible, then you can't get one. Any pets or mounts you receive will start as babies or children, and I thought having them grow alongside you as you progress in your journey would be fun. Let me know before or after a session if you'd like your little buddy to age up. I want this to be an enjoyable experience for both of us. Keep this in mind: when they do grow up, their maximum health will double, and all stats will get +2 to every raw stat. Finally, they'll gain an extra 5 feet in whatever type of movement they have. Remember that younger companions also have a better chance of learning new actions or getting unique effects, like consistently consuming strength potions. Your baby can hold more passengers or have a +6 Strength stat while it's just a little guy.",
          "These count as companions, and remember you can only have one companion at a time. If you have more than one, you will need to send them to your base/home. If that's not possible, then you can't get one. Any pets or mounts you receive will start as babies or children, and I thought having them grow alongside you as you progress in your journey would be fun. Let me know before or after a session if you'd like your little buddy to age up. I want this to be an enjoyable experience for both of us. Keep this in mind: when they do grow up, their maximum health will double, and all stats will get +2 to every raw stat. Finally, they'll gain an extra 5 feet in whatever type of movement they have. Remember that younger companions also have a better chance of learning new actions or getting unique effects, like consistently consuming strength potions. Your baby can hold more passengers or have a +6 Strength stat while it's just a little guy.",
          "Oh bother, I just can't quite get the tuning on my ukulele right. Mmm, say there, you look like a cheery fellow! I like to keep my slimes engaged! Do you think you can put on a little show for them? It doesn't have to be anything special; most of them have the brain of a toddler. Just put on a little jig. Make a DC 14 Performance check to entertain the slimes. If you succeed, I’ll pay you 1,000 gp. If you fail, you take 25 points of acid damage because the slime got a bit bored and started playing with you, and you get a Healing Potion (Heals 2d4+2), 500 gp, and an over-the-top apology by James with all the slimes also apologizing.",
          ],
  items: [
    {
      name: "Perfume of Bewitching",
      rarity: "Common",
      itemType: "Wondrous Item",
      attunment: false,
      price: 40,
      description: "This tiny vial contains magic perfume, enough for one use. You can use an action to apply the perfume to yourself, and its effect lasts 1 hour. For the duration, you have advantage on all Charisma checks directed at humanoids of challenge rating 1 or lower. Those subjected to the perfume's effect are not aware that they've been influenced by magic.",
    },
    {
      name: "3 Star Bell",
      rarity: "Uncommon",
      itemType: "Companion",
      attunment: false,
      price: 1000,
      description: "Roll a d4, d6, d8, d10, and d12 to generate a slime companion.",
    },
    {
      name: "4 Star Bell",
      rarity: "Uncommon",
      itemType: "Companion",
      attunment: false,
      price: 2500,
      description: "Roll two sets of slime companion results and choose your favorite.",
    },
    {
      name: "5 Star Bell",
      rarity: "Uncommon",
      itemType: "Companion",
      attunment: false,
      price: 4000,
      description: "Pick a category and its result, then roll for the rest. View the available slime companion options below.",
    },
    {
      name: "Fuse two Slimes",
      price: 500,
      description: "Blend any two slimes together to see what fusion forms.",
    },
  ],
};
