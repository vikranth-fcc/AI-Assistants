// Builds slides from the sample data, for tests.
import { createSampleData } from '@/data/sample';
import { SampleDataService } from '@/data/sample/SampleDataService';
import type { DataStatus } from '@/domain/types';
import { loadDeckData } from './data';
import { newDeck, type DeckOptions } from './options';
import { buildSlides, type Slide } from './slides';

export const deckOptions = (change: Partial<DeckOptions> = {}): DeckOptions => ({
  ...newDeck({ entity: 'all', period: 'month' }),
  ...change,
});

export async function sampleSlides(
  options: DeckOptions,
  service: SampleDataService = new SampleDataService(),
  status?: DataStatus,
): Promise<Slide[]> {
  const sample = createSampleData();
  return buildSlides(options, await loadDeckData(service, options.entity), {
    entities: sample.entities,
    settings: sample.settings,
    status: status ?? sample.dataStatus,
    brandName: 'Finance workspace',
  });
}
