const params=new URLSearchParams(location.search);
if(params.has("code")||params.has("error"))sessionStorage.setItem("bm.spotify.callback",location.search);
location.replace("/#music");
