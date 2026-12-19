// Shared links (Hello Hettie launch pack, LP8–LP9): hellohettie.com/r/{share id} and /c/{username}, for people
// without the app (with the app, iOS opens the app instead). The page asks Hello Hettie's share-preview function,
// which only answers for live recipes shared with everyone by cooks who aren't suspended, and only with the title,
// cook, time, serves and a short-lived cover link. Never the ingredients or the method.
(function () {
  // Until launch, "Get it on the App Store" goes to the home page. Change this one line when the app is live.
  var APP_STORE_URL = "https://hellohettie.com/";
  var PREVIEW = "https://otmvhhgjkpkbpuddvvaq.supabase.co/functions/v1/share-preview";
  var LINE = "Get the full recipe, weighed to the gram, in the Hello Hettie app.";
  var WORDMARK = "/assets/hellohettie-wordmark.png";

  var m = /^\/(r|c)\/([^\/]+)\/?$/.exec(location.pathname);
  var root = document.getElementById("share");
  if (!root) return;
  document.body.classList.add("share");
  var kind = m ? m[1] : location.pathname.indexOf("/c") === 0 ? "c" : "r";
  var key = m ? decodeURIComponent(m[2]).toLowerCase().replace(/^@/, "") : "";
  var ok = kind === "r" ? /^[a-z0-9]{6,12}$/.test(key) : /^[a-z0-9.]{3,20}$/.test(key);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function wordmark() {
    var w = el("img", "wm");
    w.src = WORDMARK;
    w.alt = "Hello Hettie";
    return w;
  }
  function button(text, href, primary) {
    var a = el("a", "sh-btn" + (primary ? " primary" : ""), text);
    a.href = href;
    return a;
  }
  function time(min) {
    if (!min) return "";
    if (min < 60) return min + " min";
    return Math.floor(min / 60) + " hr" + (min % 60 ? " " + (min % 60) + " min" : "");
  }
  function show(nodes) {
    root.textContent = "";
    var wrap = el("div", "sh");
    nodes.forEach(function (n) { wrap.appendChild(n); });
    root.appendChild(wrap);
  }
  function gone() {
    var box = el("div", "sh-gone");
    box.appendChild(wordmark());
    box.appendChild(el("h1", null, kind === "r" ? "This recipe isn\u2019t available." : "This cook isn\u2019t available."));
    box.appendChild(button("Go to hellohettie.com", "/", false));
    show([box]);
    document.title = "Hello Hettie";
  }
  function body(title, meta) {
    var b = el("div", "sh-body");
    b.appendChild(wordmark());
    b.appendChild(el("h1", null, title));
    if (meta) b.appendChild(el("p", "meta", meta));
    b.appendChild(el("p", "line", LINE));
    b.appendChild(button("Open in Hello Hettie", "grubelly://open/share/?" + kind + "=" + encodeURIComponent(key), true));
    b.appendChild(button("Get it on the App Store", APP_STORE_URL, false));
    return b;
  }

  // While it loads: a calm placeholder, the same shape as the page.
  var ph = el("div", "sh-photo" + (kind === "c" ? " cook" : ""));
  var pb = el("div", "sh-body");
  pb.appendChild(wordmark());
  ["70%", "45%", "90%"].forEach(function (w) { var bar = el("div", "sh-bar"); bar.style.width = w; pb.appendChild(bar); });
  show([ph, pb]);

  if (!ok) return gone();
  fetch(PREVIEW + "?" + kind + "=" + encodeURIComponent(key))
    .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then(function (d) {
      if (!d || !d.available) return gone();
      if (d.kind === "recipe") {
        var photo = el("div", "sh-photo");
        if (d.cover) {
          var img = el("img");
          img.alt = d.title;
          img.onload = function () { img.className = "in"; };
          img.src = d.cover;
          photo.appendChild(img);
        }
        var meta = ["by " + (d.cook || "a Hello Hettie cook"), time(d.minutes), d.serves ? "serves " + d.serves : ""].filter(Boolean).join(" \u00b7 ");
        show([photo, body(d.title, meta)]);
        document.title = d.title + " \u00b7 Hello Hettie";
      } else if (d.kind === "cook") {
        var band = el("div", "sh-photo cook");
        var ini = (d.name || d.username || "?").replace(/\s*\(TEST\)/g, "").split(/\s+/).map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toUpperCase();
        band.appendChild(el("div", "ini", ini));
        var n = d.recipes || 0;
        show([band, body(d.name, "@" + d.username + " \u00b7 " + n + (n === 1 ? " recipe" : " recipes"))]);
        document.title = d.name + " \u00b7 Hello Hettie";
      } else gone();
    })
    .catch(gone);
})();
