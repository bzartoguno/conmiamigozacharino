import { useShopSearch } from "./useShopSearch";
import { sortItemsForDisplay } from "./itemDisplay";
import { useMemo } from "react";
import styles from "./PiggyBank.module.css";
import { BackButton } from "./BackButton";
import { InsultBox } from "./InsultBox";
import piggyBankBackground from "./images/Shops/Piggy Bank.png";
import { PiggyBankItem, tribePiggyBank } from "./New Inventory/tribePiggyBank";
import { useSettlementType } from "./SettlementContext";
import { getAvailableItems } from "./inventoryAvailability";

type DisplayItem = PiggyBankItem & { finalPrice?: number; displayPrice: string };

function calculateAdjustedPrice(item: PiggyBankItem, priceVariability: number): number {
  const variability = ((Math.random() * priceVariability) / 100) * item.price;
  const upOrDown = Math.random() < 0.5 ? -1 : 1;
  const adjusted = item.price + upOrDown * variability;

  return Math.max(0, Math.round(adjusted));
}

export function PiggyBank({ onBack }: { onBack?: () => void }) {
  const { filterItems, searchControls } = useShopSearch();
  const settlementType = useSettlementType();
  const displayItems: DisplayItem[] = useMemo(() => {
    return getAvailableItems(tribePiggyBank.items, settlementType).map((item) => {
      if (item.priceLabel) {
        return { ...item, displayPrice: item.priceLabel };
      }

      const finalPrice = calculateAdjustedPrice(item, tribePiggyBank.priceVariability);
      return {
        ...item,
        finalPrice,
        displayPrice: `${finalPrice.toLocaleString()} Gold`,
      };
    });
  }, [settlementType]);

  return (
    <div className={styles.app}>
      <BackButton onClick={onBack} />
      <div
        className={styles.backgroundImage}
        style={{ backgroundImage: `url(${piggyBankBackground})` }}
      />
      <main className={styles.content}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{tribePiggyBank.name}</h1>
            {tribePiggyBank.owner && (
              <p className={styles.owner}>Shop Owner: {tribePiggyBank.owner}</p>
            )}
          </div>
        </header>

        <InsultBox
          className={styles.footerNote}
          owner={tribePiggyBank.owner}
          insults={tribePiggyBank.insults}
          shopName={tribePiggyBank.name}
        />
        {searchControls(displayItems)}
        <section className={styles.grid} aria-label="Available items">
          {sortItemsForDisplay(filterItems(displayItems)).map((item) => (
            <article key={item.name} className={styles.card} data-item-rarity={item.rarity ?? "Common"}>
              <h2 className={styles.cardTitle}>{item.name}</h2>
              <p className="item-card-detail"><strong>Rarity:</strong> {item.rarity ?? "Common"}</p>
              <p className="item-card-detail"><strong>Item Type:</strong> {item.itemType ?? "Item"}</p>
              {item.attunment === true && <p className="item-card-detail"><strong>Attunement:</strong> Required</p>}
              {item.description && (
                <p className={styles.description}>{item.description}</p>
              )}
              <p className={styles.price}>{item.displayPrice}</p>
            </article>
          ))}
        </section>

      </main>
    </div>
  );
}
