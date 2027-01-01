import { useI18n } from '@jankrajewskiit/i18n';
import { Text } from '@jankrajewskiit/ui';
import { createSignal, For, onSettled } from 'solid-js';

import styles from './LayoutRhythmDemo.module.css';
import { TokenBarList } from './TokenBarList';
import { readTokenValue } from './tokenValues';

const RHYTHM_TOKENS = [
  '--gutter',
  '--grid-gap-sm',
  '--grid-gap',
  '--stack-gap',
  '--content-gap',
  '--viewport-margin',
  '--section-gap',
] as const;

export const LayoutRhythmDemo = () => {
  const { ts } = useI18n();
  const [columns, setColumns] = createSignal<readonly number[]>([]);

  onSettled(() => {
    const count = Number.parseInt(readTokenValue('--grid-columns'), 10);
    setColumns(Array.from({ length: count }, (_, index) => index + 1));
  });

  return (
    <div class={styles.root}>
      <div class={styles.section}>
        <Text variant="overline" tone="tertiary">
          --grid-columns · --grid-gap-sm
        </Text>
        <ol class={styles.grid}>
          <For each={columns()}>
            {(column) => (
              <li class={styles.column}>
                <span>{column}</span>
              </li>
            )}
          </For>
        </ol>
      </div>
      <div class={styles.section}>
        <Text variant="overline" tone="tertiary">
          {ts('library.spaceLayout.layoutRhythm.gapsCaption')}
        </Text>
        <TokenBarList tokens={RHYTHM_TOKENS} />
      </div>
      <Text variant="caption" tone="tertiary">
        {ts('library.spaceLayout.layoutRhythm.note')}
      </Text>
    </div>
  );
};
