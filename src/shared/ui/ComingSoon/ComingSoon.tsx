import type { ReactNode } from "react";

import styles from "./ComingSoon.module.scss";

type ComingSoonProps = {
  readonly title: string;
  readonly children?: ReactNode;
};

export function ComingSoon({ title, children }: ComingSoonProps) {
  return (
    <section className={styles.root}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.lead}>
        Экран в разработке. Данные будут подключаться из STRATZ / GSI по мере
        расширения API.
      </p>
      {children ? <div className={styles.extra}>{children}</div> : null}
    </section>
  );
}
