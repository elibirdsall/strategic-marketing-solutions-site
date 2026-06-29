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
