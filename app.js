const items = [
  { id:"ep01", ep:1, cat:"Momentos", title:"El inicio", desc:"Donde empezó lo nuestro, y nadie lo vio venir.", year:"2024", thumb:"assets/thumbs/Ep01.png", mediaType:"video", mediaSrc:"assets/media/Cap01.mp4" },
  { id:"ep02", ep:2, cat:"Citas", title:"Primera cita", desc:"La cita que se sintió como película.", year:"2024", thumb:"assets/thumbs/Ep02.png", mediaType:"video", mediaSrc:"assets/media/Cap02.mp4" },
  { id:"ep03", ep:3, cat:"Momentos", title:"Un día simple, perfecto", desc:"De esos que se vuelven recuerdo favorito.", year:"2024", thumb:"assets/thumbs/Ep03.png", mediaType:"video", mediaSrc:"assets/media/Cap03.mp4" },
  { id:"ep04", ep:4, cat:"Citas", title:"Nosotros", desc:"No importa el plan, siempre es lindo estar contigo.", year:"2025", thumb:"assets/thumbs/Ep04.png", mediaType:"video", mediaSrc:"assets/media/Cap04.mp4" },
  { id:"ep05", ep:5, cat:"Momentos", title:"Abrazo que cura todo", desc:"Ese abrazo que se siente como hogar.", year:"2025", thumb:"assets/thumbs/Ep05.png", mediaType:"video", mediaSrc:"assets/media/Ep05.mp4" },
  { id:"ep06", ep:6, cat:"Citas", title:"Nuestro paseo", desc:"Piscina, playa y muuuucho sol.", year:"2025", thumb:"assets/thumbs/Ep06.png", mediaType:"video", mediaSrc:"assets/media/Cap06.mp4" },
  { id:"ep07", ep:7, cat:"Planes", title:"El futuro", desc:"Spoiler: se ve bonito contigo.", year:"2035", thumb:"assets/thumbs/casa.png", mediaType:"video", mediaSrc:"assets/media/Cap07.mp4" }
];

const LS_LIST = "vf_mylist";
const LS_LAST = "vf_last_episode";

let current = null;
let showingMyList = false;

const els = {
  who: document.getElementById("who"),
  changeProfile: document.getElementById("changeProfile"),
  search: document.getElementById("search"),
  myListBtn: document.getElementById("myListBtn"),
  count: document.getElementById("count"),

  rowContinue: document.getElementById("rowContinue"),
  rowMomentos: document.getElementById("rowMomentos"),
  rowCitas: document.getElementById("rowCitas"),
  rowPlanes: document.getElementById("rowPlanes"),

  heroTitle: document.getElementById("heroTitle"),
  heroDesc: document.getElementById("heroDesc"),
  playHero: document.getElementById("playHero"),
  nextHero: document.getElementById("nextHero"),

  modalBackdrop: document.getElementById("modalBackdrop"),
  closeModal: document.getElementById("closeModal"),
  mMedia: document.getElementById("mMedia"),
  mTitle: document.getElementById("mTitle"),
  mDesc: document.getElementById("mDesc"),
  mEp: document.getElementById("mEp"),
  mCat: document.getElementById("mCat"),
  mYear: document.getElementById("mYear"),
  mPlay: document.getElementById("mPlay"),
  mNext: document.getElementById("mNext"),
  mAdd: document.getElementById("mAdd"),

  toast: document.getElementById("toast")
};

function toast(msg){
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(()=>els.toast.classList.add("hidden"), 1600);
}

// Cambia la imagen del banner (HERO) sin tocar la estructura del HTML
function cambiarBanner(imagen, title, desc) {
  const hero = document.getElementById("hero");
  const heroTitle = document.getElementById("heroTitle");
  const heroDesc = document.getElementById("heroDesc");

  // Fondo del hero
  hero.style.backgroundImage = `url(${imagen})`;

  // Opcional: también actualizar título y descripción si te los mandan
  if (title) heroTitle.textContent = title;
  if (desc) heroDesc.textContent = desc;
}


/* Mi lista / último episodio (esto sí se queda en localStorage) */
function getMyList(){
  try { return JSON.parse(localStorage.getItem(LS_LIST)) ?? []; } catch { return []; }
}
function setMyList(arr){
  localStorage.setItem(LS_LIST, JSON.stringify(arr));
}
function setLastEpisode(ep){
  localStorage.setItem(LS_LAST, String(ep));
}
function getLastEpisode(){
  return Number(localStorage.getItem(LS_LAST) ?? 1);
}

/* Perfil SIN localStorage: lo leemos de la URL */
function initProfileLabel(){
  const params = new URLSearchParams(window.location.search);
  const who = params.get("who"); // "yo" | "novio" | null

  if (who === "novio") els.who.textContent = "Perfil: Tu novio";
  else if (who === "yo") els.who.textContent = "Perfil: Tú";
}

function cardHTML(it){
  return `
    <article class="card" data-id="${it.id}" tabindex="0">
      <span class="card-tag">${it.cat}</span>
      <img class="thumb" src="${it.thumb}" alt="${it.title}">
      <div class="card-body">
        <h3 class="title">E${String(it.ep).padStart(2,"0")} · ${it.title}</h3>
        <p class="desc">${it.desc}</p>
      </div>
    </article>
  `;
}

