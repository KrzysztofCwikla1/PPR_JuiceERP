import { DB } from "./db.js";


export async function addPurchaseOrder(missingMaterials) {
  const orders = await DB.load("purchaseOrders") || {};
  const order = { ...missingMaterials };

  for (let material in order) {
    if (orders[material]) {
        orders[material] += order[material];
    } else {
        orders[material] = order[material];
    }
  }

  await DB.save("purchaseOrders", orders);
}


export async function receivePurchaseOrders() {
  const orders = await DB.load("purchaseOrders");
  const stock = await DB.load("warehouse");

  // Jeśli nie ma zamówień, nie rób nic
  if (!orders || Object.keys(orders).length === 0) return stock;

  for (let material in orders) {
    const item = stock.find(m => m.name === material);
    if (item) {
        item.quantity += orders[material];
    } else {
        stock.push({ name: material, quantity: orders[material] });
    }
  }

  await DB.save("warehouse", stock);
  await DB.save("purchaseOrders", {});
  
  return stock;
}

export async function getPurchaseOrders() {
  return await DB.load("purchaseOrders");
}