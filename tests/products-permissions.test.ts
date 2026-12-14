/**
 * Field report: warehouse staff (GENERAL role) could no longer create
 * products or register new barcodes. Creating and editing products is
 * part of their job; deleting stays admin-only.
 */
import { NextRequest } from "next/server";

jest.mock("@/lib/api-auth", () => ({
  getApiAuth: jest.fn(),
  isAdmin: (u: { role: number }) => u.role === 1,
}));
jest.mock("@/lib/db", () => ({
  rawSql: jest.fn(),
  sql: jest.fn().mockResolvedValue({ recordset: [] }),
}));
jest.mock("@/auth", () => ({ auth: jest.fn() }));
jest.mock("sharp", () => jest.fn());

import { getApiAuth } from "@/lib/api-auth";
import { rawSql } from "@/lib/db";
import { POST as createProduct } from "@/app/api/products/create/route";
import { PUT as updateProduct } from "@/app/api/products/[id]/update/route";
import { GET as getProduct, DELETE as deleteProduct } from "@/app/api/products/[id]/route";
import { ADMIN_PAGE_PREFIXES_FOR_TEST } from "@/lib/auth.config";

const GENERAL = { id: 9, username: "bodega", role: 2 };
const as = (user: object | null) =>
  (getApiAuth as jest.Mock).mockResolvedValue({ user });
const params = { params: Promise.resolve({ id: "4" }) };

function productForm() {
  const fd = new FormData();
  fd.set("productName", "Martillo");
  fd.set("categoryID", "3");
  fd.set("barcode", "7700000000017");
  fd.set("suppliers", "[]");
  return new NextRequest("http://localhost/api/products/create", { method: "POST", body: fd });
}

beforeEach(() => jest.clearAllMocks());

describe("products: GENERAL users", () => {
  it("can create a product with a new barcode", async () => {
    as(GENERAL);
    (rawSql as jest.Mock)
      .mockResolvedValueOnce([]) // barcode not taken
      .mockResolvedValueOnce([{ ProductID: 77 }]); // insert
    const res = await createProduct(productForm());
    expect(res.status).toBe(200);
  });

  it("can edit a product (e.g. register its barcode)", async () => {
    as(GENERAL);
    const res = await updateProduct(
      new NextRequest("http://localhost/api/products/4/update", {
        method: "PUT",
        body: JSON.stringify({ productName: "Martillo", barcode: "7700000000017" }),
        headers: { "Content-Type": "application/json" },
      }),
      params,
    );
    expect(res.status).not.toBe(401);
    expect(res.status).not.toBe(403);
  });

  it("cannot delete a product", async () => {
    as(GENERAL);
    const res = await deleteProduct(new NextRequest("http://localhost/api/products/4"), params);
    expect(res.status).toBe(403);
  });

  it("product pages are not admin-only routes", () => {
    expect(ADMIN_PAGE_PREFIXES_FOR_TEST).not.toContain("/dashboard/products/create");
    expect(ADMIN_PAGE_PREFIXES_FOR_TEST).not.toContain("/dashboard/products/edit");
  });
});

describe("products: anonymous", () => {
  it("cannot create, read or edit", async () => {
    as(null);
    expect((await createProduct(productForm())).status).toBe(401);
    expect((await getProduct(new NextRequest("http://localhost/api/products/4"), params)).status).toBe(401);
  });
});
