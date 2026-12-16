// Relative mouse input on desktop. Escape and menus always release the cursor.
// Hosts that decline pointer lock still deliver mouse deltas within the window.
export function mouseLook(canvas,game,touchOnly,pause){
  let mouse=!touchOnly,active=false,pending=false,held=false,releasing=false;
  let retry=0,escaped=-Infinity;
  const locked=()=>document.pointerLockElement===canvas;
  const wants=()=>mouse&&game.screen==='play'&&!document.hidden;
  const release=()=>{
    if(locked()&&!releasing){
      releasing=true;
      document.exitPointerLock();
    }
  };
  const failed=()=>{pending=false;retry=performance.now()+350};
  function sync(gesture=false){
    const next=wants();
    if(next!==active){
      active=next;
      canvas.style.cursor=active?'none':'default';
    }
    if(!active){release();return}
    if(!gesture||locked()||!canvas.requestPointerLock||pending||releasing||performance.now()<retry)return;
    pending=true;
    try{canvas.requestPointerLock()?.catch(failed)}catch{failed()}
  }
  document.addEventListener('pointerlockerror',failed);
  document.addEventListener('pointerlockchange',()=>{
    const previous=held,intentional=releasing;
    held=locked();pending=releasing=false;
    // The browser may consume Escape, delivering only a lock change.
    if(previous&&!held&&!intentional&&wants()&&!game.transition){
      escaped=performance.now();
      pause();
    }
    sync();
  });
  canvas.addEventListener('mousemove',e=>{
    if(!active||!wants()||game.transition||game.look||game.hoops||game.ping||game.liftView>0)return;
    if(!e.movementX&&!e.movementY)return;
    game.view.rotate(e.movementX*.00285,e.movementY*.00245);
  });
  return {
    get active(){return active},
    skipEscape:()=>performance.now()-escaped<120,
    device(type){mouse=type==='mouse';sync()},
    sync
  };
}
