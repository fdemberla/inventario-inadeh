/**
 * Field report: the scanner stayed locked ("Sincronice antes de continuar")
 * even after pressing Sincronizar. Scans the server refuses for good (not
 * enough stock, product not in the warehouse...) stayed in the pending
 * queue, so they were resent and refused forever and kept the queue at the
 * blocking limit. They must leave the queue; only transient errors retry.
 */
jest.mock("@/lib/utils", () => ({ withBasePath: (p: string) => p }));
jest.mock("@/lib/offline-db", () => ({
  getUnsyncedScans: jest.fn(),
  markScanAsSynced: jest.fn(),
  markScanAsFailed: jest.fn(),
  rejectScan: jest.fn(),
  deleteSyncedScans: jest.fn(),
  cleanupExpiredScans: jest.fn(),
  setSyncMetadata: jest.fn(),
  getSyncStats: jest.fn(),
  getBlockingStatus: jest.fn(),
  getUnresolvedConflicts: jest.fn(),
  dismissAllConflicts: jest.fn(),
  getCachedProduct: jest.fn(),
  cacheProducts: jest.fn(),
  cacheWarehouse: jest.fn(),
  queueScan: jest.fn(),
}));

// sync-service reads navigator.onLine when it loads: set it before requiring
Object.defineProperty(global, "navigator", { value: { onLine: true }, configurable: true });
// eslint-disable-next-line @typescript-eslint/no-require-imports
const db = require("@/lib/offline-db") as typeof import("@/lib/offline-db");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { syncPendingScans, isPermanentRejection } = require("@/lib/sync-service") as typeof import("@/lib/sync-service");

const scan = (id: number) => ({
  id,
  barcode: `BC${id}`,
  warehouseId: 7,
  warehouseName: "Bodega",
  operation: "salida" as const,
  quantity: 5,
  timestamp: new Date().toISOString(),
  deviceId: "dev",
  userId: "1",
  userName: "u",
  synced: false,
  syncAttempts: 3,
  verified: true,
});

const fetchMock = jest.fn();
beforeAll(() => {
  global.fetch = fetchMock as unknown as typeof fetch;
});
beforeEach(() => jest.clearAllMocks());

const respond = (results: object[]) =>
  fetchMock.mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: async () => ({ success: false, results, serverTime: "2026-12-14T12:00:00Z" }),
  });

describe("syncPendingScans", () => {
  it("takes permanently rejected scans out of the queue so they stop blocking", async () => {
    const scans = Array.from({ length: 10 }, (_, i) => scan(i + 1));
    (db.getUnsyncedScans as jest.Mock).mockResolvedValue(scans);
    respond(
      scans.map((s, i) =>
        i < 6
          ? { id: s.id, success: true }
          : i < 8
            ? { id: s.id, success: false, conflictType: "negative_inventory", error: "Cantidad insuficiente" }
            : i < 9
              ? { id: s.id, success: false, conflictType: "product_not_found", error: "Producto no registrado en el almacén" }
              : { id: s.id, success: false, conflictType: "server_error", error: "Error interno" },
      ),
    );

    const result = await syncPendingScans();

    expect(db.markScanAsSynced).toHaveBeenCalledTimes(6);
    expect(db.rejectScan).toHaveBeenCalledTimes(3);
    expect(db.rejectScan).toHaveBeenCalledWith(
      scans[6],
      "negative_inventory",
      "Cantidad insuficiente",
      "2026-12-14T12:00:00Z",
    );
    // Only the transient error stays queued for a retry
    expect(db.markScanAsFailed).toHaveBeenCalledTimes(1);
    expect(db.markScanAsFailed).toHaveBeenCalledWith(10, "Error interno");
    expect(result).toMatchObject({ synced: 6, conflicts: 3, failed: 1, success: false });
  });

  it("sends a long queue in batches the server accepts (max 50)", async () => {
    const scans = Array.from({ length: 120 }, (_, i) => scan(i + 1));
    (db.getUnsyncedScans as jest.Mock).mockResolvedValue(scans);
    for (const size of [50, 50, 20]) {
      const start = fetchMock.mock.calls.length * 50;
      respond(scans.slice(start, start + size).map((s) => ({ id: s.id, success: true })));
    }

    const result = await syncPendingScans();

    const sizes = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body).scans.length);
    expect(sizes).toEqual([50, 50, 20]);
    expect(result).toMatchObject({ synced: 120, success: true });
  });

  it("tells the user to log in again when the session expired", async () => {
    (db.getUnsyncedScans as jest.Mock).mockResolvedValue([scan(1)]);
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) });

    const result = await syncPendingScans();

    expect(result.errors[0]).toMatch(/sesión expiró/);
    expect(db.rejectScan).not.toHaveBeenCalled();
    expect(db.markScanAsFailed).not.toHaveBeenCalled();
  });

  it("classifies which server answers are final", () => {
    for (const t of ["invalid", "forbidden", "product_not_found", "negative_inventory"]) {
      expect(isPermanentRejection(t)).toBe(true);
    }
    expect(isPermanentRejection("server_error")).toBe(false);
    expect(isPermanentRejection(undefined)).toBe(false);
  });
});
