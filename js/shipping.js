import { DB } from "./db.js";

async function getReadyProducts() {
  return await DB.load("readyProducts");
}

async function saveReadyProducts(data) {
  await DB.save("readyProducts", data);
}

function generateInvoiceFile(shop, items) {
  const date = new Date().toISOString().split("T")[0];
  let csv = "Sklep,Produkt,Ilosc,Data\n";

  items.forEach(i => {
    csv += `${shop},${i.type},${i.amount},${date}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `faktura-${shop}-${date}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function shipProducts(shop, items) {

  const ready = await getReadyProducts();

  for (const i of items) {
    const stock = ready.find(p => p.type === i.type);
    if (!stock || stock.amount < i.amount) {
      return { success: false, message: "Brak produktu w magazynie: " + i.type };
    }
  }

  items.forEach(i => {
    const stock = ready.find(p => p.type === i.type);
    stock.amount -= i.amount;
  });

  await saveReadyProducts(ready);
  generateInvoiceFile(shop, items);
  
  return { success: true };
}