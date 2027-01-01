import { Text } from '@jankrajewskiit/ui';
import { createSignal, For, onSettled } from 'solid-js';

import { cx } from '../../styles/cx';
import { EASINGS } from './foundationsData';
import styles from './MotionTile.module.css';

const TOGGLE_MS = 1600;

export const MotionTile = () => {
  const [forward, setForward] = createSignal(false);

  onSettled(() => {
    const timer = setInterval(() => setForward((current) => !current), TOGGLE_MS);
    return () => clearInterval(timer);
  });

  return (
    <div class={cx(styles.tracks, forward() && styles.forward)}>
      <For each={EASINGS}>
        {(easing) => (
          <div class={styles.row}>
            <Text as="span" variant="code" tone="secondary">
              {easing}
            </Text>
            <div class={styles.track}>
              <b style={{ 'transition-timing-function': `var(--ease-${easing})` }} />
            </div>
          </div>
        )}
      </For>
    </div>
  );
};
