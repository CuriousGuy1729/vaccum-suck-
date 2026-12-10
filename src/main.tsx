import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-600.css";
import "@fontsource/outfit/latin-800.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "./audio";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  AudioLines,
  Settings,
  Pause,
  Play,
  ChevronRight,
  Lock,
  Check,
  MapPin,
  Zap,
  Wind,
  Package,
  Gauge,
  Coins,
  Trophy,
  Target,
  X,
  Gamepad2,
  RotateCcw,
  BookOpen,
  Navigation,
  Recycle,
  Sun,
  ShieldCheck,
  SlidersHorizontal,
  ChevronLeft,
  Volume2,
  Mouse,
  Move,
  Loader,
  Power,
  ScanLine,
  Hexagon,
} from "lucide-react";
import World from "./World";
import { ToolPreview, lockView, leaveView } from "./FirstPerson";
import { useGame, upgrades, controls, tone } from "./store";
import "./style.css";
if ((import.meta as any).env.DEV)
  (window as any).__vacuumTest = { useGame, controls };
const worlds = [
  {
    name: "Willow Reserve",
    type: "CONSERVATION SECTOR",
    desc: "An overgrown sanctuary. A fresh start.",
    cost: 0,
    sub: "Temperate woodland · Golden hour",
    num: "01",
  },
  {
    name: "The Galleria",
    type: "COMMERCIAL SECTOR",
    desc: "Empty storefronts. Untapped potential.",
    cost: 300,
    sub: "Shopping district · After hours",
    num: "02",
  },
  {
    name: "Sunset District",
    type: "URBAN SECTOR",
    desc: "Take your power to the streets.",
    cost: 750,
    sub: "Urban outskirts · Evening",
    num: "03",
  },
  {
    name: "Ironworks",
    type: "INDUSTRIAL SECTOR",
    desc: "Heavy machinery. Heavier rewards.",
    cost: 1500,
    sub: "Industrial complex · Restricted",
    num: "04",
  },
  {
    name: "Nova Isle",
    type: "FRONTIER SECTOR",
    desc: "Beyond the familiar. Beyond the ordinary.",
    cost: 3000,
    sub: "Offshore installation · Unknown",
    num: "05",
  },
];
const upgradeIcons = [Zap, ScanLine, Package, Gauge];
function Reflection() {
  return (
    <Environment resolution={64}>
      <Lightformer
        position={[0, 4, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[5, 5, 1]}
        intensity={3}
      />
      <Lightformer
        position={[-3, 1, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[2, 5, 1]}
        color="#91a8b4"
        intensity={4}
      />
      <Lightformer
        position={[3, 0, -2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[2, 5, 1]}
        color="#edba80"
        intensity={3}
      />
    </Environment>
  );
}
function App() {
  const s = useGame();
  const [help, setHelp] = useState(false);
  const [selected, setSelected] = useState(0);
  const [heading, setHeading] = useState(0);
  const [distance, setDistance] = useState(0);
  const [bearing, setBearing] = useState(0);
  const [ready, setReady] = useState(false);
  const [touchLook, setTouchLook] = useState<number | null>(null);
  const touchLast = useRef({ x: 0, y: 0 });
  const lastScreen = useRef("menu");
  const isPlay = s.screen === "play";
  const isMenu = s.screen === "menu";
  const full = s.storage >= 20 + s.levels[2] * 10;
  const capacity = 20 + s.levels[2] * 10;
  const area = worlds[s.world];
  const direction = (offset: number) =>
    ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
      (Math.round(heading / 45) + offset + 8) % 8
    ];
  const open = (screen: string) => {
    if (s.screen === "play" || s.screen === "menu" || s.screen === "pause")
      lastScreen.current = s.screen === "play" ? "pause" : s.screen;
    s.set({ screen, sucking: false, target: null });
    leaveView();
    tone(240, 0.04);
  };
  const play = () => {
    s.set({ screen: "play", sucking: false });
    controls.keys.clear();
    lockView();
    setHelp(false);
  };
  const back = () => {
    s.set({ screen: lastScreen.current === "menu" ? "menu" : "pause" });
    tone(240, 0.04);
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (
        [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
      )
        e.preventDefault();
      if (e.repeat && ["Escape", "g", "Tab", "h"].includes(e.key)) return;
      const key = e.key.toLowerCase();
      if (key === "escape") {
        if (controls.locked) return;
        const state = useGame.getState();
        if (state.screen === "play") {
          state.set({ screen: "pause", sucking: false });
          leaveView();
        } else if (state.screen === "pause") {
          state.set({ screen: "play" });
          lockView();
        } else state.set({ screen: "pause" });
        return;
      }
      if (key === "g") {
        const state = useGame.getState();
        lastScreen.current = state.screen === "menu" ? "menu" : "pause";
        state.set({
          screen: state.screen === "garage" ? "pause" : "garage",
          sucking: false,
        });
        leaveView();
        return;
      }
      if (key === "h") setHelp((v) => !v);
      if (key === "e") {
        const st = useGame.getState();
        if (st.screen === "play") {
          if (
            Math.hypot(controls.player.x + 5.8, controls.player.z - 4.7) < 2.6
          )
            st.sell();
          else
            st.notify("Find the amber salvage terminal to deposit your haul.");
        }
      }
      if (key === "tab") {
        e.preventDefault();
        const st = useGame.getState();
        lastScreen.current = st.screen === "menu" ? "menu" : "pause";
        st.set({ screen: st.screen === "inventory" ? "pause" : "inventory" });
        leaveView();
      }
      controls.keys.add(key);
    };
    const up = (e: KeyboardEvent) => controls.keys.delete(e.key.toLowerCase());
    const blur = () => {
      controls.keys.clear();
      controls.suck = false;
      const g = useGame.getState();
      if (g.screen === "play") g.set({ screen: "pause", sucking: false });
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const timer = setInterval(() => {
      const a = useGame.getState();
      if (controls.frames > 5) setReady(true);
      setHeading(
        Math.round(((((controls.angle * -180) / Math.PI) % 360) + 360) % 360),
      );
      setBearing(
        ((Math.atan2(-5.8 - controls.player.x, -(4.7 - controls.player.z)) +
          controls.angle) *
          180) /
          Math.PI,
      );
      setDistance(
        Math.round(
          Math.hypot(controls.player.x + 5.8, controls.player.z - 4.7),
        ),
      );
      if (Date.now() - a.lastCollect > 2400 && a.combo) a.set({ combo: 0 });
    }, 150);
    const challenge = setInterval(() => {
      const g = useGame.getState();
      if (!g.challenge || g.screen !== "play") return;
      if (g.challengeCount >= 20) {
        g.set({ challenge: false, challengeDone: true, coins: g.coins + 100 });
        g.notify("CONTRACT COMPLETE · +100 credits");
        g.save();
        tone(850, 0.25);
      } else if (g.remaining <= 1) {
        g.set({ challenge: false, remaining: 0 });
        g.notify("Contract expired. Retry from the field assignments menu.");
      } else g.set({ remaining: g.remaining - 1 });
    }, 1000);
    return () => {
      clearInterval(timer);
      clearInterval(challenge);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);
  return (
    <main
      className={isPlay ? "mode-play" : isMenu ? "mode-menu" : "mode-overlay"}
    >
      <div
        className="world-view"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (!isPlay) return;
          if (e.pointerType === "touch") {
            setTouchLook(e.pointerId);
            touchLast.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          } else if (e.button === 0) {
            lockView();
            controls.suck = true;
          } else if (e.button === 2) {
            controls.dragLook = true;
            controls.lookX = e.clientX;
            controls.lookY = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (touchLook === e.pointerId) {
            controls.angle -=
              (e.clientX - touchLast.current.x) * 0.004 * s.sensitivity;
            controls.pitch = Math.max(
              -1.3,
              Math.min(
                1.1,
                controls.pitch -
                  (e.clientY - touchLast.current.y) * 0.004 * s.sensitivity,
              ),
            );
            touchLast.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={() => {
          controls.suck = false;
          controls.dragLook = false;
          setTouchLook(null);
        }}
        onPointerCancel={() => {
          controls.suck = false;
          controls.dragLook = false;
          setTouchLook(null);
        }}
      >
        <Suspense
          fallback={
            <div className="loading">
              <span className="loading-ring" /> INITIALIZING SECTOR
            </div>
          }
        >
          <World />
        </Suspense>
      </div>
      <div className="film-grain" />
      <div className="scene-shade" />
      {!isPlay && (
        <header className="menu-header">
          <button
            className="wordmark"
            onClick={() => open("menu")}
            aria-label="Main menu"
          >
            <span className="brand-symbol">
              <Wind size={25} />
            </span>
            <span>
              VACUUM
              <span>
                KING<span className="registered">®</span>
              </span>
            </span>
          </button>
          <nav>
            {[
              ["FIELD OPERATIONS", "menu"],
              ["WORKSHOP", "garage"],
              ["DESTINATIONS", "worlds"],
            ].map(([title, screen]) => (
              <button
                className={s.screen === screen ? "current" : ""}
                key={screen}
                onClick={() => open(screen)}
              >
                {title}
                <i />
              </button>
            ))}
          </nav>
          <button
            className="header-icon"
            title="Settings"
            onClick={() => open("settings")}
          >
            <Settings size={18} />
          </button>
        </header>
      )}
      {isMenu && (
        <>
          <section className="title-screen">
            <div className="chapter-label">
              <span /> RECLAIM THE EVERYDAY.
            </div>
            <h1>
              LEAVE
              <br />
              NOTHING
              <br />
              <span>BEHIND.</span>
            </h1>
            <p>
              A world worth exploring.
              <br />
              The power to make it yours.
            </p>
            <button className="start-button" disabled={!ready} onClick={play}>
              <span className="button-icon">
                <Play size={17} fill="currentColor" />
              </span>
              <span>
                {!ready
                  ? "PREPARING SECTOR"
                  : s.total
                    ? "CONTINUE EXPEDITION"
                    : "BEGIN EXPEDITION"}
                <small>ENTER THE RESERVE</small>
              </span>
              <ArrowRight size={24} />
            </button>
            <div className="menu-sub-actions">
              <button onClick={() => open("challenges")}>
                <Target size={13} /> FIELD ASSIGNMENTS
              </button>
              <span />
              <button onClick={() => open("statistics")}>
                OPERATOR RECORD <ArrowUpRight size={13} />
              </button>
            </div>
          </section>
          <div className="destination-teaser">
            <div className="location-number">
              01<span>/ 05</span>
            </div>
            <div className="destination-details">
              <span className="eyebrow">YOUR NEXT EXPEDITION</span>
              <h3>{area.name}</h3>
              <p>
                <Sun size={12} /> {area.sub}
              </p>
            </div>
            <button title="Select destination" onClick={() => open("worlds")}>
              <ArrowUpRight size={22} />
            </button>
          </div>
          <footer className="menu-footer">
            <span>
              <i className="status-led" /> LOCAL PROFILE <b>01</b>
              <em /> PROGRESS SAVED AUTOMATICALLY
            </span>
            <span>
              FIRST-PERSON COLLECTION EXPERIENCE{" "}
              <i className="footer-version">V.02</i>
            </span>
          </footer>
          <div className="vertical-caption">EXPLORE. EXTRACT. EVOLVE.</div>
        </>
      )}
      {isPlay && (
        <>
          <header className="game-header">
            <div className="sector-id">
              <span className="sector-square">{area.num}</span>
              <div>
                <span>FIELD OPERATIONS</span>
                <b>{area.name.toUpperCase()}</b>
              </div>
            </div>
            <div className="compass">
              <span>{direction(-2)}</span>
              <i />
              <span>{direction(-1)}</span>
              <i />
              <b>{direction(0)}</b>
              <i />
              <span>{direction(1)}</span>
              <i />
              <span>{direction(2)}</span>
              <small>{String(heading).padStart(3, "0")}°</small>
              <em />
            </div>
            <div className="game-wallet">
              <span className="credit-icon">₡</span>
              <b>{s.coins.toLocaleString()}</b>
              <button title="Pause" onClick={() => open("pause")}>
                <Pause size={17} />
              </button>
            </div>
          </header>
          <div
            className={
              "reticle " +
              (controls.suck || s.sucking || controls.keys.has(" ")
                ? "extracting"
                : "")
            }
          >
            <i />
            <i />
            <i />
            <i />
            <span />
          </div>
          {s.target && (
            <div
              className={
                "target-readout " +
                (s.target.mass > s.levels[0] ? "locked-target" : "")
              }
            >
              <span>{s.target.name.toUpperCase()}</span>
              <small>
                {s.target.mass > s.levels[0] ? (
                  <>
                    <Lock size={10} /> REQUIRES POWER LEVEL {s.target.mass + 1}
                  </>
                ) : (
                  <>
                    SALVAGEABLE <span>·</span> ₡ {s.target.value}
                  </>
                )}
              </small>
            </div>
          )}
          {s.combo > 1 && (
            <div className="collection-feedback" key={s.total}>
              <span>
                +{s.lastValue}
                <small>₡</small>
              </span>
              <b>
                {s.combo > 2
                  ? `${s.combo} CHAIN · ×${(1 + Math.floor(s.combo / 3) * 0.25).toFixed(2)}`
                  : "RECOVERED"}
              </b>
            </div>
          )}
          <section className="field-objective">
            <div className="eyebrow">
              <span className="objective-diamond" />{" "}
              {s.challenge ? "TIMED CONTRACT" : "FIELD ASSIGNMENT"}
            </div>
            <h3>
              {s.challenge
                ? "The sixty-second sweep"
                : s.total >= 25
                  ? "Beyond the reserve"
                  : "Restore the reserve"}
            </h3>
            <p>
              {s.challenge
                ? "Recover 20 objects before time expires."
                : s.total >= 25
                  ? "Sell salvage. Upgrade your extractor. Expand your reach."
                  : "Recover scattered debris from the conservation area."}
            </p>
            <div className="objective-meter">
              <i
                style={{
                  width: `${Math.min(100, ((s.challenge ? s.challengeCount : s.total) / (s.challenge ? 20 : 25)) * 100)}%`,
                }}
              />
            </div>
            <div className="objective-count">
              <b>
                {String(
                  Math.min(
                    s.challenge ? 20 : 25,
                    s.challenge ? s.challengeCount : s.total,
                  ),
                ).padStart(2, "0")}
                <span> / {s.challenge ? 20 : 25} RECOVERED</span>
              </b>
              <span>
                {s.challenge
                  ? `${s.remaining}s REMAINING`
                  : s.total >= 25
                    ? "COMPLETE"
                    : "₡ 50 REWARD"}
              </span>
            </div>
            <button onClick={() => open("challenges")}>
              VIEW ASSIGNMENTS <ChevronRight size={11} />
            </button>
          </section>
          <div className="terminal-guide">
            <Navigation
              size={15}
              style={{ transform: `rotate(${bearing - 45}deg)` }}
            />
            <span>
              SALVAGE TERMINAL <b>{distance} m</b>
            </span>
            {distance < 3 && <kbd>E</kbd>}
          </div>
          <section className={"extractor-hud " + (full ? "tank-full" : "")}>
            <div className="extractor-title">
              <Wind size={18} />
              <span>
                VX–01 <small>INDUSTRIAL EXTRACTOR</small>
              </span>
              <button title="Open workshop" onClick={() => open("garage")}>
                <kbd>G</kbd>
                <ArrowUpRight size={13} />
              </button>
            </div>
            <div className="tank-readout">
              <div>
                <span>{full ? "CAPACITY REACHED" : "RECOVERY TANK"}</span>
                <strong>
                  {String(s.storage).padStart(2, "0")}
                  <small> / {capacity}</small>
                </strong>
              </div>
              <span className="tank-value">
                SALVAGE VALUE<b>₡ {s.cargo}</b>
              </span>
            </div>
            <div className="tank-segments">
              {Array.from({ length: 20 }, (_, i) => (
                <i
                  key={i}
                  className={i < (s.storage / capacity) * 20 ? "filled" : ""}
                />
              ))}
            </div>
            <div className="extractor-footer">
              <span>
                <i className="status-led" />
                {full ? "RETURN TO TERMINAL" : "SYSTEM NOMINAL"}
              </span>
              <b>
                POWER <span>0{s.levels[0] + 1}</span>
              </b>
            </div>
          </section>
          <div className="play-shortcuts">
            <span>
              <Mouse size={12} /> HOLD LMB <b>EXTRACT</b>
            </span>
            <em />
            <span>
              <kbd>SHIFT</kbd> SPRINT
            </span>
            <em />
            <button onClick={() => open("garage")}>
              <kbd>G</kbd> WORKSHOP
            </button>
            <em />
            <button onClick={() => setHelp(!help)}>
              <kbd>H</kbd> CONTROLS
            </button>
          </div>
          {help && (
            <div className="controls-help">
              <button title="Close controls" onClick={() => setHelp(false)}>
                <X size={16} />
              </button>
              <span className="eyebrow">OPERATOR CONTROLS</span>
              <p>
                <kbd>W A S D</kbd> Move <kbd>MOUSE</kbd> Look
              </p>
              <p>
                <kbd>LMB / SPACE</kbd> Extract <kbd>SHIFT</kbd> Sprint
              </p>
              <p>
                <kbd>E</kbd> Deposit near terminal <kbd>ESC</kbd> Pause
              </p>
              <small>No pointer lock? Hold right mouse to look around.</small>
            </div>
          )}
          <div className="touch-controls">
            <div className="dpad">
              {[
                ["w", "↑"],
                ["a", "←"],
                ["s", "↓"],
                ["d", "→"],
              ].map(([k, label]) => (
                <button
                  key={k}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    controls.keys.add(k);
                  }}
                  onPointerUp={() => controls.keys.delete(k)}
                  onPointerCancel={() => controls.keys.delete(k)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              className="touch-boost"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                controls.boost = true;
              }}
              onPointerUp={() => (controls.boost = false)}
              onPointerCancel={() => (controls.boost = false)}
            >
              <Gauge size={18} />
            </button>
            <button
              className="touch-extract"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                s.set({ sucking: true });
              }}
              onPointerUp={() => s.set({ sucking: false })}
              onPointerCancel={() => s.set({ sucking: false })}
            >
              <Wind size={25} />
              <span>EXTRACT</span>
            </button>
          </div>
        </>
      )}
      {s.notice && (
        <div className="notification" role="status">
          <span className="notification-tick">
            <Check size={14} />
          </span>
          <span>{s.notice}</span>
        </div>
      )}
      {!["play", "menu"].includes(s.screen) && (
        <div className={"interface-layer page-" + s.screen}>
          <div className="screen-top">
            <button
              className="back-button"
              onClick={s.screen === "pause" ? play : back}
            >
              <ArrowLeft size={15} />{" "}
              {s.screen === "pause"
                ? "RESUME"
                : lastScreen.current === "menu"
                  ? "MAIN MENU"
                  : "BACK"}
            </button>
            <div className="screen-balance">
              <span className="credit-icon">₡</span>
              {s.coins.toLocaleString()}
              <small>AVAILABLE CREDITS</small>
            </div>
          </div>
          {s.screen === "pause" && (
            <section className="pause-screen">
              <span className="eyebrow">EXPEDITION ON HOLD</span>
              <h2>
                TAKE A<br />
                BREATHER.
              </h2>
              <div className="pause-links">
                <button className="primary-button" onClick={play}>
                  RESUME EXPEDITION <Play size={15} />
                </button>
                {[
                  ["WORKSHOP", "garage"],
                  ["DESTINATIONS", "worlds"],
                  ["FIELD ASSIGNMENTS", "challenges"],
                  ["COLLECTION ARCHIVE", "inventory"],
                  ["OPERATOR RECORD", "statistics"],
                  ["SETTINGS", "settings"],
                  ["EXIT TO MAIN MENU", "menu"],
                ].map(([label, dest]) => (
                  <button key={dest} onClick={() => open(dest)}>
                    {label}
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              </div>
            </section>
          )}
          {s.screen === "garage" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">EQUIPMENT DIVISION / WORKSHOP</span>
                <h2>
                  ENGINEERED
                  <br />
                  FOR MORE.
                </h2>
                <p>Refine your machine. Redefine your limits.</p>
              </div>
              <div className="workshop-layout">
                <div className="upgrade-list">
                  {upgrades.map((u, i) => {
                    const Icon = upgradeIcons[i];
                    const cost = Math.floor(
                      u.base * Math.pow(1.7, s.levels[i]),
                    );
                    return (
                      <button
                        className={
                          "upgrade-tab " + (selected === i ? "selected" : "")
                        }
                        key={u.name}
                        onClick={() => {
                          setSelected(i);
                          tone(250, 0.03);
                        }}
                      >
                        <Icon size={20} />
                        <div>
                          <span>MODULE 0{i + 1}</span>
                          <b>{u.name}</b>
                        </div>
                        <div className="module-level">
                          LEVEL {s.levels[i] + 1}
                          <small>
                            {s.levels[i] >= 5 ? "MAXIMIZED" : `₡ ${cost}`}
                          </small>
                        </div>
                        <ChevronRight size={16} />
                      </button>
                    );
                  })}
                  <div className="upgrade-detail">
                    <span className="eyebrow">
                      {upgrades[selected].name.toUpperCase()} / SPECIFICATION
                    </span>
                    <h3>
                      {
                        [
                          "Raw power. Zero compromise.",
                          "Nothing out of reach.",
                          "Stay out there longer.",
                          "Cover more ground.",
                        ][selected]
                      }
                    </h3>
                    <p>{upgrades[selected].desc}</p>
                    <div className="spec-comparison">
                      <span>
                        CURRENT
                        <b>
                          {selected === 0
                            ? `${100 + s.levels[0] * 45} W`
                            : selected === 1
                              ? `${(4 + s.levels[1] * 1.1).toFixed(1)} M`
                              : selected === 2
                                ? `${capacity} UNITS`
                                : `${(2.6 + s.levels[3] * 0.4).toFixed(1)} M/S`}
                        </b>
                      </span>
                      <ArrowRight size={19} />
                      <span>
                        UPGRADED
                        <b>
                          {s.levels[selected] >= 5
                            ? "MAX"
                            : selected === 0
                              ? `${145 + s.levels[0] * 45} W`
                              : selected === 1
                                ? `${(5.1 + s.levels[1] * 1.1).toFixed(1)} M`
                                : selected === 2
                                  ? `${capacity + 10} UNITS`
                                  : `${(3 + s.levels[3] * 0.4).toFixed(1)} M/S`}
                        </b>
                      </span>
                    </div>
                    <button
                      className="purchase-button primary-button"
                      disabled={
                        s.levels[selected] >= 5 ||
                        s.coins <
                          Math.floor(
                            upgrades[selected].base *
                              Math.pow(1.7, s.levels[selected]),
                          )
                      }
                      onClick={() => {
                        s.buy(selected);
                        tone(600, 0.19);
                      }}
                    >
                      {s.levels[selected] >= 5
                        ? "MODULE MAXIMIZED"
                        : s.coins <
                            Math.floor(
                              upgrades[selected].base *
                                Math.pow(1.7, s.levels[selected]),
                            )
                          ? "INSUFFICIENT CREDITS"
                          : "INSTALL UPGRADE"}
                      <span>
                        ₡{" "}
                        {Math.floor(
                          upgrades[selected].base *
                            Math.pow(1.7, s.levels[selected]),
                        )}
                      </span>
                    </button>
                  </div>
                </div>
                <div className="equipment-preview">
                  <Suspense fallback={null}>
                    <Canvas
                      camera={{ position: [2.4, 1.6, 2.5], fov: 40 }}
                      dpr={[1, 1.5]}
                    >
                      <ambientLight intensity={1.1} />
                      <directionalLight position={[3, 5, 5]} intensity={3} />
                      <Reflection />
                      <ToolPreview />
                    </Canvas>
                  </Suspense>
                  <div className="equipment-caption">
                    <span className="eyebrow">
                      VX SERIES / PRECISION EXTRACTION SYSTEM
                    </span>
                    <h3>
                      VX–01 <span>EXTRACTOR</span>
                    </h3>
                    <div>
                      {Array.from({ length: 6 }, (_, i) => (
                        <i key={i} className={i <= s.levels[0] ? "on" : ""} />
                      ))}
                    </div>
                    <small>INDUSTRIAL GRADE · MODULAR DESIGN</small>
                  </div>
                </div>
              </div>
            </>
          )}
          {s.screen === "worlds" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">FIELD OPERATIONS / DESTINATIONS</span>
                <h2>
                  THE WORLD
                  <br />
                  IS YOURS.
                </h2>
                <p>Every place has potential. Find yours.</p>
              </div>
              <div className="destinations-list">
                {worlds.map((w, i) => (
                  <button
                    key={w.num}
                    className={
                      "destination-row " + (s.world === i ? "active" : "")
                    }
                    onClick={() => {
                      if (i <= s.unlocked) {
                        s.set({ world: i });
                        s.save();
                        play();
                      } else if (i > s.unlocked + 1)
                        s.notify("Complete the previous sector unlock first.");
                      else if (s.coins < w.cost)
                        s.notify(
                          `Insufficient funds. ${w.cost - s.coins} more credits required.`,
                        );
                      else {
                        s.set({
                          world: i,
                          unlocked: i,
                          coins: s.coins - w.cost,
                        });
                        s.save();
                        play();
                        s.notify(`${w.name.toUpperCase()} · SECTOR UNLOCKED`);
                      }
                    }}
                  >
                    <span className="destination-index">{w.num}</span>
                    <div>
                      <span className="eyebrow">{w.type}</span>
                      <h3>{w.name}</h3>
                      <p>{w.desc}</p>
                    </div>
                    <div className="destination-access">
                      {i === s.world ? (
                        <>
                          <i className="status-led" /> CURRENT SECTOR
                        </>
                      ) : i <= s.unlocked ? (
                        "DEPLOY"
                      ) : (
                        <>
                          <Lock size={12} /> ₡ {w.cost.toLocaleString()}
                        </>
                      )}
                      <ArrowUpRight size={20} />
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
          {s.screen === "settings" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">SYSTEM / PREFERENCES</span>
                <h2>
                  YOUR GAME.
                  <br />
                  YOUR RULES.
                </h2>
              </div>
              <div className="settings-panel">
                {[
                  [
                    "sound",
                    "Sound effects",
                    "Extraction, movement and recovery feedback.",
                  ],
                  [
                    "music",
                    "Ambient audio",
                    "An atmospheric procedural soundscape.",
                  ],
                  [
                    "sensitivity",
                    "Look sensitivity",
                    "Fine-tune your first-person camera.",
                  ],
                ].map(([key, label, desc]) => (
                  <label key={key}>
                    <div>
                      <b>{label}</b>
                      <p>{desc}</p>
                    </div>
                    <input
                      aria-label={label}
                      type="range"
                      min={key === "sensitivity" ? 0.1 : 0}
                      max="1"
                      step=".05"
                      value={s[key]}
                      onChange={(e) => {
                        s.set({ [key]: +e.target.value });
                        s.save();
                        if (key === "sound") tone();
                      }}
                    />
                    <span>{Math.round(s[key] * 100)}%</span>
                  </label>
                ))}
                <div className="settings-row">
                  <div>
                    <b>Visual quality</b>
                    <p>Dynamic shadows, film grain and cinematic bloom.</p>
                  </div>
                  <button
                    className="segmented-setting"
                    onClick={() => {
                      s.set({ quality: s.quality ? 0 : 1 });
                      s.save();
                    }}
                  >
                    <ChevronLeft size={14} />
                    {s.quality ? "CINEMATIC" : "PERFORMANCE"}
                    <ChevronRight size={14} />
                  </button>
                </div>
                <div className="settings-row">
                  <div>
                    <b>Local save</b>
                    <p>Progress is stored automatically on this device.</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => {
                      if (confirm("Permanently reset all progress?")) {
                        localStorage.removeItem("vacuum-king-v1");
                        location.reload();
                      }
                    }}
                  >
                    <RotateCcw size={13} /> RESET PROGRESS
                  </button>
                </div>
              </div>
            </>
          )}
          {s.screen === "statistics" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">PERSONNEL / OPERATOR RECORD</span>
                <h2>
                  MAKE YOUR
                  <br />
                  MARK.
                </h2>
                <p>A cleaner world. A stronger legacy.</p>
              </div>
              <div className="statistics-grid">
                {[
                  [s.total, "OBJECTS RECOVERED"],
                  [s.sold, "CREDITS EARNED"],
                  [s.rares, "RARE DISCOVERIES"],
                  [s.best, "BEST RECOVERY CHAIN"],
                  [
                    s.levels.reduce((a: number, b: number) => a + b, 0),
                    "MODULES INSTALLED",
                  ],
                  [s.unlocked + 1, "SECTORS ACCESSIBLE"],
                ].map(([value, label]) => (
                  <div key={label as string}>
                    <span>{label}</span>
                    <b>{String(value).padStart(2, "0")}</b>
                  </div>
                ))}
              </div>
            </>
          )}
          {s.screen === "inventory" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">
                  RECOVERY LOG / COLLECTION ARCHIVE
                </span>
                <h2>
                  NOTHING
                  <br />
                  GOES TO WASTE.
                </h2>
              </div>
              <div className="inventory-grid">
                {[
                  "Paper",
                  "Soda can",
                  "Bottle",
                  "Cardboard",
                  "Tire",
                  "Golden acorn",
                  "Crate",
                  "Leaf",
                  "Toy block",
                  "Recycling bin",
                  "Chair",
                  "Traffic cone",
                  "Shopping cart",
                  "Compact car",
                  "Generator",
                ].map((kind, i) => (
                  <div
                    key={kind}
                    className={s.inventory[kind] ? "discovered" : ""}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <Package size={22} />
                    <b>{kind}</b>
                    <small>
                      {s.inventory[kind]
                        ? `${s.inventory[kind]} RECOVERED`
                        : "UNDISCOVERED"}
                    </small>
                  </div>
                ))}
              </div>
            </>
          )}
          {s.screen === "challenges" && (
            <>
              <div className="page-heading">
                <span className="eyebrow">FIELD OPERATIONS / CONTRACTS</span>
                <h2>
                  WORK UNDER
                  <br />
                  PRESSURE.
                </h2>
              </div>
              <div className="contract-panel">
                <span className="contract-number">
                  01 <span>/ RECOVERY SPRINT</span>
                </span>
                <h3>The sixty-second sweep.</h3>
                <p>
                  Recover 20 objects in 60 seconds. Plan your route, clear your
                  tank, and keep moving.
                </p>
                <div className="contract-specs">
                  <span>
                    TIME LIMIT
                    <b>
                      60 <small>SEC</small>
                    </b>
                  </span>
                  <span>
                    REQUIRED
                    <b>
                      20 <small>OBJECTS</small>
                    </b>
                  </span>
                  <span>
                    REWARD<b>₡ 100</b>
                  </span>
                </div>
                <button
                  className="primary-button"
                  disabled={s.challengeDone}
                  onClick={() => {
                    s.set({
                      challenge: true,
                      challengeCount: 0,
                      remaining: 60,
                    });
                    play();
                    s.notify("CONTRACT ACTIVE · 20 objects. 60 seconds.");
                  }}
                >
                  {s.challengeDone
                    ? "CONTRACT COMPLETED"
                    : s.challenge
                      ? "RESTART CONTRACT"
                      : "ACCEPT CONTRACT"}
                  {s.challengeDone ? (
                    <Check size={17} />
                  ) : (
                    <ArrowRight size={17} />
                  )}
                </button>
              </div>
            </>
          )}
          <footer className="interface-footer">
            <span>
              <i className="status-led" /> CONNECTION LOCAL · PROGRESS SAVED
            </span>
            <button
              onClick={() => {
                s.set({ screen: "menu" });
                leaveView();
              }}
            >
              MAIN MENU <ArrowUpRight size={12} />
            </button>
          </footer>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
