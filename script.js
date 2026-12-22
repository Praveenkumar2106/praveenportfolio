(function(){
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function(id){ return document.getElementById(id); };

  /* Hero name: split into letters, weight follows the pointer */
  var h1 = $("name"), parts = h1.textContent.split(" "), chars = [], n = 0;
  h1.textContent = "";
  parts.forEach(function(w){
    var word = document.createElement("span"); word.className = "word"; word.setAttribute("aria-hidden","true");
    w.split("").forEach(function(c){
      var s = document.createElement("span"); s.className = "ch"; s.textContent = c; s.style.setProperty("--i", n++);
      word.appendChild(s); chars.push({el:s, w:300});
    });
    h1.appendChild(word);
  });
  var px = null, py = 0, last = 0, mx = 0, my = 0, cx = 0, cy = 0, ringX = 0, ringY = 0, tx = 0, ty = 0;
  addEventListener("pointermove", function(e){
    px = e.clientX; py = e.clientY; last = performance.now();
    mx = (e.clientX / innerWidth - .5) * -26; my = (e.clientY / innerHeight - .5) * -16;
    tx = e.clientX; ty = e.clientY;
  }, {passive:true});
  document.addEventListener("pointerleave", function(){ px = null; });

  /* Photo parallax and scroll-driven dimming */
  var bg = $("bg"), shade = $("shade"), bar = $("bar"), ring = $("ring");
  function loop(t){
    cx += (mx - cx) * .06; cy += (my - cy) * .06;
    bg.style.setProperty("--mx", cx.toFixed(2) + "px"); bg.style.setProperty("--my", cy.toFixed(2) + "px");
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    var p = Math.min(1, y / (innerHeight * .9));
    shade.style.setProperty("--p", (.15 + p * .72).toFixed(3));
    bar.style.setProperty("--s", max > 0 ? (y / max).toFixed(4) : 0);
    ringX += (tx - ringX) * .18; ringY += (ty - ringY) * .18;
    ring.style.transform = "translate3d(" + ringX + "px," + ringY + "px,0)";
    if (y < innerHeight * 1.2 && !reduce){
      chars.forEach(function(c, i){
        var r = c.el.getBoundingClientRect(), target = 300;
        if (px !== null && t - last < 2500){
          var d = Math.hypot(px - (r.left + r.width/2), py - (r.top + r.height/2));
          target = 300 + Math.max(0, 1 - d/280) * 500;
        } else if (t > 2200){
          target = 300 + (Math.sin(t/800 - i*.55) + 1) * 220;
        }
        c.w += (target - c.w) * .08;
        c.el.style.fontVariationSettings = '"wght" ' + c.w.toFixed(0) + ', "opsz" 96';
      });
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* Ticker */
  var skills = ["HTML","CSS","JavaScript","Python","Java","Flask","Data Structures and Algorithms","System Design","Web Development"];
  $("track").innerHTML = skills.concat(skills).map(function(s){ return "<span>" + s + "</span>"; }).join("");

  /* Projects */
  var projects = [
    {t:"Online Course Registration System", k:"Flask web app", u:"https://github.com/Praveenkumar2106/Course_reg",
     d:["The Online Course Registration System is a Flask-based web application that simplifies academic course registration. Students can browse courses, check seat availability, enroll and manage waitlists. Faculty can manage courses and view student lists, while administrators manage course details, seat limits and reports.","It includes secure seat allocation, schedule conflict detection, database management and email notifications, giving everyone an efficient and user-friendly registration experience."]},
    {t:"Student Learning Tracker", k:"Flask, Python, SQLite", u:"https://github.com/Praveenkumar2106",
     d:["Student Learning Tracker is a Python Flask web application that helps students and educators monitor and improve academic performance. Users can record subjects and scores, update learning progress and view performance reports through a simple interface.","Built with Flask, Python, Jinja2 and JSON or SQLite databases, it provides secure session management and persistent data storage."]}
  ];
  var rows = $("rows");
  projects.forEach(function(p, i){
    var row = document.createElement("div"); row.className = "row";
    row.innerHTML = '<button aria-expanded="false" aria-controls="d' + i + '"><h3>' + p.t + '</h3><span class="meta">' + p.k + '</span></button>' +
      '<div class="detail" id="d' + i + '"><div>' + p.d.map(function(x){ return "<p>" + x + "</p>"; }).join("") +
      '<a href="' + p.u + '" target="_blank" rel="noopener">View on GitHub</a></div></div>';
    var btn = row.querySelector("button");
    btn.addEventListener("click", function(){
      var open = !row.classList.contains("open");
      document.querySelectorAll(".row.open").forEach(function(r){ r.classList.remove("open"); r.querySelector("button").setAttribute("aria-expanded","false"); });
      if (open){ row.classList.add("open"); btn.setAttribute("aria-expanded","true"); }
    });
    rows.appendChild(row);
  });

  /* Scroll reveals */
  var els = document.querySelectorAll("[data-r]");
  if ("IntersectionObserver" in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
    }, {threshold:.15, rootMargin:"0px 0px -6% 0px"});
    els.forEach(function(el){ io.observe(el); });
  } else els.forEach(function(el){ el.classList.add("in"); });

  /* Copy email */
  var cp = $("copy"), mail = "praveenkumarkattamuri@gmail.com";
  function copied(){ cp.textContent = "Copied"; setTimeout(function(){ cp.textContent = "Copy email"; }, 1800); }
  function fallback(){
    var t = document.createElement("textarea"); t.value = mail; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); copied(); } catch(e){ cp.textContent = "Copy failed"; }
    document.body.removeChild(t);
  }
  cp.addEventListener("click", function(){
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(copied, fallback); else fallback();
  });

  /* Cursor ring and magnetic links */
  document.addEventListener("pointerenter", function(){ ring.classList.add("on"); });
  addEventListener("pointermove", function(){ ring.classList.add("on"); }, {once:true});
  document.addEventListener("pointerover", function(e){
    ring.classList.toggle("big", !!e.target.closest("a,button"));
  });
  if (!reduce) document.querySelectorAll(".links a").forEach(function(a){
    a.addEventListener("pointermove", function(e){
      var r = a.getBoundingClientRect();
      a.style.transform = "translate(" + ((e.clientX - r.left - r.width/2) * .06) + "px," + ((e.clientY - r.top - r.height/2) * .15) + "px)";
    });
    a.addEventListener("pointerleave", function(){ a.style.transform = ""; });
  });
})();
