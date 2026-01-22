import { DB } from "./db.js";
import { addPurchaseOrder } from "./invoices.js";

let recipesCache = [];
export function setRecipes(recipes) { recipesCache = recipes; }

export async function resetWarehouse() {
  const defaultStock = [
    { name: "Apple", quantity: 50 },
    { name: "Orange", quantity: 30 },
    { name: "Water", quantity: 100 }
  ];
  await DB.save("warehouse", defaultStock);
  await DB.save("readyProducts", []);
  await DB.save("purchaseOrders", {});
}

export async function produceJuice(type, amount) {
  const recipeObj = recipesCache.find(r => r.product === type);
  if (!recipeObj) return { success: false, missing: {} };

  const currentWarehouse = await DB.load("warehouse");
  const recipe = recipeObj.ingredients;
  const missing = {};

  for (let material in recipe) {
    const needed = recipe[material] * amount;
    const stockItem = currentWarehouse.find(m => m.name === material);
    if (!stockItem || stockItem.quantity < needed) {
      missing[material] = needed - (stockItem ? stockItem.quantity : 0);
    }
  }

  if (Object.keys(missing).length > 0) {
    await addPurchaseOrder(missing);
    return { success: false, missing };
  }

  // Aktualizacja stanu
  for (let material in recipe) {
    const item = currentWarehouse.find(m => m.name === material);
    item.quantity -= recipe[material] * amount;
  }
  
  await DB.save("warehouse", currentWarehouse);
  
  const ready = await DB.load("readyProducts");
  const existing = ready.find(p => p.type === type);
  if (existing) existing.amount += amount;
  else ready.push({ type, amount });
  
  await DB.save("readyProducts", ready);
  return { success: true };
}