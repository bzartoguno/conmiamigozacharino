import { useShopSearch } from "./useShopSearch";
import { sortItemsForDisplay } from "./itemDisplay";
import { useMemo } from "react";
import styles from "./BulletsBuffsBeyond.module.css";
import { tribeBulletsBuffsBeyond } from "./New Inventory/tribeBulletsBuffsBeyond";
import { BackButton } from "./BackButton";
import { InsultBox } from "./InsultBox";
import { Item } from "./types";
import bulletsBuffsBeyondBackground from "./images/Shops/Bullets Buffs and Beyond.webp";
import { useSettlementType } from "./SettlementContext";
import { getAvailableItems } from "./inventoryAvailability";

type BulletsBuffsBeyondItem = Item & { priceLabel?: string };
type DisplayItem = BulletsBuffsBeyondItem & { finalPrice?: number };

function calculateAdjustedPrice(item: Item, priceVariability: number): number {
  const variability =
    ((Math.random() * priceVariability) / 100) * item.price;
  const upOrDown = Math.random() < 0.5 ? -1 : 1;
  const adjusted = item.price + upOrDown * variability;

  return Math.max(0, Math.round(adjusted));
}

export function BulletsBuffsBeyond({ onBack }: { onBack?: () => void }) {
  const { filterItems, searchControls } = useShopSearch();
  const settlementType = useSettlementType();
  const displayItems: DisplayItem[] = useMemo(() => {
    return getAvailableItems(tribeBulletsBuffsBeyond.items, settlementType)
      .map((item) => {
        if ("priceLabel" in item && item.priceLabel) {
          return { ...item, finalPrice: undefined };
        }

        return {
          ...item,
          finalPrice: calculateAdjustedPrice(item, tribeBulletsBuffsBeyond.priceVariability),
        };
      })
      .sort((a, b) => (a.finalPrice ?? Number.MAX_SAFE_INTEGER) - (b.finalPrice ?? Number.MAX_SAFE_INTEGER));
  }, [settlementType]);

  return (
    <div className={styles.app}>
      <BackButton onClick={onBack} />
      <div
        className={styles.backgroundImage}
        style={{ backgroundImage: `url(${bulletsBuffsBeyondBackground})` }}
      />
      <main className={styles.content}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{tribeBulletsBuffsBeyond.name}</h1>
            <p className={styles.owner}>Shop Owner: {tribeBulletsBuffsBeyond.owner}</p>
          </div>
        </header>

        <InsultBox
          className={styles.footerNote}
          owner={tribeBulletsBuffsBeyond.owner}
          insults={tribeBulletsBuffsBeyond.insults}
          shopName={tribeBulletsBuffsBeyond.name}
        />
        {searchControls(displayItems)}
        <section className={styles.grid} aria-label="Available items">
          {sortItemsForDisplay(filterItems(displayItems)).map((item) => {
            const priceText = item.priceLabel ?? `${(item.finalPrice ?? item.price).toLocaleString()} Gold`;

            return (
              <article key={item.name} className={styles.card} data-item-rarity={item.rarity ?? "Common"}>
                <h2 className={styles.cardTitle}>{item.name}</h2>
              <p className="item-card-detail"><strong>Rarity:</strong> {item.rarity ?? "Common"}</p>
              <p className="item-card-detail"><strong>Item Type:</strong> {item.itemType ?? "Item"}</p>
              {item.attunment === true && <p className="item-card-detail"><strong>Attunement:</strong> Required</p>}
                <p className={styles.description}>{item.description}</p>
                <p className={styles.price}>{priceText}</p>
              </article>
            );
          })}
        </section>

      </main>
    </div>
  );
}