function bindCards(container){
  container.querySelectorAll(".card").forEach(card=>{
    const id = card.dataset.id;
    const it = items.find(x=>x.id===id);
    card.addEventListener("click", ()=>openModal(it));
    card.addEventListener("keydown", (e)=>{
      if(e.key==="Enter" || e.key===" ") openModal(it);
    });
  });
}

function renderRows(list){
  const byCat = (c)=> list.filter(x=>x.cat===c);

  const last = getLastEpisode();
  const cont = items.filter(x => x.ep >= last).slice(0, 10);

  els.rowContinue.innerHTML = cont.map(cardHTML).join("");
  els.rowMomentos.innerHTML = byCat("Momentos").map(cardHTML).join("");
  els.rowCitas.innerHTML = byCat("Citas").map(cardHTML).join("");
  els.rowPlanes.innerHTML = byCat("Planes").map(cardHTML).join("");

  bindCards(els.rowContinue);
  bindCards(els.rowMomentos);
  bindCards(els.rowCitas);
  bindCards(els.rowPlanes);

  els.count.textContent = `${list.length} título(s)`;
}

function applySearch(){
  const q = els.search.value.trim().toLowerCase();
  const base = showingMyList
    ? items.filter(x => getMyList().includes(x.id))
    : items;

  const filtered = !q ? base : base.filter(x =>
    (x.title + " " + x.desc + " " + x.cat).toLowerCase().includes(q)
  );

  renderRows(filtered);
}

function setHero(){
  const last = getLastEpisode();
  const heroItem = items.find(x => x.ep === last) ?? items[0];

  // usar la miniatura como banner del hero (sin cambiar tus datos)
  cambiarBanner(
    heroItem.thumb, // imagen de fondo del hero
    `E${String(heroItem.ep).padStart(2,"0")} · ${heroItem.title}`,
    heroItem.desc
  );

  els.playHero.onclick = ()=> openModal(heroItem);
  els.nextHero.onclick = ()=> openModal(getNext(heroItem));
}


function getNext(item){
  const nextEp = (item.ep >= items.length) ? 1 : item.ep + 1;
  return items.find(x=>x.ep===nextEp) ?? items[0];
}

function openModal(item){
  current = item;

  els.mMedia.innerHTML = "";
  if(item.mediaType === "video"){
    const v = document.createElement("video");
    v.src = item.mediaSrc;
    v.controls = true;
    v.playsInline = true;
    els.mMedia.appendChild(v);
  } else {
    const img = document.createElement("img");
    img.src = item.mediaSrc;
    img.alt = item.title;
    els.mMedia.appendChild(img);
  }

  els.mTitle.textContent = `E${String(item.ep).padStart(2,"0")} · ${item.title}`;
  els.mDesc.textContent = item.desc;
  els.mEp.textContent = `Episodio ${item.ep}/07`;
  els.mCat.textContent = item.cat;
  els.mYear.textContent = item.year;

  const my = getMyList();
  els.mAdd.textContent = my.includes(item.id) ? "✓ En mi lista" : "＋ Mi lista";

  setLastEpisode(item.ep);
  setHero();

  els.modalBackdrop.classList.remove("hidden");
  els.modalBackdrop.setAttribute("aria-hidden","false");
  els.modalBackdrop.style.display = "grid";
}

function closeModal(){
  els.modalBackdrop.classList.add("hidden");
  els.modalBackdrop.setAttribute("aria-hidden","true");
  els.modalBackdrop.style.display = "none";
  current = null;
}



// EVENTS
els.modalBackdrop.addEventListener("click", (e)=>{
  if(e.target === els.modalBackdrop) closeModal();
});
els.closeModal.addEventListener("click", closeModal);

window.addEventListener("keydown", (e)=>{
  if (e.key === "Escape") closeModal();
});

els.mPlay.addEventListener("click", ()=>{
  if(!current) return;
  const v = els.mMedia.querySelector("video");
  if(v) v.play();
  else toast("Este episodio es imagen 💘 (puedes poner mp4 cuando quieras)");
});

els.mNext.addEventListener("click", ()=>{
  if(!current) return;
  openModal(getNext(current));
});

els.mAdd.addEventListener("click", ()=>{
  if(!current) return;
  const my = getMyList();
  const idx = my.indexOf(current.id);

  if(idx >= 0){
    my.splice(idx,1);
    toast("Quitado de Mi lista");
  } else {
    my.push(current.id);
    toast("Agregado a Mi lista");
  }
  setMyList(my);
  els.mAdd.textContent = my.includes(current.id) ? "✓ En mi lista" : "＋ Mi lista";

  if(showingMyList) applySearch();
});

els.search.addEventListener("input", applySearch);

els.myListBtn.addEventListener("click", ()=>{
  showingMyList = !showingMyList;
  els.myListBtn.textContent = showingMyList ? "Ver todo" : "Mi lista";
  toast(showingMyList ? "Mostrando: Mi lista" : "Mostrando: Todo");
  applySearch();
});

// Cambiar perfil → volver a landing (intro + perfiles)
els.changeProfile.addEventListener("click", ()=>{
  window.location.href = "index.html";
});

// INIT
initProfileLabel();
setHero();
applySearch();
