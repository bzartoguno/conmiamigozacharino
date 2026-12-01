import { useShopSearch } from "./useShopSearch";
import { sortItemsForDisplay } from "./itemDisplay";
import { useMemo } from "react";
import defaultStyles from "./BookBombs.module.css";
import { BackButton } from "./BackButton";
import { InsultBox } from "./InsultBox";
import { Item, Tribe } from "./types";
import { useSettlementType } from "./SettlementContext";
import { getAvailableItems } from "./inventoryAvailability";

type DisplayItem = Item & { finalPrice: number };
type ShopTemplateStyles = typeof defaultStyles;

function calculateAdjustedPrice(item: Item, priceVariability: number): number {
  const variability = ((Math.random() * priceVariability) / 100) * item.price;
  const upOrDown = Math.random() < 0.5 ? -1 : 1;
  const adjusted = item.price + upOrDown * variability;

  return Math.max(0, Math.round(adjusted));
}

export function ShopTemplate({
  tribe,
  backgroundImage,
  onBack,
  styles = defaultStyles,
}: {
  tribe: Tribe;
  backgroundImage: string;
  onBack?: () => void;
  styles?: ShopTemplateStyles;
}) {
  const { filterItems, searchControls } = useShopSearch();
  const settlementType = useSettlementType();

  const displayItems: DisplayItem[] = useMemo(() => {
    const availableItems = getAvailableItems(tribe.items, settlementType);

    return availableItems
      .map((item) => ({
        ...item,
        finalPrice: calculateAdjustedPrice(item, tribe.priceVariability),
      }))
      .sort((a, b) => a.finalPrice - b.finalPrice);
  }, [settlementType, tribe]);

  return (
    <div className={styles.app}>
      <BackButton onClick={onBack} />
      <div
        className={styles.backgroundImage}
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <main className={styles.content}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{tribe.name}</h1>
            {tribe.owner && (
              <p className={styles.owner}>Shop Owner: {tribe.owner}</p>
            )}
          </div>
        </header>

        <InsultBox
          className={styles.footerNote}
          owner={tribe.owner}
          insults={tribe.insults}
          shopName={tribe.name}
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
              <p className={styles.price}>
                {item.finalPrice.toLocaleString()} Gold
              </p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
