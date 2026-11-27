# 🏝️ ByteLand – Insula Calculatorului

Joc 3D educațional, în stil „sandbox cu personaje din blocuri”, despre **arhitectura calculatoarelor** și **limbaje de programare**. Rulează direct în browser (calculator sau telefon), fără instalare, și poate fi publicat gratuit pe **GitHub Pages**.

## Ce conține

| Zonă | Ce înveți | Provocare |
|---|---|---|
| 🏛️ Piața Centrală | – | Magazin (pălării, ochelari, viteză, salt dublu) și Examenul Final cu Ada Lovelace |
| 🧠 Zona CPU (placa de bază) | CPU, ALU, UC, registre, ceas, magistrale, RAM, GPU, SSD, von Neumann | Quiz cu Prof. Neumann |
| 🗼 Turnul Memoriei | Ierarhia memoriei: disc → RAM → L3 → L2 → L1 → registre | Parkour pe verticală + quiz |
| 🔢 Zona Binară | Binar, hexazecimal, biți, bytes | Zid cu 8 becuri: formează numărul țintă |
| 💬 Orașul Limbajelor | Python, C, C++, Java, JavaScript, Assembly | Ghicește limbajul după cod |
| 🔌 Laboratorul Logic | Porți AND / OR / XOR / NOT, tabele de adevăr | Ușă deschisă de un circuit logic |
| ⚙️ Traseul Pipeline | Fetch → Decode → Execute → Memory → Write Back | Traseu cu obstacole, checkpoint-uri și platforme mobile |

- **12 insigne**, **bytes** de colectat (monede) și un magazin
- Progresul se salvează automat în browser (`localStorage`)
- Comenzi: **WASD/săgeți** – mers, **Spațiu** – săritură, **mouse** – cameră, **rotița** – zoom, **E** – interacțiune, **B** – insigne, **1–4** – răspuns rapid la quiz
- Pe telefon: joystick + butoanele **E** și **⤒**

## Publicare pe GitHub Pages

1. Creează un cont pe [github.com](https://github.com) (dacă nu ai).
2. Apasă **New repository**, dă-i un nume (de ex. `byteland`), alege **Public** și apasă **Create repository**.
3. Pe pagina noului repository apasă **uploading an existing file** și trage în fereastră **conținutul** folderului jocului (`index.html`, `.nojekyll`, `README.md`, folderele `css` și `js`). Apasă **Commit changes**.
   - Important: `index.html` trebuie să fie în rădăcina repository-ului, nu într-un subfolder.
4. Mergi la **Settings → Pages**. La *Build and deployment* alege **Source: Deploy from a branch**, **Branch: main**, folderul **/ (root)**, apoi **Save**.
5. După 1–2 minute jocul va fi disponibil la:
   `https://NUMELE-TAU.github.io/byteland/`

### Alternativ, cu Git din terminal

```bash
cd byteland
git init
git add .
git commit -m "ByteLand – primul release"
git branch -M main
git remote add origin https://github.com/NUMELE-TAU/byteland.git
git push -u origin main
```

Apoi activează Pages ca la pasul 4.

## Rulare locală

Deschide `index.html` direct în browser sau pornește un mic server:

```bash
python -m http.server 8000
```

și intră pe `http://localhost:8000`.

> Jocul încarcă biblioteca 3D [three.js](https://threejs.org) (r128) de pe CDN-ul cdnjs, deci are nevoie de internet la prima deschidere.

## Cum adaugi întrebări noi

Toate textele educaționale sunt în `js/data.js`. Fiecare întrebare are forma:

```js
{ q: 'Întrebarea?', code: 'opțional: cod afișat', a: ['răspuns CORECT', 'greșit', 'greșit', 'greșit'], ex: 'explicație' }
```

Primul răspuns din listă este mereu cel corect – jocul le amestecă la afișare.

## Structura fișierelor

```
index.html      – pagina jocului
css/style.css   – interfața (HUD, dialoguri, ecran de start)
js/data.js      – întrebări, insigne, magazin, texte informative
js/engine.js    – scena 3D, blocuri, coliziuni, panouri text, monede
js/player.js    – avatarul, controalele, fizica și camera
js/world.js     – Piața Centrală, Zona CPU, Turnul Memoriei
js/world2.js    – Zona Binară, Limbaje, Laboratorul Logic, Traseul Pipeline
js/ui.js        – salvare, sunete, chat, quiz-uri, magazin, insigne
js/main.js      – pornirea și bucla principală a jocului
```
