export type SortingAlgorithm = 'bubble' | 'merge' | 'quick' | 'heap';

export interface SortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sortedIndices: number[];
  operations: number;
}

export function generateRandomArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
}

export function getBubbleSortSteps(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  let ops = 0;
  const n = arr.length;
  const sorted: number[] = [];

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      ops++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sortedIndices: [...sorted],
        operations: ops,
      });

      if (arr[j] > arr[j + 1]) {
        ops++;
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;

        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sortedIndices: [...sorted],
          operations: ops,
        });
      }
    }
    sorted.push(n - i - 1);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sortedIndices: Array.from({ length: n }, (_, idx) => idx),
    operations: ops,
  });

  return steps;
}

export function getQuickSortSteps(initial: number[], useMedianOfThree = false): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  let ops = 0;
  const sorted: number[] = [];

  function partition(low: number, high: number): number {
    if (useMedianOfThree && high - low >= 2) {
      const mid = Math.floor((low + high) / 2);
      if (arr[low] > arr[mid]) { [arr[low], arr[mid]] = [arr[mid], arr[low]]; ops++; }
      if (arr[low] > arr[high]) { [arr[low], arr[high]] = [arr[high], arr[low]]; ops++; }
      if (arr[mid] > arr[high]) { [arr[mid], arr[high]] = [arr[high], arr[mid]]; ops++; }
      [arr[mid], arr[high]] = [arr[high], arr[mid]];
      ops++;
    }

    const pivot = arr[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      ops++;
      steps.push({
        array: [...arr],
        comparing: [j, high],
        swapping: [],
        sortedIndices: [...sorted],
        operations: ops,
      });

      if (arr[j] < pivot) {
        i++;
        ops++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [i, j],
          sortedIndices: [...sorted],
          operations: ops,
        });
      }
    }

    ops++;
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [i + 1, high],
      sortedIndices: [...sorted],
      operations: ops,
    });

    sorted.push(i + 1);
    return i + 1;
  }

  function sort(low: number, high: number) {
    if (low < high) {
      const pi = partition(low, high);
      sort(low, pi - 1);
      sort(pi + 1, high);
    } else if (low === high) {
      sorted.push(low);
    }
  }

  sort(0, arr.length - 1);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sortedIndices: Array.from({ length: arr.length }, (_, idx) => idx),
    operations: ops,
  });

  return steps;
}
