const WHATSAPP_NO = "905015437362";
let urunler = [];
let sepet = [];
let aktifKategori = "Tümü";
let aramaMetni = "";

const listeEl = document.getElementById("urun-listesi");
const filtreEl = document.getElementById("filtreler");
const sepetPanel = document.getElementById("sepet-panel");
const aramaGiris = document.getElementById("arama-giris");

if (aramaGiris) {
  aramaGiris.addEventListener("input", (e) => {
    aramaMetni = e.target.value.trim().toLocaleLowerCase("tr");
    urunleriCiz();
  });
}

fetch("urunler.json")
  .then((res) => res.json())
  .then((veri) => {
    urunler = veri;
    filtreleriCiz();
    urunleriCiz();
  });

function filtreleriCiz() {
  const kategoriler = ["Tümü", ...new Set(urunler.map((u) => u.kategori))];
  filtreEl.innerHTML = "";
  kategoriler.forEach((kat) => {
    const btn = document.createElement("button");
    btn.textContent = kat;
    if (kat === aktifKategori) btn.classList.add("aktif");
    btn.onclick = () => {
      aktifKategori = kat;
      filtreleriCiz();
      urunleriCiz();
    };
    filtreEl.appendChild(btn);
  });
}

function urunleriCiz() {
  listeEl.innerHTML = "";
  const gorunen = urunler.filter((u) => {
    const kategoriUygun = aktifKategori === "Tümü" || u.kategori === aktifKategori;
    const arananMetin = `${u.ad} ${u.kategori} ${u.malzeme}`.toLocaleLowerCase("tr");
    const aramaUygun = !aramaMetni || arananMetin.includes(aramaMetni);
    return kategoriUygun && aramaUygun;
  });

  if (!gorunen.length) {
    listeEl.innerHTML = `<p class="sonuc-yok">Aramanıza uygun ürün bulunamadı.</p>`;
    return;
  }

  gorunen.forEach((urun) => {
    const fotolar = urun.gorseller || [urun.gorsel];
    let aktifFoto = 0;

    const kart = document.createElement("article");
    kart.className = "kart";
    kart.innerHTML = `
      <div class="galeri">
        <img src="${fotolar[0]}" alt="${urun.ad}" />
        ${
          fotolar.length > 1
            ? `<button class="galeri-ok geri" type="button">‹</button>
               <button class="galeri-ok ileri" type="button">›</button>
               <span class="galeri-sayac">1 / ${fotolar.length}</span>`
            : ""
        }
      </div>
      <h3>${urun.ad}</h3>
      <p class="meta">${urun.malzeme} · ${urun.olcu} · ${urun.uretim}</p>
      <p class="fiyat">${urun.fiyat} TL</p>
      <select class="renk-sec">
        ${urun.renkler.map((r) => `<option value="${r}">${r}</option>`).join("")}
      </select>
      <input class="not-giris" type="text" placeholder="Kişiye özel isim / not (isteğe bağlı)" />
      <button class="ana-buton sepete-ekle" type="button">Sepete Ekle</button>
    `;

    if (fotolar.length > 1) {
      const imgEl = kart.querySelector("img");
      const sayacEl = kart.querySelector(".galeri-sayac");
      const guncelleFoto = (yon) => {
        aktifFoto = (aktifFoto + yon + fotolar.length) % fotolar.length;
        imgEl.src = fotolar[aktifFoto];
        sayacEl.textContent = `${aktifFoto + 1} / ${fotolar.length}`;
      };
      kart.querySelector(".geri").onclick = () => guncelleFoto(-1);
      kart.querySelector(".ileri").onclick = () => guncelleFoto(1);
    }

    kart.querySelector(".sepete-ekle").onclick = () => {
      const renk = kart.querySelector(".renk-sec").value;
      const not = kart.querySelector(".not-giris").value.trim();
      sepet.push({ ...urun, renk, not });
      sepetiGuncelle();
    };
    listeEl.appendChild(kart);
  });
}

function sepetiGuncelle() {
  document.getElementById("sepet-sayi").textContent = sepet.length;
  const icerik = document.getElementById("sepet-icerik");
  icerik.innerHTML = "";
  let toplam = 0;

  sepet.forEach((item, index) => {
    toplam += item.fiyat;
    const li = document.createElement("li");
    li.textContent = `${item.ad} (${item.renk}${item.not ? " - " + item.not : ""}) — ${item.fiyat} TL `;
    const sil = document.createElement("button");
    sil.textContent = "Sil";
    sil.onclick = () => {
      sepet.splice(index, 1);
      sepetiGuncelle();
    };
    li.appendChild(sil);
    icerik.appendChild(li);
  });

  document.getElementById("sepet-toplam").textContent = toplam;
}

document.getElementById("sepet-ac").onclick = () => sepetPanel.classList.remove("gizli");
document.getElementById("sepet-kapat").onclick = () => sepetPanel.classList.add("gizli");

document.getElementById("siparis-gonder").onclick = () => {
  if (!sepet.length) return;
  const satirlar = sepet.map(
    (s, i) => `${i + 1}. ${s.ad} | Renk: ${s.renk}${s.not ? " | Not: " + s.not : ""} | ${s.fiyat} TL`
  );
  const toplam = sepet.reduce((t, s) => t + s.fiyat, 0);
  const mesaj = `Merhaba, 3dlayeraura üzerinden sipariş vermek istiyorum:\n${satirlar.join("\n")}\nToplam: ${toplam} TL`;
  const url = ["https://api.", "whatsapp", ".com/send?phone=", WHATSAPP_NO, "&text=", encodeURIComponent(mesaj)].join("");
  window.open(url, "_blank");
};
