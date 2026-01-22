export const Ajax = {
  request: async (url, method = "GET", data = null) => {
    const options = {
      method,
      headers: { "Content-Type": "application/json" }
    };
    if (data) options.body = JSON.stringify(data);
    const response = await fetch(url, options);
    if (!response.ok) throw new Error("Błąd sieci");
    return response.json();
  }
};