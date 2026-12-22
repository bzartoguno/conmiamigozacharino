import { FishingActionButton } from "./FishingActions";
import { useEffect, useRef, useState } from "react";
import { getCookie, setCookie } from "./cookies";
import { Catch, collectibles } from "./fishingGame";
import styles from "./Terrarium.module.css";

type Resident = typeof collectibles[number];
const cookie = "fishingTerrarium";
const limit = 5;

function loadTank(): Resident[] {
  try {
    const names: unknown = JSON.parse(decodeURIComponent(getCookie(cookie) || "[]"));
    if (!Array.isArray(names)) return [];
    return names.slice(0, limit).flatMap(name => collectibles.filter(item => item.name === name));
  } catch {
    return [];
  }
}

type Swimmer = { x: number; y: number; vx: number; vy: number };

export function swim(fish: Swimmer[], dt: number, width: number, height: number, size: number) {
  for (const f of fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
  }
  for (let i = 0; i < fish.length; i++) {
    for (let j = i + 1; j < fish.length; j++) {
      const a = fish[i], b = fish[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= size) continue;
      const nx = distance ? dx / distance : 1, ny = distance ? dy / distance : 0;
      const overlap = (size - distance) / 2;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;
      // Equal masses exchange only the velocity along the collision normal.
      const impulse = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (impulse > 0) {
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;
      }
    }
  }
  for (const f of fish) {
    if (f.x < 0 || f.x > width - size) f.vx *= -1;
    if (f.y < 0 || f.y > height - size) f.vy *= -1;
    f.x = Math.max(0, Math.min(width - size, f.x));
    f.y = Math.max(0, Math.min(height - size, f.y));
  }
}

function Tank({ residents, close }: { residents: Resident[]; close: () => void }) {
  const area = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = area.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const [paused, setPaused] = useState(false);
  const school = useRef<Swimmer[]>([]);
  useEffect(() => {
    const tank = area.current!;
    const sprites = Array.from(tank.querySelectorAll("img"));
    if (!sprites.length || paused) return;
    if (!school.current.length) school.current = sprites.map((_, i) => ({
      x: tank.clientWidth * (.08 + (i % 3) * .3),
      y: tank.clientHeight * (i < 3 ? .25 : .65),
      vx: (i % 2 ? -1 : 1) * (45 + Math.random() * 40),
      vy: (i % 3 ? 1 : -1) * (22 + Math.random() * 33)
    }));
    // Read layout on resize, not after animation writes on every frame.
    let width = 0, height = 0, size = 0;
    const measure = () => {
      width = tank.clientWidth;
      height = tank.clientHeight;
      size = sprites[0].offsetWidth;
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(tank);
    observer?.observe(sprites[0]);
    window.addEventListener("resize", measure);
    let frame: number;
    let last = performance.now();
    function draw(now: number) {
      swim(school.current, Math.min(.05, (now - last) / 1000), width, height, size);
      sprites.forEach((img, i) => {
        const f = school.current[i];
        img.style.transform = "translate3d(" + f.x + "px," + f.y + "px,0)";
      });
      last = now;
      frame = requestAnimationFrame(draw);
    }
    draw(last);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [paused]);
  return <dialog ref={area} className={styles.tank} aria-label="Terrarium" onCancel={close}>
    {residents.map((item, i) => <img key={i} alt={item.name} title={item.name} src={item.image} />)}
    {!residents.length && <p>Catch a rare or legendary fish or a Mythic Mystery Box to fill your terrarium.</p>}
    <nav>
      <FishingActionButton autoFocus onClick={close}>Back to fishing</FishingActionButton>
      {!!residents.length && <FishingActionButton onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</FishingActionButton>}
    </nav>
  </dialog>;
}

export function Terrarium({ caught }: { caught?: Catch }) {
  const [residents, setResidents] = useState(loadTank);
  const [open, setOpen] = useState(false);
  const [replace, setReplace] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState(false);
  const item = collectibles.find(candidate => candidate.name === caught?.name);

  function keep(index: number) {
    if (!item) return;
    const next = residents.slice();
    next[index] = item;
    const value = encodeURIComponent(JSON.stringify(next.map(f => f.name)));
    try {
      setCookie(cookie, value);
      if (getCookie(cookie) !== value) throw new Error();
    } catch {
      setError(true);
      return;
    }
    setResidents(next);
    setReplace(false);
    setAdded(true);
    setError(false);
  }

  return <div className={styles.controls}>
    {item && !added && !replace && <FishingActionButton onClick={() => residents.length === limit ? setReplace(true) : keep(residents.length)}>Add to terrarium</FishingActionButton>}
    {replace && <div>
      <p>Which resident should leave to make room for {item?.name}?</p>
      {residents.map((fish, i) => <FishingActionButton key={i} onClick={() => keep(i)}>
        <img src={fish.image} alt="" />{i + 1}. {fish.name}
      </FishingActionButton>)}
      <FishingActionButton onClick={() => setReplace(false)}>Cancel</FishingActionButton>
    </div>}
    {added && <p role="status">Added {item?.name} to your terrarium.</p>}
    {error && <p role="alert">Enable cookies to save your terrarium.</p>}
    <FishingActionButton onClick={() => setOpen(true)}>Terrarium ({residents.length}/5)</FishingActionButton>
    {open && <Tank residents={residents} close={() => setOpen(false)} />}
  </div>;
}