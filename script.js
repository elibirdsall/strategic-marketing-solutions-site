(function(){
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* year */
  document.getElementById('yr').textContent = new Date().getFullYear();

  /* nav scroll state */
  var hdr = document.getElementById('hdr');
  function onScroll(){ hdr.classList.toggle('scrolled', window.scrollY > 30); }
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  /* mobile menu */
  var burger = document.getElementById('burger'), mob = document.getElementById('mobnav');
  function closeMenu(){ mob.classList.remove('open'); hdr.classList.remove('menu-open'); burger.setAttribute('aria-expanded','false'); }
  burger.addEventListener('click', function(){
    var open = mob.classList.toggle('open'); hdr.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true':'false');
  });
  mob.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });

  /* smooth anchor offset */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href'); if(id.length<2) return;
      var el = document.querySelector(id); if(!el) return;
      e.preventDefault();
      var y = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({top:y, behavior: rm ? 'auto':'smooth'});
    });
  });

  /* reveal on scroll */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
  }, {threshold:0.14, rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.reveal').forEach(function(el,i){
    el.style.transitionDelay = (Math.min(i%6,5)*0.06)+'s';
    io.observe(el);
  });

  /* draw growth panel */
  var panel = document.getElementById('panel');
  var pio = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ panel.classList.add('drawn'); pio.disconnect(); } });
  }, {threshold:0.4});
  if(panel) pio.observe(panel);

  /* process track draw-in */
  var pt=document.getElementById('procTrack');
  if(pt){ var ptio=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ pt.classList.add('in'); ptio.disconnect(); } });},{threshold:.35}); ptio.observe(pt); }

  /* testimonial carousel: infinite loop, responsive (3 desktop / 1 mobile), autoplay, arrows, dots, drag */
  (function(){
    var car=document.getElementById('tcar'); if(!car) return;
    var track=document.getElementById('tcarTrack');
    var viewport=car.querySelector('.tcar-viewport');
    var dotsWrap=document.getElementById('tcarDots');
    var prevBtn=document.getElementById('tcarPrev'), nextBtn=document.getElementById('tcarNext');
    var GAP=22, AUTO=5000;
    var originals=[].slice.call(track.children);
    var N=originals.length;
    var spv, index, step, animating=false, dragging=false, startX=0, delta=0, suppressClick=false, timer=null;

    function spvFor(){ return window.innerWidth<=760 ? 1 : (window.innerWidth<=1024 ? Math.min(2,N) : Math.min(3,N)); }
    function setWidths(){
      var vw=viewport.clientWidth, w=(vw-(spv-1)*GAP)/spv; step=w+GAP;
      [].slice.call(track.children).forEach(function(s){ s.style.flex='0 0 '+w+'px'; s.style.maxWidth=w+'px'; });
    }
    function tx(){ return -index*step; }
    function setT(){ track.style.transform='translate3d('+tx()+'px,0,0)'; }
    function jump(){ track.style.transition='none'; setT(); track.offsetHeight; }
    function animate(){ track.style.transition='transform .55s cubic-bezier(.4,0,.2,1)'; requestAnimationFrame(setT); }
    function realIndex(){ return ((index-spv)%N+N)%N; }
    function buildDots(){
      dotsWrap.innerHTML='';
      for(var i=0;i<N;i++){(function(k){
        var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label','Go to testimonial '+(k+1));
        b.addEventListener('click',function(){ goTo(spv+k); restart(); });
        dotsWrap.appendChild(b);
      })(i);}
    }
    function updateDots(){ var r=realIndex(); [].slice.call(dotsWrap.children).forEach(function(b,i){ b.classList.toggle('on', i===r); }); }
    function normalize(){ var c=false; while(index>=spv+N){index-=N;c=true;} while(index<spv){index+=N;c=true;} if(c) jump(); }
    function build(){
      spv=spvFor();
      [].slice.call(track.querySelectorAll('.clone')).forEach(function(c){c.remove();});
      originals.forEach(function(n){ if(n.parentNode) n.parentNode.removeChild(n); });
      track.innerHTML='';
      for(var i=0;i<spv;i++){ var hc=originals[((N-spv+i)%N+N)%N].cloneNode(true); hc.classList.add('clone'); track.appendChild(hc); }
      originals.forEach(function(n){ track.appendChild(n); });
      for(var j=0;j<spv;j++){ var tc=originals[j%N].cloneNode(true); tc.classList.add('clone'); track.appendChild(tc); }
      setWidths(); index=spv; jump(); buildDots(); updateDots();
    }
    track.addEventListener('transitionend',function(e){ if(e.propertyName!=='transform') return; animating=false; normalize(); updateDots(); });
    function go(dir){ if(animating||dragging) return; animating=true; index+=dir; animate(); updateDots(); }
    function goTo(t){ if(animating||dragging||t===index) return; animating=true; index=t; animate(); updateDots(); }
    prevBtn.addEventListener('click',function(){ go(-1); restart(); });
    nextBtn.addEventListener('click',function(){ go(1); restart(); });

    viewport.addEventListener('pointerdown',function(e){
      if(animating) return;
      dragging=true; startX=e.clientX; delta=0; suppressClick=false; track.style.transition='none'; stop();
      try{ viewport.setPointerCapture(e.pointerId); }catch(_){}
    });
    viewport.addEventListener('pointermove',function(e){
      if(!dragging) return; delta=e.clientX-startX;
      track.style.transform='translate3d('+(tx()+delta)+'px,0,0)';
    });
    function endDrag(){
      if(!dragging) return; dragging=false;
      var steps=Math.round(-delta/step);
      if(Math.abs(delta)>6) suppressClick=true;
      if(steps!==0){ index+=steps; animating=true; animate(); }
      else if(delta!==0){ animating=true; animate(); }
      updateDots(); restart();
    }
    viewport.addEventListener('pointerup',endDrag);
    viewport.addEventListener('pointercancel',endDrag);
    track.addEventListener('click',function(e){ if(suppressClick){ e.preventDefault(); e.stopPropagation(); suppressClick=false; } },true);

    function start(){ if(rm) return; stop(); timer=setInterval(function(){ if(!dragging&&!animating) go(1); },AUTO); }
    function stop(){ if(timer){ clearInterval(timer); timer=null; } }
    function restart(){ stop(); start(); }
    car.addEventListener('pointerenter',stop);
    car.addEventListener('pointerleave',start);
    car.addEventListener('focusin',stop);
    car.addEventListener('focusout',start);

    var rt;
    window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(function(){
      var pr=realIndex(), ns=spvFor();
      if(ns!==spv){ build(); index=spv+pr; jump(); updateDots(); }
      else { setWidths(); jump(); }
    },180); });

    build(); start();
  })();

  /* interactive chart phase popouts */
  (function(){
    var chart=document.getElementById('chart'); if(!chart) return;
    var ttip=document.getElementById('ttip'), guide=document.getElementById('guide'), panelEl=document.getElementById('panel');
    var phases=[
      ['Phase 01','Marketing audit','We review performance and surface what works, what leaks, and the fastest wins.'],
      ['Phase 02','System design','Align channels, website, and follow-up into one engine — not disconnected parts.'],
      ['Phase 03','Channel strategy','Put budget into the channels that actually fit your model: SEO, paid, referrals.'],
      ['Phase 04','Funnel & journey','Turn clicks into qualified leads with no gaps in capture or follow-up.'],
      ['Phase 05','Scale with ROI','Compounding, predictable lead flow with a clear return on every dollar.'],
      ['Outcome','Measurable growth','Consistent leads, stronger conversion, and zero wasted ad spend.']
    ];
    var active=null;
    function show(i,x){
      var p=phases[i]; if(!p) return;
      ttip.querySelector('.ph').textContent=p[0];
      ttip.querySelector('b').textContent=p[1];
      ttip.querySelector('.ds').textContent=p[2];
      var node=document.getElementById('node'+i);
      var nr=node.getBoundingClientRect(), pr=panelEl.getBoundingClientRect();
      var cx=nr.left+nr.width/2-pr.left, nodeTop=nr.top-pr.top, nodeBot=nr.bottom-pr.top;
      var tw=ttip.offsetWidth, th=ttip.offsetHeight, m=8, pw=pr.width;
      var left=(pw-2*m<tw)?pw/2:Math.min(Math.max(cx, m+tw/2), pw-m-tw/2);
      ttip.style.left=left+'px';
      var ax=Math.min(Math.max(((cx-(left-tw/2))/tw)*100,12),88);
      ttip.style.setProperty('--ax',ax+'%');
      var below=nodeTop<(th+22);
      ttip.classList.toggle('below',below);
      ttip.style.top=(below?nodeBot:nodeTop)+'px';
      ttip.classList.add('show');
      guide.setAttribute('x1',x); guide.setAttribute('x2',x);
      chart.classList.add('act');
      if(active!==null){var pn=document.getElementById('node'+active); if(pn) pn.classList.remove('active');}
      node.classList.add('active'); active=i;
    }
    function hide(){
      ttip.classList.remove('show'); chart.classList.remove('act');
      if(active!==null){var pn=document.getElementById('node'+active); if(pn) pn.classList.remove('active'); active=null;}
    }
    chart.querySelectorAll('.hit').forEach(function(h){
      var i=+h.getAttribute('data-i'), x=+h.getAttribute('data-x');
      h.addEventListener('pointerenter',function(e){ if(e.pointerType==='touch') return; show(i,x); });
      h.addEventListener('pointerleave',function(e){ if(e.pointerType==='touch') return; hide(); });
      h.addEventListener('pointerdown',function(e){ if(e.pointerType!=='touch') return; e.preventDefault(); e.stopPropagation(); (active===i)?hide():show(i,x); });
    });
    document.addEventListener('pointerdown',function(e){ if(!chart.contains(e.target)) hide(); });
    window.addEventListener('scroll',function(){ if(active!==null) hide(); }, {passive:true});
  })();

  /* parallax: scroll + pointer */
  if(!rm){
    var hero = document.getElementById('hero');
    var layers = Array.prototype.slice.call(document.querySelectorAll('[data-depth]'));
    var mx=0,my=0, cx=0,cy=0, sy=0;
    var cglow = document.getElementById('cglow');

    window.addEventListener('scroll', function(){ sy = window.scrollY; }, {passive:true});
    hero.addEventListener('pointermove', function(e){
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left)/r.width - .5;
      my = (e.clientY - r.top)/r.height - .5;
      if(cglow){ cglow.style.left = (e.clientX - r.left)+'px'; cglow.style.top = (e.clientY - r.top)+'px'; cglow.style.opacity = 1; }
    });
    hero.addEventListener('pointerleave', function(){ mx=0;my=0; if(cglow) cglow.style.opacity=.5; });

    (function raf(){
      cx += (mx-cx)*0.06; cy += (my-cy)*0.06;
      layers.forEach(function(l){
        var d = parseFloat(l.getAttribute('data-depth'))||0;
        var px = cx * d * 60;
        var py = cy * d * 60 + (l.classList.contains('panel') ? 0 : sy * d * -0.12);
        l.style.transform = 'translate3d('+px.toFixed(2)+'px,'+py.toFixed(2)+'px,0)';
      });
      requestAnimationFrame(raf);
    })();
  }

  /* form */
  var form = document.getElementById('applyForm'), success = document.getElementById('success'), formErr = document.getElementById('formErr');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function(f){
        var bad = !f.value || (f.type==='email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
        f.closest('.field').classList.toggle('err', bad);
        if(bad) ok=false;
      });
      if(!ok){ form.querySelector('.field.err input,.field.err select,.field.err textarea').focus(); return; }
      var btn = form.querySelector('button[type=submit]'), orig = btn.innerHTML;
      if(formErr) formErr.classList.remove('show');
      btn.disabled = true; btn.textContent = 'Submitting…';
      fetch(form.action, { method:'POST', headers:{'Accept':'application/json'}, body:new FormData(form) })
        .then(function(res){
          if(res.ok){
            form.reset();
            form.style.display='none';
            success.classList.add('show');
            success.scrollIntoView({behavior: rm?'auto':'smooth', block:'center'});
          } else {
            return res.json().then(function(data){
              throw new Error((data && data.errors) ? data.errors.map(function(x){return x.message;}).join(', ') : 'Submission failed. Please try again.');
            });
          }
        })
        .catch(function(err){
          btn.disabled = false; btn.innerHTML = orig;
          if(formErr){ formErr.textContent = (err && err.message) ? err.message : 'Something went wrong — please try again, or email me directly.'; formErr.classList.add('show'); }
        });
    });
    form.querySelectorAll('input,select,textarea').forEach(function(f){
      f.addEventListener('input', function(){ f.closest('.field').classList.remove('err'); });
    });
  }
})();
