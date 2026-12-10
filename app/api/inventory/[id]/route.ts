// app/api/inventory/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireWarehouse } from "@/lib/authz";
import { rawSql } from "@/lib/db";

// Define the expected response type
interface InventoryItem {
  InventoryID: number;
  ProductID: number;
  WarehouseID: number;
  QuantityOnHand: number;
  QuantityReserved: number;
  ReorderLevel: number | null;
  LastStockedDate: string | null;
  CreatedDate: string;
  ModifiedDate: string | null;
  ProductName: string;
  // Removed ProductCode since it doesn't exist in your database
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    // Fix for Next.js dynamic route params warning
    const { id } = await context.params; // Await here
    const warehouseId = id;
    const guard = await requireWarehouse(request, warehouseId);
    if (guard.error) return guard.error;

    // Validate the warehouse ID
    if (!warehouseId || !/^\d+$/.test(warehouseId)) {
      return NextResponse.json(
        { error: "Valid numeric warehouse ID is required" },
        { status: 400 },
      );
    }

    // Execute the query with parameterized input
    // Removed p.ProductCode from the query since it doesn't exist
    const result = await rawSql<InventoryItem[]>(
      `
        SELECT 
        i.InventoryID,
        i.ProductID,
        i.WarehouseID,
        i.QuantityOnHand,
        i.QuantityReserved,
        i.ReorderLevel,
        i.LastStockedDate,
        i.CreatedDate,
        i.ModifiedDate,
        p.ProductName,
        p.Barcode,
        uom.UnitName
      FROM dbo.Inventory i
      JOIN dbo.Products p ON i.ProductID = p.ProductID
      JOIN dbo.UnitsOfMeasurement uom  ON p.UnitID = uom.UnitID
      WHERE i.WarehouseID = @param0
        -- Items at 0 are hidden from every inventory list (warehouse view,
        -- dashboard cards). The row stays in the DB so history and the
        -- "already in this warehouse" check keep working.
        AND i.QuantityOnHand > 0
      ORDER BY p.ProductName ASC
      `,
      [Number(warehouseId)],
    );

    // Check if any results were returned
    if (!result || result.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching inventory:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch inventory",
      },
      { status: 500 },
    );
  }
}
