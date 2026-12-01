import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchReportSummaries } from '../src/services/reportQueries.js';

const createClient = (result) => {
  const tables = [];
  const operations = [];
  const query = {
    select(columns) {
      operations.push(['select', columns]);
      return this;
    },
    order(column, options) {
      operations.push(['order', column, options]);
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve(result).then(resolve, reject);
    },
  };

  return {
    tables,
    operations,
    from(table) {
      tables.push(table);
      return query;
    },
  };
};

test('loads and maps report summaries without requesting child tables', async () => {
  const client = createClient({
    data: [{
      id: 'report-1',
      report_date: '2026-12-01',
      canteen_location: 'Canteen 1',
      remarks: null,
      totals: { totalSales: 100 },
      created_at: '2026-12-01T00:00:00Z',
      updated_at: '2026-12-01T01:00:00Z',
    }],
    error: null,
  });

  const reports = await fetchReportSummaries(client);

  assert.deepEqual(client.tables, ['reports']);
  assert.deepEqual(client.operations, [
    ['select', '*'],
    ['order', 'report_date', { ascending: false }],
    ['order', 'created_at', { ascending: false }],
  ]);
  assert.deepEqual(reports, [{
    id: 'report-1',
    date: '2026-12-01',
    canteenLocation: 'Canteen 1',
    remarks: '',
    totals: { totalSales: 100 },
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T01:00:00Z',
  }]);
  assert.equal(Object.hasOwn(reports[0], 'cashSalesRows'), false);
});

test('returns an empty list when no report summaries exist', async () => {
  const client = createClient({ data: null, error: null });

  assert.deepEqual(await fetchReportSummaries(client), []);
  assert.deepEqual(client.tables, ['reports']);
});

test('propagates report summary query errors', async () => {
  const queryError = new Error('reports unavailable');
  const client = createClient({ data: null, error: queryError });

  await assert.rejects(fetchReportSummaries(client), queryError);
});
