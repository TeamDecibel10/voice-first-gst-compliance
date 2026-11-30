import type { ShopSnapshot } from "../../../../packages/demo-seed/src/types.ts";
import { rupeesToPaise, todayIst } from "../../../../packages/gst-core/src/index.ts";

export function emptyShop(input: {
  tradeName: string;
  ownerName: string;
  city: string;
  scheme: ShopSnapshot["business"]["scheme"];
  gstin: string;
  itemName?: string;
  itemQty?: number;
  itemPrice?: number;
}): ShopSnapshot {
  const today = todayIst();
  const price = input.itemPrice ? rupeesToPaise(input.itemPrice) : 0;
  const items = input.itemName
    ? [{
      id: "own:item:1",
      sku: "OWN-1",
      name: input.itemName,
      brand: "",
      category: "GEN",
      unit: "pcs",
      hsn: "",
      salePricePaise: price,
      mrpPaise: price,
      avgCostPaise: price,
      qtyOnHand: input.itemQty ?? 0,
      reorderLevel: 1,
      supplierId: "",
      purchaseGstRateBp: 1800,
    }]
    : [];
  return {
    templateUntil: today,
    business: {
      id: "own",
      tradeName: input.tradeName,
      legalName: input.ownerName,
      gstin: input.gstin,
      stateCode: "36",
      city: input.city,
      scheme: input.scheme,
      category: "trader",
      ownerName: input.ownerName,
    },
    parties: [],
    items,
    transactions: [],
    documents: [],
    returns: [],
    supplierReported: [],
    inbox: [{ id: "own:ready", title: "Your shop is ready", body: "Record a sale from Home, or tap the microphone and type it.", route: "/home", read: false }],
  };
}
