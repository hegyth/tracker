import type { HTMLAttributes, ReactNode } from "react";

import styles from "./Text.module.scss";

type Variant = "title" | "body" | "muted" | "caption";

const VARIANT_CLASS: Record<Variant, string> = {
  title: styles.title,
  body: styles.body,
  muted: styles.muted,
  caption: styles.caption,
};

type TextTag = "h1" | "h2" | "h3" | "p" | "span";

export type TextProps = {
  readonly as?: TextTag;
  readonly variant?: Variant;
  readonly className?: string;
  readonly children: ReactNode;
} & HTMLAttributes<HTMLElement>;

export function Text({
  as: Tag = "span",
  variant = "body",
  className,
  children,
  ...rest
}: TextProps) {
  const mergedClassName = [styles.root, VARIANT_CLASS[variant], className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={mergedClassName} {...rest}>
      {children}
    </Tag>
  );
}
