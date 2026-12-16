import { ShopTemplate } from "./ShopTemplate";
import provisionsParadiseBackground from "./images/Shops/Provisions Paradise.png";
import styles from "./ProvisionsParadise.module.css";
import { tribeProvisionsParadise } from "./New Inventory/tribeProvisionsParadise";

export function ProvisionsParadise({ onBack }: { onBack?: () => void }) {
  return (
    <ShopTemplate
      tribe={tribeProvisionsParadise}
      backgroundImage={provisionsParadiseBackground}
      onBack={onBack}
      styles={styles}
    />
  );
}
