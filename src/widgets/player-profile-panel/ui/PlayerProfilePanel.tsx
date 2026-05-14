import type { StratzPlayerSummaryData } from "@/shared/api/stratz/types";
import { formatStratzTimestamp } from "@/shared/lib/format-stratz-timestamp";

import styles from "./PlayerProfilePanel.module.scss";

type Props = {
  readonly data: StratzPlayerSummaryData | null;
};

function formatBool(value: boolean | null | undefined): string {
  if (value === true) {
    return "Да";
  }
  if (value === false) {
    return "Нет";
  }
  return "—";
}

function formatScalar(value: number | string | null | undefined): string {
  if (value === null || value === undefined) {
    return "—";
  }
  return String(value);
}

function steamIdText(id: number | string): string {
  return typeof id === "string" ? id : String(id);
}

function Row(props: { label: string; value: string; mono?: boolean }) {
  return (
    <div className={styles.row}>
      <div className={styles.label}>{props.label}</div>
      <div className={props.mono ? `${styles.value} ${styles.mono}` : styles.value}>
        {props.value}
      </div>
    </div>
  );
}

export function PlayerProfilePanel(props: Props) {
  const player = props.data?.player;

  if (!player) {
    return (
      <div className={styles.root}>
        <p className={styles.empty}>Нет данных профиля STRATZ.</p>
      </div>
    );
  }

  const sa = player.steamAccount;
  const wins = player.winCount ?? 0;
  const matches = player.matchCount ?? 0;
  const losses = Math.max(0, matches - wins);
  const wr =
    matches > 0 ? Math.round((wins / matches) * 1000) / 10 : null;

  const pro = sa?.proSteamAccount;

  return (
    <div className={styles.root}>
      <h3 className={styles.title}>Данные STRATZ</h3>

      <div className={styles.head}>
        {sa?.avatar ? (
          <img
            className={styles.avatar}
            src={sa.avatar}
            alt=""
            width={80}
            height={80}
            referrerPolicy="no-referrer"
          />
        ) : null}
        <div className={styles.headText}>
          <p className={styles.displayName}>
            {sa?.name ?? "Без имени"}
          </p>
          <div className={styles.links}>
            {sa?.profileUri ? (
              <a
                className={styles.link}
                href={sa.profileUri}
                target="_blank"
                rel="noreferrer noopener"
              >
                Профиль Steam
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Матчи</h4>
        <div className={styles.grid}>
          <Row label="Всего матчей" value={formatScalar(matches)} />
          <Row label="Побед" value={formatScalar(wins)} />
          <Row label="Поражений" value={formatScalar(losses)} />
          <Row
            label="Винрейт"
            value={wr === null ? "—" : `${wr}%`}
          />
          <Row
            label="Первый матч"
            value={formatStratzTimestamp(player.firstMatchDate)}
          />
          <Row
            label="Последний матч"
            value={formatStratzTimestamp(player.lastMatchDate)}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Steam-аккаунт</h4>
        <div className={styles.grid}>
          <Row
            label="Steam ID"
            value={sa ? steamIdText(sa.id) : "—"}
            mono
          />
          <Row label="Отображаемое имя" value={sa?.name ?? "—"} />
          <Row
            label="Профиль (URI)"
            value={sa?.profileUri ?? "—"}
            mono
          />
          <Row
            label="Аватар (URL)"
            value={sa?.avatar ?? "—"}
            mono
          />
          <Row
            label="Анонимный профиль"
            value={formatBool(sa?.isAnonymous)}
          />
          <Row
            label="Dota Plus"
            value={formatBool(sa?.isDotaPlusSubscriber)}
          />
          <Row
            label="Уровень аккаунта Dota"
            value={formatScalar(sa?.dotaAccountLevel)}
          />
          <Row
            label="Season rank"
            value={formatScalar(sa?.seasonRank)}
          />
          <Row
            label="Ранг в сезонном лидерборде"
            value={formatScalar(sa?.seasonLeaderboardRank)}
          />
          <Row
            label="ID дивизиона лидерборда"
            value={formatScalar(sa?.seasonLeaderboardDivisionId)}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Про-аккаунт</h4>
        {pro ? (
          <div className={styles.grid}>
            <Row label="Игровой ник" value={pro.name ?? "—"} />
            <Row label="Настоящее имя" value={pro.realName ?? "—"} />
          </div>
        ) : (
          <p className={styles.empty}>Не привязан (proSteamAccount = null)</p>
        )}
      </section>
    </div>
  );
}
