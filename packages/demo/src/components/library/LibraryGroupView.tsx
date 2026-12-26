import { useI18n } from '@jankrajewskiit/i18n';
import { ErrorState, Heading, Text } from '@jankrajewskiit/ui';
import { createMemo, Errored, For, Loading, refresh, Show } from 'solid-js';

import { browserDiagnostics } from '../../browserDiagnostics';
import type { LibraryGroup } from '../../library/types';
import { useLibraryText } from '../../library/useLibraryText';
import { groupAnchor, specimenIdsMatching } from './filterGroups';
import styles from './LibraryGroupView.module.css';
import { SpecimenCard } from './SpecimenCard';

export interface LibraryGroupViewProps {
  group: LibraryGroup;
  query: string;
}

export const LibraryGroupView = (props: LibraryGroupViewProps) => {
  const { ts } = useI18n();
  const text = useLibraryText();
  const anchor = () => groupAnchor(props.group);
  const ids = createMemo(() => new Set(specimenIdsMatching(text, props.group, props.query)));
  const loaded = createMemo(() => props.group.load());
  const specimens = createMemo(() => loaded().filter((specimen) => ids().has(specimen.id)));

  return (
    <section class={styles.group} id={anchor()} aria-labelledby={`${anchor()}-title`}>
      <header class={styles.header}>
        <Text as="span" variant="display-lg" tone="brand" class={styles.number} aria-hidden="true">
          {props.group.number}
        </Text>
        <div class={styles.heading}>
          <Heading level={3} variant="display-sm" id={`${anchor()}-title`} class={styles.title}>
            {text.groupTitle(props.group)}
          </Heading>
          <Text as="p" variant="body" tone="secondary" class={styles.blurb}>
            {text.groupBlurb(props.group)}
          </Text>
        </div>
        <Text variant="caption" mono tone="tertiary" class={styles.count}>
          {ts('showcase.library.specimenCount', { count: ids().size })}
        </Text>
      </header>
      <Errored
        fallback={(_error, reset) => (
          <ErrorState
            title={ts('showcase.library.loadFailed')}
            onRetry={() => {
              reset();
              void refresh(loaded).catch(() => browserDiagnostics.reportError('chunk'));
            }}
          />
        )}
      >
        <Loading
          on={props.group}
          fallback={
            <Text as="p" variant="caption" mono tone="tertiary" class={styles.loading} role="status">
              {ts('showcase.library.loading')}
            </Text>
          }
        >
          <Show when={specimens()}>
            {(items) => (
              <div class={styles.cards}>
                <For each={items()}>{(specimen) => <SpecimenCard group={props.group} specimen={specimen} />}</For>
              </div>
            )}
          </Show>
        </Loading>
      </Errored>
    </section>
  );
};
