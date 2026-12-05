import { describe, expect, it, vi } from 'vitest';

import type { RenderNode } from '@evo-tree/renderer-contracts';

import { CanvasTreeRenderer } from './CanvasTreeRenderer';

function makeNode(overrides: Partial<RenderNode>): RenderNode {
  return {
    id: 'node',
    parentId: null,
    childIds: [],
    worldX: 0,
    baseWorldY: 0,
    fisheyeTargetY: 0,
    renderedWorldY: 0,
    subtreeMinY: 0,
    subtreeMaxY: 0,
    descendantLeafCount: 1,
    label: 'Node',
    labelPriority: 1,
    semanticImportance: 1,
    isCurrent: false,
    isHovered: false,
    isOnVisitedPath: false,
    ...overrides
  };
}

function setupRenderer() {
  const context = {
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    moveTo: vi.fn(),
    bezierCurveTo: vi.fn<CanvasRenderingContext2D['bezierCurveTo']>(),
    beginPath: vi.fn(),
    arc: vi.fn<CanvasRenderingContext2D['arc']>(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn(() => ({ width: 30 } as TextMetrics)),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    strokeStyle: '',
    lineWidth: 0
  };
  const drawingContext: Partial<CanvasRenderingContext2D> = context;
  const canvas: { getContext(contextId: '2d'): CanvasRenderingContext2D } = {
    getContext: () => drawingContext as CanvasRenderingContext2D
  };
  const renderer = new CanvasTreeRenderer();
  renderer.mount(canvas as HTMLCanvasElement);
  return { renderer, context };
}

describe('CanvasTreeRenderer node sizing', () => {
  it.each([
    { state: 'normal', baseRadius: 16, isCurrent: false, isOnVisitedPath: false },
    { state: 'visited', baseRadius: 19, isCurrent: false, isOnVisitedPath: true },
    { state: 'current', baseRadius: 25, isCurrent: true, isOnVisitedPath: true }
  ])('enlarges $state nodes by 50% without resizing on hover', ({
    baseRadius,
    isCurrent,
    isOnVisitedPath
  }) => {
    const { renderer, context } = setupRenderer();
    const node = makeNode({ isCurrent, isOnVisitedPath });

    for (const zoom of [0.1, 1, 2]) {
      renderer.setCamera({ x: 0, y: 0, zoom, viewportWidth: 800, viewportHeight: 600 });
      renderer.setNodes([node]);
      context.arc.mockClear();
      renderer.render(16);

      const radius = baseRadius * Math.max(0.56, Math.min(1.08, 0.56 + zoom * 0.34)) * 1.5;
      const arcs = [...context.arc.mock.calls];
      expect(arcs[isCurrent ? 1 : 0]?.[2]).toBeCloseTo(radius);
      expect(arcs.at(-1)?.[2]).toBeCloseTo(radius - 2.6);
      expect(renderer.hitTest(400 + radius + 5, 300)).toBe(node.id);
      expect(renderer.hitTest(400 + radius + 7, 300)).toBeNull();

      renderer.setNodes([{ ...node, isHovered: true }]);
      context.arc.mockClear();
      renderer.render(32);

      expect(context.arc.mock.calls).toEqual(arcs);
      expect(context.strokeStyle).toBe(isCurrent ? '#89ffd0' : '#ffe199');
      expect(context.lineWidth).toBe(isCurrent ? 3 : 2.6);
      expect(renderer.hitTest(400 + radius + 5, 300)).toBe(node.id);
      expect(renderer.hitTest(400 + radius + 7, 300)).toBeNull();
    }
  });

});

describe('CanvasTreeRenderer organic branches', () => {
    it('bows even horizontal branches while keeping their endpoints and node hits aligned', () => {
      const { renderer, context } = setupRenderer();
      renderer.setCamera({ x: 0, y: 0, zoom: 1, viewportWidth: 800, viewportHeight: 600 });
      renderer.setNodes([
        makeNode({ id: 'parent', childIds: ['child'] }),
        makeNode({ id: 'child', parentId: 'parent', worldX: 200 })
      ]);
      renderer.render(16);

      expect(context.moveTo).toHaveBeenCalledWith(400, 300);
      expect(context.bezierCurveTo).toHaveBeenCalledWith(484, 293, 516, 293, 600, 300);
      expect(context.stroke).toHaveBeenCalledTimes(4);
      expect(renderer.hitTest(400, 300)).toBe('parent');
      expect(renderer.hitTest(600, 300)).toBe('child');
  });
});

describe('CanvasTreeRenderer hit testing between frames', () => {
  it('keeps node and label hits stable during hover updates before the next render', () => {
    const { renderer } = setupRenderer();
    const node = makeNode({});
    renderer.setCamera({ x: 0, y: 0, zoom: 1, viewportWidth: 800, viewportHeight: 600 });
    renderer.setNodes([node]);
    renderer.render(16);

    for (const isHovered of [true, false, true]) {
      renderer.setNodes([{ ...node, isHovered }]);

      expect(renderer.hitTest(400, 300)).toBe(node.id);
      expect(renderer.hitTest(400, 336)).toBe(node.id);
      renderer.render(32);
    }
  });

  it('discards removed node and label hits before the next render', () => {
    const { renderer } = setupRenderer();
    const node = makeNode({});
    renderer.setCamera({ x: 0, y: 0, zoom: 1, viewportWidth: 800, viewportHeight: 600 });
    renderer.setNodes([node]);
    renderer.render(16);
    expect(renderer.hitTest(400, 300)).toBe(node.id);
    expect(renderer.hitTest(400, 336)).toBe(node.id);

    renderer.setNodes([]);

    expect(renderer.hitTest(400, 300)).toBeNull();
    expect(renderer.hitTest(400, 336)).toBeNull();
  });
});
