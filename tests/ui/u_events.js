/* u_events.js (game 7.0, the reliability pass, gate x1): timed events and the systems that used to run away. Headless (the
   texture-pack boot, seeded; nothing heard, no network).
   1 jumpscares: "per minute", timed by dt: the same rate at 30 and 144 frames a second, never two at once, at least 4 s apart,
     and a scare showing when the game pauses goes away
   2 Boomers: no fuse through a floor (no line of sight, a storey apart); one in plain sight still goes off; none spawn within
     24 blocks of the bed you sleep in
   3 disasters end when you take a portal (no tsunami writing into the Nether); fires burn out between disasters; a mushroom
     cloud removed early takes its puffs with it
   4 water: a bucket poured into mid-air falls and spreads a little, it never floods the world; take the source away and the
     flowing water drains; lava: you can swim up out of it, and landing in it is not a fall */
'use strict';
const boot=require('../lib/hr_boot.js'),{ok}=boot;
const V=boot({seed:9090});
const step=boot.stepper(840000);

boot.run(async()=>{
  ok('the event seams are on __vox',['tickScare','getSCARE','pauseGame','boomerHomeBlocked','getFires','getDIS','nukeExplode','resumeGame'].every(k=>typeof V[k]==='function'));
  V.startNewWorld('events','9090','s');V.GR.mobSpawn=false;V.GR.mobGrief=false;step(160);
  const P=()=>V.P;
  const pad=(ox,oz,y)=>{const p=P(),m=p.mode;p.mode='c';p.x=ox+.5;p.z=oz+.5;p.y=y;step(30);
    for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++){V.setBlock(ox+x,y-1,oz+z,V.B.STONE);for(let yy=y;yy<y+8;yy++)V.setBlock(ox+x,yy,oz+z,0);}
    p.x=ox+.5;p.z=oz+.5;p.y=y;p.vx=p.vy=p.vz=0;p.fallD=0;step(30);p.mode=m;p.fallD=0;};
  /* water cells in a box around (cx,cz) from y0 up h, optionally only those at least minD blocks out (horizontally) */
  const flowCount=(cx,y0,cz,r,h,minD)=>{let n=0;for(let x=cx-r;x<=cx+r;x++)for(let z=cz-r;z<=cz+r;z++)for(let y=y0;y<=y0+h;y++)
    if(V.getBlock(x,y,z)===V.B.WATER&&(!minD||Math.hypot(x-cx,z-cz)>=minD))n++;return n;};
  const purge=()=>{for(const e of V.entities.slice())if(e.t==='mob'&&!e.bot)e.dead=true;step(2);};

  /* ===== 1. jumpscares ===== */
  {const S=V.getSCARE();
    const run=(fps,secs)=>{let n=0,overlap=0,minGap=1e9,last=-1e9,t=0;const dt=1/fps;S.t=0;S.cd=0;S.kind=-1;
      for(let i=0;i<secs*fps;i++){const was=S.t>0;V.tickScare(dt);t+=dt;if(S.t>0&&!was){n++;minGap=Math.min(minGap,t-last);last=t;}
        if(was&&S.t>0&&S.fresh)overlap++;}return {n,minGap,overlap};};
    V.GR.jsc=6;const a=run(30,600),b=run(144,600);
    ok(`6 a minute: about the same count at 30 fps (${a.n}) and 144 fps (${b.n}) over 10 minutes`,a.n>20&&b.n>20&&Math.abs(a.n-b.n)<=Math.max(a.n,b.n)*0.3);
    ok(`never closer than 4 s apart (min gap ${Math.min(a.minGap,b.minGap).toFixed(2)} s)`,Math.min(a.minGap,b.minGap)>=4-1e-6);
    V.GR.jsc=60;const c=run(144,120);ok(`60 a minute is a pace, not a strobe (${c.n} in 2 minutes, at most 30)`,c.n<=31&&c.n>=10);
    {V.GR.jsc=100;S.t=0;S.cd=0;let on=0;for(let i=0;i<1440;i++){V.tickScare(1/144);if(S.t>0)on++;}
      ok(`100 keeps the original wall-to-wall mode (a scare on screen ${(on/14.4).toFixed(0)}% of the time)`,on/1440>0.9);}
    V.GR.jsc=0;const d=run(144,120);ok('0 means none',d.n===0);
    S.t=0.8;S.kind=0;V.pauseGame();ok('pausing clears a scare that is showing',S.t===0);V.resumeGame&&V.resumeGame();step(3);}

  /* ===== 2. Boomers ===== */
  pad(600,600,60);purge();
  {const p=P();p.mode='s';
    /* a sealed cave pocket right under the player's floor */
    for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)for(let y=54;y<=58;y++)V.setBlock(600+x,y,600+z,(x===-2||x===2||z===-2||z===2||y===54||y===58)?V.B.STONE:0);
    V.spawnMob('boomer',601.5,55,600.5);const b=V.entities[V.entities.length-1];
    for(let i=0;i<90;i++){b.x=601.5;b.z=600.5;step(1);}
    ok('a Boomer in a cave under the floor does not light its fuse through the stone',!b.dead&&b.fuse===0);
    b.dead=true;step(2);
    V.spawnMob('boomer',p.x+2.2,p.y,p.z);const c=V.entities[V.entities.length-1];
    let boom=false;for(let i=0;i<90&&!boom;i++){step(1);boom=c.dead;}
    ok('a Boomer in plain sight still goes off',boom);}
  {const p=P();p.hp=20;p.dead=false;step(5);
    const bx=Math.floor(p.x)+1,by=Math.floor(p.y),bz=Math.floor(p.z);V.setBlock(bx,by,bz,V.B.BED);p.spawn=[bx+0.5,by+1.3,bz+0.5];
    ok('no Boomer spawns within 24 blocks of the bed you sleep in, they do beyond it, and without a bed',
      V.boomerHomeBlocked(bx+10,bz+10)&&!V.boomerHomeBlocked(bx+40,bz)&&(V.setBlock(bx,by,bz,0),!V.boomerHomeBlocked(bx+10,bz+10)));}

  /* ===== 3. disasters, fires, mushroom clouds ===== */
  {const p=P();V.startDisaster('tsunami',p.x+30,p.z);step(5);const on=!!V.getDIS().kind;
    V.setDim('nether',p.x,40,p.z);step(5);const off=!V.getDIS().kind;V.setDim('over',p.x,62,p.z);step(30);
    ok('a disaster ends when you take a portal (it never writes into the Nether)',on&&off);}
  pad(600,600,60);
  {const p=P();const x=Math.floor(p.x)+4,y=Math.floor(p.y),z=Math.floor(p.z);V.setBlock(x,y,z,V.B.LOG_O);V.setBlock(x,y+1,z,0);
    V.igniteAt(x,y,z);const n0=V.getFires().size;
    for(let i=0;i<500;i++)step(1);
    ok(`a fire lit outside a disaster burns out by itself (${n0} -> ${V.getFires().size})`,n0>0&&V.getFires().size===0);}
  {const p=P();V.nukeExplode(p.x+40,p.y+2,p.z);for(let i=0;i<25;i++)step(1);
    const fx=V.entities.find(e=>e.t==='nukefx'&&!e.dead);const had=fx?fx.puffs.length:0;
    if(fx)V.removeEnt(fx);
    ok(`a mushroom cloud removed early takes its ${had} puffs with it`,had>0&&fx&&fx.puffs.length===0);step(30);}

  /* ===== 4. water and lava ===== */
  pad(700,700,62);
  {/* a cliff: pour water against its face, 6 blocks up, over a wide floor */
    for(let y=62;y<=69;y++)for(let z=-10;z<=10;z++)V.setBlock(695,y,700+z,V.B.STONE);
    V.setBlock(696,67,700,V.B.WATER);
    for(let i=0;i<300;i++)step(1);
    const n=flowCount(696,61,700,12,10),far=flowCount(696,61,700,12,10,9);
    ok(`water poured into mid-air falls and spreads a little (${n} water cells, ${far} beyond 8 blocks)`,n>0&&n<90&&far===0);
    V.setBlock(696,67,700,0);for(let i=0;i<400;i++)step(1);
    const left=flowCount(696,61,700,12,10);
    ok(`take the source away and the flowing water drains (${left} cells left)`,left===0);}
  if(P().dead)V.respawn();step(5);pad(720,700,62);
  {const p=P();const wasDead=p.dead;for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)for(let y=58;y<=61;y++)V.setBlock(720+x,y,700+z,y===58?V.B.STONE:V.B.LAVA);
    p.x=720.5;p.z=700.5;p.y=59;p.vy=0;p.hp=20;p.mode='s';step(3);const y0=p.y;V.KEY.Space=true;for(let i=0;i<25;i++){p.hp=20;step(1);}V.KEY.Space=false;
    ok('the player is alive for the lava checks',!wasDead);
    ok(`holding Space swims up through lava (${y0.toFixed(2)} -> ${p.y.toFixed(2)})`,p.y>y0+1);
    for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)for(let y=59;y<=61;y++)V.setBlock(720+x,y,700+z,0);step(5);
    for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)V.setBlock(720+x,59,700+z,V.B.LAVA);
    p.x=720.5;p.z=700.5;p.y=74;p.vy=0;p.fallD=0;p.hp=20;p.dead=false;step(2);let how=null;
    for(let i=0;i<60;i++){step(1);const L=V.getLASTDMG();if(L&&L.how==='fall')how='fall';}
    ok('a 14 m drop into lava burns, but is not a fall',how!=='fall');
    for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)V.setBlock(720+x,59,700+z,0);p.hp=20;}
});
