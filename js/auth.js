const USERS = [
  { username: "admin", password: "admin" },
];

export const Auth = {
  login(username, password) {
    const user = USERS.find(u => u.username === username && u.password === password);
    if (!user) throw new Error("Błędne dane logowania");
    sessionStorage.setItem("loggedUser", username);
  },

  logout() {
    sessionStorage.removeItem("loggedUser");
  },

  currentUser() {
    return sessionStorage.getItem("loggedUser");
  },

};
