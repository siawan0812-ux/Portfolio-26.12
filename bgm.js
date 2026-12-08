/* Global background music: loop, toggle, pause while any video plays */
(function(){
  var audio=document.getElementById('siaBgm');
  var btn=document.getElementById('siaBgmBtn');
  var icon=document.getElementById('siaBgmIcon');
  if(!audio||!btn||!icon) return;

  var ON='assets/music-on.png';
  var OFF='assets/music-off.png';
  var userWants=true;
  var started=false;
  var blockedByVideo=false;

  function setIcon(on){
    icon.src=on?ON:OFF;
    btn.setAttribute('aria-label',on?'关闭背景音乐':'开启背景音乐');
  }
  function tryPlay(){
    if(!userWants||blockedByVideo){setIcon(false);return;}
    var p=audio.play();
    if(p&&p.then){
      p.then(function(){started=true;setIcon(true);})
       .catch(function(){setIcon(false);});
    }else{
      started=true;setIcon(true);
    }
  }
  function pauseMusic(){
    audio.pause();
    setIcon(false);
  }

  tryPlay();

  /* Browsers block autoplay with sound: start on the first real interaction. */
  function firstInteraction(e){
    if(btn.contains(e.target)) return;
    if(!started&&userWants&&!blockedByVideo) tryPlay();
  }
  document.addEventListener('pointerdown',firstInteraction,{passive:true});
  document.addEventListener('touchstart',firstInteraction,{passive:true});
  document.addEventListener('keydown',firstInteraction);

  btn.addEventListener('click',function(e){
    e.stopPropagation();
    userWants=!userWants;
    if(userWants) tryPlay(); else pauseMusic();
  });

  /* Pause music whenever a video plays; resume when it pauses or ends. */
  Array.prototype.forEach.call(document.querySelectorAll('video'),function(v){
    v.addEventListener('play',function(){
      blockedByVideo=true;
      audio.pause();
      setIcon(false);
    });
    v.addEventListener('pause',function(){
      blockedByVideo=false;
      if(userWants) tryPlay();
    });
    v.addEventListener('ended',function(){
      blockedByVideo=false;
      if(userWants) tryPlay();
    });
  });
})();
