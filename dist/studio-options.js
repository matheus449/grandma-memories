'use strict';
const studioQualityInput=document.getElementById('gmQuality');
if(studioQualityInput){studioQualityInput.value=studioQuality;studioQualityInput.addEventListener('change',e=>{studioQuality=e.target.value;try{localStorage.setItem('gm-studio-quality',studioQuality)}catch{};if(typeof renderer!=='undefined'&&renderer)renderer.pendingShadow=true;});}
