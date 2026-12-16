import { useShopSearch } from "./useShopSearch";
import { sortItemsForDisplay } from "./itemDisplay";
import { useMemo } from "react";
import styles from "./BlossomHotel.module.css";
import { BackButton } from "./BackButton";
import { InsultBox } from "./InsultBox";
import { Item } from "./types";
import { BlossomHotelItem, tribeBlossomHotel } from "./New Inventory/tribeBlossomHotel";
import blossomHotelBackground from "./images/Shops/Blossom Hotel.png";
import { useSettlementType } from "./SettlementContext";
import { getAvailableItems } from "./inventoryAvailability";

type DisplayItem = BlossomHotelItem & { finalPrice: number };

function calculateAdjustedPrice(item: Item, priceVariability: number): number {
  const variability = ((Math.random() * priceVariability) / 100) * item.price;
  const upOrDown = Math.random() < 0.5 ? -1 : 1;
  const adjusted = item.price + upOrDown * variability;

  return Math.max(0, Math.round(adjusted));
}

function formatPrice(item: DisplayItem): string {
  if (item.priceText) return item.priceText;
  return `${item.finalPrice.toLocaleString()} Gold`;
}

export function BlossomHotel({ onBack }: { onBack?: () => void }) {
  const { filterItems, searchControls } = useShopSearch();
  const settlementType = useSettlementType();
  const displayItems: DisplayItem[] = useMemo(
    () =>
      getAvailableItems(tribeBlossomHotel.items, settlementType).map((item) => ({
        ...item,
        finalPrice:
          item.price > 0
            ? calculateAdjustedPrice(item, tribeBlossomHotel.priceVariability)
            : 0,
      })),
    [settlementType]
  );

  return (
    <div className={styles.app}>
      <BackButton
        onClick={onBack}
        style={{
          backgroundColor: "#22c55e",
          borderColor: "#166534",
          color: "#0f172a",
          boxShadow: "0 6px 14px rgba(0, 0, 0, 0.35)",
        }}
      />
      <div
        className={styles.backgroundImage}
        style={{ backgroundImage: `url(${blossomHotelBackground})` }}
      />
      <main className={styles.content}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <h1 className={styles.title}>{tribeBlossomHotel.name}</h1>
            <p className={styles.owner}>
              Shop Owner: {tribeBlossomHotel.owner}
            </p>
          </div>
        </header>

        <InsultBox
          className={styles.footerNote}
          owner={tribeBlossomHotel.owner}
          insults={tribeBlossomHotel.insults}
          shopName={tribeBlossomHotel.name}
        />
        {searchControls(displayItems)}
        <section className={styles.grid} aria-label="Available items">
          {sortItemsForDisplay(filterItems(displayItems)).map((item, index) => (
            <article
              key={`${item.name}-${index}`}
              className={styles.card}
             data-item-rarity={item.rarity ?? "Common"}>
              <h2 className={styles.cardTitle}>{item.name}</h2>
              <p className="item-card-detail"><strong>Rarity:</strong> {item.rarity ?? "Common"}</p>
              <p className="item-card-detail"><strong>Item Type:</strong> {item.itemType ?? "Item"}</p>
              {item.attunment === true && <p className="item-card-detail"><strong>Attunement:</strong> Required</p>}
              {item.description && (
                <p className={styles.description}>{item.description}</p>
              )}
              <p className={styles.price}>{formatPrice(item)}</p>
            </article>
          ))}
        </section>

      </main>
    </div>
  );
}
