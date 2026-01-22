const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let state = {
    warehouse: [
        { id: 1, name: "Apple", quantity: 50 },
        { id: 2, name: "Water", quantity: 100 },
        { id: 3, name: "Orange", quantity: 30 },
        { id: 4, name: "Carrot", quantity: 40 },
        { id: 5, name: "Beetroot", quantity: 25 },
        { id: 6, name: "Pineapple", quantity: 35 },
        { id: 7, name: "Mango", quantity: 45 },
        { id: 8, name: "Strawberry", quantity: 60 },
        { id: 9, name: "Grapefruit", quantity: 20 },
        { id: 10, name: "Blueberry", quantity: 30 },
        { id: 11, name: "Spinach", quantity: 25 },
        { id: 12, name: "Celery", quantity: 30 },
        { id: 13, name: "Lemon", quantity: 20 },
        { id: 14, name: "Ginger", quantity: 15 },
        { id: 15, name: "Watermelon", quantity: 50 },
        { id: 16, name: "Pomegranate", quantity: 40 }
    ],
    readyProducts: [],
    purchaseOrders: {}
};

app.get('/api/:key', (req, res) => res.json(state[req.params.key] || []));

app.post('/api/:key', (req, res) => {
    state[req.params.key] = req.body;
    res.status(201).json({ message: "Zapisano pomyślnie" });
});

app.put('/api/warehouse/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = state.warehouse.findIndex(i => i.id === id);
    if (index !== -1) {
        state.warehouse[index] = req.body;
        res.json(state.warehouse[index]);
    } else {
        res.status(404).send("Not found");
    }
});

app.listen(3000, () => console.log('Backend ERP działa na porcie 3000'));