import byfordBackground from "./images/Worlds/SandboxByfordDolphin.webp";
import auntiePattysPiesImage from "./images/Shops/Aunt Pattie Pie.png";
import blossomHotelImage from "./images/Shops/Blossom Hotel.png";
import labyrinthineLibraryImage from "./images/Shops/Labyrinthine Labrary.png";
import sleuthUniversityImage from "./images/Shops/Sleuth.webp";
import changingChurchImage from "./images/Shops/Changing Church.png";
import oPapiesOracleReadingsImage from "./images/Shops/O Papies Oracle Readings.png";
import { BackButton } from "./BackButton";
import styles from "./ByfordDolphinRobertson.module.css";
import { ShopButton } from "./ShopButton";
import { getShopButtonStyle, sortShopButtons } from "./shopButtonStyles";

type ByfordShop = {
  key: string;
  label: string;
  image: string;
  onClick: () => void;
};

export function ByfordDolphinRobertson({
  onBack,
  onNavigate,
}: {
  onBack: () => void;
  onNavigate: (key: string) => void;
}) {
  const shops: ByfordShop[] = [
    {
      key: "auntie-pattys-pies",
      label: "Auntie Patty's Pies",
      image: auntiePattysPiesImage,
      onClick: () => onNavigate("AuntiePattysPies"),
    },
    {
      key: "blossom-hotel",
      label: "Blossom Hotel",
      image: blossomHotelImage,
      onClick: () => onNavigate("BlossomHotel"),
    },
    {
      key: "labyrinthine-library",
      label: "Labyrinthine Library",
      image: labyrinthineLibraryImage,
      onClick: () => onNavigate("LabyrinthineLibrary"),
    },
    {
      key: "sleuth-university",
      label: "Sleuth University",
      image: sleuthUniversityImage,
      onClick: () => onNavigate("SleuthUniversity"),
    },
    {
      key: "changing-church",
      label: "Changing Church",
      image: changingChurchImage,
      onClick: () => onNavigate("ChangingChurch"),
    },
    {
      key: "o-papies",
      label: "O-Papies Oracle Readings",
      image: oPapiesOracleReadingsImage,
      onClick: () => onNavigate("OPapiesOracleReadings"),
    },
  ];

  const sortedShops = sortShopButtons(shops);

  return (
    <div
      className={styles.wrapper}
      style={{ backgroundImage: `url(${byfordBackground})` }}
    >
      <BackButton onClick={onBack} />

      <div className={styles.content}>
        <div className={styles.hero}>
          <p className={styles.eyebrow}>Sandbox</p>
          <h1 className={styles.title}>Byford Dolphin</h1>
          <p className={styles.subtitle}>
            Where the wealthiest of nobles compete for the Clockwork King's favor on a pleasure oil rig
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

        <p className={styles.footer}>This town was made by Robertson</p>
      </div>
    </div>
  );
}
