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
  });
  window.BMStudioSpotify={
    owner:member.id,
    localPlayer:host=>{
      const connect=document.createElement("button");
      connect.textContent="Connect Spotify";
      connect.onclick=()=>id("spotify-connect").click();
      const disconnect=document.createElement("p");
      disconnect.textContent="Local audio is separate from your Spotify account.";
      const cleanup=localPlayer(host);host.prepend(connect,disconnect);return cleanup;
    }
  };
  window.openSpotifyDock=()=>window.onDockMode("device");
  window.toast=message=>{id("spotify-account-status").textContent=message};
  id("start-music").onclick=()=>openPulse(0);
  window.spotifyReady=account=>{
    if(!account){
      id("sp-description").textContent="Connect your Spotify account to use playlists.";
      delete db.spotifyStages;save();
    }
  };
  function localPlayer(host){
    host.className="studio-player";
    host.innerHTML='<small>BODY MODE  /  LOCAL AUDIO</small><strong></strong><audio controls playsinline preload="metadata"></audio><div class="local-actions"><button class="prev" aria-label="Previous track">Previous</button><button class="play">Play</button><button class="next" aria-label="Next track">Next</button></div><output role="status"></output><details><summary>Add music from this device</summary><input aria-label="Local music files" type="file" accept="audio/*" multiple><p>Your files stay on this device and are released when you close the workout.</p></details>';
    const find=s=>host.querySelector(s),player=find("audio"),status=find("output");
    let tracks=[{title:"Drive · Original workout loop",url:"/drive.wav"}],index=0,disposed=false;
    player.volume=0.55;
    function state(){
      find(".play").textContent=player.paused?"Play":"Pause";
      if(player.error)status.textContent="Unable to play this file. Try MP3 or WAV.";
      else status.textContent=(player.paused?"Paused":"Playing")+" · "+(index+1)+" / "+tracks.length+(player.loop?" · Loop":"");
    }
    function play(){
      if(host.hidden||disposed)return;
      if(player.muted)player.muted=false;
      if(!player.volume)player.volume=.55;
      player.play().catch(e=>{if(!disposed&&e.name!=="AbortError")status.textContent="Playback blocked. Try the audio controls or choose another file."});
    }
    function load(i,start){
      index=(i+tracks.length)%tracks.length;
      player.src=tracks[index].url;player.loop=tracks.length===1;
      find("strong").textContent=tracks[index].title;
      find(".prev").disabled=find(".next").disabled=tracks.length<2;
      state();if(start)play();
    }
    player.onplaying=player.onpause=player.onerror=state;
    player.onended=()=>load(index+1,true);
    find(".play").onclick=()=>player.paused?play():player.pause();
    find(".prev").onclick=()=>load(index-1,true);
    find(".next").onclick=()=>load(index+1,true);
    find("input").onchange=e=>{
      const files=Array.from(e.target.files).filter(f=>f.type.startsWith("audio/"));
      if(!files.length){status.textContent="Choose an audio file.";return}
      const first=tracks.length;
      tracks.push(...files.map(f=>({title:f.name,url:URL.createObjectURL(f)})));
      load(first,true);e.target.value="";
    };
    const observer=new MutationObserver(()=>{if(host.hidden)player.pause()});
    observer.observe(host,{attributes:true,attributeFilter:["hidden"]});
    load(0,false);
    return ()=>{
      disposed=true;observer.disconnect();player.pause();player.removeAttribute("src");player.load();
      tracks.slice(1).forEach(t=>URL.revokeObjectURL(t.url));
    };
  };
  id("stamp").textContent=new Date().toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric"});
  id("start").onclick=()=>openPulse(0);
  id("reset").onclick=()=>{if(confirm("Reset this local sample profile?")){localStorage.removeItem(key);location.reload()}};
  ["Smart workout","Nutrition","Weekly report","Challenges","Body measurements","Compare photos","3D muscle map","Coach","Progress","Recovery","Score","Share","My day"].forEach((name,i)=>{
    const b=document.createElement("button");b.innerHTML="<small>"+String(i+1).padStart(2,"0")+"</small>"+name;b.onclick=()=>openPulse(i);id("tiles").append(b);
  });
  save();
})();