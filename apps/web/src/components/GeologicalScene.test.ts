import { describe, expect, it } from 'vitest';
import { fixtureScientificPhylogeny } from '@evo-tree/domain';
import { getNodeEra } from './geologicalTime';

const root = fixtureScientificPhylogeny.nodesById[fixtureScientificPhylogeny.rootId]!;

describe('selected lineage geological era', () => {
  it.each([
    [4600, 'hadean'], [4000, 'archean'], [3900, 'archean'],
    [2500, 'proterozoic'], [541, 'paleozoic'], [252, 'mesozoic'],
    [66, 'cenozoic'], [0, 'cenozoic']
  ])('maps %s Ma to %s including era boundaries', (age, era) => {
    expect(getNodeEra({ ...root, divergenceAgeMa: age })?.id).toBe(era);
  });

  it('uses an age range midpoint or extinction age when divergence age is unavailable', () => {
    const undatedNode = { ...root };
    delete undatedNode.divergenceAgeMa;
    expect(getNodeEra({ ...undatedNode, divergenceAgeMinMa: 200, divergenceAgeMaxMa: 240 })?.id).toBe('mesozoic');
    expect(getNodeEra({ ...undatedNode, extinctionAgeMa: 100 })?.id).toBe('mesozoic');
  });

  it('does not invent an era for missing or invalid ages', () => {
    expect(getNodeEra(null)).toBeNull();
    const undatedNode = { ...root };
    delete undatedNode.divergenceAgeMa;
    expect(getNodeEra(undatedNode)).toBeNull();
    for (const age of [NaN, Infinity, -1, 4601]) {
      expect(getNodeEra({ ...root, divergenceAgeMa: age })).toBeNull();
    }
  });
});
