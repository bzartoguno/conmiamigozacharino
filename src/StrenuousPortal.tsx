import backgroundImage from "./images/Worlds/StrenuousTrue.webp";
import strenuousMapImage from "./images/Worlds/StrenuousMap.webp";
import strenuousNewsImage from "./images/Worlds/StrenuousNews.png";
import archivesGuildImage from "./images/Shops/Archives Guild.png";
import bookBombsImage from "./images/Shops/Book Bomb.png";
import bulletsBuffsBeyondImage from "./images/Shops/Bullets Buffs and Beyond.webp";
import changingChurchImage from "./images/Shops/Changing Church.png";
import necromancyInsuranceImage from "./images/Shops/NecromanyInsuranceCo-ezgif.com-webp-to-png-converter.png";
import oPapiesOracleReadingsImage from "./images/Shops/O Papies Oracle Readings.png";
import robinsRopesImage from "./images/Shops/Robins Ropes.png";
import runestoneRelayImage from "./images/Shops/Runestone Relay.png";
import silentOathImage from "./images/Shops/Silent Oath.png";
import supremeSmithyImage from "./images/Shops/Supreme Smithy.png";
import willsWeaponsImage from "./images/Shops/Wills Weapons.png";
import piggyBankImage from "./images/Shops/Piggy Bank.png"
import jellBellImage from "./images/Shops/Jell.webp";
import monsterImage from "./images/Shops/Monster.webp";
import mountsImage from "./images/Shops/Mounts.webp";
import pawsClawsMawsImage from "./images/Shops/Paws, Claws, & Maws.png";
import valhallaMartImage from "./images/Shops/Valhalla Mart.png";
import evansEnchantingEmporiumImage from "./images/Shops/Evan's Enchanting Emporium.png";
import floralImage from "./images/Shops/Floral.webp";
import golemWorkshopImage from "./images/Shops/Golem Work Shop.png";
import jewelryGuildImage from "./images/Shops/Jewelry Guild.png";
import nmeImage from "./images/Shops/N.M.E.png";
import pearlsPotionsImage from "./images/Shops/Pearls Potions.png";
import fizzyTaleImage from "./images/Shops/FizzyTale.png";
import goblinMarketImage from "./images/Shops/GoblinMarket.png";
import { BackButton } from "./BackButton";
import styles from "./StrenuousPortal.module.css";
import { ShopButton } from "./ShopButton";
import { getShopButtonStyle, sortShopButtons } from "./shopButtonStyles";

type StrenuousShop = {
  key: string;
  label: string;
  image: string;
  onClick: () => void;
};

