import { DB } from "./db.js";

export const Warehouse = {
  async getStock() {
    return await DB.load("warehouse");
  },

  async addMaterial(name, quantity) {
    const stock = await this.getStock();
    const item = stock.find(m => m.name === name);
    
    if (item) {
        item.quantity += quantity;
    } else {
        stock.push({ name, quantity: parseInt(quantity) });
    }

    await DB.save("warehouse", stock);
  },

  async updateMaterial(oldName, newName, quantity) {
    let stock = await this.getStock();
    const item = stock.find(m => m.name === oldName);
    if (item) {
      item.name = newName;
      item.quantity = parseInt(quantity);
      await DB.save("warehouse", stock);
    }
  },

  async deleteMaterial(name) {
    let stock = await this.getStock();
    stock = stock.filter(m => m.name !== name);
    await DB.save("warehouse", stock);
  }
};