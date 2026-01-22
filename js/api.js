import { Ajax } from "./ajax.js";

const API_BASE = "https://697254f132c6bacb12c69cb7.mockapi.io/apikc/juices/finished_product";

export async function fetchJuices() {
  try {
    const data = await Ajax.request(API_BASE);
    return data.map(r => ({
      product: r.product_name,
      ingredients: r.ingredients
    }));
  } catch (e) {
    console.error("Błąd pobierania soków z API:", e);
    return [];
  }
}

export async function fetchMaterials() {
  const data = await fetchJuices();
  const materialsSet = new Set();

  data.forEach(r => {
    if (r.ingredients) {
      Object.keys(r.ingredients).forEach(mat => materialsSet.add(mat));
    }
  });

  return Array.from(materialsSet).sort().map(name => ({ name }));
}