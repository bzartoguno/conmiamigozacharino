import ballisticBellowsBackground from "./images/Worlds/SandboxBallisticBellows.webp";
import willsWeaponsImage from "./images/Shops/Wills Weapons.png";
import comedyGoldImage from "./images/Shops/Comedy Gold.png";
import navigationGuildImage from "./images/Shops/NavigationGuild-ezgif.com-webp-to-png-converter.png";
import dungeonCrawlerGuildImage from "./images/Shops/Dungeon Crawler's Guild.png";
import pearlsPotionsImage from "./images/Shops/Pearls Potions.png";
import provisionsParadiseImage from "./images/Shops/Provisions Paradise.png";
import yeOldDonkeyImage from "./images/Shops/Ye Old Donkey.png";
import piggyBankImage from "./images/Shops/Piggy Bank.png";
import { BackButton } from "./BackButton";
import styles from "./BallisticBellowsCaleb.module.css";
import { ShopButton } from "./ShopButton";
import { getShopButtonStyle, sortShopButtons } from "./shopButtonStyles";

type BallisticBellowsShop = {
  key: string;
  label: string;
  image: string;
  onClick: () => void;
};

export function BallisticBellowsCaleb({
  onBack,
  onNavigate,
}: {
  onBack: () => void;
  onNavigate: (key: string) => void;
}) {
  const shops: BallisticBellowsShop[] = [
    {
      key: "wills-weapons",
      label: "Will's Weapons",
      image: willsWeaponsImage,
      onClick: () => onNavigate("WillsWeapons"),
    },
    {
      key: "comedy-gold",
      label: "Comedy Gold",
      image: comedyGoldImage,
      onClick: () => onNavigate("ComedyGold"),
    },
    {
      key: "navigation-guild",
      label: "Navigation Guild",
      image: navigationGuildImage,
      onClick: () => onNavigate("NavigationGuild"),
    },
    {
      key: "dungeon-crawler-guild",
      label: "Dungeon Crawler Guild",
      image: dungeonCrawlerGuildImage,
      onClick: () => onNavigate("DungeonCrawlerGuild"),
    },
    {
      key: "pearls-potions",
      label: "Pearl's Potions",
      image: pearlsPotionsImage,
      onClick: () => onNavigate("PearlsPotions"),
    },
    {
      key: "provisions-paradise",
      label: "Provision's Paradise",
      image: provisionsParadiseImage,
      onClick: () => onNavigate("ProvisionsParadise"),
    },
    {
      key: "ye-old-donkey",
      label: "Ye Old Donkey",
      image: yeOldDonkeyImage,
      onClick: () => onNavigate("YeOldDonkey"),
    },
    {
      key: "piggy-bank",
      label: "The Piggy Bank, no hammers inside.",
      image: piggyBankImage,
      onClick: () => onNavigate("PiggyBank"),
    },
  ];

  const sortedShops = sortShopButtons(shops);

  return (
    <div
      className={styles.wrapper}
      style={{ backgroundImage: `url(${ballisticBellowsBackground})` }}
    >
      <BackButton onClick={onBack} />

      <div className={styles.content}>
        <div className={styles.hero}>
          <p className={styles.eyebrow}>Sandbox</p>
          <h1 className={styles.title}>Ballistic Bellows</h1>
          <p className={styles.subtitle}>
            Precision-forging, amazing engineering, and a steady beat for everyone to fall along to.
          </p>
        </div>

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

        <p className={styles.footer}>This town was made by Caleb</p>
      </div>
    </div>
  );
}
