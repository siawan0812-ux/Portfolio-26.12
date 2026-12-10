/* Single-shell renderer with page-layer cache: revisited pages are shown instantly */
(function(){
  var D=window.SIA_DATA;
  var stage=document.getElementById('stage');
  if(!D||!stage) return;

  // Resolve a relative asset path through the CDN switch defined in index.html.
  function asset(p){ return window.SIA_ASSET ? window.SIA_ASSET(p) : p; }

  var params=new URLSearchParams(location.search);
  var v=params.get('v');
  var mobile=/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(navigator.userAgent)||window.innerWidth<700;
  var version=(v==='desktop'||v==='iphone')?v:(mobile?'iphone':'desktop');
  if(v!==version){
    params.set('v',version);
    history.replaceState(null,'',location.pathname+'?'+params.toString()+location.hash);
  }
  var preloaded={};
  var layers={};
  var currentKey=null;

  function slug(){
    var s=(location.hash||'').replace(/^#/,'');
    return s||D[version].start;
  }

  // On-demand only: warm the images of pages reachable from the current hotspots.
  function preload(page){
    if(!page) return;
    page.hots.forEach(function(h){
      var p=D[version].pages[h.to];
      if(p&&p.img&&!preloaded[p.img]){
        preloaded[p.img]=1;
        var im=new Image(); im.src=asset(p.img);
      }
    });
  }

  function buildLayer(page,key){
    var el=document.createElement('div');
    el.className='page-layer';
    el.setAttribute('data-slug',key);
    var out='<img class="bg" src="'+asset(page.img)+'" alt="'+page.alt+'">';
    page.hots.forEach(function(h){
      out+='<a class="hot" href="#'+h.to+'" aria-label="'+h.label+'" title="'+h.label+'" style="'+h.style+'"></a>';
    });
    page.videos.forEach(function(v){
      out+='<video class="inset-video" src="'+asset(v.src)+'" poster="'+asset(v.poster)+'" style="'+v.style+'" controls playsinline preload="metadata"></video>';
    });
    el.innerHTML=out;
    return el;
  }

  function render(){
    var data=D[version];
    var key=slug();
    if(!data.pages[key]) key=data.start;
    var page=data.pages[key];

    document.body.className=version==='iphone'?'iphone-page':'';
    stage.className='stage '+version;

    // Hide the outgoing layer and pause its videos (keeps playback progress).
    if(currentKey&&layers[currentKey]){
      var prev=layers[currentKey];
      prev.style.display='none';
      Array.prototype.forEach.call(prev.querySelectorAll('video'),function(vd){
        if(!vd.paused) vd.pause();
      });
    }

    // Reuse an existing layer; build it only on the first visit.
    var layer=layers[key];
    if(!layer){
      layer=buildLayer(page,key);
      stage.appendChild(layer);
      layers[key]=layer;
    }
    layer.style.display='block';
    currentKey=key;

    document.dispatchEvent(new CustomEvent('sia:pagechange'));
    preload(page);
  }

  window.addEventListener('hashchange',render);
  render();
})();
