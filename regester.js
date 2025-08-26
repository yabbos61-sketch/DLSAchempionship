// Oddiy foydali funksiyalar
const isEmpty = v => !v || String(v).trim() === "";
const isValidPhone = v => /[0-9()+\-\s]{9,}/.test(v); // umumiy format
const isImage = file => file && file.type.startsWith("image/");
const maxSizeMB = 3;

function validatePlayer(block, idx, errs){
  const f = n => block.querySelector(`[name="${n}"]`);

  const fullname = f(`p${idx}_fullname`)?.value;
  const phone    = f(`p${idx}_phone`)?.value;
  const club     = f(`p${idx}_club`)?.value;
  const overall  = Number(f(`p${idx}_overall`)?.value);
  const tier     = f(`p${idx}_tier`)?.value;
  const ss1      = f(`p${idx}_ss1`)?.files?.[0];
  const ss2      = f(`p${idx}_ss2`)?.files?.[0];

  if([fullname, phone, club].some(isEmpty)) errs.push(`Ishtirokchi ${idx}: bo'sh maydonlar bor`);
  if(!isValidPhone(phone)) errs.push(`Ishtirokchi ${idx}: telefon raqam formati noto'g'ri`);
  if(!(overall >= 1 && overall <= 100)) errs.push(`Ishtirokchi ${idx}: umumiy reyting 1–100 oraliqda bo'lishi kerak`);
  if(!["1","2","3","4","5","6","7"].includes(tier)) errs.push(`Ishtirokchi ${idx}: onlayn tier 1–7 bo'lishi kerak`);

  // Skrinshotlar
  [ss1, ss2].forEach((file, i) => {
    if(!file) errs.push(`Ishtirokchi ${idx}: skrinshot ${i+1} yuklanmagan`);
    else{
      if(!isImage(file)) errs.push(`Ishtirokchi ${idx}: skrinshot ${i+1} rasm formatida bo'lsin`);
      if(file.size > maxSizeMB*1024*1024) errs.push(`Ishtirokchi ${idx}: skrinshot ${i+1} hajmi ${maxSizeMB}MB dan oshmasin`);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("teamForm");
  const msg  = document.getElementById("formMsg");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    msg.className = "msg"; msg.textContent = "";

    const errs = [];

    // Jamoa ma'lumotlari
    const teamName = form.teamName?.value;
    const captainPhone = form.captainPhone?.value;

    if(isEmpty(teamName)) errs.push("Jamoa nomi kiritilmagan");
    if(isEmpty(captainPhone)) errs.push("Kapitan telefon raqami kiritilmagan");
    if(!isValidPhone(captainPhone)) errs.push("Kapitan telefon raqami formati noto'g'ri");

    // 4 ishtirokchi tekshiruvi
    const playerBlocks = Array.from(document.querySelectorAll(".player"));
    playerBlocks.forEach((block, i) => validatePlayer(block, i+1, errs));

    if(errs.length){
      msg.classList.add("err");
      msg.textContent = "Qabul qilinmadi: hammasini to'ldiring va talablarni tekshiring.";
      // Konsolga batafsil xatolar (admin uchun)
      console.warn("Validatsiya xatolari:", errs);
      return;
    }

    // Hozircha faqat xabar. Backend yoki Google Sheets bilan keyin bog'laymiz.
    msg.classList.add("ok");
    msg.textContent = "Qabul qilindi! Arizangiz ko'rib chiqiladi.";

    // xohlasangiz formani tozalash:
    // form.reset();
  });
});