/* =========================================================
   👨‍👩‍👧‍👦 قائمة المتعلّمين — الإعداد الوحيد للوحة «متابعة العائلة»
   لإضافة متعلّم: أضف سطرًا هنا فقط، ويظهر في اللوحة تلقائيًا.

   id      المعرّف في قاعدة البيانات
   source  'sessions' = ملخصات progress:report (الافتراضي لأي متعلّم جديد)
           'plan'     = جلسات جواد في records:all تحت plan/s-…
   metric  المقياس الرئيسي: label اسمه، ok و n مسار الرقمين داخل stats («ok من n»)
           (مع source:'plan' يُحسب من تحدّي البداية، ويكفي label)
   page    صفحة التفاصيل (اختياري) — code:true إذا كانت تحتاج رمز المتابعة

   لا تكتب هنا رموزًا ولا بيانات: المستودع علني.
   ========================================================= */
window.FAMILY = {
  url: 'https://cheerful-civet-746.convex.cloud',
  gapDays: 3, // تنبيه إذا مرّت هذه الأيام بدون جلسة
  learners: [
    { id: 'jawad', name: 'جواد', emoji: '🧩', source: 'plan', metric: { label: 'تحدّي البداية' }, page: { href: '../jawad/plan.html' } },
    { id: 'jehad', name: 'جهاد', emoji: '🚀', source: 'sessions', metric: { label: 'أسطر القصة من أول مرة', ok: 'story.ok', n: 'story.n' }, page: { href: '../jehad/parent.html', code: true } },
    { id: 'razan', name: 'رزان', emoji: '🌸', source: 'sessions', metric: { label: 'بطاقات المهمة من أول مرة', ok: 'firstOk', n: 'cards' }, page: { href: '../razan/parent.html', code: true } }
  ]
};
