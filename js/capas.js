// Editora Lua & Letras — capas.js
// Busca as capas corretas dos livros via Open Library
// Roda no navegador do usuário com internet

// IDs de capa verificados na Open Library (covers.openlibrary.org/b/id/{ID}-L.jpg)
const CAPAS_IDS = {
  "Dom Casmurro":      647501,
  "Iracema":           8235214,
  "O Cortico":         12843900,
  "A Moreninha":       14623401,
  "Capitaes da Areia": 12547191,
  "Vidas Secas":       14543231,
  "Memorias Postumas": 8739152,
  "Quincas Borba":     10558910,
};

const AUTORES = {
  "Dom Casmurro":      "Machado de Assis",
  "Iracema":           "Jose de Alencar",
  "O Cortico":         "Aluisio Azevedo",
  "A Moreninha":       "Joaquim Macedo",
  "Capitaes da Areia": "Jorge Amado",
  "Vidas Secas":       "Graciliano Ramos",
  "Memorias Postumas": "Machado de Assis",
  "Quincas Borba":     "Machado de Assis",
};

function norm(s) {
  return (s || "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "").trim();
}

function achaCoverId(titulo) {
  const t = norm(titulo);
  for (const [k, id] of Object.entries(CAPAS_IDS)) {
    if (norm(k) === t) return id;
    const kp = norm(k).split(" ")[0];
    if (kp.length > 3 && t.startsWith(kp)) return id;
  }
  return null;
}

function setCapa(el, id) {
  const urlL = "https://covers.openlibrary.org/b/id/" + id + "-L.jpg";
  const urlM = "https://covers.openlibrary.org/b/id/" + id + "-M.jpg";
  const gradiente = "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.15) 50%, transparent 100%)";

  function tryUrl(url, fallback) {
    var img = new Image();
    img.onload = function() {
      if (this.naturalWidth > 10) {
        el.style.background = gradiente + ", url('" + url + "') center top / cover no-repeat";
      } else if (fallback) tryUrl(fallback, null);
    };
    img.onerror = function() { if (fallback) tryUrl(fallback, null); };
    img.src = url;
  }
  tryUrl(urlL, urlM);
}

async function buscaDinamica(titulo, autor) {
  try {
    var q = encodeURIComponent(titulo.split(" ").slice(0,3).join(" ") + " " + (autor||"").split(" ")[0]);
    var res = await fetch("https://openlibrary.org/search.json?q=" + q + "&fields=cover_i,title&limit=8");
    var data = await res.json();
    var t0 = norm(titulo).split(" ")[0];
    for (var doc of (data.docs || [])) {
      if (!doc.cover_i || doc.cover_i < 0) continue;
      var dt = norm(doc.title || "");
      if (t0.length > 3 && dt.startsWith(t0)) return doc.cover_i;
    }
  } catch(e) {}
  return null;
}

async function aplicarCapas() {
  var els = document.querySelectorAll(".lv-capa[data-titulo]");
  for (var el of els) {
    var titulo = el.getAttribute("data-titulo");
    var id = achaCoverId(titulo);
    if (id) {
      setCapa(el, id);
    } else {
      var autor = AUTORES[titulo] || "";
      var idDin = await buscaDinamica(titulo, autor);
      if (idDin) setCapa(el, idDin);
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", aplicarCapas);
} else {
  aplicarCapas();
}
