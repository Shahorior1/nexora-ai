/**
 * The working sample website rendered in the builder preview.
 * It is a real, self-contained HTML document (no paid API involved) — the
 * output an AgentRouter generation would eventually produce.
 */
export const SAMPLE_SITE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Norr — Architecture for quieter living</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#f1ece2; --ink:#191812; --muted:#6f6a5d; --line:rgba(25,24,18,.15);
    --rust:#a94e2b; --sand:#d9cfbc; --serif:'Instrument Serif',Georgia,'Times New Roman',serif;
    --sans:'Inter',Helvetica,Arial,sans-serif;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{background:var(--paper);color:var(--ink);font-family:var(--sans);-webkit-font-smoothing:antialiased;overflow-x:hidden}
  body:before{content:'';position:fixed;inset:0;pointer-events:none;z-index:99;opacity:.05;
    background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
  ::selection{background:var(--rust);color:var(--paper)}
  a{color:inherit;text-decoration:none}
  .wrap{max-width:1400px;margin:0 auto;padding:0 40px}

  /* nav */
  header{position:fixed;top:0;left:0;right:0;z-index:50;padding:26px 0;transition:background .4s,padding .4s,border-color .4s;border-bottom:1px solid transparent}
  header.scrolled{background:rgba(241,236,226,.86);backdrop-filter:blur(14px);padding:16px 0;border-color:var(--line)}
  .nav{display:flex;align-items:center;justify-content:space-between;gap:32px}
  .logo{font-family:var(--sans);font-weight:600;font-size:19px;letter-spacing:.08em}
  .logo sup{font-size:8px;font-weight:500;vertical-align:top;margin-left:2px;letter-spacing:0}
  .nav-links{display:flex;gap:34px;font-size:12.5px;letter-spacing:.02em;color:var(--muted)}
  .nav-links a{position:relative;transition:color .25s}
  .nav-links a:hover{color:var(--ink)}
  .nav-links a:after{content:'';position:absolute;left:0;bottom:-5px;height:1px;width:0;background:var(--ink);transition:width .3s}
  .nav-links a:hover:after{width:100%}
  .enquire{display:inline-flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;border:1px solid var(--line);border-radius:100px;padding:11px 18px;transition:.3s}
  .enquire:hover{background:var(--ink);color:var(--paper);border-color:var(--ink)}
  .menu-btn{display:none;background:none;border:1px solid var(--line);border-radius:50%;width:38px;height:38px;color:var(--ink);cursor:pointer}

  /* hero */
  .hero{padding-top:150px}
  .kicker{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:16px;font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
  .headline-row{display:grid;grid-template-columns:1fr auto;align-items:end;gap:40px;margin-top:44px}
  h1{font-family:var(--serif);font-weight:400;font-size:clamp(66px,11.5vw,174px);line-height:.82;letter-spacing:-.035em}
  h1 em{font-style:italic;color:var(--rust);display:inline-block;padding-right:.06em}
  .hero-note{max-width:250px;font-size:12.5px;line-height:1.7;color:var(--muted);padding-bottom:14px}
  .hero-note strong{display:block;color:var(--ink);font-weight:500;margin-bottom:9px;font-size:12.5px}
  .hero-art{position:relative;height:min(62vh,560px);margin-top:44px;overflow:hidden;background:
    radial-gradient(ellipse at 74% 18%,#f8edd6 0%,transparent 52%),
    linear-gradient(165deg,#c9b79f 0%,#b29d83 48%,#8c7762 100%)}
  .hero-art .wall{position:absolute;left:9%;bottom:0;width:47%;height:88%;background:linear-gradient(100deg,#e8d9c1,#d6c3a6 70%,#c3ad8d);box-shadow:40px 0 80px rgba(54,42,30,.18)}
  .hero-art .opening{position:absolute;left:20%;bottom:0;width:25%;height:70%;border-radius:200px 200px 0 0;background:linear-gradient(180deg,#4f4538,#2b2620 55%,#1b1814);box-shadow:inset 18px 0 40px rgba(0,0,0,.5)}
  .hero-art .opening:after{content:'';position:absolute;left:18%;right:18%;bottom:0;height:12%;background:linear-gradient(180deg,#675b4b,#3a332b);border-radius:200px 200px 0 0;opacity:.55}
  .hero-art .pillar{position:absolute;right:23%;bottom:0;width:5.5%;height:80%;background:linear-gradient(90deg,#b5a086,#d7c7ae 40%,#9d8870)}
  .hero-art .floor{position:absolute;left:0;right:0;bottom:0;height:16%;background:linear-gradient(180deg,#a28b70,#73604b)}
  .hero-art .beam{position:absolute;left:53%;top:-10%;width:24%;height:120%;background:linear-gradient(180deg,rgba(255,247,225,.72),rgba(255,247,225,0) 72%);transform:skewX(-14deg);filter:blur(3px)}
  .hero-art .line{position:absolute;right:8%;top:12%;border:1px solid rgba(255,248,232,.45);width:20%;height:38%}
  .art-meta{position:absolute;left:24px;right:24px;bottom:18px;display:flex;justify-content:space-between;align-items:flex-end;color:#f6eddd;font-size:10px;letter-spacing:.14em;text-transform:uppercase}
  .art-meta .dot{width:5px;height:5px;border-radius:50%;background:#f6eddd;display:inline-block;margin-right:8px;vertical-align:middle}
  .scroll-hint{position:absolute;right:24px;top:22px;color:#f6eddd;font-size:10px;letter-spacing:.18em;text-transform:uppercase;writing-mode:vertical-rl}

  /* marquee */
  .ticker{margin-top:96px;background:var(--ink);color:var(--paper);padding:17px 0;overflow:hidden;white-space:nowrap}
  .ticker-track{display:inline-flex;gap:44px;animation:slide 32s linear infinite;font-family:var(--serif);font-size:20px;letter-spacing:.01em}
  .ticker-track span{display:inline-flex;align-items:center;gap:44px}
  .ticker-track i{font-style:normal;color:var(--rust);font-size:12px}
  @keyframes slide{to{transform:translateX(-50%)}}

  /* work */
  .work{padding:110px 0 120px}
  .section-head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid var(--line);padding-bottom:22px}
  .section-head h2{font-family:var(--serif);font-weight:400;font-size:clamp(42px,6vw,74px);letter-spacing:-.03em;line-height:.9}
  .section-head p{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);padding-bottom:8px}
  .work-grid{display:grid;grid-template-columns:repeat(12,1fr);gap:34px 26px;margin-top:44px}
  .project{grid-column:span 4;display:block}
  .project:nth-child(2){grid-column:span 5}
  .project:nth-child(3){grid-column:span 3}
  .project .frame{position:relative;overflow:hidden;aspect-ratio:4/4.7;background:var(--sand)}
  .project.tall .frame{aspect-ratio:4/5.4}
  .project .scene{position:absolute;inset:0;transition:transform 1s cubic-bezier(.2,.7,.2,1)}
  .project:hover .scene{transform:scale(1.045)}
  .project .frame:after{content:'';position:absolute;inset:0;background:rgba(25,24,18,0);transition:background .5s}
  .project:hover .frame:after{background:rgba(25,24,18,.05)}
  .project .cap{display:flex;justify-content:space-between;align-items:baseline;padding-top:14px;border-bottom:1px solid var(--line);padding-bottom:12px}
  .project h3{font-family:var(--serif);font-weight:400;font-size:24px;letter-spacing:-.01em}
  .project .cap span{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
  .scene-a{background:linear-gradient(175deg,#dfd3c0 0%,#c9b99f 58%,#a48f74 100%)}
  .scene-a .s1{position:absolute;left:14%;bottom:0;width:48%;height:72%;background:linear-gradient(100deg,#f1e6d2,#d8c8ae);border-radius:150px 150px 0 0}
  .scene-a .s2{position:absolute;left:25%;bottom:0;width:26%;height:55%;background:#3c342a;border-radius:120px 120px 0 0;box-shadow:inset 12px 0 30px rgba(0,0,0,.4)}
  .scene-a .s3{position:absolute;right:0;top:0;width:36%;height:100%;background:linear-gradient(90deg,rgba(244,232,212,.2),rgba(120,98,76,.28))}
  .scene-b{background:linear-gradient(160deg,#b6a48b,#8b765d)}
  .scene-b .s1{position:absolute;inset:12% 10% 0;background:repeating-linear-gradient(90deg,#e6d8c3 0 2px,#cdbb9f 2px 46px)}
  .scene-b .s2{position:absolute;left:10%;right:10%;bottom:0;height:34%;background:linear-gradient(180deg,#d8c8ae,#a89274)}
  .scene-b .s3{position:absolute;right:14%;top:22%;width:26%;height:48%;background:linear-gradient(180deg,#3f382f,#211d18);border-radius:90px 90px 0 0}
  .scene-c{background:linear-gradient(180deg,#e3d9c7,#c4b096 62%,#9b8367)}
  .scene-c .s1{position:absolute;left:0;right:0;bottom:0;height:38%;background:linear-gradient(170deg,#8e7a62,#6a5744)}
  .scene-c .s2{position:absolute;left:50%;bottom:30%;width:2px;height:52%;background:rgba(250,242,228,.5)}
  .scene-c .s3{position:absolute;left:10%;top:14%;width:34%;height:34%;border:1px solid rgba(250,242,228,.5)}
  .scene-c .s4{position:absolute;right:14%;top:22%;width:18%;height:56%;background:linear-gradient(180deg,#4b4135,#2a251f);border-radius:100px 100px 0 0}

  /* statement */
  .statement{background:var(--ink);color:var(--paper);padding:120px 0}
  .statement .inner{display:grid;grid-template-columns:1fr 2.1fr;gap:80px}
  .statement .eyebrow{font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#a29a8a;padding-top:12px}
  .statement h2{font-family:var(--serif);font-weight:400;font-size:clamp(38px,5.6vw,72px);line-height:1.02;letter-spacing:-.025em}
  .statement h2 em{font-style:italic;color:#c7a27e}
  .statement .cols{display:grid;grid-template-columns:1fr 1fr;gap:36px;margin-top:56px;color:#a8a092;font-size:13px;line-height:1.8}
  .statement .cols strong{color:var(--paper);font-weight:500}
  .statement .stat{border-top:1px solid rgba(241,236,226,.16);margin-top:44px;padding-top:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
  .statement .stat div span{display:block;font-family:var(--serif);font-size:34px;color:var(--paper)}
  .statement .stat div p{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#8e8677;margin-top:4px}

  /* cta */
  .cta{padding:120px 0 40px}
  .cta-top{display:flex;justify-content:space-between;align-items:center;gap:40px;border-bottom:1px solid var(--line);padding-bottom:64px}
  .cta h2{font-family:var(--serif);font-weight:400;font-size:clamp(48px,8.4vw,116px);line-height:.88;letter-spacing:-.04em}
  .cta h2 em{font-style:italic;color:var(--rust)}
  .round-cta{flex-shrink:0;width:clamp(120px,15vw,190px);height:clamp(120px,15vw,190px);border-radius:50%;background:var(--rust);color:var(--paper);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;transition:transform .5s cubic-bezier(.2,.7,.2,1),background .3s}
  .round-cta:hover{transform:rotate(-8deg) scale(1.04);background:var(--ink)}
  .round-cta span{font-size:11px;letter-spacing:.14em;text-transform:uppercase}
  .round-cta b{font-family:var(--serif);font-weight:400;font-size:34px;line-height:1}
  .foot-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px;padding:64px 0 28px}
  .foot-grid h4{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:18px;font-weight:500}
  .foot-grid a,.foot-grid p{display:block;font-size:12.5px;color:var(--ink);margin-bottom:9px;line-height:1.6}
  .foot-grid a:hover{color:var(--rust)}
  .foot-big{font-family:var(--serif);font-size:clamp(40px,5vw,64px);line-height:.95;letter-spacing:-.02em;max-width:320px}
  .foot-bar{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding:22px 0 30px;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}

  .reveal{opacity:0;transform:translateY(26px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
  .reveal.in{opacity:1;transform:none}

  @media(max-width:960px){
    .wrap{padding:0 24px}
    .nav-links{display:none}
    .menu-btn{display:inline-flex;align-items:center;justify-content:center}
    .enquire{display:none}
    .headline-row{grid-template-columns:1fr;gap:26px}
    .hero-note{padding-bottom:0;max-width:420px}
    .hero-art{height:48vh;min-height:340px}
    .statement .inner{grid-template-columns:1fr;gap:30px}
    .work-grid .project,.project:nth-child(2),.project:nth-child(3){grid-column:span 6}
    .cta-top{flex-direction:column;align-items:flex-start;gap:32px}
    .foot-grid{grid-template-columns:1fr 1fr}
  }
  @media(max-width:600px){
    .hero{padding-top:118px}
    h1{font-size:clamp(54px,15vw,86px)}
    .kicker span:last-child{display:none}
    .hero-art{height:42vh;margin-top:32px}
    .hero-art .wall{left:4%;width:58%}
    .work-grid .project,.project:nth-child(2),.project:nth-child(3){grid-column:span 12}
    .project .frame{aspect-ratio:4/3.6}
    .statement{padding:72px 0}
    .statement .cols{grid-template-columns:1fr;gap:20px;margin-top:36px}
    .work{padding:72px 0}
    .cta{padding:80px 0 24px}
    .foot-grid{grid-template-columns:1fr;gap:30px}
    .foot-bar{flex-direction:column;gap:10px;align-items:flex-start}
    .section-head{flex-direction:column;align-items:flex-start;gap:10px}
  }
  @media(prefers-reduced-motion:reduce){
    *{animation-duration:.001ms!important;transition-duration:.001ms!important}
    .reveal{opacity:1;transform:none}
  }
</style>
</head>
<body>
<header id="header">
  <div class="wrap nav">
    <a href="#top" class="logo">NORR<sup>®</sup></a>
    <nav class="nav-links">
      <a href="#work">Work</a>
      <a href="#studio">Studio</a>
      <a href="#journal">Journal</a>
      <a href="#contact">Contact</a>
    </nav>
    <a href="#contact" class="enquire">Start a project ↗</a>
    <button class="menu-btn" id="menuBtn" aria-label="Menu">☰</button>
  </div>
</header>

<main id="top">
  <section class="hero">
    <div class="wrap">
      <div class="kicker">
        <span>Independent architecture studio — Oslo, NO</span>
        <span>Est. 2016 · 59°54′N 10°45′E</span>
      </div>
      <div class="headline-row">
        <h1 class="reveal">Spaces that<br /><em>breathe.</em></h1>
        <div class="hero-note reveal" style="transition-delay:.15s">
          <strong>Buildings for slower living.</strong>
          We design quiet, durable spaces that belong to their landscape — from coastal cabins to city courtyards.
        </div>
      </div>
      <div class="hero-art reveal" style="transition-delay:.25s">
        <div class="wall"></div>
        <div class="opening"></div>
        <div class="pillar"></div>
        <div class="floor"></div>
        <div class="beam"></div>
        <div class="line"></div>
        <div class="scroll-hint">Scroll to explore</div>
        <div class="art-meta">
          <span><i class="dot"></i>Villa Sæter — Nesodden, 2025</span>
          <span>Ground floor · Morning light</span>
        </div>
      </div>
    </div>
  </section>

  <div class="ticker" aria-hidden="true">
    <div class="ticker-track">
      <span>Architecture <i>✳</i> Interiors <i>✳</i> Objects <i>✳</i> Landscape <i>✳</i></span>
      <span>Architecture <i>✳</i> Interiors <i>✳</i> Objects <i>✳</i> Landscape <i>✳</i></span>
    </div>
  </div>

  <section class="work" id="work">
    <div class="wrap">
      <div class="section-head reveal">
        <h2>Selected work</h2>
        <p>2021 — 2026 &nbsp;/&nbsp; Four of fourteen</p>
      </div>
      <div class="work-grid">
        <a href="#contact" class="project tall reveal">
          <div class="frame"><div class="scene scene-a"><i class="s1"></i><i class="s2"></i><i class="s3"></i></div></div>
          <div class="cap"><h3>Villa Sæter</h3><span>Residential — 2025</span></div>
        </a>
        <a href="#contact" class="project reveal" style="transition-delay:.1s">
          <div class="frame"><div class="scene scene-b"><i class="s1"></i><i class="s2"></i><i class="s3"></i></div></div>
          <div class="cap"><h3>Kinfolk House</h3><span>Hospitality — 2024</span></div>
        </a>
        <a href="#contact" class="project tall reveal" style="transition-delay:.2s">
          <div class="frame"><div class="scene scene-c"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i></div></div>
          <div class="cap"><h3>Dune Chapel</h3><span>Cultural — 2023</span></div>
        </a>
      </div>
    </div>
  </section>

  <section class="statement" id="studio">
    <div class="wrap inner">
      <p class="eyebrow">The studio — 01</p>
      <div>
        <h2 class="reveal">We work with light, material and <em>restraint.</em> The result is architecture that asks for very little and gives back for generations.</h2>
        <div class="cols reveal">
          <p><strong>Twelve people.</strong> Architects, interior designers and makers working from a former sailmaker's loft in Grünerløkka. We keep the studio small on purpose — every project is drawn by the people who will see it built.</p>
          <p><strong>One site at a time.</strong> We take on a handful of projects each year, from first sketch to the final door handle. Long relationships, unhurried decisions, buildings made to be repaired rather than replaced.</p>
        </div>
        <div class="stat">
          <div><span>14</span><p>Built projects</p></div>
          <div><span>06</span><p>Countries</p></div>
          <div><span>2016</span><p>Founded in Oslo</p></div>
        </div>
      </div>
    </div>
  </section>

  <section class="cta" id="contact">
    <div class="wrap">
      <div class="cta-top reveal">
        <h2>Have a site<br />in mind? <em>Say hei.</em></h2>
        <a class="round-cta" href="mailto:hei@norr.studio">
          <span>Start</span><b>↗</b><span>Enquire</span>
        </a>
      </div>
      <div class="foot-grid">
        <div>
          <a href="mailto:hei@norr.studio" class="foot-big">hei@<br />norr.studio</a>
        </div>
        <div>
          <h4>Studio</h4>
          <p>Thorvald Meyers gate 44<br />0555 Oslo, Norway</p>
          <a href="#top">+47 21 08 44 90</a>
        </div>
        <div>
          <h4>Follow</h4>
          <a href="#">Instagram</a>
          <a href="#">Are.na</a>
          <a href="#">Journal</a>
        </div>
        <div>
          <h4>Index</h4>
          <a href="#work">Work</a>
          <a href="#studio">Studio</a>
          <a href="#contact">Contact</a>
        </div>
      </div>
      <div class="foot-bar">
        <span>© <span id="year">2026</span> Norr Arkitekter AS</span>
        <span>Site by NEXORA AI — sample preview</span>
        <span>Oslo, <span id="clock">09:41</span></span>
      </div>
    </div>
  </section>
</main>

<script>
  var header = document.getElementById('header');
  window.addEventListener('scroll', function () {
    header.classList.toggle('scrolled', window.scrollY > 24);
  });
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
  document.getElementById('year').textContent = new Date().getFullYear();
  function tick() {
    var d = new Date();
    var h = String(d.getHours()).padStart(2, '0');
    var m = String(d.getMinutes()).padStart(2, '0');
    var el = document.getElementById('clock');
    if (el) el.textContent = h + ':' + m;
  }
  tick();
  setInterval(tick, 30000);
  var menuBtn = document.getElementById('menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var nav = document.querySelector('.nav-links');
    if (!nav) return;
    var open = nav.style.display === 'flex';
    nav.style.display = open ? '' : 'flex';
    nav.style.position = 'absolute';
    nav.style.top = '64px'; nav.style.left = '24px'; nav.style.right = '24px';
    nav.style.flexDirection = 'column'; nav.style.gap = '18px';
    nav.style.padding = '22px'; nav.style.background = '#f1ece2';
    nav.style.border = '1px solid rgba(25,24,18,.15)';
  });
</script>
</body>
</html>`;
