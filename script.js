// ---------- CONFIG ----------
// Hash SHA-256 da senha de acesso. O valor abaixo corresponde à senha "psico123".
// Para trocar a senha: gere um novo hash em https://emn178.github.io/online-tools/sha256.html
// e substitua o valor de PASSWORD_HASH.
const PASSWORD_HASH = "e501c0bb4713ba0fc8eee2f1b2be1b2f949bdcf0e106fdd100409a3f6d659ae5"; // senha padrão: psico123

// Endpoint da função serverless (ajustar após o deploy no Vercel)
const API_BASE = "/api";

// ---------- GATE ----------
const gate = document.getElementById("gate");
const app = document.getElementById("app");
const passwordInput = document.getElementById("password");
const enterBtn = document.getElementById("enter-btn");
const gateError = document.getElementById("gate-error");
const logoutBtn = document.getElementById("logout-btn");

async function sha256(text){
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function tryEnter(){
  const value = passwordInput.value.trim();
  if(!value){ return; }
  const hash = await sha256(value);
  if(hash === PASSWORD_HASH){
    sessionStorage.setItem("unlocked", "true");
    showApp();
  } else {
    gateError.textContent = "Senha incorreta.";
  }
}

function showApp(){
  gate.classList.add("hidden");
  app.classList.remove("hidden");
}

enterBtn.addEventListener("click", tryEnter);
passwordInput.addEventListener("keydown", (e) => { if(e.key === "Enter") tryEnter(); });
logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem("unlocked");
  app.classList.add("hidden");
  gate.classList.remove("hidden");
  passwordInput.value = "";
});

if(sessionStorage.getItem("unlocked") === "true"){
  showApp();
}

// ---------- APP LOGIC ----------
const temaInput = document.getElementById("tema");
const tomSelect = document.getElementById("tom");
const formatoSelect = document.getElementById("formato");
const genIdeasBtn = document.getElementById("gen-ideas-btn");
const genImageBtn = document.getElementById("gen-image-btn");
const formStatus = document.getElementById("form-status");

const ideasResult = document.getElementById("ideas-result");
const ideasText = document.getElementById("ideas-text");
const copyBtn = document.getElementById("copy-btn");

const imageResult = document.getElementById("image-result");
const generatedImage = document.getElementById("generated-image");
const downloadBtn = document.getElementById("download-btn");

const emptyState = document.getElementById("empty-state");

function setLoading(isLoading, message){
  genIdeasBtn.disabled = isLoading;
  genImageBtn.disabled = isLoading;
  formStatus.textContent = message || "";
}

function getFormValues(){
  return {
    tema: temaInput.value.trim(),
    tom: tomSelect.value,
    formato: formatoSelect.value
  };
}

genIdeasBtn.addEventListener("click", async () => {
  const { tema, tom, formato } = getFormValues();
  if(!tema){ formStatus.textContent = "Escreva o tema do post primeiro."; return; }

  setLoading(true, "Gerando ideias...");
  emptyState.classList.add("hidden");

  try{
    const res = await fetch(`${API_BASE}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ideas", tema, tom, formato })
    });
    if(!res.ok) throw new Error("Falha na geração de ideias.");
    const data = await res.json();
    ideasText.textContent = data.text;
    ideasResult.classList.remove("hidden");
    setLoading(false, "Pronto.");
  }catch(err){
    setLoading(false, "Algo deu errado. Tente novamente.");
    console.error(err);
  }
});

genImageBtn.addEventListener("click", async () => {
  const { tema, tom, formato } = getFormValues();
  if(!tema){ formStatus.textContent = "Escreva o tema do post primeiro."; return; }

  setLoading(true, "Gerando imagem... isso pode levar alguns segundos.");
  emptyState.classList.add("hidden");

  try{
    const res = await fetch(`${API_BASE}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "image", tema, tom, formato })
    });
    if(!res.ok) throw new Error("Falha na geração de imagem.");
    const data = await res.json();
    generatedImage.src = `data:image/png;base64,${data.image}`;
    downloadBtn.href = `data:image/png;base64,${data.image}`;
    imageResult.classList.remove("hidden");
    setLoading(false, "Pronto.");
  }catch(err){
    setLoading(false, "Algo deu errado. Tente novamente.");
    console.error(err);
  }
});

copyBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(ideasText.textContent);
  copyBtn.textContent = "Copiado!";
  setTimeout(() => { copyBtn.textContent = "Copiar texto"; }, 1500);
});
