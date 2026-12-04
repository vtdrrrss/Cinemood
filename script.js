(function(){
var f=document.getElementById('frame'),bs=document.querySelectorAll('[data-m]'),sz=document.getElementById('size'),r=document.documentElement;
function set(m){f.className='frame '+m;sz.textContent=m==='d'?'1200px • Десктоп':'390px • Смартфон';for(var i=0;i<bs.length;i++)bs[i].setAttribute('aria-pressed',bs[i].getAttribute('data-m')===m)}
for(var i=0;i<bs.length;i++)bs[i].addEventListener('click',function(){set(this.getAttribute('data-m'))});
document.getElementById('th').addEventListener('click',function(){var d=getComputedStyle(r).colorScheme.indexOf('dark')>-1;r.setAttribute('data-theme',d?'light':'dark')});
})();
