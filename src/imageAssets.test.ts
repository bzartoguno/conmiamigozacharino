import archivesGuild from "./images/Shops/Archives Guild.png";
import applegarth from "./images/Shops/Applegarth.webp";
import blossomHotel from "./images/Shops/Blossom Hotel.png";
import bookBomb from "./images/Shops/Book Bomb.png";
import bulletsBuffsAndBeyond from "./images/Shops/Bullets Buffs and Beyond.webp";
import changingChurch from "./images/Shops/Changing Church.png";
import evansEnchantingEmporium from "./images/Shops/Evan's Enchanting Emporium.png";
import fizzyTale from "./images/Shops/FizzyTale.png";
import floral from "./images/Shops/Floral.webp";
import goblinMarket from "./images/Shops/GoblinMarket.png";
import golemWorkshop from "./images/Shops/Golem Work Shop.png";
import jell from "./images/Shops/Jell.webp";
import jewelryGuild from "./images/Shops/Jewelry Guild.png";
import labyrinthineLibrary from "./images/Shops/Labyrinthine Labrary.png";
import monster from "./images/Shops/Monster.webp";
import mounts from "./images/Shops/Mounts.webp";
import necromancyInsurance from "./images/Shops/NecromanyInsuranceCo-ezgif.com-webp-to-png-converter.png";
import nme from "./images/Shops/N.M.E.png";
import oPapiesOracleReadings from "./images/Shops/O Papies Oracle Readings.png";
import pawsClawsAndMaws from "./images/Shops/Paws, Claws, & Maws.png";
import pearlsPotions from "./images/Shops/Pearls Potions.png";
import piggyBank from "./images/Shops/Piggy Bank.png";
import robinsRopes from "./images/Shops/Robins Ropes.png";
import runestoneRelay from "./images/Shops/Runestone Relay.png";
import sandboxSeymoursDrift from "./images/Worlds/SandboxSeymoursDrift.webp";
import sandboxWytheholde from "./images/Worlds/SandboxWytheholde.webp";
import silentOath from "./images/Shops/Silent Oath.png";
import sleuth from "./images/Shops/Sleuth.webp";
import strenuousMap from "./images/Worlds/StrenuousMap.webp";
import strenuousNews from "./images/Worlds/StrenuousNews.png";
import strenuousTrue from "./images/Worlds/StrenuousTrue.webp";
import supremeSmithy from "./images/Shops/Supreme Smithy.png";

const relocatedImages = [
  archivesGuild,
  applegarth,
  blossomHotel,
  bookBomb,
  bulletsBuffsAndBeyond,
  changingChurch,
  evansEnchantingEmporium,
  fizzyTale,
  floral,
  goblinMarket,
  golemWorkshop,
  jell,
  jewelryGuild,
  labyrinthineLibrary,
  monster,
  mounts,
  necromancyInsurance,
  nme,
  oPapiesOracleReadings,
  pawsClawsAndMaws,
  pearlsPotions,
  piggyBank,
  robinsRopes,
  runestoneRelay,
  sandboxSeymoursDrift,
  sandboxWytheholde,
  silentOath,
  sleuth,
  strenuousMap,
  strenuousNews,
  strenuousTrue,
  supremeSmithy,
];

test("resolves every relocated town and shop image", () => {
  expect(relocatedImages).toHaveLength(32);
  expect(relocatedImages.every(Boolean)).toBe(true);
});
