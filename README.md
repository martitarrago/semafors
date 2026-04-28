# SEMAFOR · Eina REP de Semàfors

Eina de validació de projectes de semaforització per al Responsable d'Espai Públic — Semàfors. Ajuntament de Barcelona.

## Desplegament a Vercel

1. Puja **tots els fitxers** d'aquesta carpeta a la **arrel** del repositori GitHub (no dins d'una subcarpeta).
2. A Vercel, el projecte ha de tenir aquesta configuració (s'auto-detecta):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
3. Fes redeploy. Hauria de funcionar.

## Estructura

```
/
├── package.json          ← dependencies i scripts
├── vite.config.js        ← config de Vite
├── index.html            ← punt d'entrada HTML (carrega Tailwind via CDN)
├── .gitignore
└── src/
    ├── main.jsx          ← arrencada de React
    ├── storage.js        ← polyfill perquè window.storage funcioni amb localStorage
    └── App.jsx           ← l'aplicació sencera
```

## Desenvolupament local (opcional)

```bash
npm install
npm run dev
```

Obre http://localhost:5173.

## Persistència

Les dades es desen al **localStorage del navegador**. Això vol dir:
- Són privades (només tu les veus).
- Es perden si esborres dades del navegador o canvies de dispositiu.
- Si vols compartir-ho entre dispositius, caldrà afegir un backend (per exemple Supabase, Firebase o un Postgres a Vercel).

## Pendents

- Confirmar valors *ask Jaume* (95 mm tubular, 20/10 Ω presa de terra)
- Llista d'operadors municipals habituals (BIMSA, BSAV, BSM…) per posar com a desplegable
- Nom actual de la Cap del Departament destinatària
- Plantilla .docx oficial per generar Word en lloc de text pla
- Avís sobre Tailwind CDN: en producció surt un missatge a la consola recomanant fer servir Tailwind compilat. Per a una eina interna no és problema. Si molesta, es pot configurar Tailwind com a dependència normal.
