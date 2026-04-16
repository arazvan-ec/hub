import { useState, useEffect, useRef } from "react";

/* ═══ UTILS ═══ */
function fN(n){return n>=1e9?(n/1e9).toFixed(1)+"B":n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?(n/1e3).toFixed(0)+"K":String(n);}

/* ═══ GENERIC VISUALIZATION RENDERER ═══ */
function Viz({data}){
  if(!data||!data.items||data.items.length===0) return <div style={{color:"#999",fontSize:13,padding:16,textAlign:"center"}}>Sin datos de visualización</div>;
  const items=data.items;
  const maxVal=Math.max(...items.map(d=>d.value||0))||1;

  if(data.type==="cards"){
    return(<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
      {items.map((d,i)=>(<div key={i} style={{padding:12,border:"1px solid #e5e7eb",background:"#fafaf9"}}>
        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
          {d.flag&&<span style={{fontSize:22}}>{d.flag}</span>}
          <div><div style={{fontWeight:700,fontSize:14}}>{d.label}</div>{d.subtitle&&<div style={{fontSize:11,color:"#888"}}>{d.subtitle}</div>}</div>
        </div>
        {d.detail&&<div style={{fontSize:12,color:"#555",lineHeight:1.5}}>{d.detail}</div>}
        {d.value>0&&<div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:"#6366f1",marginTop:4}}>{fN(d.value)}</div>}
      </div>))}
    </div>);
  }

  if(data.type==="ranking"){
    return(<div>
      {items.map((d,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderLeft:`4px solid ${i<3?"#dc2626":i<6?"#d97706":"#6b7280"}`,marginBottom:1,background:i%2===0?"#fafaf9":"#fff"}}>
        <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:"#aaa",minWidth:20}}>{i+1}</span>
        {d.flag&&<span style={{fontSize:18}}>{d.flag}</span>}
        <div style={{flex:1}}><span style={{fontWeight:600,fontSize:13}}>{d.label}</span>{d.subtitle&&<span style={{fontSize:11,color:"#888",marginLeft:6}}>{d.subtitle}</span>}</div>
        <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:i<3?"#dc2626":"#555"}}>{d.detail||fN(d.value)}</span>
      </div>))}
    </div>);
  }

  /* Default: bars */
  return(<div>
    {data.title&&<div style={{fontSize:12,fontWeight:600,marginBottom:8}}>{data.title}</div>}
    {items.map((d,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
      {d.flag&&<span style={{width:24,textAlign:"center"}}>{d.flag}</span>}
      <span style={{width:110,fontSize:12,fontWeight:500,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{d.label}</span>
      <div style={{flex:1,height:20,background:"#f3f4f6",borderRadius:2,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${(d.value/maxVal)*100}%`,background:"#6366f1",borderRadius:2,transition:"width .3s"}}/>
      </div>
      <span style={{fontSize:11,fontFamily:"monospace",minWidth:60,textAlign:"right",color:"#666"}}>{d.detail||fN(d.value)}</span>
    </div>))}
  </div>);
}

/* ═══ INSIGHT CARD ═══ */
function IC({ins}){return(<div style={S.ins}><div style={{display:"flex",gap:8,alignItems:"start"}}><span style={{fontSize:16,lineHeight:1,flexShrink:0}}>{ins.icon}</span><div style={{flex:1}}><div style={{fontWeight:700,fontSize:14,marginBottom:3}}>{ins.title}</div><div style={{fontSize:13,lineHeight:1.55,color:"#374151"}}>{ins.text}</div></div><span style={S.dtag}>{ins.data}</span></div></div>);}

/* ═══ MAIN HUB ═══ */
export default function Hub(){
  const[tab,sTab]=useState("crear");
  const[sv,sSv]=useState([]);
  const[ld,sLd]=useState(true);
  const[pr,sPr]=useState("");
  const[gn,sGn]=useState(false);
  const[gs,sGs]=useState("");
  const[result,setResult]=useState(null); /* {key, name, type, desc, reuse, insights, viz, apiUsed} */
  const[dt,sDt]=useState(null);
  const iR=useRef(null);

  useEffect(()=>{(async()=>{try{const r=await window.storage.get("fife-sv");if(r?.value)sSv(JSON.parse(r.value));}catch(e){}sLd(false);})();},[]);
  async function ps(w){try{await window.storage.set("fife-sv",JSON.stringify(w));}catch(e){}}

  async function gen(){
    if(!pr.trim())return;
    sGn(true);setResult(null);

    sGs("Buscando datos relevantes con web search…");
    await new Promise(r=>setTimeout(r,400));

    let apiResult = null;
    let errorInfo = "";

    /* ── PASO 1: Buscar datos con web search ── */
    let searchData = "";
    try {
      sGs("🔍 Buscando información actualizada…");
      const resp1 = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          tools: [{type: "web_search_20250305", name: "web_search"}],
          messages: [{role: "user", content: `Busca información sobre: ${pr}\n\nDevuelve un resumen con todos los datos concretos que encuentres (nombres, cifras, estadísticas, fechas, resultados).`}]
        })
      });
      if (resp1.ok) {
        const data = await resp1.json();
        searchData = (data.content || [])
          .filter(b => b.type === "text")
          .map(b => b.text)
          .join("\n");
        if (!searchData.trim()) errorInfo = "Web search: sin resultados de texto";
      } else {
        errorInfo = `Web search: HTTP ${resp1.status}`;
      }
    } catch(e) { errorInfo = `Web search: ${e.message}`; }

    /* ── PASO 2: Estructurar datos en JSON ── */
    if (searchData.trim()) {
      sGs("🧠 Agente detective analizando los datos encontrados…");
      try {
        const resp2 = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1000,
            messages: [{role: "user", content: `Eres el agente detective de FIFE, un hub editorial de El Confidencial. Analiza estos datos y devuelve SOLO un JSON (sin markdown, sin backticks).

DATOS ENCONTRADOS:
${searchData}

PETICIÓN ORIGINAL: "${pr}"

Devuelve este JSON exacto:
{"name":"nombre corto 3-5 palabras","type":"lifestyle|datos|historia|análisis","desc":"descripción de una línea","reuse":"para qué coberturas se reutiliza esta plantilla","insights":[{"icon":"🔴","title":"hallazgo principal máx 60 chars","text":"2-3 frases con datos concretos","data":"dato clave máx 25 chars"},{"icon":"📊","title":"segundo ángulo","text":"...","data":"..."},{"icon":"🌍","title":"tercer ángulo","text":"...","data":"..."},{"icon":"💡","title":"sugerencia editorial concreta","text":"...","data":"..."}],"visualization":{"type":"bars o ranking o cards","title":"título","items":[{"label":"nombre","value":123,"flag":"emoji si aplica","subtitle":"contexto","detail":"dato formateado"}]}}`}]
          })
        });
        if (resp2.ok) {
          const data = await resp2.json();
          const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n");
          const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
          const match = clean.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed.insights) apiResult = {...parsed, apiUsed: true};
          }
          if (!apiResult) errorInfo += " | Análisis: JSON no válido";
        } else {
          errorInfo += ` | Análisis: HTTP ${resp2.status}`;
        }
      } catch(e) { errorInfo += ` | Análisis: ${e.message}`; }
    }

    /* ── FALLBACK: sin web search, solo conocimientos ── */
    if (!apiResult) {
      sGs("🔍 Intentando con conocimientos de Claude…");
      try {
        const resp3 = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1000,
            messages: [{role: "user", content: `Eres el agente detective de FIFE, un hub editorial de El Confidencial.

Petición de la redacción: "${pr}"

Usa tus conocimientos para responder. Devuelve SOLO un JSON (sin markdown, sin backticks):
{"name":"nombre corto 3-5 palabras","type":"lifestyle|datos|historia|análisis","desc":"descripción de una línea","reuse":"para qué coberturas se reutiliza","insights":[{"icon":"🔴","title":"hallazgo principal máx 60 chars","text":"2-3 frases con datos concretos","data":"dato clave máx 25 chars"},{"icon":"📊","title":"segundo ángulo","text":"...","data":"..."},{"icon":"🌍","title":"tercer ángulo","text":"...","data":"..."},{"icon":"💡","title":"sugerencia editorial","text":"...","data":"..."}],"visualization":{"type":"bars o ranking o cards","title":"título","items":[{"label":"nombre","value":123,"flag":"emoji si aplica","subtitle":"contexto","detail":"dato formateado"}]}}`}]
          })
        });
        if (resp3.ok) {
          const data = await resp3.json();
          const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n");
          const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
          const match = clean.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed.insights) apiResult = {...parsed, apiUsed: true};
          }
          if (!apiResult) errorInfo += " | Fallback: JSON no válido";
        } else {
          errorInfo += ` | Fallback: HTTP ${resp3.status}`;
        }
      } catch(e) { errorInfo += ` | Fallback: ${e.message}`; }
    }

    if (!apiResult) {
      apiResult = {
        name: "Error de conexión", type: "datos", desc: "No se pudo conectar con el agente", reuse: "—",
        insights: [
          {icon: "🔴", title: "El agente no pudo conectar", text: `Error técnico: ${errorInfo || "desconocido"}. Esto puede pasar si la API no está disponible desde este entorno.`, data: "Error"},
          {icon: "💡", title: "Diagnóstico", text: "El artefacto intenta llamar a api.anthropic.com. Si estás en un entorno con restricciones de red o el API key no se inyecta correctamente en este contexto, la llamada fallará.", data: "Red/Auth"},
        ],
        visualization: {type: "bars", title: "", items: []},
        apiUsed: false,
      };
    }

    setResult(apiResult); sGs(""); sGn(false);
  }

  function save(){
    if(!result)return;
    const key=Date.now().toString();
    const w={key,name:result.name,type:result.type,desc:result.desc,reuse:result.reuse,savedAt:new Date().toLocaleString(),prompt:pr,insights:result.insights,viz:result.visualization,apiUsed:result.apiUsed};
    const u=[...sv,w];sSv(u);ps(u);sTab("biblioteca");
  }
  function del(k){const u=sv.filter(w=>w.key!==k);sSv(u);ps(u);sDt(null);}
  async function reset(){sSv([]);try{await window.storage.delete("fife-sv");}catch(e){}}

  const dd=dt?sv.find(w=>w.key===dt):null;

  if(ld)return(<div style={{fontFamily:"'DM Sans',sans-serif",maxWidth:760,margin:"0 auto",padding:"60px 12px",textAlign:"center"}}><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/><div style={{fontSize:28,fontWeight:700}}>FIFE</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:"#888",marginTop:4}}>Cargando…</div></div>);

  return(<div style={S.ro}>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/>
    <header style={S.hd}><div style={S.ht}><div><div style={S.br}>FIFE</div><div style={S.bs}>Hub temático · El Confidencial</div></div></div>
      <nav style={S.nv}>{[{id:"crear",l:"Crear pieza",i:"✦"},{id:"biblioteca",l:`Biblioteca${sv.length?` (${sv.length})`:""}`,i:"◫"}].map(t=>(<button key={t.id} onClick={()=>{sTab(t.id);sDt(null);}} style={{...S.nb,...(tab===t.id?S.na:{})}}><span style={{fontSize:14}}>{t.i}</span> {t.l}</button>))}</nav>
    </header>

    {tab==="crear"&&<main style={S.mn}>
      {!result&&!gn&&<>
        <section style={S.se}><h3 style={S.st}>¿Qué pieza quieres crear?</h3>
          <div style={S.pb}>
            <textarea ref={iR} value={pr} onChange={e=>sPr(e.target.value)} placeholder="Escribe tu petición como en un chat. Ej: 'Mejores jugadores del partido de ayer Real Madrid vs Bayern Munich'" style={S.ta} rows={3}/>
            <div style={{display:"flex",justifyContent:"flex-end",marginTop:8}}>
              <button onClick={gen} disabled={!pr.trim()} style={{...S.gb,opacity:pr.trim()?1:.4}}>Generar pieza ✦</button>
            </div>
          </div>
        </section>
        <section style={S.se}><h3 style={S.st}>Ideas del agente detective</h3>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {["Mejores jugadores del último partido de Champions League del Real Madrid","Qué aficiones del Mundial 2026 tienen que levantarse de madrugada para ver a su selección","Las 4 selecciones que debutan en un Mundial: Cabo Verde, Curazao, Jordania y Uzbekistán","Comparativa de población y PIB entre las selecciones del grupo de España en el Mundial 2026"].map((p,i)=>(
              <div key={i} onClick={()=>{sPr(p);iR.current?.focus();}} style={S.tc}>
                <p style={{fontSize:13,color:"#444",margin:0,lineHeight:1.4}}>{p}</p>
              </div>
            ))}
          </div>
        </section>
      </>}

      {gn&&<div style={S.gc}><div style={S.gp}/><div style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:"#666",marginTop:12}}>{gs}</div><div style={S.gg}><div style={{...S.gf,animation:"fb 4s ease-out forwards"}}/></div><style>{`@keyframes fb{from{width:0}to{width:100%}}@keyframes sp{to{transform:rotate(360deg)}}`}</style></div>}

      {result&&!gn&&<div>
        <div style={S.rh}>
          <div><h3 style={{margin:0,fontSize:18,fontWeight:700}}>{result.name}</h3><p style={{margin:"4px 0 0",fontSize:12,color:"#888"}}>{result.desc}</p></div>
          <div style={{display:"flex",gap:6}}>
            <button onClick={save} style={S.svb}>Guardar ◫</button>
            <button onClick={()=>{setResult(null);sPr("");}} style={S.nb2}>Nueva pieza ✦</button>
          </div>
        </div>
        <div style={S.ib}><div style={S.ih}><span style={{fontSize:14}}>🔍</span><span style={{fontWeight:700,fontSize:13}}>Agente detective — ángulos para la redacción</span>{result.apiUsed&&<span style={{fontFamily:"'DM Mono',monospace",fontSize:9,padding:"2px 6px",background:"#dbeafe",color:"#1e40af",marginLeft:"auto"}}>Claude API + Web Search</span>}</div>{result.insights?.map((x,i)=>(<IC key={i} ins={x}/>))}</div>
        <div style={S.pu}><span style={S.pul}>Prompt</span><span style={{fontSize:13,color:"#374151",fontStyle:"italic"}}>"{pr}"</span></div>
        {result.visualization?.items?.length>0&&<div style={{...S.rb,marginTop:12}}><div style={S.pul}>Visualización</div><div style={{marginTop:10}}><Viz data={result.visualization}/></div></div>}
        {result.reuse&&<div style={S.ru}><strong>Reutilizable para:</strong> {result.reuse}</div>}
      </div>}
    </main>}

    {tab==="biblioteca"&&<main style={S.mn}>
      {!dt&&<>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"start",flexWrap:"wrap",gap:8,marginBottom:16}}>
          <div><h2 style={{fontSize:20,fontWeight:700,margin:"0 0 4px"}}>Biblioteca de componentes</h2><p style={{fontSize:13,color:"#888",margin:0}}>Con insights, datos y prompt original</p></div>
          {sv.length>0&&<div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"#059669",background:"#f0fdf4",padding:"3px 8px",border:"1px solid #bbf7d0"}}>✓ Persistente</span><button onClick={reset} style={S.dl}>Vaciar</button></div>}
        </div>
        {sv.length===0?<div style={S.em}><div style={{fontSize:36,marginBottom:8}}>◫</div><div style={{fontWeight:600,marginBottom:4}}>Biblioteca vacía</div><div style={{fontSize:13,color:"#999"}}>Crea y guarda una pieza</div><button onClick={()=>sTab("crear")} style={{...S.gb,marginTop:12}}>Crear pieza ✦</button></div>:
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {sv.map(w=>(<div key={w.key} style={S.lc} onClick={()=>sDt(w.key)}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"start"}}><span style={{fontWeight:700,fontSize:15}}>{w.name}</span><span style={S.tg}>{w.type}</span></div>
            <p style={{fontSize:12,color:"#666",margin:"6px 0 0"}}>{w.desc}</p>
            <div style={S.pt}>"{w.prompt?.slice(0,80)}{w.prompt?.length>80?"…":""}"</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:8}}><span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:"#999"}}>{w.savedAt}</span><span style={{fontSize:10,fontFamily:"'DM Mono',monospace",color:"#059669"}}>{w.insights?.length||0} insights{w.apiUsed?" · Claude API":""}</span></div>
            {w.reuse&&<div style={{...S.ru,marginTop:8,padding:"6px 8px",fontSize:11}}>↻ {w.reuse}</div>}
          </div>))}
        </div>}
      </>}
      {dt&&dd&&<div>
        <button onClick={()=>sDt(null)} style={S.bk}>← Volver</button>
        <div style={S.rh}><div><h3 style={{margin:0,fontSize:18,fontWeight:700}}>{dd.name}</h3><div style={S.mt}>{dd.desc}</div></div><div style={{display:"flex",gap:6,alignItems:"center"}}><span style={S.tg}>{dd.type}</span><button onClick={()=>del(dt)} style={S.dl}>Eliminar</button></div></div>
        <div style={S.pu}><span style={S.pul}>Prompt original</span><span style={{fontSize:13,color:"#374151",fontStyle:"italic"}}>"{dd.prompt}"</span></div>
        {dd.insights?.length>0&&<div style={{...S.ib,marginTop:12}}><div style={S.ih}><span style={{fontSize:14}}>🔍</span><span style={{fontWeight:700,fontSize:13}}>Ángulos del agente detective</span>{dd.apiUsed&&<span style={{fontFamily:"'DM Mono',monospace",fontSize:9,padding:"2px 6px",background:"#dbeafe",color:"#1e40af",marginLeft:"auto"}}>Claude API</span>}</div>{dd.insights.map((x,i)=>(<IC key={i} ins={x}/>))}</div>}
        {dd.viz?.items?.length>0&&<div style={{...S.rb,marginTop:12}}><div style={S.pul}>Visualización</div><div style={{marginTop:10}}><Viz data={dd.viz}/></div></div>}
        {dd.reuse&&<div style={S.ru}><strong>Reutilizable para:</strong> {dd.reuse}</div>}
      </div>}
    </main>}
  </div>);
}

/* ═══ STYLES ═══ */
const S={
  ro:{fontFamily:"'DM Sans',system-ui,sans-serif",maxWidth:760,margin:"0 auto",padding:"0 12px 24px",color:"#1a1a1a"},
  hd:{borderBottom:"2px solid #1a1a1a",paddingBottom:0,marginBottom:20},ht:{display:"flex",justifyContent:"space-between",alignItems:"start",padding:"8px 0"},
  br:{fontSize:28,fontWeight:700,letterSpacing:-1,lineHeight:1},bs:{fontSize:12,color:"#888",fontFamily:"'DM Mono',monospace",letterSpacing:.5},
  nv:{display:"flex",gap:0,marginTop:8},
  nb:{flex:1,padding:"10px 16px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"'DM Sans',sans-serif",color:"#888",borderBottom:"3px solid transparent",display:"flex",alignItems:"center",justifyContent:"center",gap:6},
  na:{color:"#1a1a1a",borderBottomColor:"#1a1a1a"},mn:{padding:"4px 0"},se:{marginBottom:24},
  st:{fontSize:14,fontWeight:700,margin:"0 0 8px",textTransform:"uppercase",letterSpacing:.5},
  pb:{border:"2px solid #1a1a1a",padding:12},
  ta:{width:"100%",border:"none",outline:"none",resize:"vertical",fontSize:15,fontFamily:"'DM Sans',sans-serif",lineHeight:1.5,color:"#1a1a1a",boxSizing:"border-box"},
  gb:{padding:"8px 20px",background:"#1a1a1a",color:"#fff",border:"none",cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"'DM Sans',sans-serif"},
  tc:{padding:12,border:"1px solid #e5e7eb",cursor:"pointer",background:"#fafaf9",transition:"border-color .15s"},
  tg:{fontFamily:"'DM Mono',monospace",fontSize:10,textTransform:"uppercase",letterSpacing:1,padding:"2px 8px",background:"#f3f4f6",color:"#666",fontWeight:500,whiteSpace:"nowrap"},
  gc:{display:"flex",flexDirection:"column",alignItems:"center",padding:"48px 0"},
  gp:{width:32,height:32,border:"3px solid #e5e7eb",borderTopColor:"#1a1a1a",borderRadius:"50%",animation:"sp .8s linear infinite"},
  gg:{width:"60%",height:3,background:"#e5e7eb",marginTop:16,overflow:"hidden"},gf:{height:"100%",background:"#1a1a1a"},
  rh:{display:"flex",justifyContent:"space-between",alignItems:"start",marginBottom:12,flexWrap:"wrap",gap:8},
  rb:{border:"1px solid #e5e7eb",padding:16,background:"#fff"},
  svb:{padding:"8px 16px",background:"#059669",color:"#fff",border:"none",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"'DM Sans',sans-serif"},
  nb2:{padding:"8px 16px",background:"#fff",color:"#1a1a1a",border:"2px solid #1a1a1a",cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"'DM Sans',sans-serif"},
  ru:{marginTop:10,padding:"8px 12px",background:"#fffbeb",borderLeft:"3px solid #f59e0b",fontSize:12,fontFamily:"'DM Mono',monospace",color:"#92400e"},
  bk:{background:"none",border:"none",cursor:"pointer",color:"#dc2626",fontSize:12,fontWeight:600,padding:0,marginBottom:12,fontFamily:"'DM Mono',monospace"},
  mt:{fontSize:12,color:"#888",fontFamily:"'DM Mono',monospace"},
  em:{textAlign:"center",padding:"48px 0",color:"#666"},
  lc:{padding:14,border:"1px solid #e5e7eb",cursor:"pointer",background:"#fff"},
  dl:{padding:"4px 12px",background:"#fff",color:"#dc2626",border:"1px solid #fecaca",cursor:"pointer",fontSize:11,fontWeight:600,fontFamily:"'DM Mono',monospace"},
  ib:{border:"1px solid #dbeafe",background:"#f0f7ff",marginTop:0},
  ih:{display:"flex",alignItems:"center",gap:6,padding:"10px 14px",borderBottom:"1px solid #dbeafe",background:"#e0edff"},
  ins:{padding:"12px 14px",borderBottom:"1px solid #dbeafe"},
  dtag:{fontFamily:"'DM Mono',monospace",fontSize:10,whiteSpace:"nowrap",padding:"3px 8px",background:"#e8f0fe",color:"#1e40af",flexShrink:0,alignSelf:"start"},
  pu:{display:"flex",flexDirection:"column",gap:4,padding:"10px 14px",background:"#fafaf9",border:"1px solid #e5e7eb",marginTop:12},
  pul:{fontFamily:"'DM Mono',monospace",fontSize:10,textTransform:"uppercase",letterSpacing:1,color:"#888"},
  pt:{fontSize:12,fontStyle:"italic",color:"#666",marginTop:6,padding:"4px 8px",background:"#f9fafb",borderLeft:"2px solid #d1d5db"},
};
