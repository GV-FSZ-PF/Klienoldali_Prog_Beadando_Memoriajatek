// --- Globális változók ---
const EMOJI_TARTOMANYOK = {
    smiley: [0x1F600, 0x1F637],
    etel: [0x1F354, 0x1F37F],
    allat: [0x1F400, 0x1F43F],
    kozlekedes: [0x1F680, 0x1F6A4]
};
let kartyakSzama = 24;
let parokSzama = kartyakSzama / 2;
let emojiKategoria = "smiley";
let kivalasztottKartyakSzama = 24;
let kivalasztottEmojiKategoria = "smiley";
let egyikKartya = null;
let masikKartya = null;
let lehetForditani = true;
let talalatokSzama = 0;
let lepesekSzama = 0;
let elteltIdoSec = 0;
let idomeres = false;
let elteltIdo;
const nehezsegGombLista = document.querySelectorAll(".nehezseg-gomb");
const emojiKategoriaGombLista = document.querySelectorAll(".emojiKategoria-gomb");
const ujJatekGombLista = document.querySelectorAll(".btnUjJatek");
const beallitasUzenet = document.getElementById("beallitasUzenet");
const nyertelModal = document.getElementById("nyertelModal");


// "Nehézség" gombok működésének beállítása
for (let i = 0; i < nehezsegGombLista.length; i++) {
    nehezsegGombLista[i].addEventListener("click", function() {
        for (let j = 0; j < nehezsegGombLista.length; j++) {
            nehezsegGombLista[j].classList.remove("aktiv");
        }
        // A 'this' kulcsszó a  nehezsegGombLista[i] -re utal (erre a gombra kattintott a felhasználó).
        this.classList.add("aktiv");
        // A dataset visszatérési értéke string, itt konvertálni kell számmá.
        kivalasztottKartyakSzama = Number(this.dataset.kartyakszama);

        beallitasUzenet.textContent = "A módosítás az ÚJ JÁTÉK gombra kattintva lép életbe!";
        ujJatekGombKiemel();
    });
}

// "Emoji-kategória" gombok működésének beállítása
for (let i = 0; i < emojiKategoriaGombLista.length; i++) {
    emojiKategoriaGombLista[i].addEventListener("click", function() {
        for (let j = 0; j < emojiKategoriaGombLista.length; j++) {
            emojiKategoriaGombLista[j].classList.remove("aktiv");
        }
        // A 'this' kulcsszó a  emojiKategoriaGombLista[i] -re utal (erre a gombra kattintott a felhasználó).
        this.classList.add("aktiv");
        kivalasztottEmojiKategoria = this.dataset.kategoria;

        beallitasUzenet.textContent = "A módosítás az ÚJ JÁTÉK gombra kattintva lép életbe!";
        ujJatekGombKiemel();
    });
}

// Nehézség & Emoji-választás gombok aktív állapotának beállítása:
function aktivGombokFrissitese() {
    for (let i = 0; i < nehezsegGombLista.length; i++) {
        nehezsegGombLista[i].classList.remove("aktiv");
        if (Number(nehezsegGombLista[i].dataset.kartyakszama) == kivalasztottKartyakSzama) {
            nehezsegGombLista[i].classList.add("aktiv");
        }
    }
    for (let i = 0; i < emojiKategoriaGombLista.length; i++) {
        emojiKategoriaGombLista[i].classList.remove("aktiv");
        if (emojiKategoriaGombLista[i].dataset.kategoria == kivalasztottEmojiKategoria) {
            emojiKategoriaGombLista[i].classList.add("aktiv");
        }
    }
}

// "Új Játék" gombok működéseének beállítása
for (let i = 0; i < ujJatekGombLista.length; i++) {
    ujJatekGombLista[i].addEventListener("click", ujJatek); 
}
function ujJatekGombKiemel() {
    for (let i = 0; i < ujJatekGombLista.length; i++) {
        ujJatekGombLista[i].classList.add("ujBeallitas");
    }
}
function ujJatekGombVisszaallit() {
    for (let i = 0; i < ujJatekGombLista.length; i++) {
        ujJatekGombLista[i].classList.remove("ujBeallitas");
    }
}

// Oldalbetöltéskor függvényhívás:
jatekIndit();

// --- Metódusok/függvények ---
function emojiParokGeneralasa(kategoria, parokSzama) {
    const emojik = [];
    const minHexErtek = EMOJI_TARTOMANYOK[kategoria][0];
    const maxHexErtek = EMOJI_TARTOMANYOK[kategoria][1];    
    while (emojik.length < parokSzama) {
        
        // hexadecimális szám generálása a [min; max] intervallumban
        const randomHexaKod = Math.floor(Math.random() * (maxHexErtek - minHexErtek + 1)) + minHexErtek;
        
        // a generált hexadecimális érték stringé konvertálása
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/fromCodePoint
        const emojiString = String.fromCodePoint(randomHexaKod);
        
        if (!emojik.includes(emojiString)) {
            emojik.push(emojiString);
        }
    }
    return emojik;
}

