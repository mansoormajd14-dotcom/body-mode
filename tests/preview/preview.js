(() => {
  const id = key => document.getElementById(key);
  const today = () => new Date().toLocaleDateString("sv-SE");
  const key = "bodymode.studio.local.v1";
  const seed = () => ({
    targets:{calories:2100,protein:110,carbs:230,fat:70},
    meals:[{name:"Lentil soup",calories:215,protein:12,carbs:32,fat:4,date:today()}],
    pulse:{water:{[today()]:750}},
    sets:[0,1,3,5,7,10,15,23,30].flatMap((offset,i)=>
      [0,12,19,42].slice(0,i%3+2).map((n,j)=>({
        exercise_name:BMDemo.names[n],reps:10,weight_kg:n===19?0:Math.max(5,40-i*2-j*5),
        completed_at:new Date(PulseCore.day(today(),-offset)+"T10:00:00").toISOString()
      })))
  });
  const db=JSON.parse(localStorage.getItem(key)||"null")||seed();
  const save=()=>{
    try { localStorage.setItem(key,JSON.stringify(db)); }catch{window.storageOK=false}
    const rows=db.sets.map(r=>({...r,date:new Date(r.completed_at).toLocaleDateString("sv-SE")}));
    const score=Journey.stats(rows,db.meals,db.pulse,today(),db.recovery).current.score||0;
    id("points").textContent=score;
    document.querySelector(".ring").style.setProperty("--score",score+"%");
    id("today").textContent=PulseCore.report(rows,today()).sets+" sets this week · Sample profile";
  };
  const query={select(){return this},eq(){return this},order(){return this},
    range(a,b){return {data:db.sets.slice(a,b+1)}},
    insert(r){db.sets.unshift({...r,completed_at:new Date().toISOString()});save();return {data:r}}};
  Object.assign(window,{today,save,db,storageOK:true,authReady:true,member:{id:"preview"},page:0,
    main:document.querySelector("main"),ok:r=>r.data,
    metrics:{calories:"Calories",protein:"Protein",fat:"Fat",carbs:"Carbs"},
    esc:value=>{const span=document.createElement("span");span.textContent=String(value);return span.innerHTML},
    authClient:{from:()=>query,functions:{invoke:async()=>({error:true})}},
    supabaseClient:{auth:{onAuthStateChange(){},getUser:async()=>({data:{user:window.member}})}},
    BodyModeSpotifyClientId:"demo",spotifyReady(){},toast(){},openSpotifyDock(){window.onDockMode("device")}
  });
  for(const name of "spotify-connect spotify-disconnect spotify-account-status sp-devices device-status sp-progress sp-time sp-device-note spotify-playlists sp-library sp-length device-track sp-artist sp-rescan spotify-more sp-show sp-pick sp-browse sp-description".split(" ")){
    const node=document.createElement(name==="sp-devices"?"select":name==="sp-progress"?"input":"div");
    node.id=name;id("fixtures").append(node);
  }
  const playlist="1".repeat(22);
  let playing=false,track=0;
  sessionStorage.setItem("bodymode.spotify.session",JSON.stringify({owner:"preview",token:"mock",expiresAt:Date.now()+3600000}));
  window.fetch=async url=>{
    const path=String(url).split("?")[0];
    if(!path.startsWith("https://api.spotify.com/"))throw Error("Online services disabled in preview");
    if(path.endsWith("/play"))playing=true;
    if(path.endsWith("/pause"))playing=false;
    if(path.endsWith("/next"))track++;
    if(path.endsWith("/previous"))track=Math.max(0,track-1);
    const data=path.endsWith("/devices")?{devices:[{id:"phone",name:"Preview phone",is_active:true}]}:
      path.endsWith("/playlists")?{items:[{id:playlist,name:"Training mix"}]}:
      path.includes("/playlists/")?{items:[]}:
      {is_playing:playing,item:{name:"Studio demo "+(track+1),duration_ms:180000,artists:[{name:"Silent preview"}],id:playlist},progress_ms:15000,repeat_state:"off"};
    return {ok:true,status:200,json:async()=>data};
  };
  id("stamp").textContent=new Date().toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric"});
  id("start").onclick=()=>openPulse(0);
  id("reset").onclick=()=>{if(confirm("Reset this local sample profile?")){localStorage.removeItem(key);location.reload()}};
  ["Smart workout","Nutrition","Weekly report","Challenges","Body measurements","Compare photos","3D muscle map","Coach","Progress","Recovery","Score","Share","My day"].forEach((name,i)=>{
    const b=document.createElement("button");b.innerHTML="<small>"+String(i+1).padStart(2,"0")+"</small>"+name;b.onclick=()=>openPulse(i);id("tiles").append(b);
  });
  save();
})();