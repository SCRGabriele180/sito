const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Cartella base (una sopra il progetto)
const FILE_DIR = path.resolve(__dirname, ".."); // C:\Users\gabri\Documents

// Cartelle principali da mostrare nella sidebar
const SIDEBAR_FOLDERS = ["Downloads", "Documents", "Desktop", "Pictures"];

// Configurazione Multer per upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, FILE_DIR),
  filename: (req, file, cb) => cb(null, file.originalname),
});
const upload = multer({ storage });

// Middleware per formattare URL
app.use(express.urlencoded({ extended: true }));

// Funzione helper per generare la sidebar
function sidebarHtml() {
  let html = `<div style="float:left; width:200px; padding:10px; border-right:1px solid #ccc;">`;
  html += "<h3>Cartelle</h3><ul>";
  SIDEBAR_FOLDERS.forEach(f => {
    html += `<li><a href="/folder/${encodeURIComponent(f)}">${f}</a></li>`;
  });
  html += "</ul></div>";
  return html;
}

// Pagina principale con lista file e upload
app.get("/", (req, res) => {
  const files = fs.readdirSync(FILE_DIR, { withFileTypes: true });
  let html = `<div style="margin-left:220px; padding:10px;">`;
  html += `<h1>File Manager</h1><ul>`;
  files.forEach(f => {
    const fullPath = path.join(FILE_DIR, f.name);
    if (f.isDirectory()) {
      html += `<li>[DIR] <a href="/folder/${encodeURIComponent(f.name)}">${f.name}</a></li>`;
    } else {
      html += `<li>[FILE] <a href="/download/${encodeURIComponent(f.name)}" download>${f.name}</a></li>`;
    }
  });
  html += `</ul>
    <form action="/upload" method="post" enctype="multipart/form-data">
      <input type="file" name="file"/>
      <button type="submit">Upload</button>
    </form>
  </div>`;
  res.send(sidebarHtml() + html);
});

// Scarica file
app.get("/download/:file", (req, res) => {
  const filePath = path.join(FILE_DIR, req.params.file);
  res.download(filePath);
});

// Naviga nelle cartelle
app.get("/folder/:name", (req, res) => {
  const folderPath = path.join(FILE_DIR, req.params.name);
  if (fs.existsSync(folderPath) && fs.lstatSync(folderPath).isDirectory()) {
    const files = fs.readdirSync(folderPath, { withFileTypes: true });
    let html = `<div style="margin-left:220px; padding:10px;"><h1>Folder: ${req.params.name}</h1><ul>`;
    files.forEach(f => {
      if (f.isDirectory()) {
        html += `<li>[DIR] ${f.name}</li>`;
      } else {
        html += `<li>[FILE] <a href="/download/${f.name}" download>${f.name}</a></li>`;
      }
    });
    html += `</ul><a href="/">← Indietro</a></div>`;
    res.send(sidebarHtml() + html);
  } else {
    res.send(sidebarHtml() + "Cartella non trovata");
  }
});

// Upload file
app.post("/upload", upload.single("file"), (req, res) => {
  res.redirect("/");
});

app.listen(PORT, () => console.log(`Server in ascolto su http://localhost:${PORT}`));
