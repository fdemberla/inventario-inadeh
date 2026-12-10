/**
 * GET /api/inventory/:warehouseId must never return items at 0: they are
 * hidden from every inventory list (warehouse view, dashboard cards).
 */
import { NextRequest, NextResponse } from "next/server";

jest.mock("@/lib/db", () => ({ rawSql: jest.fn().mockResolvedValue([]) }));
jest.mock("@/lib/authz", () => ({ requireWarehouse: jest.fn() }));

import { rawSql } from "@/lib/db";
import { requireWarehouse } from "@/lib/authz";
import { GET } from "@/app/api/inventory/[id]/route";

const call = (id = "5") =>
  GET(new NextRequest(`http://localhost:3000/api/inventory/${id}`), {
    params: Promise.resolve({ id }),
  });

describe("GET /api/inventory/:id", () => {
  beforeEach(() => jest.clearAllMocks());

  it("excludes items whose stock is 0 in the query itself", async () => {
    (requireWarehouse as jest.Mock).mockResolvedValue({ user: { id: 1, role: 1 } });
    const res = await call();
    expect(res.status).toBe(200);
    const [sqlText, params] = (rawSql as jest.Mock).mock.calls[0];
    expect(sqlText).toMatch(/i\.QuantityOnHand\s*>\s*0/);
    expect(params).toEqual([5]);
  });

  it("still enforces warehouse access before querying", async () => {
    (requireWarehouse as jest.Mock).mockResolvedValue({
      error: NextResponse.json({ message: "No tienes permiso" }, { status: 403 }),
    });
    const res = await call("99");
    expect(res.status).toBe(403);
    expect(rawSql).not.toHaveBeenCalled();
  });
});
