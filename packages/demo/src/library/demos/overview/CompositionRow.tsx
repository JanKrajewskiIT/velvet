import { useI18n } from '@jankrajewskiit/i18n';
import type { JSX } from '@solidjs/web';

import styles from './CompositionRow.module.css';

export interface CompositionRowProps {
  need: string;
  compose: string;
  avoid: string;
  children: JSX.Element;
}

export const CompositionRow = (props: CompositionRowProps) => {
  const { ts } = useI18n();

  return (
    <li class={styles.item}>
      <div class={styles.row}>
        <div class={styles.live}>{props.children}</div>
        <div class={styles.copy}>
          <span class={styles.need}>{props.need}</span>
          <code class={styles.compose}>{props.compose}</code>
          <span class={styles.avoid}>
            {ts('library.overview.never')} <s>{props.avoid}</s>
          </span>
        </div>
      </div>
    </li>
  );
};
