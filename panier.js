
(function(){
  var KEY='fb_panier_v1';
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
  function write(a){localStorage.setItem(KEY,JSON.stringify(a));paint();}
  function paint(){var n=read().reduce(function(s,i){return s+(i.qte||1)},0);
    document.querySelectorAll('#cart-count').forEach(function(e){e.textContent=n;});}
  window.FB={read:read,add:function(item){var a=read();a.push(item);write(a);},
    remove:function(i){var a=read();a.splice(i,1);write(a);},setQte:function(i,d){var a=read();if(!a[i])return;a[i].qte=Math.max(1,(a[i].qte||1)+d);write(a);},clear:function(){write([]);},count:paint};
  document.addEventListener('DOMContentLoaded',paint);paint();
})();
