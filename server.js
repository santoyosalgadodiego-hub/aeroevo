const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const servidor = http.createServer(app);
const io = new Server(servidor);

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

let jugadores = {};
let comidas = [];
let objetosMapa = [];
let portales = [];

for(let i = 0; i < 150; i++) {
    comidas.push({
        x: Math.random() * 1200,
        y: Math.random() * 800,
        tamaño: 5 + Math.random() * 10
    });
}

for(let i = 0; i < 60; i++) {
    objetosMapa.push({
        tipo: Math.random() < 0.4 ? "nube" : Math.random() < 0.7 ? "arbusto" : Math.random() < 0.9 ? "lago" : "lava",
        x: Math.random() * 1200,
        y: Math.random() * 800,
        tamaño: 30 + Math.random() * 50
    });
}

for(let i = 0; i < 12; i++) {
    portales.push({
        x: Math.random() * 1200,
        y: Math.random() * 800,
        tamaño: 40
    });
}

io.on('connection', (socket) => {
    console.log('Un jugador se conectó: ' + socket.id);
    jugadores[socket.id] = {
        x: 600,
        y: 400,
        velocidad: 4,
        evoNivel: 0,
        xpEvo: 0,
        xpNecesario: 100,
        agua: 100,
        oxigeno: 100,
        gemas: 0,
        nivelCuenta: 1,
        premium: false,
        xpBonusCodigos: 0
    };

    socket.emit('comidas', comidas);
    socket.emit('objetos', objetosMapa);
    socket.emit('portales', portales);
    io.emit('jugadores', jugadores);

    socket.on('mover', (datos) => {
        jugadores[socket.id] = datos;
        io.emit('jugadores', jugadores);
    });

    socket.on('disconnect', () => {
        delete jugadores[socket.id];
        io.emit('jugadores', jugadores);
        console.log('Un jugador se desconectó: ' + socket.id);
    });
});

servidor.listen(process.env.PORT || 3000);
