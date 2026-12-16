import bubbly from "./images/JellBell/Bubbly.png";
import chunky from "./images/JellBell/Chunky.png";
import jiggly from "./images/JellBell/Jiggly.png";
import liquidy from "./images/JellBell/Liquidy.png";
import rubbery from "./images/JellBell/Rubbery.png";
import slippery from "./images/JellBell/Slippery.png";
import sticky from "./images/JellBell/Sticky.png";
import bouncy from "./images/JellBell/Bouncy.png";
import slappy from "./images/JellBell/Slappy.png";
import zippy from "./images/JellBell/Zippy.png";
import hardy from "./images/JellBell/Hardy.png";
import smarty from "./images/JellBell/Smarty.png";
import jumpy from "./images/JellBell/Jumpy.png";
import happy from "./images/JellBell/Happy.png";
import cuteBow from "./images/JellBell/Cute_Bow.png";
import outfit from "./images/JellBell/Outfit.png";
import glitter from "./images/JellBell/Glitter.png";
import blanket from "./images/JellBell/Blanket.png";
import smallHat from "./images/JellBell/Small_Hat.png";
import bracelet from "./images/JellBell/Bracelet.png";
import slimePlush from "./images/JellBell/Slime_Plush.png";

export const bodyLayerByType: Record<string, string> = {
  Liquidy: liquidy,
  Bubbly: bubbly,
  Jiggly: jiggly,
  Rubbery: rubbery,
  Sticky: sticky,
  Bouncy: bouncy,
  Slippery: slippery,
  Chunky: chunky,
};

export const temperamentLayerByType: Record<string, string> = {
  Slappy: slappy,
  Zippy: zippy,
  Hardy: hardy,
  Smarty: smarty,
  Jumpy: jumpy,
  Happy: happy,
};

export const accessoryLayerByType: Record<string, string> = {
  "Cute Bow": cuteBow,
  "An Outfit": outfit,
  Glitter: glitter,
  "Cozy Blanket": blanket,
  "Tiny Hat": smallHat,
  "Friendship Bracelet": bracelet,
  "Slime Plushie": slimePlush,
};

export const flavorColorByType: Record<string, string> = {
  "Pineapple Slime": "rgba(255, 219, 74, 0.68)",
  "Coconut Slime": "rgba(171, 135, 29, 0.45)",
  "Mint Slime": "rgba(134, 239, 173, 0.63)",
  "Cherry Slime": "rgba(248, 113, 113, 0.69)",
  "Vanilla Slime": "rgba(249, 249, 207, 0.6)",
  "Lemon Slime": "rgba(238, 255, 0, 0.65)",
  "Grape Slime": "rgba(167, 139, 250, 0.5)",
  "Durian Slime": "rgba(255, 196, 34, 0.46)",
  "Lime Slime": "rgba(31, 248, 110, 0.67)",
  "Plum Slime": "rgba(192, 132, 252, 0.5)",
  "Orange Slime": "rgba(255, 115, 0, 0.52)",
  "Banana Slime": "rgba(255, 238, 0, 0.5)",
};
