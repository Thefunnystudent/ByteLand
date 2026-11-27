// =============================================================
//  ByteLand – conținut educațional (quiz-uri, insigne, informații)
//  Format întrebare: { q, code?, a: [corect, greșit, greșit, greșit], ex }
//  Prima variantă din "a" este întotdeauna cea corectă (se amestecă la afișare).
// =============================================================
window.G = window.G || {};

G.DATA = {
  quizzes: {
    cpu: {
      title: 'Arhitectura procesorului', badge: 'cpu', count: 5, pass: 4,
      questions: [
        { q: 'Ce înseamnă CPU?', a: ['Unitatea Centrală de Procesare', 'Unitatea de Control a Perifericelor', 'Calculator Personal Universal', 'Unitatea de Putere Centrală'], ex: 'CPU = Central Processing Unit, „creierul” care execută instrucțiunile programelor.' },
        { q: 'Ce componentă a procesorului face operațiile aritmetice și logice?', a: ['ALU – Unitatea Aritmetico-Logică', 'Unitatea de control', 'Memoria cache', 'Magistrala de date'], ex: 'ALU face adunări, scăderi, comparații și operații logice (AND, OR, XOR...).' },
        { q: 'Care este rolul Unității de Control (UC)?', a: ['Decodifică instrucțiunile și coordonează celelalte componente', 'Stochează permanent fișierele', 'Afișează imaginea pe ecran', 'Răcește procesorul'], ex: 'UC este „dirijorul”: spune ALU-ului, registrelor și memoriei ce să facă la fiecare pas.' },
        { q: 'În arhitectura von Neumann, programul și datele sunt păstrate:', a: ['În aceeași memorie', 'În memorii complet separate', 'Doar pe hard disk', 'Doar în registre'], ex: 'Von Neumann: o singură memorie pentru instrucțiuni și date. Arhitectura Harvard le separă.' },
        { q: 'Ce reține registrul Program Counter (PC)?', a: ['Adresa următoarei instrucțiuni', 'Numărul de programe deschise', 'Temperatura procesorului', 'Rezultatul ultimei adunări'], ex: 'PC arată unde se află în memorie următoarea instrucțiune de executat.' },
        { q: 'Un ceas de 3 GHz înseamnă aproximativ:', a: ['3 miliarde de cicluri pe secundă', '3 milioane de instrucțiuni pe oră', '3 mii de cicluri pe secundă', '3 GB de memorie'], ex: 'Giga = 10⁹. Fiecare „tic” al ceasului sincronizează operațiile procesorului.' },
        { q: 'Ce sunt magistralele (bus-urile)?', a: ['Căi de comunicație pentru date, adrese și semnale de control', 'Cablurile de alimentare ale monitorului', 'Programe antivirus', 'Tipuri de memorie RAM'], ex: 'Există magistrala de date, de adrese și de control – „autostrăzile” dintre CPU, memorie și periferice.' },
        { q: 'Un procesor multi-core (cu mai multe nuclee) poate:', a: ['Executa mai multe fire de execuție în paralel', 'Funcționa fără memorie RAM', 'Rula un singur program odată', 'Stoca mai multe date pe disc'], ex: 'Fiecare nucleu poate executa propriul flux de instrucțiuni în același timp cu celelalte.' },
        { q: 'Pentru ce este specializat GPU-ul?', a: ['Grafică și calcule masiv paralele', 'Conexiunea la internet', 'Stocarea BIOS-ului', 'Alimentarea plăcii de bază'], ex: 'GPU are mii de nuclee mici – ideal pentru pixeli, jocuri și inteligență artificială.' }
      ]
    },
    mem: {
      title: 'Ierarhia memoriei', badge: 'mem', count: 5, pass: 4,
      questions: [
        { q: 'Care memorie este cea mai rapidă?', a: ['Registrele procesorului', 'Memoria RAM', 'SSD-ul', 'Hard disk-ul (HDD)'], ex: 'Registrele sunt chiar în CPU și se accesează într-un singur ciclu de ceas.' },
        { q: 'Memoria RAM este volatilă. Asta înseamnă că:', a: ['Își pierde conținutul când se oprește alimentarea', 'Se poate evapora', 'Păstrează datele pentru totdeauna', 'Poate fi doar citită'], ex: 'De aceea salvăm fișierele pe SSD/HDD, care sunt nevolatile.' },
        { q: 'De ce există memoria cache?', a: ['Ține aproape de CPU datele folosite des, ca să fie accesate rapid', 'Mărește rezoluția ecranului', 'Stochează backup-uri', 'Înlocuiește complet RAM-ul'], ex: 'Cache-ul (L1, L2, L3) este mic, dar mult mai rapid decât RAM-ul.' },
        { q: 'Ce este memoria ROM?', a: ['Memorie nevolatilă, în principal pentru citire (ex.: firmware)', 'Memorie foarte rapidă din ALU', 'Un tip de placă video', 'Memoria virtuală de pe disc'], ex: 'ROM = Read-Only Memory. Păstrează, de exemplu, programul de pornire al plăcii de bază.' },
        { q: 'Câți biți are un byte (octet)?', a: ['8', '4', '16', '10'], ex: '1 byte = 8 biți și poate reprezenta 2⁸ = 256 de valori diferite.' },
        { q: 'Câți bytes are 1 KiB (kibibyte)?', a: ['1024', '1000 de biți', '100', '512'], ex: '1 KiB = 2¹⁰ = 1024 bytes. (1 kB în sistemul zecimal = 1000 bytes.)' },
        { q: 'Ordinea corectă, de la cea mai rapidă la cea mai lentă:', a: ['Registre → Cache → RAM → SSD/HDD', 'RAM → Cache → Registre → HDD', 'HDD → RAM → Cache → Registre', 'Cache → HDD → RAM → Registre'], ex: 'Cu cât urci în ierarhie, memoria e mai rapidă, mai mică și mai scumpă pe byte.' },
        { q: 'Ce este memoria virtuală?', a: ['O parte din disc folosită ca extensie a RAM-ului', 'Memoria din cloud', 'O memorie care nu există', 'Memoria plăcii video'], ex: 'Sistemul de operare mută pagini între RAM și disc când RAM-ul nu ajunge.' },
        { q: 'Un „cache hit” înseamnă:', a: ['Datele căutate au fost găsite în cache', 'Cache-ul s-a defectat', 'Datele au fost șterse', 'Procesorul s-a supraîncălzit'], ex: 'Opusul este „cache miss”: datele trebuie aduse din nivelul următor (mai lent).' }
      ]
    },
    bin: {
      title: 'Sisteme de numerație', badge: 'bin', count: 5, pass: 4,
      questions: [
        { q: 'Cât este 1011₂ (binar) în zecimal?', a: ['11', '13', '9', '1011'], ex: '1·8 + 0·4 + 1·2 + 1·1 = 11.' },
        { q: 'Cum se scrie 10 (zecimal) în binar?', a: ['1010', '1100', '1001', '0110'], ex: '10 = 8 + 2 → biții pentru 8 și 2 sunt 1: 1010.' },
        { q: 'Care este valoarea maximă a unui byte fără semn?', a: ['255', '256', '128', '1024'], ex: '11111111₂ = 255. Cu 8 biți avem 256 de valori: 0…255.' },
        { q: 'Cât este FF (hexazecimal) în zecimal?', a: ['255', '256', '15', '1515'], ex: 'F = 15, deci FF = 15·16 + 15 = 255.' },
        { q: 'Câte cifre folosește sistemul hexazecimal?', a: ['16 (0–9 și A–F)', '10', '8', '6'], ex: 'Hexa e compact: o cifră hexa = exact 4 biți.' },
        { q: 'Ce este un bit?', a: ['Cea mai mică unitate de informație: 0 sau 1', '8 octeți', 'O literă', 'Un pixel'], ex: 'Bit = binary digit (cifră binară).' },
        { q: 'Cât face 1010₂ + 0101₂?', a: ['1111', '1010', '10000', '0000'], ex: '10 + 5 = 15 = 1111₂.' },
        { q: 'În complement față de 2, pe 8 biți, 11111111 înseamnă:', a: ['−1', '255 negativ', '−127', '0'], ex: 'Complementul față de 2 este felul în care CPU-ul reprezintă numerele negative.' },
        { q: 'Cât este 0x1A în zecimal?', a: ['26', '16', '110', '20'], ex: '1·16 + A(10) = 26.' }
      ]
    },
    logic: {
      title: 'Porți logice', badge: 'logic', count: 5, pass: 4,
      questions: [
        { q: 'Poarta AND (ȘI) dă 1 când:', a: ['Ambele intrări sunt 1', 'Cel puțin o intrare e 1', 'Intrările sunt diferite', 'Ambele intrări sunt 0'], ex: 'AND: 1 doar pentru 1·1.' },
        { q: 'Poarta OR (SAU) dă 0 doar când:', a: ['Ambele intrări sunt 0', 'Ambele intrări sunt 1', 'O intrare este 1', 'Niciodată'], ex: 'OR: e suficient ca o singură intrare să fie 1 ca ieșirea să fie 1.' },
        { q: 'XOR (SAU exclusiv) dă 1 când:', a: ['Intrările sunt diferite', 'Intrările sunt egale', 'Ambele sunt 1', 'Ambele sunt 0'], ex: '0⊕1 = 1, 1⊕0 = 1, dar 1⊕1 = 0.' },
        { q: 'NOT 1 = ?', a: ['0', '1', '10', '−1'], ex: 'NOT inversează bitul.' },
        { q: 'De ce NAND este o „poartă universală”?', a: ['Orice altă poartă se poate construi doar din porți NAND', 'Este cea mai rapidă poartă', 'Funcționează fără curent', 'Are mereu 3 intrări'], ex: 'Și NOR este universală. Cipurile reale folosesc mult aceste porți.' },
        { q: 'Cât este (1 AND 0) OR 1?', a: ['1', '0', '2', 'Nedefinit'], ex: '1 AND 0 = 0, apoi 0 OR 1 = 1.' },
        { q: 'Într-un half adder, bitul de SUMĂ se obține cu poarta:', a: ['XOR', 'AND', 'NOT', 'NOR'], ex: 'Suma = A XOR B, iar transportul (carry) = A AND B.' },
        { q: 'Câte rânduri are tabelul de adevăr pentru 3 intrări?', a: ['8', '6', '3', '9'], ex: '2³ = 8 combinații posibile.' },
        { q: 'Cine a creat algebra pe care se bazează logica digitală?', a: ['George Boole', 'Alan Turing', 'Charles Babbage', 'Bill Gates'], ex: 'Algebra booleană (1847) lucrează doar cu adevărat/fals.' }
      ]
    },
    lang: {
      title: 'Limbaje de programare', badge: 'lang', count: 6, pass: 5,
      questions: [
        { q: 'În ce limbaj este scris acest cod?', code: 'print("Salut, lume!")', a: ['Python', 'C', 'Java', 'Assembly'], ex: 'Python folosește funcția print() și nu are nevoie de „;”.' },
        { q: 'În ce limbaj este scris acest cod?', code: 'console.log("Salut, lume!");', a: ['JavaScript', 'Python', 'C', 'Java'], ex: 'console.log afișează în consola browserului (sau în Node.js).' },
        { q: 'În ce limbaj este scris acest cod?', code: '#include <stdio.h>\nint main() {\n  printf("Salut\\n");\n  return 0;\n}', a: ['C', 'Python', 'JavaScript', 'Java'], ex: 'printf și #include <stdio.h> sunt specifice limbajului C.' },
        { q: 'În ce limbaj este scris acest cod?', code: 'System.out.println("Salut");', a: ['Java', 'C', 'Python', 'JavaScript'], ex: 'În Java afișarea se face cu System.out.println.' },
        { q: 'În ce limbaj este scris acest cod?', code: 'MOV AX, 5\nADD AX, 3', a: ['Assembly (limbaj de asamblare)', 'Python', 'Java', 'SQL'], ex: 'Assembly folosește mnemonice (MOV, ADD) care corespund direct instrucțiunilor procesorului.' },
        { q: 'Care e diferența dintre un compilator și un interpretor?', a: ['Compilatorul traduce tot programul înainte de rulare; interpretorul îl execută pas cu pas', 'Nu există nicio diferență', 'Interpretorul e hardware, compilatorul e software', 'Compilatorul merge doar pe telefoane'], ex: 'C/C++ sunt de obicei compilate; Python este de obicei interpretat.' },
        { q: 'Ce este codul mașină?', a: ['Instrucțiuni binare executate direct de procesor', 'Codul scris în Python', 'Un cod de acces la mașină', 'Un limbaj pentru roboți'], ex: 'Orice program ajunge, în final, cod mașină – șiruri de 0 și 1.' },
        { q: 'Pe ce rulează programele Java?', a: ['Pe Mașina Virtuală Java (JVM), prin bytecode', 'Doar în browser', 'Direct pe placa video', 'Doar pe Windows'], ex: '„Write once, run anywhere” – bytecode-ul rulează pe orice sistem cu JVM.' },
        { q: 'Ce limbaj este cel mai „aproape” de hardware?', a: ['Assembly', 'Python', 'JavaScript', 'Scratch'], ex: 'Limbajele de nivel jos (Assembly) controlează direct registrele și memoria.' },
        { q: 'Ce este o variabilă?', a: ['Un nume pentru o zonă de memorie care reține o valoare', 'O eroare din program', 'Un tip de procesor', 'O buclă infinită'], ex: 'Ex.: x = 5 – numele x indică o locație din memorie cu valoarea 5.' },
        { q: 'Ce face o buclă (for / while)?', a: ['Repetă un bloc de instrucțiuni', 'Oprește programul', 'Șterge variabilele', 'Conectează calculatorul la internet'], ex: 'Buclele repetă cod cât timp o condiție este adevărată sau de un număr fix de ori.' },
        { q: 'Ce limbaj face paginile web interactive în browser?', a: ['JavaScript', 'Assembly', 'C', 'COBOL'], ex: 'Chiar și jocul acesta, ByteLand, este scris în JavaScript!' }
      ]
    },
    pipe: {
      title: 'Ciclul instrucțiunii & Pipeline', badge: 'pipe', count: 5, pass: 4,
      questions: [
        { q: 'Ordinea corectă din ciclul instrucțiunii este:', a: ['Fetch → Decode → Execute', 'Execute → Fetch → Decode', 'Decode → Execute → Fetch', 'Fetch → Execute → Decode'], ex: 'Adu instrucțiunea, înțelege-o, execut-o – și repetă!' },
        { q: 'În etapa Fetch (IF), procesorul:', a: ['Aduce instrucțiunea din memorie, de la adresa din PC', 'Execută adunarea', 'Scrie rezultatul pe disc', 'Oprește ceasul'], ex: 'După fetch, PC-ul crește ca să arate spre instrucțiunea următoare.' },
        { q: 'Ce face un pipeline?', a: ['Suprapune etapele mai multor instrucțiuni, ca o bandă de asamblare', 'Răcește procesorul cu apă', 'Mărește memoria RAM', 'Conectează două calculatoare'], ex: 'În timp ce o instrucțiune se execută, următoarea se decodifică, iar alta e adusă din memorie.' },
        { q: 'Într-un pipeline clasic cu 5 etape, ultima etapă este:', a: ['Write Back (WB) – scrierea rezultatului în registru', 'Fetch', 'Decode', 'Boot'], ex: 'Etapele: IF → ID → EX → MEM → WB.' },
        { q: 'Un „hazard de date” apare când:', a: ['O instrucțiune are nevoie de rezultatul uneia anterioare, încă neterminate', 'Procesorul cade pe jos', 'Se termină bateria', 'Memoria e plină'], ex: 'Soluții: forwarding (trimiterea directă a rezultatului) sau oprirea temporară (stall).' },
        { q: 'De ce ajută predicția salturilor (branch prediction)?', a: ['Ghicește direcția unui salt, ca pipeline-ul să nu aștepte', 'Prezice vremea', 'Elimină toate bug-urile', 'Mărește frecvența ceasului'], ex: 'Dacă ghicește greșit, pipeline-ul se golește și pierde câteva cicluri.' },
        { q: 'Ce se întâmplă în etapa Decode (ID)?', a: ['Se află ce operație este și ce operanzi folosește', 'Se criptează datele', 'Se afișează rezultatul', 'Se șterge instrucțiunea'], ex: 'Unitatea de control decodifică opcode-ul și citește registrele necesare.' },
        { q: 'Ideal, un pipeline cu 5 etape termină:', a: ['Aproximativ o instrucțiune pe ciclu de ceas', '5 instrucțiuni pe secundă', 'O instrucțiune la 5 secunde', 'Nicio instrucțiune'], ex: 'Fiecare instrucțiune durează tot 5 cicluri, dar în fiecare ciclu se termină câte una.' }
      ]
    }
  },

  // Examenul final ia întrebări din toate quiz-urile
  final: { title: 'Examenul Final ByteLand', badge: 'final', count: 10, pass: 8, requires: ['cpu', 'mem', 'bin', 'logic', 'lang', 'pipe'] },

  badges: {
    cpu:       { name: 'Arhitect CPU',          icon: '🧠', desc: 'Treci quiz-ul Profesorului Neumann.', reward: 30 },
    mem:       { name: 'Maestrul Memoriei',     icon: '💾', desc: 'Treci quiz-ul din vârful Turnului Memoriei.', reward: 30 },
    bin:       { name: 'Vorbitor de Binar',     icon: '🔢', desc: 'Treci quiz-ul lui Bitu.', reward: 30 },
    logic:     { name: 'Logician',              icon: '🔌', desc: 'Treci quiz-ul lui George Boole.', reward: 30 },
    lang:      { name: 'Poliglot al Codului',   icon: '💬', desc: 'Treci quiz-ul Terminalului.', reward: 30 },
    pipe:      { name: 'Expert Pipeline',       icon: '⚙️', desc: 'Treci quiz-ul de la finalul traseului.', reward: 30 },
    binPuzzle: { name: 'Hacker Binar',          icon: '💡', desc: 'Rezolvă 3 puzzle-uri cu becuri binare.', reward: 40 },
    logicDoor: { name: 'Spărgătorul de Porți',  icon: '🚪', desc: 'Deschide ușa circuitului logic.', reward: 40 },
    climb:     { name: 'Cățărătorul Ierarhiei', icon: '🗼', desc: 'Urcă în vârful Turnului Memoriei.', reward: 25 },
    obby:      { name: 'Parkour Pipeline',      icon: '🏃', desc: 'Termină traseul cu obstacole Pipeline.', reward: 60 },
    coins:     { name: 'Colecționar de Bytes',  icon: '🪙', desc: 'Adună toți bytes ascunși în lume.', reward: 100 },
    final:     { name: 'Absolvent ByteLand',     icon: '🎓', desc: 'Treci Examenul Final al Adei Lovelace.', reward: 200 }
  },

  shop: [
    { id: 'cap',     name: 'Șapcă de programator', icon: '🧢', price: 20,  slot: 'hat' },
    { id: 'crown',   name: 'Coroana Kernel-ului',  icon: '👑', price: 150, slot: 'hat' },
    { id: 'glasses', name: 'Ochelari pixel',       icon: '🕶️', price: 35,  slot: 'face' },
    { id: 'speed',   name: 'Overclock (+30% viteză)', icon: '⚡', price: 60, slot: 'perk' },
    { id: 'djump',   name: 'Salt dublu',           icon: '🦘', price: 90,  slot: 'perk' }
  ],

  // Texte pentru obiectele cu care poți interacționa (tasta E)
  info: {
    cpu:   { t: 'Procesorul (CPU)', b: 'Execută instrucțiunile programelor, una după alta, în ritmul ceasului. Conține ALU, Unitatea de Control și registre. Un procesor modern execută miliarde de instrucțiuni pe secundă.' },
    alu:   { t: 'ALU – Unitatea Aritmetico-Logică', b: 'Face calculele: adunare, scădere, comparații și operații logice (AND, OR, XOR, NOT). Primește operanzi din registre și scrie rezultatul tot într-un registru.' },
    cu:    { t: 'UC – Unitatea de Control', b: 'Citește instrucțiunea curentă, o decodifică și trimite semnale de control către ALU, registre și memorie. Este „dirijorul” procesorului.' },
    reg:   { t: 'Registrele', b: 'Cele mai rapide memorii: câțiva zeci de octeți chiar în CPU. Exemple: PC (Program Counter – adresa instrucțiunii următoare), IR (Instruction Register), registre generale (AX, BX...).' },
    clock: { t: 'Ceasul (Clock)', b: 'Un oscilator care dă „tactul”. La 3 GHz, ceasul bate de 3 miliarde de ori pe secundă. Fiecare etapă a unei instrucțiuni durează unul sau mai multe cicluri.' },
    bus:   { t: 'Magistralele (Bus)', b: 'Căile galbene de pe placa de bază! Magistrala de ADRESE spune unde citim/scriem, cea de DATE transportă valorile, iar cea de CONTROL spune ce operație facem (citire/scriere).' },
    ram:   { t: 'Memoria RAM', b: 'Memoria de lucru: aici stau programele și datele cât timp rulează. Este rapidă, dar volatilă – se golește la oprirea calculatorului. Tipic: 8–32 GB.' },
    gpu:   { t: 'Placa video (GPU)', b: 'Un procesor cu mii de nuclee mici, specializat în calcule paralele: grafică 3D, video și inteligență artificială.' },
    ssd:   { t: 'Stocarea (SSD / HDD)', b: 'Memorie nevolatilă, de mare capacitate (sute de GB sau TB). Aici rămân fișierele și sistemul de operare când calculatorul e oprit.' },
    vn:    { t: 'Arhitectura von Neumann', b: 'Propusă în 1945: un calculator are procesor (ALU + UC), o memorie comună pentru date ȘI instrucțiuni, dispozitive de intrare/ieșire, toate legate prin magistrale. Aproape toate calculatoarele de azi pornesc de la această idee.' },
    t_disk:  { t: 'Nivelul 1 – Disc (HDD/SSD)', b: 'Capacitate: 500 GB – 4 TB. Timp de acces: SSD ≈ 0,1 ms, HDD ≈ 10 ms. Lent, dar ieftin și nevolatil.' },
    t_ram:   { t: 'Nivelul 2 – RAM', b: 'Capacitate: 8 – 64 GB. Timp de acces ≈ 60–100 ns. De aproximativ 1000 de ori mai rapid decât un SSD.' },
    t_l3:    { t: 'Nivelul 3 – Cache L3', b: 'Capacitate: 8 – 64 MB, comun tuturor nucleelor. Timp de acces ≈ 10–20 ns.' },
    t_l2:    { t: 'Nivelul 4 – Cache L2', b: 'Capacitate: 256 KB – 2 MB pe nucleu. Timp de acces ≈ 3–5 ns.' },
    t_l1:    { t: 'Nivelul 5 – Cache L1', b: 'Capacitate: 32 – 64 KB pe nucleu (separat pentru instrucțiuni și date). Timp de acces ≈ 1 ns.' },
    t_reg:   { t: 'Vârful – Registrele', b: 'Câțiva octeți, acces într-un singur ciclu de ceas (< 0,3 ns). Cu cât urci, memoria e mai MICĂ, mai RAPIDĂ și mai SCUMPĂ.' },
    binwall: { t: 'Zidul binar', b: 'Fiecare bec este un bit. Valorile biților, de la stânga la dreapta: 128, 64, 32, 16, 8, 4, 2, 1. Aprinde becurile (E) ca suma lor să fie egală cu numărul țintă!' },
    gates:   { t: 'Circuitul ușii', b: 'IEȘIRE = (A XOR B) AND (NOT C). Comută întrerupătoarele A, B și C cu E. Ușa se deschide când ieșirea este 1.' },
    obby:    { t: 'Traseul Pipeline', b: 'Sari prin cele 5 etape ale pipeline-ului: IF → ID → EX → MEM → WB. Ferește-te de blocurile roșii BUG! Platformele verzi sunt checkpoint-uri.' }
  },

  langs: [
    { id: 'python', name: 'Python', color: 0x3776ab, accent: 0xffd43b, year: 1991, author: 'Guido van Rossum', kind: 'Interpretat, nivel înalt', use: 'Inteligență artificială, știința datelor, automatizări, primul limbaj pentru mulți elevi.', code: 'for i in range(3):\n    print("Salut", i)' },
    { id: 'c', name: 'C', color: 0x5c6bc0, accent: 0xffffff, year: 1972, author: 'Dennis Ritchie', kind: 'Compilat, nivel mediu', use: 'Sisteme de operare (Linux, Windows), drivere, microcontrolere.', code: '#include <stdio.h>\nint main() {\n  printf("Salut\\n");\n  return 0;\n}' },
    { id: 'cpp', name: 'C++', color: 0x00599c, accent: 0x9ecbff, year: 1985, author: 'Bjarne Stroustrup', kind: 'Compilat, orientat pe obiecte', use: 'Motoare de jocuri, aplicații rapide, olimpiada de informatică.', code: '#include <iostream>\nint main() {\n  std::cout << "Salut";\n}' },
    { id: 'java', name: 'Java', color: 0xe76f00, accent: 0x5382a1, year: 1995, author: 'James Gosling', kind: 'Compilat în bytecode, rulează pe JVM', use: 'Aplicații Android, servere, aplicații pentru companii.', code: 'class Main {\n  public static void main(String[] a) {\n    System.out.println("Salut");\n  }\n}' },
    { id: 'js', name: 'JavaScript', color: 0xf7df1e, accent: 0x222222, year: 1995, author: 'Brendan Eich', kind: 'Interpretat / JIT, rulează în browser', use: 'Pagini web interactive, servere (Node.js) – și jocul ByteLand!', code: 'const nume = "ByteLand";\nconsole.log("Salut, " + nume);' },
    { id: 'asm', name: 'Assembly', color: 0x6b7280, accent: 0x22c55e, year: 1949, author: 'Kathleen Booth (primul asamblor)', kind: 'Nivel jos, specific fiecărui procesor', use: 'Bucăți de cod foarte rapide, bootloadere, înțelegerea procesorului.', code: 'MOV AX, 5   ; AX = 5\nADD AX, 3   ; AX = 8' }
  ]
};
