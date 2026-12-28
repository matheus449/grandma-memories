/* The original game is loaded in its original order, with a locally vendored
   Three.js engine. No CDN or internet dependency at runtime. */
const boot = async () => {
  try { window.GMThree = await import('./vendor/three.module.min.js'); }
  catch (error) { console.warn('Motor 3D moderno indisponível; modo de compatibilidade.',error); }
  const scripts=['engine.js','studio-renderer.js','studio-models.js','studio-art.js','memories-visual.js','voice-data.js','voice.js','atmosphere.js','lifestyle.js','daily.js','refinement.js','estate-plus.js','analytics.js','main-menu.js','game.js','studio-options.js'];
  for(const name of scripts) await new Promise((resolve,reject)=>{
    const el=document.createElement('script');el.src='./'+name+'?v=studio2';el.onload=resolve;el.onerror=reject;document.body.append(el);
  });
  document.documentElement.classList.remove('studio-loading');
};
boot().catch(error=>{console.error(error);document.documentElement.classList.remove('studio-loading');const p=document.createElement('p');p.className='studio-boot-error';p.textContent='Não foi possível iniciar o jogo. Atualize a página para tentar novamente.';document.body.append(p);});
