const canvas = document.getElementById('canvas-fogos');
const ctx = canvas.getContext('2d');

function redimensionar() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', redimensionar);
redimensionar();

let foguetes = [];
let particulas = [];

// --- CLASSE DO FOGUETE (SUBIDA) ---
class Foguete {
    constructor() {
        // Dispara mais centralizado para não cortar as pontas do coração nas bordas
        this.x = Math.random() * (canvas.width * 0.4) + canvas.width * 0.3;
        this.y = canvas.height;
        this.tx = this.x + (Math.random() * 60 - 30); 
        this.ty = Math.random() * (canvas.height * 0.3) + canvas.height * 0.15; 
        this.velocidade = Math.random() * 3 + 5;
        this.vivo = true;
    }

    atualizar() {
        let dx = this.tx - this.x;
        let dy = this.ty - this.y;
        let distancia = Math.sqrt(dx * dx + dy * dy);

        if (distancia < 10) {
            this.vivo = false;
            criarExplosaoCoracao(this.x, this.y);
        } else {
            this.x += (dx / distancia) * this.velocidade;
            this.y += (dy / distancia) * this.velocidade;
        }
    }

    desenhar() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ffffff';
        ctx.fill();
    }
}

// --- CLASSE DA PARTÍCULA (EXPLOSÃO DO CORAÇÃO) ---
class Particula {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.alpha = 1;
        this.decay = Math.random() * 0.008 + 0.005; // Sumiço mais lento para dar tempo de ver o formato
        this.gravidade = 0.005; // Gravidade quase zero para o coração não cair torto
        this.cor = `rgba(${235 + Math.random() * 20}, ${Math.random() * 40}, ${70 + Math.random() * 50},`; 
    }

    atualizar() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravidade; 
        this.alpha -= this.decay;
    }

    desenhar() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2); // Partículas levemente maiores para destacar
        ctx.fillStyle = this.cor + this.alpha + ')';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff3366';
        ctx.fill();
        ctx.restore();
    }
}

// --- ALGORITMO MATEMÁTICO DO CORAÇÃO PERFEITO ---
function criarExplosaoCoracao(cx, cy) {
    const totalParticulas = 180; // Mais partículas para preencher bem o desenho
    
    for (let i = 0; i < totalParticulas; i++) {
        const t = (i / totalParticulas) * Math.PI * 2;
        
        // Fórmula matemática exata do formato de coração (Cardióide)
        const xAlvo = 16 * Math.pow(Math.sin(t), 3);
        const yAlvo = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
        
        // Força controlada para expandir mantendo a proporção geométrica
        const forca = 0.45; 
        
        const vx = xAlvo * forca;
        const vy = yAlvo * forca;

        particulas.push(new Particula(cx, cy, vx, vy));
    }
}

// --- LOOP DE ANIMAÇÃO PRINCIPAL ---
function loop() {
    ctx.fillStyle = 'rgba(3, 5, 10, 0.2)'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    foguetes = foguetes.filter(f => f.vivo);
    foguetes.forEach(f => {
        f.atualizar();
        f.desenhar();
    });

    particulas = particulas.filter(p => p.alpha > 0);
    particulas.forEach(p => {
        p.atualizar();
        p.desenhar();
    });

    requestAnimationFrame(loop);
}

// Dispara um novo foguete automaticamente a cada 1.5 segundos
setInterval(() => {
    foguetes.push(new Foguete());
}, 1500);

// Inicia a execução da animação
loop();
