import { Ajax } from "./ajax.js";
const API_BASE = "http://localhost:3000/api";

export const DB = {
  async load(key) {
    return await Ajax.request(`${API_BASE}/${key}`);
  },
  async save(key, value) {
    return await Ajax.request(`${API_BASE}/${key}`, "POST", value);
  }
};