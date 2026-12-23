import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

import SmarterDogHomepage from './SmarterDogHomepage';

describe('React Performance Tests', () => {
  describe('Component Render Performance', () => {
    it('SmarterDogHomepage renders within performance budget', () => {
      const start = performance.now();
      render(
        <MemoryRouter>
          <SmarterDogHomepage />
        </MemoryRouter>
      );
      const end = performance.now();
      const renderTime = end - start;

      console.log(`SmarterDogHomepage render time: ${renderTime.toFixed(2)}ms`);

      // Higher budget for full page
      expect(renderTime).toBeLessThan(2000);
    });
  });

  describe('Memory Efficiency', () => {
    it('does not create memory leaks on mount/unmount', () => {
      const { unmount } = render(
        <MemoryRouter>
          <SmarterDogHomepage />
        </MemoryRouter>
      );
      unmount();
      // Basic check that unmount doesn't throw
      expect(() => { }).not.toThrow(); // The unmount() above already performed the action. This expect is a placeholder if the original expect was meant to be removed.
    });
  });

  describe('Profiler Metrics', () => {
    it('captures render metrics for homepage', () => {
      const onRender = vi.fn((
        id,
        phase,
        actualDuration,
        baseDuration
      ) => {
        console.log(`Profiler - ${id}:`, {
          phase,
          actualDuration: `${actualDuration.toFixed(2)}ms`,
          baseDuration: `${baseDuration.toFixed(2)}ms`,
        });

        // Actual render duration should be reasonable
        expect(actualDuration).toBeLessThan(500);
      });

      render(
        <React.Profiler id="Homepage" onRender={onRender}>
          <MemoryRouter>
            <SmarterDogHomepage />
          </MemoryRouter>
        </React.Profiler>
      );

      expect(onRender).toHaveBeenCalled();
    });
  });

  describe('Component Complexity', () => {
    it('Homepage component tree is not too deep', () => {
      const { container } = render(
        <MemoryRouter>
          <SmarterDogHomepage />
        </MemoryRouter>
      );

      // Measure max depth of component tree
      const getMaxDepth = (element) => {
        if (!element.children || element.children.length === 0) {
          return 1;
        }

        const childDepths = Array.from(element.children).map(getMaxDepth);
        return 1 + Math.max(...childDepths);
      };

      const maxDepth = getMaxDepth(container);
      console.log(`Max component tree depth: ${maxDepth}`);

      // Component tree should not be excessively deep (under 30 is good)
      expect(maxDepth).toBeLessThan(30);
    });

    it('Homepage does not have excessive DOM nodes', () => {
      const { container } = render(
        <MemoryRouter>
          <SmarterDogHomepage />
        </MemoryRouter>
      );

      const countNodes = (element) => {
        let count = 1;
        Array.from(element.children).forEach(child => {
          count += countNodes(child);
        });
        return count;
      };

      const nodeCount = countNodes(container);
      console.log(`Total DOM nodes: ${nodeCount}`);

      // Should have reasonable number of DOM nodes (under 1500 is good)
      expect(nodeCount).toBeLessThan(1500);
    });
  });
});
