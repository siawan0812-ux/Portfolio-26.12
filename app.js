/* Single-shell renderer: swaps image + hotspots in place, never reloads the document */
(function(){
  var D=window.SIA_DATA;
  var stage=document.getElementById('stage');
  if(!D||!stage) return;

  var params=new URLSearchParams(location.search);
  var v=params.get('v');
  var mobile=/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(navigator.userAgent)||window.innerWidth<700;
  var version=(v==='desktop'||v==='iphone')?v:(mobile?'iphone':'desktop');
  if(v!==version){
    params.set('v',version);
    history.replaceState(null,'',location.pathname+'?'+params.toString()+location.hash);
  }
  var preloaded={};

  function slug(){
    var s=(location.hash||'').replace(/^#/,'');
    return s||D[version].start;
  }

  function preload(page){
    if(!page) return;
    page.hots.forEach(function(h){
      var p=D[version].pages[h.to];
      if(p&&p.img&&!preloaded[p.img]){
        preloaded[p.img]=1;
        var im=new Image(); im.src=p.img;
      }
    });
  }

  function preloadAll(){
    var pages=D[version].pages;
    Object.keys(pages).forEach(function(k){
      var im=pages[k].img;
      if(im&&!preloaded[im]){ preloaded[im]=1; new Image().src=im; }
    });
  }

  function render(){
    var data=D[version];
    var page=data.pages[slug()]||data.pages[data.start];
    document.body.className=version==='iphone'?'iphone-page':'';
    stage.className='stage '+version;
    var out='<img class="bg" src="'+page.img+'" alt="'+page.alt+'">';
    page.hots.forEach(function(h){
      out+='<a class="hot" href="#'+h.to+'" aria-label="'+h.label+'" title="'+h.label+'" style="'+h.style+'"></a>';
    });
    page.videos.forEach(function(v){
      out+='<video class="inset-video" src="'+v.src+'" poster="'+v.poster+'" style="'+v.style+'" controls playsinline preload="metadata"></video>';
    });
    stage.innerHTML=out;
    document.dispatchEvent(new CustomEvent('sia:pagechange'));
    preload(page);
  }

  window.addEventListener('hashchange',render);
  render();
  window.setTimeout(preloadAll,1200);
})();
