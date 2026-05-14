import { useEffect, useState } from "react";

import { mirrorHeroPortraitToSteamCdn } from "@/shared/api/opendota/heroes";

import styles from "./HeroAvatar.module.scss";

type HeroAvatarProps = {
  readonly src: string;
  readonly name: string;
  readonly size?: "sm" | "md" | "lg";
};

export function HeroAvatar({ src, name, size = "md" }: HeroAvatarProps) {
  const initial = name.trim().slice(0, 2).toUpperCase();
  const [activeSrc, setActiveSrc] = useState(src);
  const [triedSteamMirror, setTriedSteamMirror] = useState(false);

  useEffect(() => {
    setActiveSrc(src);
    setTriedSteamMirror(false);
  }, [src]);

  if (!src.trim()) {
    return (
      <div
        className={`${styles.wrap} ${styles.fallback} ${styles[size]}`}
        title={name}
      >
        <span className={styles.initial}>{initial}</span>
      </div>
    );
  }

  const handleError = () => {
    if (triedSteamMirror) {
      return;
    }
    const mirror = mirrorHeroPortraitToSteamCdn(activeSrc);
    if (mirror) {
      setTriedSteamMirror(true);
      setActiveSrc(mirror);
    }
  };

  return (
    <div className={`${styles.wrap} ${styles[size]}`} title={name}>
      <img
        className={styles.img}
        src={activeSrc}
        alt={name}
        loading="lazy"
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={handleError}
      />
    </div>
  );
}
