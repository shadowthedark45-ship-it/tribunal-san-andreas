import { useState, useEffect, useMemo } from "react";

const DELAIS = { "Délit Majeur": 21, "Crime": 52, "Plainte": 61 };
const CATEGORIES = ["Délit Majeur", "Crime", "Plainte"];
const PROCS   = ["Onzo Malvin","Bonnie Beckett","Mike Silva","Logan Pierce","Peter Sutherland","Inconnu"];
const AVOCATS = ["Alexandra Bolton","Ilyes Williams","Xabi Etcheverry","Tim Wilson","Cristiano Veni","Aucun","Inconnu"];

const STATUTS = [
  { label:"🟠 À programmer – Dispos données",           color:"#c97a1e", fg:"#fff" },
  { label:"🔴 À programmer – Dispos non données (48h)", color:"#b03020", fg:"#fff" },
  { label:"🔵 En attente – Manque confirm proc/avocat", color:"#1f5f9a", fg:"#fff" },
  { label:"🟢 Affaire programmée",                      color:"#1a7a40", fg:"#fff" },
  { label:"⚪ Affaire reportée – À reprogrammer",       color:"#606060", fg:"#fff" },
  { label:"🔴 Affaire mandatée",                        color:"#7a2020", fg:"#fff" },
  { label:"🟣 Pas sur le Discord",                      color:"#6a3090", fg:"#fff" },
  { label:"⚫ Affaire archivée",                        color:"#1a1a1a", fg:"#888" },
];
const STATUT_MAP = Object.fromEntries(STATUTS.map(s=>[s.label,s]));

const DEFAULT_USERS = [
  { id:1, username:"admin", password:"admin123", role:"admin", nom:"Administrateur" },
  { id:2, username:"gmorrow", password:"azerty",  role:"juge",  nom:"Gaspar Morrow" },
];

