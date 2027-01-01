/* =========================================================
   🕌 صلاتي — تعليم الصلاة خطوة خطوة لجواد
   - شخصية مرسومة من الجنب تتحرك بين وضعيات الصلاة
   - سحابة كلام: يضغطها ويسمع الذكر أو الآيات
   - «شاهد» يمشي وحده · «صلِّ معي» ينتظره يضغط «سويتها»
   - القرآن بصوت الحصري (المصحف المعلّم)، والأذكار بصوت أحد من البيت (تُسجَّل مرة)
   - لا أحمر ولا خطأ. المحتوى يُراجع من أهل البيت قبل الاعتماد
   يعتمد على: recs, put, audio(), hex(), toast(), addStars(), AR(), today(), esc()  من corner.html
   ========================================================= */
(() => {
  const PRAYERS = {
    fajr:    { name: 'الفجر',  n: 2, loud: [1,2] },
    dhuhr:   { name: 'الظهر',  n: 4, loud: [] },
    asr:     { name: 'العصر',  n: 4, loud: [] },
    maghrib: { name: 'المغرب', n: 3, loud: [1,2] },
    isha:    { name: 'العشاء', n: 4, loud: [1,2] }
  };
  const SURAHS = {
    112: { name: 'الإخلاص', ayat: 4 }, 108: { name: 'الكوثر', ayat: 3 },
    103: { name: 'العصر', ayat: 3 }, 114: { name: 'الناس', ayat: 6 }, 113: { name: 'الفلق', ayat: 5 }
  };
  const FATIHA_TXT = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ';
  const SURAH_TXT = {
    112: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    108: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
    103: 'وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
    114: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    113: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ'
  };
  /* الأذكار — تُسجَّل بصوت أحد من البيت (المفتاح = النص) */
  const DH = {
    takbir: 'اللَّهُ أَكْبَرُ',
    istiftah: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ',
    taawwudh: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
    ruku: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    rise: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ',
    rabbana: 'رَبَّنَا وَلَكَ الْحَمْدُ',
    sujud: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    jalsa: 'رَبِّ اغْفِرْ لِي',
    tashahhud: 'التَّحِيَّاتُ لِلَّهِ، وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    ibrahimiyya: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    salam: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ'
  };
  const DH_NAMES = { takbir:'التكبير', istiftah:'دعاء الاستفتاح', taawwudh:'الاستعاذة', ruku:'ذكر الركوع', rise:'الرفع من الركوع', rabbana:'ربنا ولك الحمد',
    sujud:'ذكر السجود', jalsa:'بين السجدتين', tashahhud:'التشهد', ibrahimiyya:'الصلاة الإبراهيمية', salam:'التسليم' };

  /* ---------- الوضعيات (الوجه لليسار = القبلة) ---------- */
  const P = {
    stand:  { head:[100,38], neck:[100,58], sh:[100,64], el:[93,90],  ha:[97,98],  hip:[100,122], kn:[100,162], ft:[100,200], toe:[86,200] },
    takbir: { head:[100,38], neck:[100,58], sh:[100,64], el:[86,72],  ha:[88,44],  hip:[100,122], kn:[100,162], ft:[100,200], toe:[86,200] },
    rise:   { head:[100,38], neck:[100,58], sh:[100,64], el:[99,92],  ha:[99,120], hip:[100,122], kn:[100,162], ft:[100,200], toe:[86,200] },
    ruku:   { head:[44,114], neck:[62,118], sh:[66,119], el:[84,140], ha:[100,158],hip:[112,120], kn:[108,162], ft:[108,200], toe:[94,200] },
    sujud:  { head:[52,186], neck:[66,176], sh:[72,174], el:[66,190], ha:[58,198], hip:[118,166], kn:[96,196],  ft:[132,196], toe:[136,200] },
    sit:    { head:[112,100],neck:[112,118],sh:[112,124],el:[100,160],ha:[84,176], hip:[118,186], kn:[80,194],  ft:[120,198], toe:[128,200] }
  };
  P.sitR = Object.assign({}, P.sit, { look: 1 }); P.sitL = Object.assign({}, P.sit, { look: -1 });
  const POSE_NAME = { stand:'القيام', takbir:'تكبيرة', rise:'الرفع من الركوع', ruku:'الركوع', sujud:'السجود', sit:'الجلوس', sitR:'التسليم يمين', sitL:'التسليم يسار' };

  function figure(p) {
    const L = (a, b, w, c) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const look = p.look || 0, eye = [p.head[0] - 7 + look * 9, p.head[1] - 2];
    return `<line x1="20" y1="202" x2="200" y2="202" stroke="#C9A26B" stroke-width="6" stroke-linecap="round"/>
      ${L(p.hip, p.kn, 16, '#E9E4D8')}${L(p.kn, p.ft, 14, '#E9E4D8')}${L(p.ft, p.toe, 9, '#8A6A3D')}
      ${L(p.neck, p.hip, 30, '#F4F1EA')}${L(p.neck, p.hip, 30, 'rgba(26,26,46,.06)')}
      ${L(p.sh, p.el, 11, '#EDE7DA')}${L(p.el, p.ha, 10, '#EDE7DA')}<circle cx="${p.ha[0]}" cy="${p.ha[1]}" r="6" fill="#E8B48A"/>
      <circle cx="${p.head[0]}" cy="${p.head[1]}" r="17" fill="#E8B48A"/>
      <path d="M${p.head[0] - 17} ${p.head[1] - 4} a17 17 0 0 1 34 0 z" fill="#FAF6EE" stroke="#E4DCCD"/>
      <circle cx="${eye[0]}" cy="${eye[1]}" r="2.6" fill="#1A1A2E"/>`;
  }
  let cur = P.stand, anim = null;
  function moveTo(svg, name) {
    const to = P[name], from = cur, t0 = performance.now(), D = 700;
    cancelAnimationFrame(anim);
    const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const tick = now => {
      let k = Math.min(1, (now - t0) / D); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const f = {}; for (const j in to) f[j] = Array.isArray(to[j]) ? lerp(from[j] || to[j], to[j], k) : to[j];
      svg.innerHTML = figure(f);
      if (k < 1) anim = requestAnimationFrame(tick); else cur = to;
    };
    anim = requestAnimationFrame(tick);
  }

  /* ---------- خطوات الصلاة ---------- */
  function build(pk, surah) {
    const pr = PRAYERS[pk], S = [];
    for (let r = 1; r <= pr.n; r++) {
      const loud = pr.loud.includes(r), tag = loud ? 'جهرًا' : 'سرًّا';
      if (r === 1) {
        S.push({ r, pose:'takbir', t:'تكبيرة الإحرام', say:[{k:'takbir'}], tip:'ارفع يديك عند أذنيك وقل: الله أكبر — بها تبدأ الصلاة' });
        S.push({ r, pose:'stand', t:'دعاء الاستفتاح', say:[{k:'istiftah'}], tip:'يدك اليمنى على اليسرى فوق الصدر، وعينك على مكان السجود. يُقال سرًّا' });
        S.push({ r, pose:'stand', t:'الاستعاذة والبسملة', say:[{k:'taawwudh'}], tip:'سرًّا' });
      } else {
        S.push({ r, pose:'takbir', t:`القيام للركعة ${AR(r)}`, say:[{k:'takbir'}], tip:'قم وقل: الله أكبر' });
      }
      S.push({ r, pose:'stand', t:'الفاتحة', say:[{q:1, n:7}], txt:FATIHA_TXT, tip:`تُقرأ في كل ركعة — ${tag}` });
      if (r <= 2) S.push({ r, pose:'stand', t:`سورة ${SURAHS[surah].name}`, say:[{q:surah, n:SURAHS[surah].ayat}], txt:SURAH_TXT[surah], tip:`سورة بعد الفاتحة في الركعتين الأوليين — ${tag}` });
      S.push({ r, pose:'ruku', t:'الركوع', say:[{k:'takbir'},{k:'ruku', x:3}], tip:'ظهرك مستوٍ، ويداك على ركبتيك. قل ٣ مرات: سبحان ربي العظيم' });
      S.push({ r, pose:'rise', t:'الرفع من الركوع', say:[{k:'rise'},{k:'rabbana'}], tip:'ارفع وأنت تقول: سمع الله لمن حمده، ثم: ربنا ولك الحمد' });
      S.push({ r, pose:'sujud', t:'السجدة الأولى', say:[{k:'takbir'},{k:'sujud', x:3}], tip:'سبعة أعضاء على الأرض: الجبهة مع الأنف، والكفّان، والركبتان، وأطراف القدمين' });
      S.push({ r, pose:'sit', t:'الجلسة بين السجدتين', say:[{k:'takbir'},{k:'jalsa'}], tip:'اجلس مطمئنًا وقل: رب اغفر لي' });
      S.push({ r, pose:'sujud', t:'السجدة الثانية', say:[{k:'takbir'},{k:'sujud', x:3}], tip:'مثل الأولى: سبحان ربي الأعلى ٣ مرات' });
      const last = r === pr.n;
      if (r === 2 && !last) S.push({ r, pose:'sit', t:'التشهد الأول', say:[{k:'takbir'},{k:'tashahhud'}], tip:'اجلس وقل التشهد، ثم قم للركعة الثالثة' });
      if (last) {
        S.push({ r, pose:'sit', t:'التشهد الأخير', say:[{k:'takbir'},{k:'tashahhud'},{k:'ibrahimiyya'}], tip:'التشهد ثم الصلاة على النبي ﷺ' });
        S.push({ r, pose:'sitR', t:'التسليم يمينًا', say:[{k:'salam'}], tip:'التفت بوجهك لليمين' });
        S.push({ r, pose:'sitL', t:'التسليم يسارًا', say:[{k:'salam'}], tip:'التفت لليسار — وانتهت الصلاة 🎉' });
      }
    }
    return S;
  }

  /* ---------- الصوت ---------- */
  let token = 0;
  const once = src => new Promise(r => { const a = new Audio(src); window.__prA = a; a.onended = r; a.onerror = r; a.play().catch(r); });
  async function sayAll(list, my) {
    for (const s of list) {
      if (my !== token) return;
      if (s.q) { for (let i = 1; i <= s.n; i++) { if (my !== token) return;
        await once(`https://everyayah.com/data/Husary_Muallim_128kbps/${String(s.q).padStart(3,'0')}${String(i).padStart(3,'0')}.mp3`); } }
      else { const d = audio(DH[s.k]); for (let i = 0; i < (s.x || 1); i++) { if (my !== token) return; if (d) await once(d); else await new Promise(r => setTimeout(r, 1200)); } }
    }
  }
  function stopAudio() { token++; if (window.__prA) window.__prA.pause(); }

  /* ---------- الواجهة ---------- */
  let st = null, persist3d = null;
  function home(box) {
    stopAudio();
    const last = (recs['plan/prayer'] || {});
    box.innerHTML = `<h2>🕌 صلاتي</h2><p>اختر الصلاة، وتعلّمها خطوة خطوة 🤲</p>
      <div class="choices" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${Object.entries(PRAYERS).map(([k,p])=>
        `<button class="choice num pr-p" data-k="${k}" style="font-size:26px;min-height:96px">${p.name}<br><span class="muted">${AR(p.n)} ركعات</span></button>`).join('')}</div>
      <h2 style="margin-top:16px">السورة بعد الفاتحة</h2>
      <div class="controls">${Object.entries(SURAHS).map(([n,s])=>`<button class="btn pr-s ${+n===(last.surah||112)?'primary':''}" data-n="${n}">${s.name}</button>`).join('')}</div>
      <p class="muted" style="margin-top:12px">${last.done ? `آخر صلاة تعلّمتها: ${esc(PRAYERS[last.p]?.name || '')} ⭐ (${AR(last.done)} مرة)` : ''}</p>`;
    let surah = last.surah || 112;
    box.querySelectorAll('.pr-s').forEach(b => b.onclick = () => { surah = +b.dataset.n; box.querySelectorAll('.pr-s').forEach(x => x.classList.toggle('primary', x===b)); });
    box.querySelectorAll('.pr-p').forEach(b => b.onclick = () => modeScreen(box, b.dataset.k, surah));
  }
  function modeScreen(box, pk, surah) {
    box.innerHTML = `<h2>🕌 صلاة ${PRAYERS[pk].name}</h2><p>كيف تبي تتعلمها؟</p>
      <div class="controls"><button class="btn primary" id="prW">👀 شاهد<br><span style="font-size:.75em;font-weight:400">تمشي الصلاة لحالها</span></button>
      <button class="btn blue" id="prD">🧍 صلِّ معي<br><span style="font-size:.75em;font-weight:400">تسوي الحركة وتضغط «سويتها»</span></button></div>
      <div class="controls"><button class="btn" id="prB">→ رجوع</button></div>`;
    box.querySelector('#prW').onclick = () => start(box, pk, surah, 'watch');
    box.querySelector('#prD').onclick = () => start(box, pk, surah, 'do');
    box.querySelector('#prB').onclick = () => home(box);
  }
  function start(box, pk, surah, mode) { st = { pk, surah, mode, steps: build(pk, surah), i: 0 }; cur = P.stand; if (window.Prayer3D && persist3d) Prayer3D.snap('stand'); step(box); }
  function step(box) {
    stopAudio();
    const s = st.steps[st.i], n = st.steps.length, pr = PRAYERS[st.pk];
    if (!s) return finish(box);
    const txt = s.txt || s.say.filter(x => x.k).map(x => DH[x.k] + (x.x ? ` (${AR(x.x)} مرات)` : '')).join(' • ');
    const next = st.steps[st.i + 1];
    box.innerHTML = `<div class="pr-top"><b>صلاة ${pr.name}</b><span>الركعة ${AR(s.r)} من ${AR(pr.n)}</span></div>
      <div class="pr-bar"><i style="width:${Math.round(st.i / n * 100)}%"></i></div>
      <div class="pr-stage"><div id="pr3d" aria-label="${esc(POSE_NAME[s.pose])}"></div><svg id="prFig" viewBox="0 0 220 210" hidden></svg>
        <button class="pr-bubble" id="prSay" aria-label="اسمع">🔊 ${esc(txt)}</button></div>
      <h2 style="text-align:center">${esc(s.t)}</h2><p class="muted" style="text-align:center">${esc(s.tip)}</p>
      <div class="controls">
        ${st.mode === 'do' ? `<button class="btn done" id="prNext" style="margin-top:0">✅ سويتها${next ? ' — التالي: ' + esc(next.t) : ''}</button>`
          : `<button class="btn" id="prPause">⏸ وقّف</button><button class="btn primary" id="prNext">${next ? 'التالي: ' + esc(next.t) + ' ←' : 'إنهاء ←'}</button>`}
      </div><div class="controls"><button class="btn" id="prPrev" ${st.i ? '' : 'disabled'}>→ الخطوة السابقة</button><button class="btn" id="prHome">🏠 اختيار صلاة</button></div>`;
    const svg = box.querySelector('#prFig'), v3 = box.querySelector('#pr3d');
    if (window.Prayer3D) { if (!persist3d) { persist3d = document.createElement('div'); persist3d.style.cssText = 'width:100%;height:100%'; }
      v3.appendChild(persist3d); Prayer3D.mount(persist3d); Prayer3D.pose(s.pose); }
    else { v3.hidden = true; svg.hidden = false; svg.innerHTML = figure(cur); moveTo(svg, s.pose); }
    const my = ++token;
    const run = () => sayAll(s.say, my).then(() => { if (my === token && st && st.mode === 'watch' && !st.paused) setTimeout(() => { if (my === token) { st.i++; step(box); } }, 1200); });
    setTimeout(run, 750);
    box.querySelector('#prSay').onclick = () => { stopAudio(); const m = ++token; sayAll(s.say, m); };
    box.querySelector('#prNext').onclick = () => { st.i++; if (st.mode === 'do') addStars(0); step(box); };
    box.querySelector('#prPrev').onclick = () => { st.i = Math.max(0, st.i - 1); step(box); };
    box.querySelector('#prHome').onclick = () => { st = null; home(box); };
    const pz = box.querySelector('#prPause');
    if (pz) { if (st.paused) pz.textContent = '▶ كمّل'; pz.onclick = () => { st.paused = !st.paused; if (st.paused) stopAudio(); step(box); }; }
  }
  function finish(box) {
    stopAudio();
    const pr = PRAYERS[st.pk], prev = recs['plan/prayer'] || {};
    const d = { p: st.pk, surah: st.surah, done: (prev.done || 0) + 1, last: today(), log: (prev.log || []).concat({ d: today(), p: st.pk, m: st.mode }).slice(-60) };
    recs['plan/prayer'] = d; put('plan/prayer', d).catch(() => {});
    addStars(st.mode === 'do' ? 3 : 1);
    if (window.FamilyPass) { FamilyPass.xp(st.mode === 'do' ? 400 : 150, 'صلاتي'); FamilyPass.progress('prayer'); }
    const svg0 = figure(P.sitR);
    box.innerHTML = `<div class="end"><svg viewBox="0 0 220 210" style="width:160px">${svg0}</svg><h2>تقبّل الله! 🤲</h2>
      <p>${st.mode === 'do' ? `صلّيت ${pr.name} خطوة خطوة 🌟` : `شاهدت صلاة ${pr.name} كاملة 👀`}</p>
      <div class="controls">${st.mode === 'watch' ? '<button class="btn blue" id="prTry">🧍 الحين صلِّها معي</button>' : ''}<button class="btn primary" id="prH">🕌 صلاة ثانية</button></div></div>`;
    const keep = { pk: st.pk, surah: st.surah }; st = null;
    if (box.querySelector('#prTry')) box.querySelector('#prTry').onclick = () => start(box, keep.pk, keep.surah, 'do');
    box.querySelector('#prH').onclick = () => home(box);
  }

  /* ---------- تسجيل الأذكار (لأحد من البيت) ---------- */
  let mr = null, recK = null;
  function recList(box) {
    box.innerHTML = `<h2>🎙️ أذكار الصلاة</h2><p class="muted">سجّلوا كل ذكر مرة وحدة بصوت واضح وهادئ، وسيسمعه جواد في «صلاتي». القرآن بصوت الحصري ولا يحتاج تسجيل. راجعوا النصوص وطابقوها مع ما يتعلّمه في المسجد والمدرسة.</p>
      ${Object.keys(DH).map(k => `<div class="rec" style="display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0">
        <div style="flex:1"><b>${DH_NAMES[k]}</b><div class="muted" style="font-family:var(--stim);font-size:20px">${DH[k]}</div></div>
        ${audio(DH[k]) ? `<button class="btn" data-pl="${k}" style="min-height:48px">▶</button>` : ''}
        <button class="btn ${recK===k?'primary':''}" data-rk="${k}" style="min-height:48px">${recK===k?'■ إيقاف':(audio(DH[k])?'↻ أعد':'● سجّل')}</button></div>`).join('')}`;
    box.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => once(audio(DH[b.dataset.pl])));
    box.querySelectorAll('[data-rk]').forEach(b => b.onclick = () => rec(box, b.dataset.rk));
  }
  async function rec(box, k) {
    if (mr && recK === k) { mr.stop(); return; } if (mr) return;
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('اسمحوا للمتصفح باستخدام المايكروفون'); return; }
    const ch = []; recK = k; mr = new MediaRecorder(s);
    mr.ondataavailable = e => ch.push(e.data);
    mr.onstop = () => { s.getTracks().forEach(t => t.stop()); const blob = new Blob(ch, { type: mr.mimeType || 'audio/webm' }); mr = null; recK = null;
      if (blob.size > 900000) { toast('التسجيل طويل'); return recList(box); }
      const fr = new FileReader(); fr.onload = () => { const p = 'plan/a-' + hex(DH[k]), d = { d: fr.result }; recs[p] = d; put(p, d).catch(() => toast('ما انحفظ، تأكدوا من الاتصال')); recList(box); }; fr.readAsDataURL(blob); };
    mr.start(); recList(box); setTimeout(() => { if (mr && recK === k) mr.stop(); }, 30000);
  }

  window.JawadPrayer = { home, recList, missing: () => Object.keys(DH).filter(k => !audio(DH[k])).length };
})();