function jatekIndit() {
    const jatekTer = document.getElementById("jatekTer");
    jatekTer.classList.remove("jatek-24", "jatek-48", "jatek-72");
    jatekTer.classList.add(`jatek-${kartyakSzama}`);

    const generaltEmojik = emojiParokGeneralasa(emojiKategoria, parokSzama);
    jatekTer.innerHTML = "";
    
    // Létrehozunk egy új kartyaEmojik tömböt a concat() függvénnyel, az új tömbben minden a generaltEmojik tömbben lévő emoji kétszer szerepel ("The concat method creates a new array. The array will first be populated by the elements in the object on which it is called. Then, for each argument, its value will be concatenated into the array...").
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/concat
    const kartyaEmojik = generaltEmojik.concat(generaltEmojik); 

    // Véletlenszerű sorrendbe tesszük az elemeket a kartyaEmojik tömbben (a tömbNév.sort(); függvény visszatérési értéke önmaga a tömb lesz, rendezve).
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
    kartyaEmojik.sort(function(){
        return Math.random() - 0.5;
    });

    for (let i = 0; i < kartyaEmojik.length; i++) {
        const kartya = document.createElement("div");
        kartya.className = "kartya";
        kartya.innerHTML = `<div class="kartya-elolap">&#9733;</div>
                            <div class="kartya-hatlap">${kartyaEmojik[i]}</div>`;
        
        kartya.addEventListener("click", function(){          
            if (lehetForditani == false) {
                return;
            } 
            if (this.classList.contains("felforditott")){
                return;
            }
            if (this.classList.contains("parja-megtalalt")){
                return;
            }           
            if (idomeres == false) {
                idomeresIndit();
            }

            this.classList.add("felforditott");

            if (egyikKartya == null){
                egyikKartya = this;
            } else {
                masikKartya = this;
                lehetForditani = false;
                lepesekSzama++;
                statFelulir();
                talalatEllenoriz();
            }
        });

        kartya.dataset.emoji = kartyaEmojik[i];
        jatekTer.appendChild(kartya);
    }

    egyikKartya = null;
    masikKartya = null;
    lehetForditani = true;
    talalatokSzama = 0;
    lepesekSzama = 0;
    elteltIdoSec = 0;
    idomeres = false;

    statFelulir();
    clearInterval(elteltIdo);
}

function idomeresIndit() {
    idomeres = true;
    elteltIdo = setInterval(function(){
        elteltIdoSec++;
        statFelulir();
    }, 1000);
}

function talalatEllenoriz() {
    let talalat = egyikKartya.dataset.emoji == masikKartya.dataset.emoji;
    if (talalat == true){
        setTimeout(function(){
            egyikKartya.classList.add("parja-megtalalt");
            masikKartya.classList.add("parja-megtalalt");
            talalatokSzama++;
            statFelulir();
            kartyakReset();

            if (talalatokSzama == parokSzama){
                jatekVege();
            }
        }, 500);
    } else {
        setTimeout(function(){
            egyikKartya.classList.remove("felforditott");
            masikKartya.classList.remove("felforditott");
            kartyakReset();
        }, 1000);
    }
}

function kartyakReset() {
    egyikKartya = null;
    masikKartya = null;
    lehetForditani = true;
}

function statFelulir() {
    document.getElementById("lepesek").textContent = lepesekSzama;
    document.getElementById("talalatok").textContent = `${talalatokSzama}/${parokSzama}`;
    let percek = Math.floor(elteltIdoSec / 60);
    let masodpercek = elteltIdoSec % 60;
    if (masodpercek < 10) {
        masodpercek = `0${masodpercek}`;
    }
    document.getElementById("elteltIdo").textContent = `${percek}:${masodpercek}`;
}

function jatekVege() {
    lehetForditani = false; // a modal betöltése előtt ne lehessenek kattinthatóak a kártyák
    clearInterval(elteltIdo);
    document.getElementById("osszesLepesek").textContent = lepesekSzama;
    document.getElementById("osszesIdo").textContent = document.getElementById("elteltIdo").textContent;
    nyertelModal.classList.add("show");
}

function ujJatek() {
    if (lepesekSzama > 0 && talalatokSzama < parokSzama) {
        let biztosanUjJatek = confirm("Biztosan szeretnél új játékot indítani? Új játék indítása esetén a jelenlegi játékállás elveszik.");
        if (biztosanUjJatek == false) return;
    }
    nyertelModal.classList.remove("show");
    clearInterval(elteltIdo);
    kartyakSzama = kivalasztottKartyakSzama;
    parokSzama = kartyakSzama / 2;
    emojiKategoria = kivalasztottEmojiKategoria;

    aktivGombokFrissitese();
    jatekIndit();

    beallitasUzenet.textContent = "Játék elindítva a jelenleg kiválasztott beállításokkal.";
    ujJatekGombVisszaallit();
}