const SAMPLE_AFFAIRES = [
  { id:1,  nom:"Salvaje VALDES",       numero:"Procès", dateContact:"2026-03-07", dateAudience:"2026-03-12T21:00", procureur:"Onzo Malvin",  avocat:"Alexandra Bolton", categorie:"Plainte",      notes:"N/A",                   statut:"🟢 Affaire programmée",                      assignedTo:"" },
  { id:2,  nom:"Sami KASIMI",          numero:"1494",   dateContact:"2026-03-09", dateAudience:"2026-03-12T21:20", procureur:"Onzo Malvin",  avocat:"Alexandra Bolton", categorie:"Crime",        notes:"N/A",                   statut:"🟢 Affaire programmée",                      assignedTo:"" },
  { id:3,  nom:"Izan VILLAGOMEZ",      numero:"1493",   dateContact:"2026-03-09", dateAudience:"2026-03-13T20:00", procureur:"Onzo Malvin",  avocat:"Aucun",            categorie:"Délit Majeur", notes:"N/A",                   statut:"🟢 Affaire programmée",                      assignedTo:"" },
  { id:4,  nom:"Javier FUENTES",       numero:"1491",   dateContact:"2026-03-09", dateAudience:"2026-03-13T20:15", procureur:"Onzo Malvin",  avocat:"Aucun",            categorie:"Délit Majeur", notes:"N/A",                   statut:"🟢 Affaire programmée",                      assignedTo:"" },
  { id:5,  nom:"Javier DELGADO",       numero:"1445",   dateContact:"2026-03-02", dateAudience:"2026-03-15T22:00", procureur:"Onzo Malvin",  avocat:"Ilyes Wiliams",    categorie:"Délit Majeur", notes:"N/A",                   statut:"🟢 Affaire programmée",                      assignedTo:"" },
  { id:6,  nom:"Emilio LAZARO",        numero:"1410",   dateContact:"2026-02-24", dateAudience:"2026-03-12T20:15", procureur:"Onzo Malvin",  avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Morrow",       statut:"🟢 Affaire programmée",                      assignedTo:"" },
  { id:7,  nom:"Albrecht HÜTLLER",     numero:"1414",   dateContact:"2026-02-25", dateAudience:"2026-03-12T20:45", procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Morrow",       statut:"🟢 Affaire programmée",                      assignedTo:"" },
  { id:8,  nom:"Ayden DAMAS",          numero:"1210",   dateContact:"2026-01-16", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Crime",        notes:"Affaire prescrite",     statut:"⚫ Affaire archivée",                         assignedTo:"" },
  { id:9,  nom:"Sancho VASQUEZ",       numero:"1393",   dateContact:"2026-02-21", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Garcia",       statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:10, nom:"Amine ELFELLAH",       numero:"1405",   dateContact:"2026-02-23", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Morrow",       statut:"🔴 Affaire mandatée",                        assignedTo:"" },
  { id:11, nom:"Rexhaj ISMET",         numero:"1406",   dateContact:"2026-02-24", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Morrow",       statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:12, nom:"Viktor NEBELREICH",    numero:"1413",   dateContact:"2026-02-25", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Crime",        notes:"Individu décédé",       statut:"⚫ Affaire archivée",                         assignedTo:"" },
  { id:13, nom:"Caleb DUGGAN",         numero:"1433",   dateContact:"2026-02-28", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Garcia",       statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:14, nom:"Gédéon DUGGAN",        numero:"1434",   dateContact:"2026-02-28", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Garcia",       statut:"🔴 Affaire mandatée",                        assignedTo:"" },
  { id:15, nom:"Marko VOSTOKI",        numero:"1441",   dateContact:"2026-03-02", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Garcia",       statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:16, nom:"Jimmy TROSTON",        numero:"1444",   dateContact:"2026-03-02", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Garcia",       statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:17, nom:"Jean-Claude BRIOCHE",  numero:"1447",   dateContact:"2026-03-02", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Garcia",       statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:18, nom:"Piki DOS SANTOS",      numero:"1450",   dateContact:"2026-03-03", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Géré par Garcia",       statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:19, nom:"Artem NIKOLAÏEVITCH",  numero:"1470",   dateContact:"2026-03-10", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"À programmer",          statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:20, nom:"Prosper BROSQUET",     numero:"1479",   dateContact:"Non contacté",dateAudience:"Inconnue",        procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"À gérer côté staff",    statut:"🟣 Pas sur le Discord",                      assignedTo:"" },
  { id:21, nom:"Jesus RODRIGUEZ",      numero:"1492",   dateContact:"2026-03-09", dateAudience:"Inconnue",         procureur:"Onzo Malvin",  avocat:"Aucun",            categorie:"Délit Majeur", notes:"Inculpé le 11/03/2026", statut:"⚫ Affaire archivée",                         assignedTo:"" },
  { id:22, nom:"Kai SATORI",           numero:"1495",   dateContact:"2026-03-09", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Mandat le 13/03/26",    statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:23, nom:"Salvador MORALES",     numero:"1496",   dateContact:"2026-03-10", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Mandat émis le 12/03",  statut:"🔴 Affaire mandatée",                        assignedTo:"" },
  { id:24, nom:"Kaiyah SATORI",        numero:"1497",   dateContact:"2026-03-10", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"À programmer",          statut:"🟠 À programmer – Dispos données",           assignedTo:"" },
  { id:25, nom:"Aray MADRAZO",         numero:"1498",   dateContact:"2026-03-10", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"Mandat émis le 12/03",  statut:"🔴 Affaire mandatée",                        assignedTo:"" },
  { id:26, nom:"Dimitri POPOV",        numero:"1506",   dateContact:"2026-03-11", dateAudience:"Inconnue",         procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Crime",        notes:"Mandat le 13/03/26",    statut:"🔴 À programmer – Dispos non données (48h)", assignedTo:"" },
  { id:27, nom:"Zerdo KALA",           numero:"1508",   dateContact:"Non contacté",dateAudience:"Inconnue",        procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"À gérer côté staff",    statut:"🔵 En attente – Manque confirm proc/avocat", assignedTo:"" },
  { id:28, nom:"Milan VOSTOK",         numero:"1509",   dateContact:"Non contacté",dateAudience:"Inconnue",        procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Délit Majeur", notes:"À gérer côté staff",    statut:"🔴 À programmer – Dispos non données (48h)", assignedTo:"" },
  { id:29, nom:"Howard MAXWELL",       numero:"Procès", dateContact:"Non contacté",dateAudience:"Inconnue",        procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Plainte",      notes:"À gérer côté staff",    statut:"🟣 Pas sur le Discord",                      assignedTo:"" },
  { id:30, nom:"Mairie Los Santos",    numero:"Procès", dateContact:"Non contacté",dateAudience:"Inconnue",        procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Plainte",      notes:"",                      statut:"🟣 Pas sur le Discord",                      assignedTo:"" },
  { id:31, nom:"Curtis DAMMERON",      numero:"Procès", dateContact:"Non contacté",dateAudience:"Inconnue",        procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Plainte",      notes:"",                      statut:"🟣 Pas sur le Discord",                      assignedTo:"" },
  { id:32, nom:"Zack CARTER",          numero:"Procès", dateContact:"Non contacté",dateAudience:"Inconnue",        procureur:"Inconnu",      avocat:"Inconnu",          categorie:"Plainte",      notes:"",                      statut:"⚫ Affaire archivée",                         assignedTo:"" },
];

function calcPrescription(dc, cat) {
  if (!dc) return "";
  if (dc === "Non contacté") return "Non défini";
  if (!cat || !DELAIS[cat]) return "";
  const d = new Date(dc); if (isNaN(d.getTime())) return "";
  d.setDate(d.getDate() + DELAIS[cat]);
  return d.toISOString().split("T")[0];
}
function daysUntil(s) { if (!s || s === "Non défini") return null; return Math.ceil((new Date(s) - new Date()) / 86400000); }
function fmtDate(s) { if (!s || s === "Non contacté" || s === "Non défini" || s === "Inconnue") return s || ""; const d = new Date(s); return isNaN(d.getTime()) ? s : d.toLocaleDateString("fr-FR"); }
function fmtDT(s) { if (!s || s === "Inconnue") return "—"; const d = new Date(s); return isNaN(d.getTime()) ? s : d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}); }
function today() { return new Date().toISOString().split("T")[0]; }
function in7d(da) { if (!da || da === "Inconnue") return false; const d = new Date(da), n = new Date(), i = new Date(); i.setDate(i.getDate()+7); return d >= n && d <= i; }
function load(k,fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } }
function save(k,v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

const BG="#06090f", BG2="#0b1220", BG3="#101828";
const BORDER="#1c2a3a", BORDER2="#243040";
const GOLD="#c9a84c", TEXTDIM="#5a7080", TEXTMUTE="#2a4050";
const TEXT="#cdd6e0";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:${BG};color:${TEXT};font-family:'Libre Baskerville',Georgia,serif;}
  ::-webkit-scrollbar{width:6px;height:6px;}
  ::-webkit-scrollbar-track{background:${BG};}
  ::-webkit-scrollbar-thumb{background:${BORDER2};border-radius:3px;}
  select option{background:${BG2};color:${TEXT};}
`;

function badge(s) {
  const st = STATUT_MAP[s] || {color:"#222",fg:"#777"};
  return {display:"inline-block",padding:"2px 7px",borderRadius:2,background:st.color,color:st.fg,fontSize:9,fontWeight:700,letterSpacing:0.3,whiteSpace:"nowrap"};
}

const inp = {background:BG2,border:`1px solid ${BORDER}`,borderRadius:3,padding:"7px 11px",color:TEXT,fontSize:12,outline:"none",fontFamily:"inherit",width:"100%",boxSizing:"border-box"};
const sel = {background:BG2,border:`1px solid ${BORDER}`,borderRadius:3,padding:"7px 9px",color:TEXT,fontSize:11,outline:"none",cursor:"pointer",fontFamily:"inherit"};
const btnP = {background:GOLD,border:"none",borderRadius:3,padding:"7px 16px",color:BG,fontSize:11,cursor:"pointer",fontWeight:700,fontFamily:"'Cinzel',serif",letterSpacing:1};
const btnS = {background:"transparent",border:`1px solid ${BORDER}`,borderRadius:3,padding:"6px 12px",color:TEXTDIM,fontSize:11,cursor:"pointer"};
const btnI = {background:"transparent",border:`1px solid ${BORDER}`,borderRadius:3,padding:"3px 7px",color:TEXTDIM,fontSize:11,cursor:"pointer"};
const btnD = {background:"transparent",border:"1px solid #4a1515",borderRadius:3,padding:"3px 7px",color:"#b04040",fontSize:11,cursor:"pointer"};
const th = (a) => ({padding:"9px 11px",textAlign:"left",background:BG2,color:a?GOLD:TEXTDIM,fontWeight:"normal",fontSize:10,letterSpacing:2,textTransform:"uppercase",borderBottom:`1px solid ${BORDER}`,whiteSpace:"nowrap",cursor:"pointer",userSelect:"none",fontFamily:"'Cinzel',serif"});
const td = {padding:"8px 11px",borderBottom:`1px solid rgba(28,42,58,0.6)`,verticalAlign:"middle",color:TEXT};

function Modal({ affaire, onSave, onClose }) {
  const empty = {nom:"",numero:"",dateContact:"",dateAudience:"Inconnue",procureur:"Inconnu",avocat:"Inconnu",categorie:"Délit Majeur",notes:"",statut:STATUTS[0].label,assignedTo:""};
  const [f, setF] = useState(affaire ? {...affaire} : empty);
  const presc = calcPrescription(f.dateContact, f.categorie);
  const set = (k,v) => setF(x=>({...x,[k]:v}));
  const lbl = {display:"block",fontSize:9,color:TEXTDIM,letterSpacing:2,textTransform:"uppercase",marginBottom:4,marginTop:12};
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(6px)"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:BG2,border:`1px solid ${BORDER2}`,borderRadius:8,padding:"26px",width:540,maxHeight:"88vh",overflowY:"auto",boxShadow:"0 30px 80px rgba(0,0,0,0.8)"}}>
        <div style={{fontFamily:"'Cinzel',serif",fontSize:14,color:GOLD,letterSpacing:2,marginBottom:18,textTransform:"uppercase"}}>{affaire?"✏️ Modifier":"➕ Nouvelle affaire"}</div>
        <label style={lbl}>Nom du prévenu</label>
        <input style={inp} value={f.nom} onChange={e=>set("nom",e.target.value)} placeholder="NOM Prénom" />
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div><label style={lbl}>N° Affaire</label><input style={inp} value={f.numero} onChange={e=>set("numero",e.target.value)} /></div>
          <div><label style={lbl}>Catégorie</label><select style={{...inp,cursor:"pointer"}} value={f.categorie} onChange={e=>set("categorie",e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div><label style={lbl}>Date de contact</label><input style={inp} type="date" value={f.dateContact} onChange={e=>set("dateContact",e.target.value)} /></div>
          <div><label style={lbl}>Date d'audience</label><input style={inp} type="datetime-local" value={f.dateAudience&&f.dateAudience!=="Inconnue"?f.dateAudience:""} onChange={e=>set("dateAudience",e.target.value||"Inconnue")} /></div>
        </div>
        <label style={lbl}>Délai de prescription (calculé)</label>
        <input style={{...inp,background:BG,color:presc==="Non défini"?TEXTDIM:"#7ec8ff",fontWeight:700}} value={fmtDate(presc)||"—"} readOnly />
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div><label style={lbl}>Procureur</label><select style={{...inp,cursor:"pointer"}} value={f.procureur} onChange={e=>set("procureur",e.target.value)}>{PROCS.map(p=><option key={p}>{p}</option>)}</select></div>
          <div><label style={lbl}>Avocat</label><select style={{...inp,cursor:"pointer"}} value={f.avocat} onChange={e=>set("avocat",e.target.value)}>{AVOCATS.map(a=><option key={a}>{a}</option>)}</select></div>
        </div>
        <label style={lbl}>Statut</label>
        <select style={{...inp,cursor:"pointer"}} value={f.statut} onChange={e=>set("statut",e.target.value)}>{STATUTS.map(s=><option key={s.label} value={s.label}>{s.label}</option>)}</select>
        <label style={lbl}>Notes</label>
        <textarea style={{...inp,resize:"vertical",minHeight:68}} value={f.notes} onChange={e=>set("notes",e.target.value)} />
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:20}}>
          <button style={btnS} onClick={onClose}>Annuler</button>
          <button style={btnP} onClick={()=>onSave({...f,derniereMAJ:today()})}>{affaire?"Enregistrer":"Ajouter"}</button>
        </div>
      </div>
    </div>
  );
}

function AffairesPage({ affaires, setAffaires, user }) {
  const [search,setSearch]=useState(""); const [fS,setFS]=useState("Tous"); const [fC,setFC]=useState("Toutes"); const [fP,setFP]=useState("Tous");
  const [modal,setModal]=useState(null); const [sc,setSC]=useState("id"); const [sa,setSA]=useState(true);

  const pAlerts=affaires.filter(a=>{const d=daysUntil(calcPrescription(a.dateContact,a.categorie));return d!==null&&d<=2&&d>=0;});
  const aAlerts=affaires.filter(a=>in7d(a.dateAudience));

  const filtered=useMemo(()=>{
    let l=[...affaires].filter(a=>a.statut!=="⚫ Affaire archivée");
    if(search) l=l.filter(a=>`${a.nom} ${a.numero} ${a.procureur} ${a.avocat}`.toLowerCase().includes(search.toLowerCase()));
    if(fS!=="Tous") l=l.filter(a=>a.statut===fS);
    if(fC!=="Toutes") l=l.filter(a=>a.categorie===fC);
    if(fP!=="Tous") l=l.filter(a=>a.procureur===fP);
    l.sort((a,b)=>{let va=a[sc]??"",vb=b[sc]??"";if(typeof va==="string"){va=va.toLowerCase();vb=vb.toLowerCase();}return sa?(va>vb?1:-1):(va<vb?1:-1);});
    return l;
  },[affaires,search,fS,fC,fP,sc,sa]);

  function sort(col){if(sc===col)setSA(x=>!x);else{setSC(col);setSA(true);}}
  function save2(form){if(modal==="new"){const id=Math.max(0,...affaires.map(a=>a.id))+1;setAffaires(l=>[...l,{...form,id}]);}else setAffaires(l=>l.map(a=>a.id===form.id?form:a));setModal(null);}
  function del(id){if(confirm("Supprimer ?"))setAffaires(l=>l.filter(a=>a.id!==id));}
  function assign(a){setAffaires(l=>l.map(x=>x.id===a.id?{...x,assignedTo:x.assignedTo===user.nom?"":user.nom,derniereMAJ:today()}:x));}

  return <div>
    {pAlerts.length>0&&<div style={{background:"rgba(192,48,48,0.15)",border:"1px solid rgba(192,48,48,0.35)",borderRadius:4,padding:"9px 14px",marginBottom:12,fontSize:12,color:"#ff7070",display:"flex",alignItems:"center",gap:8}}>⚠️ <strong>{pAlerts.length} prescription(s) &lt;48h :</strong> {pAlerts.map(a=>a.nom).join(", ")}</div>}
    {aAlerts.length>0&&<div style={{background:"rgba(201,168,76,0.1)",border:"1px solid rgba(201,168,76,0.3)",borderRadius:4,padding:"9px 14px",marginBottom:12,fontSize:12,color:GOLD,display:"flex",alignItems:"center",gap:8}}>📅 <strong>{aAlerts.length} audience(s) dans 7 jours :</strong> {aAlerts.map(a=>`${a.nom} (${fmtDT(a.dateAudience)})`).join(" · ")}</div>}
    <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
      <input style={{...inp,width:190}} placeholder="🔍 Rechercher..." value={search} onChange={e=>setSearch(e.target.value)} />
      <select style={sel} value={fS} onChange={e=>setFS(e.target.value)}><option value="Tous">Tous statuts</option>{STATUTS.filter(s=>s.label!=="⚫ Affaire archivée").map(s=><option key={s.label} value={s.label}>{s.label}</option>)}</select>
      <select style={sel} value={fC} onChange={e=>setFC(e.target.value)}><option value="Toutes">Toutes catégories</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
      <select style={sel} value={fP} onChange={e=>setFP(e.target.value)}><option value="Tous">Tous procureurs</option>{PROCS.filter(p=>p!=="Inconnu").map(p=><option key={p}>{p}</option>)}</select>
      {user.role==="admin"&&<button style={{...btnP,marginLeft:"auto"}} onClick={()=>setModal("new")}>+ Nouvelle affaire</button>}
    </div>
    <div style={{background:"rgba(11,18,32,0.9)",border:`1px solid ${BORDER}`,borderRadius:6,overflow:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
        <thead><tr>
          {[["id","#"],["nom","Nom"],["numero","N°"],["dateContact","Contact"],["dateAudience","Audience"],["procureur","Procureur"],["avocat","Avocat"],["categorie","Catégorie"],["_p","Prescription"],["statut","Statut"],["notes","Notes"],[null,""]].map(([col,h])=>(
            <th key={h} style={th(sc===col)} onClick={()=>col&&sort(col)}>{h}{sc===col?(sa?" ▲":" ▼"):""}</th>
          ))}
        </tr></thead>
        <tbody>{filtered.map((a,i)=>{
          const presc=calcPrescription(a.dateContact,a.categorie);
          const days=daysUntil(presc);
          const pAlert=days!==null&&days<=2&&days>=0;
          const aAlert=in7d(a.dateAudience);
          return <tr key={a.id} style={{background:aAlert?"rgba(201,168,76,0.04)":i%2===0?"transparent":"rgba(11,18,32,0.5)"}}>
            <td style={{...td,color:TEXTMUTE,fontSize:10}}>{a.id}</td>
            <td style={{...td,fontWeight:700}}>{a.nom}</td>
            <td style={{...td,fontFamily:"monospace",color:"#7a9bc4",fontSize:11}}>{a.numero}</td>
            <td style={td}>{fmtDate(a.dateContact)}</td>
            <td style={{...td,color:aAlert?GOLD:TEXT,fontWeight:aAlert?700:"normal"}}>{fmtDT(a.dateAudience)}</td>
            <td style={td}>{a.procureur}</td>
            <td style={td}>{a.avocat}</td>
            <td style={td}>{a.categorie}</td>
            <td style={{...td,color:pAlert?"#ff5555":presc==="Non défini"?TEXTMUTE:"#7ec8ff",fontWeight:pAlert?700:"normal"}}>{pAlert?"⚠️ ":""}{fmtDate(presc)}</td>
            <td style={td}><span style={badge(a.statut)}>{a.statut}</span></td>
            <td style={{...td,color:TEXTDIM,fontSize:10,maxWidth:130,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.notes}</td>
            <td style={{...td,whiteSpace:"nowrap"}}><div style={{display:"flex",gap:4}}>
              <button style={btnI} onClick={()=>setModal(a)}>✏️</button>
              <button style={{...btnI,color:a.assignedTo===user.nom?"#7eff9a":TEXTDIM,border:`1px solid ${a.assignedTo===user.nom?"#2a6a3a":BORDER}`,fontSize:10,padding:"3px 6px"}} onClick={()=>assign(a)}>{a.assignedTo?`👤 ${a.assignedTo}`:"👤"}</button>
              {user.role==="admin"&&<button style={btnD} onClick={()=>del(a.id)}>🗑️</button>}
            </div></td>
          </tr>;
        })}</tbody>
      </table>
      {filtered.length===0&&<div style={{textAlign:"center",padding:40,color:TEXTMUTE}}>Aucune affaire</div>}
    </div>
    <div style={{fontSize:10,color:TEXTMUTE,marginTop:7,textAlign:"right"}}>{filtered.length} affaire(s) active(s)</div>
    {modal&&<Modal affaire={modal==="new"?null:modal} onSave={save2} onClose={()=>setModal(null)} />}
  </div>;
}

function AgendaPage({ affaires }) {
  const sorted=useMemo(()=>affaires.filter(a=>a.dateAudience&&a.dateAudience!=="Inconnue").map(a=>({...a,_d:new Date(a.dateAudience)})).filter(a=>!isNaN(a._d)).sort((a,b)=>a._d-b._d),[affaires]);
  const future=sorted.filter(a=>a._d>=new Date()); const past=sorted.filter(a=>a._d<new Date());
  function Sec({title,list}){
    if(!list.length) return null;
    return <div style={{marginBottom:24}}>
      <div style={{fontFamily:"'Cinzel',serif",fontSize:10,color:TEXTDIM,letterSpacing:3,textTransform:"uppercase",marginBottom:12,paddingBottom:7,borderBottom:`1px solid ${BORDER}`}}>{title}</div>
      {list.map(a=>{const soon=in7d(a.dateAudience);return <div key={a.id} style={{background:"rgba(11,18,32,0.8)",border:`1px solid ${soon?"rgba(201,168,76,0.3)":BORDER}`,borderRadius:6,padding:"12px 16px",marginBottom:8,display:"flex",alignItems:"center",gap:14}}>
        <div style={{minWidth:140,fontSize:12,color:GOLD,fontFamily:"'Cinzel',serif"}}>{fmtDT(a.dateAudience)}</div>
        <div style={{flex:1}}>
          <div style={{fontSize:13,color:TEXT}}>{a.nom} <span style={{color:TEXTMUTE,fontSize:10}}>— {a.numero}</span></div>
          <div style={{fontSize:10,color:TEXTMUTE,marginTop:3}}>{a.categorie} · {a.procureur} · {a.avocat}</div>
        </div>
        <span style={badge(a.statut)}>{a.statut}</span>
        {soon&&<span style={{fontSize:9,color:GOLD,whiteSpace:"nowrap"}}>⚡ Bientôt</span>}
      </div>;})}
    </div>;
  }
  return <div><Sec title="📅 PROCHAINES AUDIENCES" list={future} /><Sec title="⏮ AUDIENCES PASSÉES" list={past} />{sorted.length===0&&<div style={{textAlign:"center",padding:60,color:TEXTMUTE}}>Aucune date d'audience renseignée</div>}</div>;
}

function ArchivesPage({ affaires, setAffaires, user }) {
  const archived=affaires.filter(a=>a.statut==="⚫ Affaire archivée");
  function restore(a){setAffaires(l=>l.map(x=>x.id===a.id?{...x,statut:STATUTS[0].label,derniereMAJ:today()}:x));}
  function archiveExpired(){
    const now=new Date(); now.setHours(0,0,0,0); let count=0;
    setAffaires(l=>l.map(a=>{
      const p=calcPrescription(a.dateContact,a.categorie);
      if(p&&p!=="Non défini"&&new Date(p)<now&&a.statut!=="⚫ Affaire archivée"){count++;return{...a,statut:"⚫ Affaire archivée",derniereMAJ:today()};}
      return a;
    }));
    setTimeout(()=>alert(count?`${count} affaire(s) archivée(s) !`:"Aucune prescription expirée."),100);
  }
  return <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
      <div style={{fontSize:11,color:TEXTDIM}}>{archived.length} affaire(s) archivée(s)</div>
      {user.role==="admin"&&<button style={btnP} onClick={archiveExpired}>📦 Archiver les prescriptions expirées</button>}
    </div>
    <div style={{background:"rgba(11,18,32,0.9)",border:`1px solid ${BORDER}`,borderRadius:6,overflow:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
        <thead><tr>{["Nom","N°","Date contact","Procureur","Avocat","Catégorie","Prescription","Notes",""].map(h=><th key={h} style={th(false)}>{h}</th>)}</tr></thead>
        <tbody>{archived.map((a,i)=>{
          const presc=calcPrescription(a.dateContact,a.categorie);
          return <tr key={a.id} style={{background:i%2===0?"transparent":"rgba(11,18,32,0.5)"}}>
            <td style={{...td,fontWeight:700}}>{a.nom}</td>
            <td style={{...td,fontFamily:"monospace",color:"#7a9bc4",fontSize:11}}>{a.numero}</td>
            <td style={td}>{fmtDate(a.dateContact)}</td>
            <td style={td}>{a.procureur}</td>
            <td style={td}>{a.avocat}</td>
            <td style={td}>{a.categorie}</td>
            <td style={{...td,color:TEXTMUTE}}>{fmtDate(presc)}</td>
            <td style={{...td,color:TEXTDIM,fontSize:10}}>{a.notes}</td>
            <td style={td}>{user.role==="admin"&&<button style={btnI} onClick={()=>restore(a)} title="Restaurer">↩️</button>}</td>
          </tr>;
        })}</tbody>
      </table>
      {archived.length===0&&<div style={{textAlign:"center",padding:40,color:TEXTMUTE}}>Aucune affaire archivée</div>}
    </div>
  </div>;
}

function StatsPage({ affaires }) {
  const total=affaires.length;
  const prog=affaires.filter(a=>a.statut==="🟢 Affaire programmée").length;
  const pImm=affaires.filter(a=>{const d=daysUntil(calcPrescription(a.dateContact,a.categorie));return d!==null&&d<=2&&d>=0;}).length;
  const a7=affaires.filter(a=>in7d(a.dateAudience)).length;
  function Bar({label,n,color,w=200}){const pct=total?Math.round(n/total*100):0;return<div style={{display:"flex",alignItems:"center",gap:10,marginBottom:7}}><div style={{width:w,fontSize:11,color:TEXTDIM,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{label}</div><div style={{flex:1,height:8,background:BG2,borderRadius:4,overflow:"hidden"}}><div style={{height:"100%",width:`${Math.max(pct,0)}%`,background:color,borderRadius:4}} /></div><div style={{width:40,textAlign:"right",fontSize:11,color:GOLD,fontWeight:700,fontFamily:"'Cinzel',serif"}}>{n}</div><div style={{width:38,textAlign:"right",fontSize:10,color:TEXTMUTE}}>{pct}%</div></div>;}
  const secTitle={fontFamily:"'Cinzel',serif",fontSize:10,color:TEXTDIM,letterSpacing:3,textTransform:"uppercase",marginBottom:12,paddingBottom:7,borderBottom:`1px solid ${BORDER}`};
  return <div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14,marginBottom:20}}>
      {[["#7a9bc4",total,"Affaires totales"],["#1a7a40",prog,"Programmées"],["#c03030",pImm,"Prescriptions <48h"],["#c9a84c",a7,"Audiences 7j"]].map(([c,n,l])=>{
        const [r,g,b]=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
        return <div key={l} style={{background:`rgba(${r},${g},${b},0.07)`,border:`1px solid rgba(${r},${g},${b},0.2)`,borderRadius:6,padding:"16px 18px",textAlign:"center"}}>
          <div style={{fontSize:34,fontWeight:700,color:c,fontFamily:"'Cinzel',serif",lineHeight:1}}>{n}</div>
          <div style={{fontSize:9,color:TEXTDIM,letterSpacing:2,textTransform:"uppercase",marginTop:6}}>{l}</div>
        </div>;
      })}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
      <div>
        <div style={{marginBottom:24}}><div style={secTitle}>Par statut</div>{STATUTS.map(s=><Bar key={s.label} label={s.label} n={affaires.filter(a=>a.statut===s.label).length} color={s.color} w={220} />)}</div>
        <div style={{marginBottom:24}}><div style={secTitle}>Par catégorie</div>{[["Délit Majeur","#c97a1e"],["Crime","#b03020"],["Plainte","#1f5f9a"]].map(([c,col])=><Bar key={c} label={c} n={affaires.filter(a=>a.categorie===c).length} color={col} w={120} />)}</div>
      </div>
      <div>
        <div style={{marginBottom:24}}><div style={secTitle}>Par procureur</div>{PROCS.filter(p=>p!=="Inconnu").map(p=><Bar key={p} label={p} n={affaires.filter(a=>a.procureur===p).length} color="#1e3a5a" w={160} />)}</div>
        <div style={{marginBottom:24}}><div style={secTitle}>Par avocat</div>{AVOCATS.filter(a=>a!=="Inconnu"&&a!=="Aucun").map(a=><Bar key={a} label={a} n={affaires.filter(x=>x.avocat===a).length} color="#2a1a4a" w={160} />)}</div>
      </div>
    </div>
  </div>;
}

function UsersPage({ users, setUsers }) {
  const [modal,setModal]=useState(false);
  const [f,setF]=useState({username:"",password:"",role:"juge",nom:""});
  const lbl={display:"block",fontSize:9,color:TEXTDIM,letterSpacing:2,textTransform:"uppercase",marginBottom:4,marginTop:12};
  function add(){const id=Math.max(0,...users.map(u=>u.id))+1;setUsers(l=>[...l,{...f,id}]);setF({username:"",password:"",role:"juge",nom:""});setModal(false);}
  return <div>
    <div style={{marginBottom:14}}><button style={btnP} onClick={()=>setModal(true)}>+ Ajouter</button></div>
    <div style={{background:"rgba(11,18,32,0.9)",border:`1px solid ${BORDER}`,borderRadius:6,overflow:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
        <thead><tr>{["ID","Nom","Identifiant","Rôle",""].map(h=><th key={h} style={th(false)}>{h}</th>)}</tr></thead>
        <tbody>{users.map(u=><tr key={u.id}>
          <td style={{...td,color:TEXTMUTE,fontSize:10}}>{u.id}</td>
          <td style={{...td,fontWeight:700}}>{u.nom}</td>
          <td style={{...td,fontFamily:"monospace",color:"#7a9bc4"}}>{u.username}</td>
          <td style={td}><span style={{display:"inline-block",padding:"2px 7px",borderRadius:2,background:u.role==="admin"?"#6a3090":"#1e3a5a",color:"#fff",fontSize:9,fontWeight:700}}>{u.role}</span></td>
          <td style={td}>{u.id!==1&&<button style={btnD} onClick={()=>setUsers(l=>l.filter(x=>x.id!==u.id))}>🗑️</button>}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {modal&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(6px)"}} onClick={e=>e.target===e.currentTarget&&setModal(false)}>
      <div style={{background:BG2,border:`1px solid ${BORDER2}`,borderRadius:8,padding:"26px",width:360,boxShadow:"0 30px 80px rgba(0,0,0,0.8)"}}>
        <div style={{fontFamily:"'Cinzel',serif",fontSize:14,color:GOLD,letterSpacing:2,marginBottom:18,textTransform:"uppercase"}}>Nouvel utilisateur</div>
        <label style={lbl}>Nom affiché</label><input style={inp} value={f.nom} onChange={e=>setF(x=>({...x,nom:e.target.value}))} />
        <label style={lbl}>Identifiant</label><input style={inp} value={f.username} onChange={e=>setF(x=>({...x,username:e.target.value}))} />
        <label style={lbl}>Mot de passe</label><input style={inp} type="password" value={f.password} onChange={e=>setF(x=>({...x,password:e.target.value}))} />
        <label style={lbl}>Rôle</label>
        <select style={{...inp,cursor:"pointer"}} value={f.role} onChange={e=>setF(x=>({...x,role:e.target.value}))}><option value="admin">Admin</option><option value="juge">Juge</option></select>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:20}}><button style={btnS} onClick={()=>setModal(false)}>Annuler</button><button style={btnP} onClick={add}>Créer</button></div>
      </div>
    </div>}
  </div>;
}

function Login({ users, onLogin }) {
  const [u,setU]=useState(""); const [p,setP]=useState(""); const [err,setErr]=useState("");
  const lbl={display:"block",fontSize:9,color:TEXTDIM,letterSpacing:2,textTransform:"uppercase",marginBottom:4,marginTop:12};
  function login(){const found=users.find(x=>x.username===u&&x.password===p);if(found)onLogin(found);else setErr("Identifiant ou mot de passe incorrect");}
  return <div style={{minHeight:"100vh",width:"100vw",background:BG,display:"flex",alignItems:"center",justifyContent:"center"}}>
    <div style={{background:BG2,border:`1px solid ${BORDER}`,borderRadius:10,padding:"40px 36px",width:340,boxShadow:"0 30px 80px rgba(0,0,0,0.8)"}}>
      <div style={{fontSize:42,textAlign:"center",marginBottom:12}}>⚖️</div>
      <div style={{fontFamily:"'Cinzel',serif",fontSize:12,letterSpacing:4,color:GOLD,textAlign:"center",textTransform:"uppercase",marginBottom:3}}>Système Judiciaire</div>
      <div style={{fontFamily:"'Cinzel',serif",fontSize:10,letterSpacing:3,color:TEXTMUTE,textAlign:"center",textTransform:"uppercase",marginBottom:28}}>de San Andreas</div>
      {err&&<div style={{background:"rgba(192,48,48,0.15)",border:"1px solid rgba(192,48,48,0.3)",borderRadius:3,padding:"7px 11px",color:"#ff7070",fontSize:11,marginBottom:12,textAlign:"center"}}>{err}</div>}
      <label style={lbl}>Identifiant</label>
      <input style={inp} value={u} onChange={e=>{setU(e.target.value);setErr("");}} onKeyDown={e=>e.key==="Enter"&&login()} placeholder="votre identifiant" />
      <label style={lbl}>Mot de passe</label>
      <input style={inp} type="password" value={p} onChange={e=>{setP(e.target.value);setErr("");}} onKeyDown={e=>e.key==="Enter"&&login()} placeholder="••••••••" />
      <button style={{...btnP,width:"100%",marginTop:20,padding:"10px"}} onClick={login}>Se connecter</button>
    </div>
  </div>;
}

export default function App() {
  const [users,setUsers]=useState(()=>load("tribunal_users",DEFAULT_USERS));
  const [affaires,setAffaires]=useState(()=>load("tribunal_affaires",SAMPLE_AFFAIRES));
  const [user,setUser]=useState(()=>load("tribunal_session",null));
  const [page,setPage]=useState("affaires");

  useEffect(()=>save("tribunal_users",users),[users]);
  useEffect(()=>save("tribunal_affaires",affaires),[affaires]);
  useEffect(()=>save("tribunal_session",user),[user]);

  function setAff(fn){setAffaires(prev=>{const next=typeof fn==="function"?fn(prev):fn;save("tribunal_affaires",next);return next;});}

  if(!user) return <><style>{CSS}</style><Login users={users} onLogin={setUser} /></>;

  const NAV=[{id:"affaires",icon:"📋",label:"Affaires"},{id:"agenda",icon:"📅",label:"Agenda"},{id:"archives",icon:"📦",label:"Archives"},{id:"stats",icon:"📊",label:"Statistiques"},...(user.role==="admin"?[{id:"users",icon:"👥",label:"Utilisateurs"}]:[])];
  const TITLES={affaires:"Suivi des affaires",agenda:"Agenda",archives:"Archives",stats:"Statistiques",users:"Utilisateurs"};

  const navItem=(a)=>({display:"flex",alignItems:"center",gap:10,padding:"10px 18px",cursor:"pointer",fontSize:12,color:a?GOLD:TEXTDIM,background:a?"rgba(201,168,76,0.08)":"transparent",borderLeft:`2px solid ${a?GOLD:"transparent"}`,transition:"all 0.15s",letterSpacing:0.5,fontFamily:"'Cinzel',serif"});

  return <>
    <style>{CSS}</style>
    <div style={{display:"flex",height:"100vh",width:"100vw",overflow:"hidden",background:BG}}>
      <div style={{width:210,minWidth:210,background:`linear-gradient(180deg,${BG2} 0%,${BG} 100%)`,borderRight:`1px solid ${BORDER}`,display:"flex",flexDirection:"column"}}>
        <div style={{padding:"24px 18px 18px",borderBottom:`1px solid ${BORDER}`}}>
          <div style={{fontSize:32,textAlign:"center",marginBottom:10}}>⚖️</div>
          <div style={{fontFamily:"'Cinzel',serif",fontSize:10,letterSpacing:3,color:GOLD,textAlign:"center",textTransform:"uppercase"}}>San Andreas</div>
          <div style={{fontFamily:"'Cinzel',serif",fontSize:9,letterSpacing:2,color:TEXTMUTE,textAlign:"center",textTransform:"uppercase",marginTop:3}}>Système Judiciaire</div>
          <div style={{height:1,background:BORDER,margin:"10px 0"}} />
          <div style={{fontSize:12,color:TEXTDIM,textAlign:"center"}}>{user.nom}</div>
          <div style={{fontSize:9,color:TEXTMUTE,textAlign:"center",letterSpacing:2,textTransform:"uppercase",marginTop:3}}>{user.role}</div>
        </div>
        <nav style={{flex:1,paddingTop:10}}>{NAV.map(n=><div key={n.id} style={navItem(page===n.id)} onClick={()=>setPage(n.id)}><span>{n.icon}</span>{n.label}</div>)}</nav>
        <div style={{padding:"16px 18px"}}><button style={{width:"100%",padding:"8px",background:"transparent",border:`1px solid ${BORDER}`,borderRadius:3,color:TEXTDIM,fontSize:11,cursor:"pointer",fontFamily:"'Cinzel',serif",letterSpacing:2,textTransform:"uppercase"}} onClick={()=>setUser(null)}>Déconnexion</button></div>
      </div>
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{padding:"14px 24px",borderBottom:`1px solid ${BORDER}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:`rgba(11,18,32,0.8)`}}>
          <div style={{fontFamily:"'Cinzel',serif",fontSize:15,color:GOLD,letterSpacing:2,fontWeight:600}}>{TITLES[page]}</div>
          <div style={{fontSize:10,color:TEXTMUTE,letterSpacing:1}}>{new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
        </div>
        <div style={{flex:1,overflow:"auto",padding:"20px 24px"}}>
          {page==="affaires"&&<AffairesPage affaires={affaires} setAffaires={setAff} user={user} />}
          {page==="agenda"  &&<AgendaPage   affaires={affaires} />}
          {page==="archives"&&<ArchivesPage affaires={affaires} setAffaires={setAff} user={user} />}
          {page==="stats"   &&<StatsPage    affaires={affaires} />}
          {page==="users"   &&<UsersPage    users={users} setUsers={setUsers} />}
        </div>
      </div>
    </div>
  </>;
}
