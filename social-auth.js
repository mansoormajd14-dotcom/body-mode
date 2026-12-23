'use strict';
window.bodyModeSocial=(()=>{
 const providers=['google','apple','facebook'];
 async function availability(){
  const response=await fetch(SUPABASE_URL+'/auth/v1/settings',{headers:{apikey:SUPABASE_KEY},cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('Could not check sign-in availability.');
  return (await response.json()).external||{};
 }
 async function refresh(root){
  if(!root)return;
  try{
   const enabled=await availability();
   for(const button of root.querySelectorAll('[data-provider]')){
    const key=button.dataset.provider;
    button.hidden=enabled[key]!==true;
   }
  }catch{
   // Keep email and the established Google flow usable on a settings timeout.
   for(const b of root.querySelectorAll('[data-provider]'))b.hidden=b.dataset.provider!=='google';
  }
 }
 function options(provider,redirectTo){
  if(!providers.includes(provider)||new URL(redirectTo).origin!==location.origin)throw Error('Invalid login destination.');
  return {redirectTo,...(provider==='google'?{}:{scopes:provider==='apple'?'name email':'email'})};
 }
 function finish(url,signedIn){
  const u=new URL(url),hash=new URLSearchParams(u.hash.slice(1));
  const error=u.searchParams.get('error')||hash.get('error')||u.searchParams.get('error_description')||hash.get('error_description');
  if(error)return signedIn?'dashboard':'login';
  if(signedIn&&(hash.has('access_token')||u.searchParams.has('code')))return 'dashboard';
  return '';
 }
 return {refresh,availability,options,finish}
})();