export function StrenuousPortal({
  onBack,
  onNavigate,
}: {
  onBack: () => void;
  onNavigate: (key: string) => void;
}) {
  const shops: StrenuousShop[] = [
    {
      key: "archives-guild",
      label: "Archives Guild",
      image: archivesGuildImage,
      onClick: () => onNavigate("ArchivesGuild"),
    },
    {
      key: "book-bombs",
      label: "Book Bombs",
      image: bookBombsImage,
      onClick: () => onNavigate("BookBombs"),
    },
    {
      key: "bullets-buffs",
      label: "Bullets, Buffs, & Beyond",
      image: bulletsBuffsBeyondImage,
      onClick: () => onNavigate("BulletsBuffsBeyond"),
    },
    {
      key: "changing-church",
      label: "Changing Church",
      image: changingChurchImage,
      onClick: () => onNavigate("ChangingChurch"),
    },
    {
      key: "necromancy-insurance",
      label: "Necromancy Insurance Company",
      image: necromancyInsuranceImage,
      onClick: () => onNavigate("NecromancyInsuranceCompany"),
    },
    {
      key: "o-papies",
      label: "O-Papies Oracle Readings",
      image: oPapiesOracleReadingsImage,
      onClick: () => onNavigate("OPapiesOracleReadings"),
    },
    {
      key: "robins-ropes",
      label: "Robin's Ropes",
      image: robinsRopesImage,
      onClick: () => onNavigate("RobinsRopes"),
    },
    {
      key: "runestone-relay",
      label: "Runestone Relay",
      image: runestoneRelayImage,
      onClick: () => onNavigate("RunestoneRelay"),
    },
    {
      key: "silent-oath",
      label: "Silent Oath",
      image: silentOathImage,
      onClick: () => onNavigate("SilentOath"),
    },
    {
      key: "supreme-smithy",
      label: "Supreme Smithy",
      image: supremeSmithyImage,
      onClick: () => onNavigate("SupremeSmithy"),
    },
    {
      key: "wills-weapons",
      label: "Will's Weapons",
      image: willsWeaponsImage,
      onClick: () => onNavigate("WillsWeapons"),
    },
    {
      key: "piggy-bank",
      label: "Piggy Bank",
      image: piggyBankImage,
      onClick: () => onNavigate("PiggyBank"),
    },
    {
      key: "jell-bell",
      label: "Jell Bell",
      image: jellBellImage,
      onClick: () => onNavigate("JellBell"),
    },
    {
      key: "make-a-monster",
      label: "Make a Monster",
      image: monsterImage,
      onClick: () => onNavigate("MonsterMaker"),
    },
    {
      key: "michaels-mount",
      label: "Michael's Mount",
      image: mountsImage,
      onClick: () => onNavigate("MichaelsMount"),
    },
    {
      key: "paws-claws",
      label: "Paws, Claws, & Maws",
      image: pawsClawsMawsImage,
      onClick: () => onNavigate("PawsClawsMaws"),
    },
    {
      key: "valhalla-mart",
      label: "Valhalla Mart",
      image: valhallaMartImage,
      onClick: () => onNavigate("ValhallaMart"),
    },
    {
      key: "evans-enchanting",
      label: "Evan's Enchanting Emporium",
      image: evansEnchantingEmporiumImage,
      onClick: () => onNavigate("EvansEnchantingEmporium"),
    },
    {
      key: "fairies-of-flora",
      label: "Fairies of Flora",
      image: floralImage,
      onClick: () => onNavigate("FairiesOfFlora"),
    },
    {
      key: "golem-workshop",
      label: "Golem Workshop",
      image: golemWorkshopImage,
      onClick: () => onNavigate("GolemWorkshop"),
    },
    {
      key: "jewelry-guild",
      label: "Jewelry Guild",
      image: jewelryGuildImage,
      onClick: () => onNavigate("JewelryGuild"),
    },
    {
      key: "nme",
      label: "N.M.E.",
      image: nmeImage,
      onClick: () => onNavigate("NME"),
    },
    {
      key: "pearls-potions",
      label: "Pearl's Potions",
      image: pearlsPotionsImage,
      onClick: () => onNavigate("PearlsPotions"),
    },
    {
      key: "fizzy-tales",
      label: "Fizzy Tales",
      image: fizzyTaleImage,
      onClick: () => onNavigate("FizzyTales"),
    },
    {
      key: "goblins",
      label: "Goblins",
      image: goblinMarketImage,
      onClick: () => onNavigate("goblins"),
    },
  ];

  const sortedShops = sortShopButtons(shops);

  return (
    <div
      className={styles.wrapper}
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <BackButton onClick={onBack} />

      <div className={styles.content}>
        <div className={styles.hero}>
          <p className={styles.eyebrow}>Welcome to</p>
          <h1 className={styles.title}>Strenuous Portal</h1>
          <p className={styles.subtitle}>
            A swirling purple portal that never rests, where every two hours the location on the other end changes, what waits? Fame? Fortune? or Fate?
          </p>
        </div>

        <img
          className={styles.featureImage}
          src={strenuousMapImage}
          alt="Map view of the Strenuous Portal"
        />

        <div className={styles.buttonGrid}>
          {sortedShops.map((shop) => (
            <ShopButton
              key={shop.key}
              label={shop.label}
              imageSrc={shop.image}
              onClick={shop.onClick}
              {...getShopButtonStyle(shop.label)}
            />
          ))}
        </div>

        <img
          className={styles.featureImage}
          src={strenuousNewsImage}
          alt="Latest Strenuous Portal news"
        />

        <p className={styles.footer}>
          Only time will tell if you will ever get back home.
        </p>
      </div>
    </div>
  );
}
