/* Single-shell renderer with page-layer cache and flicker-free page swaps */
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
  var layers={};
  var currentKey=null;
  var switchToken=0;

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
        var im=new Image(); im.src=p.img;
      }
    });
  }

  function buildLayer(page,key){
    var el=document.createElement('div');
    el.className='page-layer';
    el.setAttribute('data-slug',key);
    var out='<img class="bg" src="'+page.img+'" alt="'+page.alt+'">';
    page.hots.forEach(function(h){
      out+='<a class="hot" href="#'+h.to+'" aria-label="'+h.label+'" title="'+h.label+'" style="'+h.style+'"></a>';
    });
    page.videos.forEach(function(v){
      out+='<video class="inset-video" src="'+v.src+'" poster="'+v.poster+'" style="'+v.style+'" controls playsinline preload="metadata"></video>';
    });
    el.innerHTML=out;
    return el;
  }

  // Show a layer: hide the outgoing one and pause its videos.
  function activate(key,layer,animate){
    if(currentKey&&layers[currentKey]&&layers[currentKey]!==layer){
      var prev=layers[currentKey];
      prev.style.display='none';
      Array.prototype.forEach.call(prev.querySelectorAll('video'),function(vd){
        if(!vd.paused) vd.pause();
      });
    }
    layer.style.display='block';
    if(animate){
      layer.style.transition='opacity 150ms ease';
      void layer.offsetWidth;
      layer.style.opacity='1';
    }else{
      layer.style.transition='';
      layer.style.opacity='1';
    }
    currentKey=key;
    document.dispatchEvent(new CustomEvent('sia:pagechange'));
  }

  function render(){
    var data=D[version];
    var key=slug();
    if(!data.pages[key]) key=data.start;
    var page=data.pages[key];

    document.body.className=version==='iphone'?'iphone-page':'';
    stage.className='stage '+version;

    var token=++switchToken;
    var layer=layers[key];
    var isNew=!layer;
    if(isNew){
      layer=buildLayer(page,key);
      layer.style.display='none';
      layer.style.opacity='0';
      stage.appendChild(layer);
      layers[key]=layer;
    }

    var firstVisit=currentKey===null;
    function reveal(){
      if(token!==switchToken) return; // a newer navigation won
      activate(key,layer,isNew&&!firstVisit);
      preload(page);
    }

    var img=layer.querySelector('.bg');
    if(!isNew||firstVisit||!img||img.complete){
      reveal();
    }else{
      img.addEventListener('load',reveal,{once:true});
      img.addEventListener('error',reveal,{once:true});
    }
  }

  window.addEventListener('hashchange',render);
  render();
})();
