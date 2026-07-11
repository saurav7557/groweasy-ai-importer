export function createBatches<T>(
  data: T[],
  batchSize: number
): T[][] {
  const safeBatchSize = Number.isFinite(batchSize) && batchSize > 0 ? batchSize : 20;
  const batches: T[][] = [];

  for (let i = 0; i < data.length; i += safeBatchSize) {
    batches.push(data.slice(i, i + safeBatchSize));
  }

  return batches;
}
