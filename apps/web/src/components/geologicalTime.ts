import type { PhyloNode } from '@evo-tree/domain';

export const GEOLOGICAL_ERAS = [
  { id: 'hadean', name: 'Hadean', start: 4600, end: 4000 },
  { id: 'archean', name: 'Archean', start: 4000, end: 2500 },
  { id: 'proterozoic', name: 'Proterozoic', start: 2500, end: 541 },
  { id: 'paleozoic', name: 'Paleozoic', start: 541, end: 252 },
  { id: 'mesozoic', name: 'Mesozoic', start: 252, end: 66 },
  { id: 'cenozoic', name: 'Cenozoic', start: 66, end: 0 }
] as const;

export function getNodeAge(node: PhyloNode | null): number | undefined {
  if (!node) return undefined;
  return node.divergenceAgeMa ??
    (node.divergenceAgeMinMa !== undefined && node.divergenceAgeMaxMa !== undefined
      ? (node.divergenceAgeMinMa + node.divergenceAgeMaxMa) / 2
      : node.extinctionAgeMa);
}

export function getNodeEra(node: PhyloNode | null): (typeof GEOLOGICAL_ERAS)[number] | null {
  const age = getNodeAge(node);
  if (age === undefined || !Number.isFinite(age) || age < 0 || age > 4600) return null;
  return GEOLOGICAL_ERAS.find((era) => age <= era.start && (age > era.end || era.end === 0)) ?? null;
}
