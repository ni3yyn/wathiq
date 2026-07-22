export const ingredientMasteryPro = {
  slug: 'ingredient-mastery-pro',
  lang: 'ar',
  level: 'advanced',
  totalLessons: 41,
  estimatedHours: 8,
  coverEmoji: '🧪',
  coverGradient: ['#4f46e5', '#312e81'],
  translations: { fr: 'maitrise-ingredients-pro', en: 'ingredient-mastery-pro' },
  seo: {
    title: 'دورة احتراف المكونات التجميلية - المستوى المتقدم | وثيق',
    description: 'الكورس الشامل والانتقالي من مستهلك إلى خبير تركيبات. تعلم قراءة قوائم INCI، فهم التركيزات، وتحليل الادعاءات التسويقية.',
    keywords: ['مكونات التجميل', 'كيمياء التجميل', 'قائمة INCI', 'عناية بالبشرة', 'وثيق', 'تركيبات'],
  },
  meta: {
    title: 'احتراف المكونات: المستوى المتقدم',
    subtitle: 'من مستهلك إلى خبير: الهندسة العكسية لمنتجات العناية بالبشرة',
    audience: 'المهتمين بعمق في علم العناية بالبشرة، الصيادلة، وأصحاب العلامات التجارية',
    prerequisites: 'يُفضل إكمال دورة أساسيات المكونات، لكن ليس شرطاً',
    whatYoullLearn: [
      'القراءة المتقدمة لقوائم INCI وتفكيك التركيبات المعقدة',
      'فهم التركيزات الفعالة وقاعدة الـ 1%',
      'تحليل تفاعلات المكونات واستقرار التركيبة',
      'كشف الادعاءات التسويقية الخادعة علمياً',
      'تقييم واقيات الشمس وفلاتر الحماية',
      'تطبيق سير عمل احترافي من 10 خطوات لتحليل أي منتج'
    ],
  },
  modules: [
    {
      id: 'mod-0',
      title: 'الوحدة 0: مقدمة (معاينة مجانية)',
      lessons: [
        { 
          slug: 'course-intro', 
          title: 'ما هو هذا الكورس (وما ليس هو)', 
          readTime: 3, 
          content: [
            { type: 'heading', data: { level: 2, text: 'الانتقال من مستهلك إلى خبير' } },
            { type: 'paragraph', data: 'هذا الكورس ليس روتيناً جاهزاً لحب الشباب أو التصبغات. نحن لسنا هنا لنقول لك "استخدمي المنتج س و ص". نحن هنا لنتعلم كيف نقرأ لغة التركيبات التجميلية.' },
            { type: 'html', data: `
              <div style="display:flex; align-items:center; justify-content:center; gap:20px; margin:30px 0; flex-wrap:wrap; font-family:inherit;">
                <div style="background:rgba(239, 68, 68, 0.08); border:1px dashed #ef4444; padding:20px; border-radius:12px; width:220px; text-align:center;">
                  <span style="font-size:24px;">🛒</span>
                  <h4 style="margin:10px 0 5px; color:#ef4444; font-weight:700;">مستهلك عادي</h4>
                  <p style="margin:0; font-size:0.85rem; color:#cbd5e1; line-height:1.5;">يشتري بالوعود والعلبة البراقة والتريندات</p>
                </div>
                <div style="color:var(--courses-primary); font-size:32px; display:flex; align-items:center; justify-content:center; width:40px; height:40px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(180deg); color:#10b981;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </div>
                <div style="background:rgba(16, 185, 129, 0.08); border:1px solid #10b981; padding:20px; border-radius:12px; width:220px; text-align:center; box-shadow:0 0 15px rgba(16, 185, 129, 0.1);">
                  <span style="font-size:24px;">🧪</span>
                  <h4 style="margin:10px 0 5px; color:#10b981; font-weight:700;">خبير تركيبات</h4>
                  <p style="margin:0; font-size:0.85rem; color:#cbd5e1; line-height:1.5;">يقرأ قائمة INCI ويعرف النسب والفعالية الحقيقية</p>
                </div>
              </div>
            ` },
            { type: 'paragraph', data: 'مجال التجميل مليء بالوعود الفارغة والتسويق المضلل. السلاح الوحيد الذي يملك المستهلك لحماية بشرته وماله هو المعرفة العلمية المباشرة والمجردة من العاطفة.' },
            { type: 'tip_box', data: { title: 'الهدف النهائي', text: 'بنهاية هذا الكورس، ستكونين قادرة على الإمساك بأي منتج في الصيدلية، وتحديد ما إذا كان يستحق ثمنه أو سيضر بشرتك بمجرد إلقاء نظرة مدتها 30 ثانية على ظهره.' } }
          ] 
        },
        { 
          slug: 'why-inci-matters', 
          title: 'لماذا قوائم المكونات أهم من التسويق', 
          readTime: 4, 
          content: [
            { type: 'paragraph', data: 'تنفق الشركات الملايين لجعلك تركزين على واجهة العبوة الأمامية (Front of Pack). هذه المساحة حرة نسبياً وتخضع لقوانين تسويقية فضفاضة، يمكنهم كتابة "معجزة مكافحة الشيخوخة" بأحرف ذهبية.' },
            { type: 'paragraph', data: 'لكن ظهر العبوة، وتحديداً قائمة المكونات (INCI)، هو الوثيقة القانونية والعلمية الوحيدة التي لا يمكن للشركة الكذب فيها. إنها تشبه الحمض النووي (DNA) للمنتج.' },
            { type: 'html', data: `
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:24px; margin:35px 0;">
                <div style="background:linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.05) 100%); border:1px solid rgba(255,255,255,0.08); border-radius:16px; padding:24px; position:relative; overflow:hidden;">
                  <div style="position:absolute; top:0; right:0; background:#f59e0b; color:#0f172a; padding:4px 12px; font-size:0.75rem; font-weight:800; border-bottom-left-radius:12px;">📣 واجهة العبوة (Front)</div>
                  <h4 style="margin:15px 0 10px; color:#fff; font-weight:700; font-size:1.1rem;">عبارات تسويقية براقة</h4>
                  <ul style="list-style:none; padding:0; margin:0; color:#cbd5e1; font-size:0.9rem; line-height:1.8;">
                    <li style="margin-bottom:8px; display:flex; align-items:start; gap:8px;"><span style="color:#f59e0b;">★</span> "يحتوي على حمض الهيالورونيك والصبار لترطيب عميق!"</li>
                    <li style="margin-bottom:8px; display:flex; align-items:start; gap:8px;"><span style="color:#f59e0b;">★</span> "سيروم الفيتامين C للتفتيح والنضارة الفورية!"</li>
                  </ul>
                </div>
                <div style="background:linear-gradient(135deg, rgba(16,185,129,0.02) 0%, rgba(16,185,129,0.05) 100%); border:1px solid rgba(16,185,129,0.2); border-radius:16px; padding:24px; position:relative; overflow:hidden; box-shadow:0 10px 25px -10px rgba(16,185,129,0.15);">
                  <div style="position:absolute; top:0; right:0; background:#10b981; color:#fff; padding:4px 12px; font-size:0.75rem; font-weight:800; border-bottom-left-radius:12px;">🔬 ظهر العبوة (INCI)</div>
                  <h4 style="margin:15px 0 10px; color:#10b981; font-weight:700; font-size:1.1rem;">الحقيقة العلمية المجردة</h4>
                  <ul style="list-style:none; padding:0; margin:0; color:#cbd5e1; font-size:0.9rem; line-height:1.8;">
                    <li style="margin-bottom:8px; display:flex; align-items:start; gap:8px;"><span style="color:#10b981;">✔</span> حمض الهيالورونيك موجود في ذيل القائمة بنسبة أقل من 0.1% (غير فعال)، والترطيب الأساسي من الجليسرين الرخيص.</li>
                    <li style="margin-bottom:8px; display:flex; align-items:start; gap:8px;"><span style="color:#10b981;">✔</span> فيتامين C المستخدم هو مشتق ضعيف، والنضارة المؤقتة تأتي من جزيئات الميكا (Mica) التي تعكس الضوء بصرياً فقط.</li>
                  </ul>
                </div>
              </div>
            ` }
          ] 
        },
        { 
          slug: 'skincare-myths', 
          title: 'أكبر الأساطير في العناية بالبشرة', 
          readTime: 6, 
          content: [
            { type: 'heading', data: { level: 2, text: 'خرافات دمرت الكثير من البشرات' } },
            { type: 'paragraph', data: 'قبل أن نتعمق في الكيمياء، يجب أن نفرغ عقولنا من المفاهيم الخاطئة التي رسخها التسويق و"الخبراء" الوهميون على وسائل التواصل الاجتماعي.' },
            { type: 'html', data: `
              <div style="margin:30px 0; background:rgba(30, 41, 59, 0.4); border:1px solid rgba(255,255,255,0.05); border-radius:16px; overflow:hidden;">
                <div style="padding:16px 20px; background:rgba(255,255,255,0.02); border-bottom:1px solid rgba(255,255,255,0.05); font-weight:700; color:#fff; font-size:1.1rem; display:flex; align-items:center; gap:8px;">
                  <span>⭐</span> دليل كشف الخرافات في عالم العناية بالبشرة
                </div>
                <div style="display:flex; flex-direction:column;">
                  <!-- Myth 1 -->
                  <div style="padding:20px; border-bottom:1px solid rgba(255,255,255,0.05);">
                    <div style="color:#ef4444; font-weight:700; margin-bottom:6px; font-size:0.95rem; display:flex; align-items:center; gap:6px;">❌ <span>خرافة:</span> طبيعي 100% يعني آمن وبدون آثار جانبية</div>
                    <div style="color:#10b981; font-weight:700; margin-bottom:4px; font-size:0.95rem; display:flex; align-items:center; gap:6px;">✅ <span>حقيقة:</span> التوافق الحيوي والتركيز هما الأساس</div>
                    <p style="margin:0; font-size:0.88rem; color:#94a3b8; line-height:1.6; padding-right:20px;">السموم الطبيعية والزيوت الأساسية العطرية (Essential Oils) كزيت الخزامى والليمون تعتبر المسببات الأولى للتحسس والتهاب الجلد التماسي الحاد.</p>
                  </div>
                  <!-- Myth 2 -->
                  <div style="padding:20px; border-bottom:1px solid rgba(255,255,255,0.05);">
                    <div style="color:#ef4444; font-weight:700; margin-bottom:6px; font-size:0.95rem; display:flex; align-items:center; gap:6px;">❌ <span>خرافة:</span> خالٍ من الكيماويات (Chemical-Free)</div>
                    <div style="color:#10b981; font-weight:700; margin-bottom:4px; font-size:0.95rem; display:flex; align-items:center; gap:6px;">✅ <span>حقيقة:</span> كل شيء في الكون عبارة عن مادة كيميائية</div>
                    <p style="margin:0; font-size:0.88rem; color:#94a3b8; line-height:1.6; padding-right:20px;">الماء النقي (H2O) هو مركب كيميائي. كتابة "خالٍ من الكيماويات" مجرد أسلوب تسويقي مضلل لتخويف المستهلك.</p>
                  </div>
                  <!-- Myth 3 -->
                  <div style="padding:20px;">
                    <div style="color:#ef4444; font-weight:700; margin-bottom:6px; font-size:0.95rem; display:flex; align-items:center; gap:6px;">❌ <span>خرافة:</span> البارابين مسرطن وضار جداً</div>
                    <div style="color:#10b981; font-weight:700; margin-bottom:4px; font-size:0.95rem; display:flex; align-items:center; gap:6px;">✅ <span>حقيقة:</span> البارابين من أكثر المواد الحافظة أماناً ودراسةً</div>
                    <p style="margin:0; font-size:0.88rem; color:#94a3b8; line-height:1.6; padding-right:20px;">البارابين يمنع نمو وتكاثر البكتيريا والفطريات بكفاءة عالية، وبدائله "الطبيعية" غالباً ما تسبب تعفن المنتج وتهيج البشرة.</p>
                  </div>
                </div>
              </div>
            ` },
            { type: 'tip_box', data: { title: 'ملاحظة', text: 'لا يوجد شيء اسمه "مكون سيء" بالمطلق. السمية تعتمد على الجرعة والتركيز وكيفية الاستخدام.' } }
          ] 
        }
      ]
    },
    
    // ═══════════════════════════════════════════════════
    // MODULE 1
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-1',
      title: 'الوحدة 1: كيف يعمل نظام INCI فعلياً',
      lessons: [
        { 
          slug: 'what-is-inci', 
          title: 'ما هو INCI ولماذا يجب استخدامه', 
          readTime: 4, 
          content: [
            { type: 'key_term', data: { term: 'INCI', definition: 'اختصار لـ (International Nomenclature of Cosmetic Ingredients)، وهو النظام العالمي لتسمية مكونات التجميل.' } },
            { type: 'paragraph', data: 'تخيلي لو أن كل شركة تسمي "الماء" باسم مختلف حسب لغتها أو رغبتها التسويقية؟ شركة تسميه "ماء نقي"، وأخرى "رطوبة بلورية". سيكون من المستحيل على المستهلك معرفة ماذا يشتري، ومستحيل على الطبيب تحديد المادة التي سببت حساسية لمريضه.' },
            { type: 'html', data: `
              <div style="margin:30px 0; padding:20px; background:rgba(30,41,59,0.3); border:1px dashed rgba(255,255,255,0.08); border-radius:16px; text-align:center;">
                <h4 style="color:#fff; font-weight:700; margin-top:0; margin-bottom:15px; font-size:1rem;">💡 خريطة توحيد الأسماء العالمية (INCI)</h4>
                <div style="display:flex; justify-content:center; align-items:center; gap:16px; flex-wrap:wrap;">
                  <span style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); padding:8px 16px; border-radius:30px; font-size:0.85rem; color:#cbd5e1;">بذور الورد (بالعربية)</span>
                  <span style="color:#94a3b8; font-size:18px;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(180deg); color:#94a3b8;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </span>
                  <span style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); padding:8px 16px; border-radius:30px; font-size:0.85rem; color:#cbd5e1;">Rosehip Seed (بالإنجليزية)</span>
                  <span style="color:#94a3b8; font-size:18px;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(180deg); color:#94a3b8;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </span>
                  <span style="background:rgba(16,185,129,0.1); border:1px solid #10b981; padding:10px 20px; border-radius:30px; font-size:0.9rem; color:#10b981; font-weight:700; box-shadow:0 0 10px rgba(16,185,129,0.1);">Rosa Canina Seed Oil (الاسم الموحد)</span>
                </div>
              </div>
            ` },
            { type: 'paragraph', data: 'بفضل نظام INCI، الزيت المستخلص من بذور ثمرة الورد يسمى دائماً `Rosa Canina Fruit Oil` سواء صُنع المنتج في فرنسا، كوريا، أو الجزائر.' },
            { type: 'paragraph', data: 'هذا النظام يزيل العبثية ويجبر الشركات على التحدث بلغة علمية موحدة، مما يمنحنا القدرة على قراءة المنتجات ومقارنتها بدقة.' }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يعني اختصار INCI القانوني؟',
                options: ['التسمية الدولية لمكونات التجميل', 'التحليل الصناعي الكيميائي الوطني', 'المعهد الدولي للعناية بالبشرة', 'القائمة الدولية للرموز التجارية'],
                correct: 0,
                explanation: 'INCI تعني التسمية الدولية لمكونات التجميل (International Nomenclature of Cosmetic Ingredients).'
              },
              {
                id: 'q2',
                question: 'ما هي الفائدة الأساسية من نظام INCI？',
                options: ['تخفيض تكلفة تصنيع المنتجات', 'توحيد أسماء المكونات عالمياً وبشكل علمي', 'منع الشركات من بيع المنتجات', 'تحديد صلاحية كريمات الترطيب'],
                correct: 1,
                explanation: 'الفائدة الرئيسية لـ INCI هي توحيد الأسماء عالمياً حتى يتعرف المستهلك والطبيب على المكونات بدقة بغض النظر عن لغة المنتج أو بلد المنشأ.'
              },
              {
                id: 'q3',
                question: 'كيف يُكتب اسم زيت بذور ثمرة الورد علمياً في أي قائمة INCI بالعالم؟',
                options: ['Rose Seed Oil', 'Rosa Canina Fruit Oil', 'زيت الورد الطبيعي', 'Organic Rose Serum'],
                correct: 1,
                explanation: 'يستخدم نظام INCI الاسم اللاتيني العلمي النباتي، وهو Rosa Canina Fruit Oil.'
              },
              {
                id: 'q4',
                question: 'هل يُسمح للشركات بوضع أسماء تجارية مبهمة في قائمة المكونات القانونية؟',
                options: ['نعم، لحماية سرية خلطاتهم', 'لا، يمنع القانون ذلك ويجب استخدام التسمية العلمية الموحدة', 'نعم، في حال موافقة طبيب الجلد', 'نعم، للشركات الفاخرة فقط'],
                correct: 1,
                explanation: 'قائمة المكونات هي مستند قانوني صارم ويمنع استخدام أسماء تجارية مبهمة بل يجب كتابة المكونات بأسمائها العلمية المعتمدة في الـ INCI.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'ingredient-order', 
          title: 'كيف يتم ترتيب المكونات وقاعدة الـ 1%', 
          readTime: 6, 
          content: [
            { type: 'heading', data: { level: 2, text: 'الترتيب التنازلي: المفتاح الأهم' } },
            { type: 'paragraph', data: 'القانون الذهبي لقراءة المكونات: **تُرتب المكونات تنازلياً حسب تركيزها**. المكون ذو النسبة الأعلى يكتب أولاً، يليه الأقل، وهكذا. عادة، أول 5 إلى 6 مكونات تشكل 80% إلى 90% من حجم المنتج!' },
            { type: 'heading', data: { level: 3, text: 'لكن هناك خدعة... قاعدة الـ 1%' } },
            { type: 'html', data: `
              <div style="margin:35px 0; background:linear-gradient(to bottom, rgba(30, 41, 59, 0.4), rgba(15, 23, 42, 0.6)); border:1px solid rgba(255,255,255,0.05); border-radius:16px; padding:24px;">
                <h4 style="color:#fff; font-weight:700; margin-top:0; margin-bottom:15px; font-size:1.1rem; text-align:center;">🔬 قراءة القائمة وهيكل الـ 1%</h4>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  <div style="background:rgba(16, 185, 129, 0.08); border-right:4px solid #10b981; padding:12px 16px; border-radius:4px; font-size:0.9rem; display:flex; justify-content:space-between; align-items:center;">
                    <span style="color:#10b981; font-weight:700;">1. Aqua (75%)</span>
                    <span style="color:#94a3b8; font-size:0.8rem; display:flex; align-items:center; gap:4px;">ترتيب تنازلي إلزامي <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color:#94a3b8;"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg></span>
                  </div>
                  <div style="background:rgba(16, 185, 129, 0.08); border-right:4px solid #10b981; padding:12px 16px; border-radius:4px; font-size:0.9rem; display:flex; justify-content:space-between; align-items:center;">
                    <span style="color:#10b981; font-weight:700;">2. Glycerin (10%)</span>
                    <span style="color:#94a3b8; font-size:0.8rem; display:flex; align-items:center; gap:4px;">ترتيب تنازلي إلزامي <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color:#94a3b8;"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg></span>
                  </div>
                  <div style="background:rgba(16, 185, 129, 0.08); border-right:4px solid #10b981; padding:12px 16px; border-radius:4px; font-size:0.9rem; display:flex; justify-content:space-between; align-items:center;">
                    <span style="color:#10b981; font-weight:700;">3. Niacinamide (5%)</span>
                    <span style="color:#94a3b8; font-size:0.8rem; display:flex; align-items:center; gap:4px;">ترتيب تنازلي إلزامي <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color:#94a3b8;"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg></span>
                  </div>
                  <!-- 1% Red Line -->
                  <div style="border-top:2px dashed #ef4444; margin:15px 0; position:relative; text-align:center;">
                    <span style="position:absolute; top:-12px; right:50%; transform:translateX(50%); background:#ef4444; color:#fff; font-size:0.75rem; font-weight:800; padding:2px 10px; border-radius:10px;">⚠️ خط الـ 1% الفاصل (Phenoxyethanol)</span>
                  </div>
                  <div style="background:rgba(245, 158, 11, 0.08); border-right:4px solid #f59e0b; padding:12px 16px; border-radius:4px; font-size:0.9rem; display:flex; justify-content:space-between; align-items:center;">
                    <span style="color:#f59e0b; font-weight:700;">4. Hyaluronic Acid (0.1%)</span>
                    <span style="color:#cbd5e1; font-size:0.8rem;">ترتيب عشوائي للتسويق 🔀</span>
                  </div>
                  <div style="background:rgba(245, 158, 11, 0.08); border-right:4px solid #f59e0b; padding:12px 16px; border-radius:4px; font-size:0.9rem; display:flex; justify-content:space-between; align-items:center;">
                    <span style="color:#f59e0b; font-weight:700;">5. Centella Extract (0.05%)</span>
                    <span style="color:#cbd5e1; font-size:0.8rem;">ترتيب عشوائي للتسويق 🔀</span>
                  </div>
                </div>
              </div>
            ` },
            { type: 'key_term', data: { term: 'قاعدة الـ 1% (The 1% Line)', definition: 'أي مكون يقل تركيزه في التركيبة عن 1%، يحق للشركة وضعه بأي ترتيب تريده في نهاية القائمة (بعد المكونات التي تتجاوز 1%).' } },
            { type: 'paragraph', data: 'لماذا هذا مهم؟ لأن الشركات تستغل هذا القانون لرفع المكونات "الجذابة" تسويقياً لتظهر قبل المكونات الأخرى التي تقبع تحت خط الـ 1%.' },
            { type: 'tip_box', data: { title: 'كيف تكتشفين خط الـ 1%؟', text: 'ابحثي عن المواد الحافظة مثل Phenoxyethanol. القانون يمنع استخدام هذه المادة بتركيز يفوق 1%. لذا، أي مكون يكتب بعد Phenoxyethanol، تأكدي تماماً أن تركيزه أقل من 1%!' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'كيف ترتب المكونات في قائمة الـ INCI؟',
                options: ['عشوائياً حسب رغبة المصنع', 'تصاعدياً من الأقل تركيزاً للأعلى', 'تنازلياً من الأعلى تركيزاً إلى الأقل تركيزاً', 'أبجدياً حسب اللغة اللاتينية'],
                correct: 2,
                explanation: 'تُرتب المكونات تنازلياً من الأعلى تركيزاً إلى الأقل تركيزاً.'
              },
              {
                id: 'q2',
                question: 'ما هي النسبة التقريبية التي تشكلها أول 5 إلى 6 مكونات في المنتج عادة؟',
                options: ['10% إلى 20%', '50%', '80% إلى 90%', '100% دائماً'],
                correct: 2,
                explanation: 'أول 5 إلى 6 مكونات في القائمة تشكل عادة الجزء الأكبر من حجم المنتج (من 80% إلى 90%).'
              },
              {
                id: 'q3',
                question: 'ماذا تنص "قاعدة الـ 1%" في التجميل？',
                options: ['يجب وضع 1% عطر دائماً', 'المكونات الأقل من 1% يمكن كتابتها بأي ترتيب في نهاية القائمة', 'يمنع استخدام أي مادة بنسبة تفوق 1%', 'أول مكون يجب أن تكون نسبته 1% فقط'],
                correct: 1,
                explanation: 'تنص القاعدة على أن أي مكون يقل تركيزه عن 1% يمكن كتابته بأي ترتيب في ذيل القائمة، وتستغل الشركات هذا لإظهار المكونات الفعالة متقدمة.'
              },
              {
                id: 'q4',
                question: 'ما هو المكون الحافظ الشائع الذي يساعدنا على تخمين خط الـ 1% في القائمة؟',
                options: ['Glycerin', 'Phenoxyethanol', 'Aqua', 'Dimethicone'],
                correct: 1,
                explanation: 'Phenoxyethanol لا يُسمح باستخدامه بتركيز يفوق 1%، لذا فهو المرجع الأفضل لتحديد ما يقع تحت نسبة 1%.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'fragrance-allergens', 
          title: 'مسببات الحساسية العطرية', 
          readTime: 4, 
          content: [
            { type: 'paragraph', data: 'كلمة (Fragrance) أو (Parfum) في القائمة هي "صندوق أسود". القانون يسمح للشركات بإخفاء عشرات ومئات المواد الكيميائية تحت هذه الكلمة بحجة حماية "السر التجاري" لتركيبة العطر.' },
            { type: 'paragraph', data: 'لكن، بسبب انتشار الحساسية، أجبرت القوانين الأوروبية (والتي تتبعها معظم الدول) الشركات على الإفصاح المنفصل عن 26 مادة عطرية تعتبر مسببات حساسية شائعة (Allergens)، حتى لو كانت جزءاً من العطر المخفي.' },
            { type: 'html', data: `
              <div style="margin:30px 0; overflow:hidden; border:1px solid rgba(255,255,255,0.05); border-radius:16px; background:rgba(30, 41, 59, 0.3);">
                <div style="padding:16px 20px; border-bottom:1px solid rgba(255,255,255,0.05); color:#fff; font-weight:700; font-size:1rem; display:flex; align-items:center; gap:8px;">
                  <span style="color:#ef4444;">⚠️</span> مسببات الحساسية العطرية الشائعة التي تجب مراقبتها
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1px; background:rgba(255,255,255,0.05);">
                  <div style="padding:20px; background:#1e293b;">
                    <span style="color:#ef4444; font-weight:700; font-size:1.1rem; display:block; margin-bottom:8px;">Linalool</span>
                    <p style="margin:0; font-size:0.85rem; color:#cbd5e1; line-height:1.6;">يعطي رائحة الخزامى والنعناع، يتأكسد بسرعة بالهواء ويتحول إلى مهيج للبشرة.</p>
                  </div>
                  <div style="padding:20px; background:#1e293b;">
                    <span style="color:#ef4444; font-weight:700; font-size:1.1rem; display:block; margin-bottom:8px;">Limonene</span>
                    <p style="margin:0; font-size:0.85rem; color:#cbd5e1; line-height:1.6;">يعطي رائحة الحمضيات القوية، شديد التسبب بالتهيج والاحمرار للبشرات الحساسة.</p>
                  </div>
                  <div style="padding:20px; background:#1e293b;">
                    <span style="color:#ef4444; font-weight:700; font-size:1.1rem; display:block; margin-bottom:8px;">Geraniol</span>
                    <p style="margin:0; font-size:0.85rem; color:#cbd5e1; line-height:1.6;">يعطي رائحة الورد الطبيعية، محفز قوي للتهيج والوردية عند بقائه على الجلد.</p>
                  </div>
                </div>
              </div>
            ` },
            { type: 'interactive_list', data: { 
              title: 'أشهر مسببات الحساسية التي يجب الحذر منها (خصوصاً للبشرة الحساسة):', 
              items: [
                { title: 'Linalool', content: 'مادة عطرية طبيعية موجودة في الخزامى والنعناع، شائعة جداً وتتأكسد بسهولة مسببة تحسساً.' },
                { title: 'Limonene', content: 'يعطي رائحة الحمضيات، شديد التواجد في المنتجات "المنعشة" ومحفز قوي للتهيج.' },
                { title: 'Geraniol & Citronellol', content: 'تعطي روائح وردية وزهرية. إذا كانت بشرتك حساسة أو مصابة بالوردية، تجنبي المنتجات التي تختم قائمتها بهذه الأسماء.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'لماذا تظهر العطور باسم Fragrance/Parfum ككلمة واحدة مبهمة؟',
                options: ['لأنه لا توجد مساحة كافية على العبوة', 'لحماية أسرار وتركيبات العطور تجارياً من التقليد', 'لأن العطور غير هامة بالتركيبة', 'لأن العطور مادة واحدة دائماً'],
                correct: 1,
                explanation: 'يسمح القانون للشركات بكتابة Fragrance لإخفاء الخلطات السرية المعقدة للعطور وحمايتها من التقليد.'
              },
              {
                id: 'q2',
                question: 'كم عدد المواد العطرية المسببة للحساسية التي يفرض القانون كتابتها بشكل منفصل؟',
                options: ['5 مواد', '10 مواد', '26 مادة عطرية', '50 مادة عطرية'],
                correct: 2,
                explanation: 'القوانين التجميلية تجبر الشركات على الإفصاح عن 26 مادة عطرية محددة تعتبر مسببات حساسية شائعة.'
              },
              {
                id: 'q3',
                question: 'أي من المكونات العطرية التالية يُعتبر مسبب حساسية شائع ويُكتب منفصلاً؟',
                options: ['Glycerin', 'Linalool', 'Butylene Glycol', 'Aqua'],
                correct: 1,
                explanation: 'Linalool هو مركب عطري شهير ومسجل ضمن الـ 26 مادة المسببة للتهيج الجلدي.'
              },
              {
                id: 'q4',
                question: 'هل المنتجات ذات الروائح الطبيعية المستخلصة من الزيوت الأساسية آمنة للبشرة الحساسة؟',
                options: ['نعم، لأنها طبيعية 100% ولا تسبب تهيجاً', 'لا، لأنها تحتوي طبيعياً على نفس مسببات الحساسية مثل Limonene و Geraniol', 'نعم، لأن البشرة تمتصها أسرع', 'نعم، لو كان الكحول خافضاً'],
                correct: 1,
                explanation: 'الزيوت الأساسية غنية بالمركبات العطرية مثل Limonene و Geraniol وهي مسببات حساسية قوية للبشرة الحساسة أو المصابة بالوردية.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'botanicals-ci', 
          title: 'المستخلصات النباتية وأرقام الألوان (CI)', 
          readTime: 5, 
          content: [
            { type: 'heading', data: { level: 2, text: 'لغة النباتات اللاتينية' } },
            { type: 'paragraph', data: 'المستخلصات النباتية تُكتب دائماً باسمها اللاتيني العلمي لتجنب الخلط. يتكون الاسم عادة من ثلاثة أجزاء:' },
            { type: 'html', data: `
              <div style="margin:30px 0; background:rgba(30, 41, 59, 0.4); border:1px solid rgba(255,255,255,0.05); border-radius:16px; padding:24px; text-align:center;">
                <h4 style="color:#fff; font-weight:700; margin-top:0; margin-bottom:20px; font-size:1rem;">🌿 تشريح التسمية النباتية اللاتينية في الـ INCI</h4>
                <div style="display:flex; justify-content:center; align-items:center; gap:12px; flex-wrap:wrap; font-size:1.05rem;">
                  <div style="background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.3); padding:10px 16px; border-radius:8px; color:#10b981;">
                    <div style="font-size:0.75rem; color:#cbd5e1; margin-bottom:4px;">الجنس والنوع</div>
                    <strong>Aloe Barbadensis</strong>
                  </div>
                  <span style="color:#94a3b8; font-size:1.5rem;">+</span>
                  <div style="background:rgba(59,130,246,0.1); border:1px solid rgba(59,130,246,0.3); padding:10px 16px; border-radius:8px; color:#3b82f6;">
                    <div style="font-size:0.75rem; color:#cbd5e1; margin-bottom:4px;">الجزء المستخدم</div>
                    <strong>Leaf</strong>
                  </div>
                  <span style="color:#94a3b8; font-size:1.5rem;">+</span>
                  <div style="background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.3); padding:10px 16px; border-radius:8px; color:#f59e0b;">
                    <div style="font-size:0.75rem; color:#cbd5e1; margin-bottom:4px;">طبيعة الاستخلاص</div>
                    <strong>Extract</strong>
                  </div>
                </div>
              </div>
            ` },
            { type: 'step_process', data: { steps: [
              { number: 1, title: 'الجنس والنوع', text: 'مثال: Aloe Barbadensis (نبات الصبار).' },
              { number: 2, title: 'الجزء المستخدم', text: 'هل هو المستخلص من الأوراق (Leaf) أم الجذور (Root) أم البذور (Seed)؟' },
              { number: 3, title: 'نوع الاستخلاص', text: 'هل هو مستخلص مائي/كحولي (Extract) أم زيت معصور (Oil) أم مسحوق (Powder)؟' }
            ]}},
            { type: 'heading', data: { level: 2, text: 'أرقام الألوان (CI)' } },
            { type: 'paragraph', data: 'دائماً ما تجدين في نهاية القائمة تماماً حروف CI متبوعة بأرقام، مثل `CI 19140` (اللون الأصفر) أو `CI 42090` (اللون الأزرق). هذه هي الألوان الصناعية (Color Index).' },
            { type: 'tip_box', data: { title: 'الخلاصة', text: 'الألوان الصناعية ليست ضارة بشكل عام، لكنها لا تقدم أي فائدة بيولوجية للبشرة وتضاف فقط لجعل شكل الكريم جذاباً في العلبة. إذا كانت بشرتك حساسة جداً، يُفضل المنتجات الخالية من الألوان.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'كيف تُكتب أسماء النباتات والمستخلصات الطبيعية في قائمة INCI؟',
                options: ['بأسماء شائعة باللغة الإنجليزية', 'بأسمائها اللاتينية العلمية المحددة', 'برموز رقمية تجميلية', 'حسب البلد المصنع للمستحضر'],
                correct: 1,
                explanation: 'المكونات النباتية تُكتب دائماً بأسمائها اللاتينية العلمية لتوحيدها ومنع خلط المفاهيم.'
              },
              {
                id: 'q2',
                question: 'في المكون Aloe Barbadensis Leaf Extract، ماذا تعني كلمة Leaf؟',
                options: ['مستخلص من زهرة النبات', 'مستخلص من جذور النبات', 'مستخلص من أوراق النبات', 'مستخلص من بذور النبات'],
                correct: 2,
                explanation: 'كلمة Leaf تعني الجزء المستخدم في هذا المستخلص وهو أوراق نبات الألو فيرا.'
              },
              {
                id: 'q3',
                question: 'ماذا تعني حروف وأرقام مثل CI 19140 في نهاية قائمة المكونات؟',
                options: ['مواد حافظة قوية جداً', 'مؤشر الألوان الصناعية التجميلية (Color Index)', 'درجة حموضة المنتج الهيدروجينية', 'رمز الفيتامينات المستخدمة بالتركيبة'],
                correct: 1,
                explanation: 'CI ترمز لـ Color Index وهي الرموز الرسمية للألوان المضافة للمستحضرات.'
              },
              {
                id: 'q4',
                question: 'ما الفائدة الحقيقية للألوان التجميلية (CI) لحاجز البشرة؟',
                options: ['ترميم الحاجز التالف ومحاربة التصبغات', 'تقليل التهيج الناتج عن العطور', 'لا تقدم أي فائدة بيولوجية وتضاف لتجميل مظهر الكريم فقط', 'حماية المستحضر من الأكسدة والضوء'],
                correct: 2,
                explanation: 'الألوان الصناعية ليس لها أي فائدة بيولوجية للبشرة وتضاف فقط لإرضاء المستهلك بصرياً وجعل المنتج جذاباً.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 2
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-2',
      title: 'الوحدة 2: عائلات المكونات الأساسية',
      lessons: [
        { 
          slug: 'water-based', 
          title: 'المكونات المائية (مرطبات ومذيبات)', 
          readTime: 6, 
          content: [
            { type: 'heading', data: { level: 2, text: 'أساس كل تركيبة مائية' } },
            { type: 'paragraph', data: 'في معظم المنتجات التي نستخدمها (التونر، السيروم، الكريمات)، يكون المكون الأول هو الماء (Aqua). الماء يعمل كمذيب ممتاز ووسيلة نقل للمكونات الأخرى. لكن البشرة لا تستطيع الاحتفاظ بالماء النقي المطبق عليها خارجياً، بل يتبخر ويأخذ معه رطوبة الجلد.' },
            { type: 'paragraph', data: 'لذلك، يضيف الكيميائيون المرطبات الجاذبة للماء (Humectants)، وهي جزيئات تتصرف كالإسفنج؛ تجذب الماء من الجو أو من الطبقات العميقة للجلد وتحبسه في الطبقة السطحية.' },
            { type: 'html', data: `
              <div style="margin:30px 0; overflow-x:auto;">
                <table style="width:100%; border-collapse:collapse; background:rgba(30, 41, 59, 0.3); border:1px solid rgba(255,255,255,0.05); border-radius:12px; overflow:hidden;">
                  <thead>
                    <tr style="background:rgba(255,255,255,0.03); border-bottom:1px solid rgba(255,255,255,0.08); text-align:right;">
                      <th style="padding:14px 18px; color:#fff; font-weight:700; font-size:0.95rem;">المرطب المائي</th>
                      <th style="padding:14px 18px; color:#fff; font-weight:700; font-size:0.95rem;">طريقة العمل</th>
                      <th style="padding:14px 18px; color:#fff; font-weight:700; font-size:0.95rem;">التقييم الفعلي</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
                      <td style="padding:14px 18px; color:#10b981; font-weight:700; font-size:0.9rem;">Glycerin (الجليسرين)</td>
                      <td style="padding:14px 18px; color:#cbd5e1; font-size:0.88rem;">يسحب رطوبة الجو للجلد ويقوي الحاجز الطبيعي بامتياز.</td>
                      <td style="padding:14px 18px; color:#f59e0b; font-size:0.85rem;">⭐⭐⭐⭐⭐ (ملك الترطيب بلا منازع)</td>
                    </tr>
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
                      <td style="padding:14px 18px; color:#10b981; font-weight:700; font-size:0.9rem;">Hyaluronic Acid</td>
                      <td style="padding:14px 18px; color:#cbd5e1; font-size:0.88rem;">يمتص 1000 ضعف وزنه ماء، يعطي امتلاء مؤقت للسطح.</td>
                      <td style="padding:14px 18px; color:#f59e0b; font-size:0.85rem;">⭐⭐⭐⭐ (ممتاز للنضارة المؤقتة)</td>
                    </tr>
                    <tr>
                      <td style="padding:14px 18px; color:#10b981; font-weight:700; font-size:0.9rem;">Butylene Glycol</td>
                      <td style="padding:14px 18px; color:#cbd5e1; font-size:0.88rem;">مذيب ومحسن للامتصاص، يرطب بشكل خفيف ومساعد.</td>
                      <td style="padding:14px 18px; color:#f59e0b; font-size:0.85rem;">⭐⭐⭐ (مكون قاعدي ممتاز)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ` },
            { type: 'interactive_list', data: { 
              title: 'أشهر المرطبات الجاذبة للماء:', 
              items: [
                { title: 'Glycerin (الجليسرين)', content: 'الملك غير المتوج للترطيب. رغم رخص ثمنه وبساطته، إلا أنه من أقوى المرطبات وأكثرها توافقاً مع البشرة. وجوده in بداية القائمة علامة ممتازة.' },
                { title: 'Hyaluronic Acid (حمض الهيالورونيك)', content: 'نجم التسويق! يمتص 1000 ضعف وزنه من الماء. ممتاز لإعطاء امتلاء مؤقت للسطح (Plumping)، لكنه ليس بديلاً عن الجليسرين.' },
                { title: 'Propylene / Butylene Glycol', content: 'مذيبات ومرطبات في نفس الوقت. تساعد على تحسين امتصاص المكونات الأخرى الفعالة وتمنع المنتج من التجمد في البرد.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو المكون الأكثر شيوعاً وتصدراً للقوائم المائية كمذيب؟',
                options: ['Mineral Oil', 'Glycerin', 'Aqua / الماء', 'Dimethicone'],
                correct: 2,
                explanation: 'الماء (Aqua) هو المذيب الأساسي في الغالبية العظمى من السيرومات والكريمات المائية.'
              },
              {
                id: 'q2',
                question: 'كيف تؤدي المرطبات الجاذبة للماء (Humectants) وظيفتها؟',
                options: ['عن طريق حبس الزيوت وتغطية الجلد كعازل بلاستيكي', 'عن طريق سحب الماء كالإسفنج وحبسه في الطبقة السطحية', 'عن طريق إذابة الدهون الميتة والزهم', 'عن طريق تعزيز خلايا الميلانين'],
                correct: 1,
                explanation: 'المرطبات الماصة تسحب الماء للطبقات السطحية للبشرة بفضل طبيعتها الكيميائية المحبة للماء.'
              },
              {
                id: 'q3',
                question: 'أي من المرطبات التالية يُعد الأقوى والأكثر ملاءمة ورخصاً للترطيب الأساسي؟',
                options: ['Sodium Hyaluronate', 'Butylene Glycol', 'Glycerin (الجليسرين)', 'Rosa Damascena Water'],
                correct: 2,
                explanation: 'Glycerin هو المكون المرطب المثبت والأقوى في الترطيب دون إحداث تهيج أو تكلفة عالية.'
              },
              {
                id: 'q4',
                question: 'ما المشكلة في استخدام حمض الهيالورونيك بمفرده في بيئة شديدة الجفاف دون كريم عازل؟',
                options: ['يتأكسد ويتحول إلى لون أحمر على البشرة', 'يسحب الماء من الطبقات العميقة للجلد للخارج ويسبب جفافاً إضافياً', 'يسد مسام البشرة ويزيد إفراز الزهم', 'يدمر خلايا الكولاجين تماماً'],
                correct: 1,
                explanation: 'في البيئة الجافة جداً، قد يسحب الهيالورونيك الرطوبة من أدمة الجلد إلى السطح ليتبخر سريعاً، مسبباً جفافاً شديداً ما لم نغلقه بمرطب دهني عازل.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'oils-lipids', 
          title: 'الزيوت والدهون (Oils & Lipids)', 
          readTime: 7, 
          content: [
            { type: 'paragraph', data: 'الدهون في العناية بالبشرة تلعب دورين أساسيين: إما أن تكون حواجز تمنع تبخر الماء (Occlusives) مثل الجدار الواقي، أو مطريات (Emollients) تملأ الفراغات بين خلايا الجلد الميتة لتنعيم السطح الخشن.' },
            { type: 'html', data: `
              <div style="margin:30px 0; display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:20px;">
                <!-- Plant Oils -->
                <div style="background:rgba(30,41,59,0.3); border:1px solid rgba(255,255,255,0.05); border-radius:12px; padding:20px;">
                  <span style="font-size:24px;">🌿</span>
                  <h4 style="margin:10px 0 6px; color:#fff; font-weight:700; font-size:1rem;">الزيوت النباتية (Plant Oils)</h4>
                  <p style="margin:0 0 10px; font-size:0.85rem; color:#cbd5e1; line-height:1.6;">مثل زيت الجوجوبا واللوز. غنية بالفيتامينات، ولكن بعضها قد يسد المسام.</p>
                  <span style="color:#ef4444; font-size:0.75rem; font-weight:700; background:rgba(239,68,68,0.1); padding:2px 8px; border-radius:4px;">معدل انسداد: متغير ⚠️</span>
                </div>
                <!-- Mineral Oils -->
                <div style="background:rgba(30,41,59,0.3); border:1px solid rgba(255,255,255,0.05); border-radius:12px; padding:20px;">
                  <span style="font-size:24px;">⛽</span>
                  <h4 style="margin:10px 0 6px; color:#fff; font-weight:700; font-size:1rem;">الزيوت المعدنية (Petrolatum)</h4>
                  <p style="margin:0 0 10px; font-size:0.85rem; color:#cbd5e1; line-height:1.6;">الفازلين والبارافين. عازل خارق للترطيب، آمن تماماً ولا يسبب أي حساسية.</p>
                  <span style="color:#10b981; font-size:0.75rem; font-weight:700; background:rgba(16,185,129,0.1); padding:2px 8px; border-radius:4px;">معدل انسداد: صفر ✅</span>
                </div>
                <!-- Silicones -->
                <div style="background:rgba(30,41,59,0.3); border:1px solid rgba(255,255,255,0.05); border-radius:12px; padding:20px;">
                  <span style="font-size:24px;">🧪</span>
                  <h4 style="margin:10px 0 6px; color:#fff; font-weight:700; font-size:1rem;">السيليكون (Dimethicone)</h4>
                  <p style="margin:0 0 10px; font-size:0.85rem; color:#cbd5e1; line-height:1.6;">يمنح الملمس المخملي الفاخر ويحمي الترطيب دون إحساس دهني ثقيل.</p>
                  <span style="color:#10b981; font-size:0.75rem; font-weight:700; background:rgba(16,185,129,0.1); padding:2px 8px; border-radius:4px;">معدل انسداد: صفر ✅</span>
                </div>
              </div>
            ` },
            { type: 'interactive_list', data: { 
              title: 'عائلات الدهون في التركيبات:', 
              items: [
                { title: 'الزيوت النباتية (Plant Oils)', content: 'مثل زيت الجوجوبا وزيت اللوز. غنية بالأحماض الدهنية ومضادات الأكسدة. ممتازة للتغذية، لكن بعضها قد يكون ثقيلاً ويسد المسام (Comedogenic) مثل زيت جوز الهند.' },
                { title: 'الزيوت المعدنية (Mineral Oil & Petrolatum)', content: 'الفازلين والزيوت المشتقة من البترول. رغم السمعة السيئة التي صنعها مسوقو "التجميل النظيف"، إلا أنها من أقوى الحواجز المانعة لفقدان الماء ولا تسبب حساسية إطلاقاً. مثالية للبشرة الجافة والمتهيجة.' },
                { title: 'السيليكون (Dimethicone)', content: 'مركبات غير سامة ولا تسد المسام كما يُشاع. تغطي الجلد بطبقة نفاذة للهواء، تعطي الملمس الحريري الفاخر للمنتج وتمنع فقدان الترطيب بدون ملمس دهني مزعج.' },
                { title: 'الإسترات (Esters)', content: 'زيوت مُعدلة كيميائياً في المختبر لتكون أخف، أسرع امتصاصاً، وأقل دهنية (مثل Isopropyl Myristate). تستخدم لإعطاء قوام خفيف وناعم.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هي الوظيفة الأساسية للمواد العازلة (Occlusives)؟',
                options: ['تقشير خلايا الجلد الميتة بلطف', 'منع تبخر الماء من الجلد عن طريق تشكيل حاجز واقٍ', 'تنظيف البشرة من الزيوت الزائدة والماكياج', 'تفتيح البقع الداكنة والتصبغات عميقاً'],
                correct: 1,
                explanation: 'المواد العازلة تشكل طبقة حامية على سطح الجلد تمنع فقدان الترطيب الداخلي.'
              },
              {
                id: 'q2',
                question: 'ما هي المادة العازلة الأقوى والأكثر أماناً وموثوقية في منع فقدان الماء (TEWL)؟',
                options: ['زيت جوز الهند', 'الفازلين (Petrolatum)', 'السيليكون الخفيف', 'زيت الجوجوبا'],
                correct: 1,
                explanation: 'الفازلين (Petrolatum) يقلل فقدان الترطيب بنسبة تفوق 98% وهو آمن وخالٍ من مسببات الحساسية.'
              },
              {
                id: 'q3',
                question: 'هل السيليكون (مثل Dimethicone) يسد مسام الجلد ويمنع تنفسها؟',
                options: ['نعم، لأنه مادة صناعية ثقيلة تشبه البلاستيك', 'لا، لأنه يشكل طبقة نفاذة للغازات والهواء تسمح للجلد بأداء وظائفه بحرية دون سد المسام', 'نعم، للفتيات فقط دون الرجال', 'نعم، لو وضع بتركيز أقل من 1%'],
                correct: 1,
                explanation: 'السيليكون التجميلي له هيكل جزيئي فريد يغطي الجلد بشكل نفاذ وجيد التهوية دون أن يحبس الأوساخ والزهم داخل المسام.'
              },
              {
                id: 'q4',
                question: 'ما هي الإسترات (Esters) في عالم الزيوت التجميلية؟',
                options: ['زيوت نباتية خام غير مكررة', 'زيوت معدلة كيميائياً لتكون أخف قواماً وأسرع امتصاصاً وأقل لزوجة', 'كحولات مجففة للجلد تستخدم للتعقيم', 'مكونات ملونة تجعل السيروم أحمر اللون'],
                correct: 1,
                explanation: 'الإسترات هي زيوت معدلة صيدلانياً لتمنح التركيبة خفة وانزلاقاً ممتازاً وسرعة امتصاص دون الإحساس الدهني الثقيل.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'emulsifiers', 
          title: 'المستحلبات بأنواعها (Emulsifiers)', 
          readTime: 6, 
          content: [
            { type: 'heading', data: { level: 2, text: 'كيف نمزج الزيت مع الماء؟' } },
            { type: 'paragraph', data: 'نحن نعلم أن الزيت والماء لا يختلطان. إذن، كيف نصنع كريماً أبيض متجانساً يحتوي على الاثنين؟ نحتاج إلى وسيط: المستحلب (Emulsifier). المستحلب هو جزيء له رأس يحب الماء، وذيل يحب الزيت. يمسك بالاثنين معاً ليصنع مزيجاً مستقراً.' },
            { type: 'html', data: `
              <div style="margin:30px 0; background:rgba(30, 41, 59, 0.4); border:1px solid rgba(255,255,255,0.05); border-radius:16px; padding:24px; text-align:center;">
                <h4 style="color:#fff; font-weight:700; margin-top:0; margin-bottom:20px; font-size:1rem;">🔬 كيف يربط المستحلب (Emulsifier) الزيت بالماء؟</h4>
                <div style="display:flex; justify-content:center; align-items:center; gap:20px; flex-wrap:wrap; font-size:0.95rem;">
                  <div style="background:rgba(59,130,246,0.1); border:1px solid rgba(59,130,246,0.3); padding:12px 20px; border-radius:12px; color:#3b82f6;">
                    💧 رأس يحب الماء (Hydrophilic)
                  </div>
                  <span style="color:#94a3b8; font-size:1.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(180deg); color:#94a3b8;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </span>
                  <div style="background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.3); padding:12px 20px; border-radius:12px; color:#10b981; font-weight:700;">
                    🧪 جزيء المستحلب الوسيط
                  </div>
                  <span style="color:#94a3b8; font-size:1.5rem;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(180deg); color:#94a3b8;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </span>
                  <div style="background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.3); padding:12px 20px; border-radius:12px; color:#f59e0b;">
                    🥑 ذيل يحب الدهون (Lipophilic)
                  </div>
                </div>
                <p style="margin:15px 0 0; font-size:0.85rem; color:#cbd5e1; line-height:1.6;">يرتبط الرأس بالماء والذيل بالزيت ليصنع مستحلباً متماسكاً لا ينفصل أبداً.</p>
              </div>
            ` },
            { type: 'key_term', data: { term: 'المُذيلة (Micelle)', definition: 'شكل كروي تتجمّع فيه المستحلبات بحيث تعزل قطرات الزيت داخل الماء (أو العكس)، مما يحافظ على استقرار الكريم.' } },
            { type: 'paragraph', data: 'بدون المستحلبات، ستنفصل كل الكريمات إلى طبقة ماء في الأسفل وطبقة زيت تطفو في الأعلى.' },
            { type: 'tip_box', data: { title: 'ملاحظة للمحترفين', text: 'عندما ترين مكونات مثل `Cetearyl Alcohol` أو `Glyceryl Stearate` في القائمة، لا تفزعي! هذه كحولات دهنية شمعية تعمل كمستحلبات ومطريات، وليست كحولات مجففة للجلد مثل الكحول الإيثيلي.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هي الوظيفة الأساسية للمستحلب (Emulsifier)؟',
                options: ['تنظيف البشرة وتكوين رغوة', 'ربط قطرات الزيت والماء معاً ومنع انفصالهما في العلبة', 'حماية الكريم من التحلل التأكسدي', 'تعديل حموضة التركيبة لتكون 5.5'],
                correct: 1,
                explanation: 'المستحلب هو المكون الذي يسمح بخلط الزيت والماء لتكوين كريم أو لوشن متجانس ومستقر.'
              },
              {
                id: 'q2',
                question: 'ما التركيب الجزيئي المميز للمستحلب الذي يتيح له خلط المادتين؟',
                options: ['يتكون من رأس يحب الماء وذيل يحب الزيوت والدهون', 'يتكون من حمض الكولاجين النقي', 'يتكون من ذرات كحول إيثيلي فقط', 'هو سكر أحادي لا يذوب بالماء'],
                correct: 0,
                explanation: 'رأسه المحب للماء يرتبط بالماء، وذيله المحب للدهون يرتبط بالزيت مما يخلق جسراً يدمج السائلين.'
              },
              {
                id: 'q3',
                question: 'ماذا سيحدث للكريم إذا تم استبعاد المستحلب من تركيبته؟',
                options: ['سيتحول إلى جل شفاف', 'سينفصل المستحضر إلى طبقتين: ماء بالأسفل وزيت يطفو بالأعلى', 'سيتبخر الماء بالكامل في ثانية واحدة', 'سيزيد تركيز الفيتامينات للضعف'],
                correct: 1,
                explanation: 'الزيت والماء بطبيعتهما الكيميائية يتنافران، وسينفصلان فوراً بدون وسيط يربطهما.'
              },
              {
                id: 'q4',
                question: 'هل Cetearyl Alcohol يعتبر كحولاً مجففاً وضاراً بحاجز الجلد؟',
                options: ['نعم، هو كحول معقم ومجفف ومقشر', 'لا، هو كحول دهني شمعي ومطري لطيف يعمل كمستحلب ومرطب للبشرة', 'نعم، لو وضع بتركيز يفوق 0.5%', 'لا، هو مادة ملونة للمستحضر'],
                correct: 1,
                explanation: 'الكحولات الدهنية (مثل Cetearyl, Cetyl Alcohol) هي مواد شمعية مرطبة ومستحلبة ومفيدة جداً، وتختلف تماماً عن الكحولات البسيطة المجففة (Denatured Alcohol).'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'surfactants', 
          title: 'المواد الخافضة للتوتر السطحي', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'المواد الخافضة للتوتر السطحي (Surfactants) هي المحركات الأساسية لمنتجات التنظيف كالغسولات والشامبو. تعمل هذه الجزيئات على خفض التوتر السطحي للماء ليتمكن من الارتباط بالزيوت والأوساخ المتراكمة على الجلد وشطفها بعيداً.' },
            { type: 'interactive_list', data: { 
              title: 'تصنيف المنظفات حسب قوتها:', 
              items: [
                { title: 'المنظفات القوية (Strong):', content: 'مثل Sodium Lauryl Sulfate (SLS). تنظف بعمق وتنتج رغوة كثيفة جداً، لكنها قاسية وتجرد البشرة من حاجزها الدهني الطبيعي، مما يسبب الجفاف الفوري والتهيج.' },
                { title: 'المنظفات المتوسطة (Medium):', content: 'مثل Sodium Laureth Sulfate (SLES). خضعت لعملية إدخال الإيثر (Ethoxylation) لتعديل حجم جزيئاتها مما يجعلها أقل اختراقاً للجلد وألطف بكثير من الـ SLS.' },
                { title: 'المنظفات الفائقة اللطف (Mild):', content: 'مثل Cocamidopropyl Betaine و Coco-Glucoside. تنظف الجلد دون إفساد الحاجز الدهني، وهي الخيار الأنسب للبشرة الحساسة أو المعرضة لحب الشباب.' }
              ] 
            } },
            { type: 'tip_box', data: { title: 'نصيحة اختيار الغسول', text: 'ابحثي دائماً عن الغسولات التي تعتمد على الجلوكوسيدات (Glucosides) والبيتينات (Betaines) كمكونات تنظيف رئيسية لتفادي تلف الحاجز الواقي للجلد.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'كيف تقوم المواد الخافضة للتوتر السطحي (Surfactants) بتنظيف البشرة؟',
                options: ['تزيد التوتر السطحي للماء ليصبح كالهلام', 'تخفض التوتر السطحي للماء وترتبط بالدهون لإزالتها وشطفها بالماء', 'تتفاعل كيميائياً مع خلايا الجلد الميتة وتذيبها', 'تحبس الأكسجين داخل بصيلات الشعر والمسام'],
                correct: 1,
                explanation: 'المواد خافضة التوتر السطحي تمتلك ذيولاً محبة للدهون ترتبط بالأوساخ والزهم، لتقوم المياه بجرفها أثناء الشطف.'
              },
              {
                id: 'q2',
                question: 'أي من المكونات التالية يعتبر خافض توتر سطحي قوي ومجرد للدهون الطبيعية؟',
                options: ['Coco-Glucoside', 'Sodium Lauryl Sulfate (SLS)', 'Glycerin', 'Cetearyl Alcohol'],
                correct: 1,
                explanation: 'SLS هو من أقوى المنظفات وأكثرها قسوة وتجريداً لحاجز البشرة الدهني الطبيعي.'
              },
              {
                id: 'q3',
                question: 'لماذا يُفضل استخدام Cocamidopropyl Betaine في غسولات البشرة الحساسة؟',
                options: ['لأنه مقشر كيميائي قوي للحبوب والمسام', 'لأنه منظف لطيف جداً يزيل الأتربة دون إفساد واستنزاف الدهون الطبيعية للحاجز', 'لأنه يبيض الجلد فوراً', 'لأنه يقتل بكتيريا الأكزيما تماماً'],
                correct: 1,
                explanation: 'يعتبر Cocamidopropyl Betaine من المواد المساعدة الفائقة اللطف التي تمنع جفاف الجلد وتحافظ على توازنه الطبيعي.'
              },
              {
                id: 'q4',
                question: 'ماذا يعني شعار "Sulfate-Free" في المستحضرات التجميلية؟',
                options: ['خالٍ تماماً من المياه المعدنية والزيوت الطبيعية', 'خالٍ من الكبريتات القاسية مثل SLS ومناسب لحماية حواجز البشرة الجافة والمتهيجة', 'يحتوي على 100% مستخلصات نباتية معصرة', 'أن المنتج لا يحتوي على مواد حافظة'],
                correct: 1,
                explanation: 'Sulfate-Free يعني استبدال المنظفات الكبريتية القاسية كـ SLS بمنظفات بديلة ألطف لحماية البشرة من التجريد والجفاف.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'preservatives-thickeners', 
          title: 'المواد الحافظة والمكثفات', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'أي تركيبة تحتوي على الماء تعتبر بيئة خصبة لنمو العفن، الفطريات، والبكتيريا الخطيرة. المواد الحافظة (Preservatives) ليست "شروراً كيميائية"، بل هي دروع أمان حتمية تمنع تعفن منتجاتك.' },
            { type: 'heading', data: { level: 3, text: 'أهم المواد الحافظة في التجميل' } },
            { type: 'interactive_list', data: { 
              title: 'أنواع المواد الحافظة الشهيرة:', 
              items: [
                { title: 'البارابين (Parabens):', content: 'مثل Methylparaben. المادة الأكثر أماناً واستقراراً تاريخياً بتركيزات تجميلية معتادة (أقل من 0.4%)، وكل الشائعات التي تثار حولها لا تستند لأي دراسة سريرية حقيقية على البشر.' },
                { title: 'الفينوكسي إيثانول (Phenoxyethanol):', content: 'البديل الحديث والآمن والمعتمد عالمياً بتركيز لا يتخطى الـ 1% لحفظ التركيبات المائية.' },
                { title: 'الأحماض العضوية (Organic Acids):', content: 'مثل Salicylic Acid أو Sodium Benzoate. تستخدم في المنتجات العضوية ولكن كفاءتها تعتمد بشدة على ضبط حموضة التركيبة.' }
              ] 
            } },
            { type: 'heading', data: { level: 3, text: 'المكثفات (Thickeners)' } },
            { type: 'paragraph', data: 'المكثفات هي المواد التي تعطي للمستحضر لزوجته وقوامه، فبدونها سيكون السيروم أو الكريم سائلاً تماماً كالماء الخالص.' },
            { type: 'interactive_list', data: { 
              title: 'أشهر المواد المكثفة وقوامها:', 
              items: [
                { title: 'صمغ الزانثان (Xanthan Gum):', content: 'مكثف طبيعي يمنح السيرومات انزلاقاً سلساً وملمساً هلامياً خفيفاً.' },
                { title: 'الكربومير (Carbomers):', content: 'بوليمرات صناعية تصنع الجل الشفاف المتماسك وتمنح شعوراً بالانتعاش الفوري فور ملامستها للبشرة.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما الهدف الحقيقي والأساسي من إدخال المواد الحافظة للتركيبات؟',
                options: ['زيادة سرعة امتصاص الكريم وتفتيح لون البشرة', 'منع نمو وتكاثر البكتيريا والفطريات الضارة في المنتج الذي يحتوي على الماء', 'إعطاء المستحضر رائحة منعشة تدوم طويلاً', 'حماية واجهة المنتج من بهتان الألوان'],
                correct: 1,
                explanation: 'المنتجات التي تحتوي على ماء تحتاج بشدة لمواد حافظة تمنع نمو الميكروبات الضارة التي قد تصيب البشرة بالتهابات شديدة.'
              },
              {
                id: 'q2',
                question: 'ما هي الحقيقة العلمية بخصوص عائلة البارابين (Parabens)؟',
                options: ['هي مواد سامة ومسرطنة ويجب حظرها بالكامل فوراً', 'هي مواد حافظة آمنة جداً ومدروسة سريرياً ولا تسبب خطراً بالنسب المحددة رسمياً', 'هي مكثفات طبيعية مستخلصة من الطحالب', 'هي المسؤولة عن الرغوة الكثيفة في الغسول'],
                correct: 1,
                explanation: 'البارابين من أكثر المواد الحافظة التي تم فحصها علمياً، وهي آمنة وفعالة للغاية في حماية المستحضرات.'
              },
              {
                id: 'q3',
                question: 'ما هي المادة الحافظة الشائعة التي تُستخدم كبديل آمن بتركيز لا يتخطى الـ 1%؟',
                options: ['Butylene Glycol', 'Aqua Purificata', 'Phenoxyethanol', 'Carbomer 940'],
                correct: 2,
                explanation: 'Phenoxyethanol هو البديل الحافظ الأكثر شهرة في مستحضرات العناية بالبشرة الحديثة.'
              },
              {
                id: 'q4',
                question: 'ما هي وظيفة الكربومير (Carbomer) في مستحضرات السيروم؟',
                options: ['مادة حافظة تمنع نمو البكتيريا والفطريات', 'مكثف صناعي يصنع القوام الجل الشفاف المتماسك وسهل التوزيع', 'زيت معدني يمنع فقدان الماء عبر البشرة', 'مادة عطرية برائحة الليمون المنعش'],
                correct: 1,
                explanation: 'الكربومير هو عامل مكثف بوليمري صناعي ذو كفاءة عالية في صنع جل ناعم الملمس وسريع الامتصاص.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'ph-adjusters', 
          title: 'ضوابط الحموضة ومضادات الأكسدة', 
          readTime: 4, 
          content: [
            { type: 'paragraph', data: 'درجة حموضة حاجز البشرة الطبيعي (pH) تقع في النطاق الحمضي الخفيف (بين 4.7 و 5.5). إذا كان المنتج قلوياً جداً أو حمضياً جداً، فسيحدث اضطراب كامل في البيئة المجهرية للجلد مسبباً الجفاف أو تهيج حب الشباب.' },
            { type: 'key_term', data: { term: 'منظمات الـ pH (pH Adjusters)', definition: 'مكونات تُضاف بتركيزات مجهرية لرفع حموضة التركيبة أو خفضها لكي تتوافق تماماً مع البيئة الطبيعية للجلد.' } },
            { type: 'paragraph', data: 'من أشهر هذه المواد: حمض الستريك (`Citric Acid`) لخفض الرقم الهيدروجيني وتخفيف القلوية، وهيدروكسيد الصوديوم (`Sodium Hydroxide`) لرفع الرقم الهيدروجيني وتقليل الحموضة الشديدة.' },
            { type: 'heading', data: { level: 3, text: 'المواد الخلابية ومضادات الأكسدة للتركيبة' } },
            { type: 'paragraph', data: 'المواد الخلابية مثل `Disodium EDTA` تلتصق بأيونات المعادن الشاردة الموجودة في الماء لمنعها من التفاعل مع المواد الفعالة وإتلاف المنتج أو تغيير لونه ورائحته بمرور الوقت.' }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هي درجة الحموضة (pH) الطبيعية والصحية لحاجز البشرة؟',
                options: ['قلوية تماماً (pH 8 إلى 9)', 'متعادلة كلياً (pH 7)', 'حمضية خفيفة (بين 4.7 و 5.5)', 'حمضية شديدة وقارصة (pH 1 إلى 2)'],
                correct: 2,
                explanation: 'البشرة بطبيعتها تمتلك غلافاً حمضياً خفيفاً يتراوح بين 4.7 و 5.5 لحمايتها من الميكروبات.'
              },
              {
                id: 'q2',
                question: 'ما هي وظيفة Citric Acid (حمض الستريك) الأساسية في الكريمات؟',
                options: ['مكثف يعطي الكريم ثقله ولزوجته الشمعية', 'منظم pH يستخدم لخفض الحموضة الزائدة وجعل المنتج متوازناً ولطيفاً', 'مادة عازلة تحبس الماء كالفازلين', 'منظف رغوي قوي يزيل الرؤوس السوداء'],
                correct: 1,
                explanation: 'حمض الستريك هو حمض ضعيف يضاف بكميات دقيقة جداً لضبط وتخفيض الرقم الهيدروجيني للمستحضر التجميلي.'
              },
              {
                id: 'q3',
                question: 'ما هي الوظيفة الحقيقية لـ Disodium EDTA في القائمة؟',
                options: ['تفتيح البقع الداكنة والتصبغات بعد الحبوب', 'مادة خلابية ترتبط بالمعادن وتمنع تدهور جودة واستقرار المستحضر', 'مادة عطرية تعطي رائحة الخزامى المنعشة', 'سيليكون خفيف يمنح انزلاقاً حريرياً'],
                correct: 1,
                explanation: 'Disodium EDTA هي مادة خلابية (Chelating Agent) تمسك بالشوائب المعدنية في الماء لمنع تلف واستقرار التركيبة.'
              },
              {
                id: 'q4',
                question: 'ماذا سيحدث للبشرة لو استخدمنا غسولاً قلوياً جداً (pH 9 مثلاً) بانتظام؟',
                options: ['ستصبح البشرة أكثر نضارة ومقاومة لعوامل التقدم بالسن', 'سيتلف الحاجز الحمضي للجلد وتزداد احتمالية الالتهاب والتكاثر البكتيري لحب الشباب', 'سيتم تحفيز إنتاج الكولاجين في الأدمة مباشرة', 'لا يوجد أي تأثير يذكر لأن الغسول يُشطف بالماء'],
                correct: 1,
                explanation: 'الغسولات القلوية تنزع الدهون وتخل بـ pH الجلد مما يوفر بيئة ملائمة للبكتيريا الضارة والالتهابات الحادة.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 3
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-3',
      title: 'الوحدة 3: المكونات الفعالة (Functional Ingredients)',
      lessons: [
        { 
          slug: 'vitamins-abc', 
          title: 'الفيتامينات: A، C، E والنياسيناميد', 
          readTime: 8, 
          content: [
            { type: 'heading', data: { level: 2, text: 'الرباعي الذهبي لمكافحة علامات تقدم السن والتصبغات' } },
            { type: 'paragraph', data: 'تعتبر الفيتامينات من أكثر المكونات المدعومة بالدراسات العلمية السريرية لإحداث تغيير حقيقي في خلايا البشرة.' },
            { type: 'interactive_list', data: { 
              title: 'دليل الفيتامينات التجميلية بالتفصيل:', 
              items: [
                { title: 'فيتامين A (الريتينويدات):', content: 'مثل Retinol و Retinyl Palmitate. يعمل على تسريع تجديد خلايا الجلد وتحفيز إنتاج الكولاجين. يحتاج الريتينول إلى التحول داخل الجلد إلى حمض الريتينويك الفعال ليعطي نتائجه.' },
                { title: 'فيتامين C (حمض الأسكوربيك):', content: 'L-Ascorbic Acid هو الشكل النقي والأنشط، مضاد أكسدة خارق ومحفز للكولاجين، لكنه غير مستقر إطلاقاً ويتلف بالضوء والهواء. مشتقاته مثل Sodium Ascorbyl Phosphate أكثر استقراراً ولكنها أبطأ فعالية.' },
                { title: 'النياسيناميد (فيتامين B3):', content: 'المكون متعدد الفوائد. يقوي الحاجز الواقي، يهدئ الاحمرار، ينظم إفراز الدهون، ويفتح التصبغات. التركيز المثالي والأكثر أماناً يقع بين 2% و 5%.' },
                { title: 'فيتامين E (Tocopherol):', content: 'مضاد أكسدة زيتي قوي يعمل بتناغم تام مع فيتامين C لحماية البشرة من الجذور الحرة والتلف الناتج عن الأشعة فوق البنفسجية.' }
              ] 
            } },
            { type: 'tip_box', data: { title: 'احذري تركيزات التسويق للنياسيناميد', text: 'طرح منتجات بتركيز 10% أو 20% نياسيناميد هو مجرد حيلة تسويقية؛ الدراسات السريرية تثبت أن الفعالية القصوى تكتمل عند تركيز 5%، وما فوق ذلك يزيد فقط من احتمالية تهيج وحساسية البشرة.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'أي من أشكال فيتامين A التالية يحتاج لخطوات تحول داخل الجلد ليكون نشطاً؟',
                options: ['Retinol', 'Retinoic Acid', 'Isotretinoin', 'Tretinoin'],
                correct: 0,
                explanation: 'الريتينول (Retinol) هو جزيء غير نشط ويجب أن يتحول في خلايا الجلد أولاً إلى ريتينال ثم إلى حمض الريتينويك النشط.'
              },
              {
                id: 'q2',
                question: 'ما هي المشكلة الأكبر في فيتامين C النقي (L-Ascorbic Acid)؟',
                options: ['لونه أزرق غير جذاب', 'رخيص الثمن وصعب الحصول عليه', 'غير مستقر إطلاقاً ويتأكسد ويتلف بسرعة بالضوء والهواء والماء', 'لا يمتص نهائياً من سطح الجلد'],
                correct: 2,
                explanation: 'حمض الأسكوربيك النقي هو جزيء غير مستقر كيميائياً، ويتحلل بسرعة ويفقد مفعوله ويتحول للون بني محمر.'
              },
              {
                id: 'q3',
                question: 'ما هو التركيز المثالي والآمن للنياسيناميد (فيتامين B3) الذي يوصي به العلماء؟',
                options: ['0.01%', 'من 2% إلى 5%', '20% فما فوق', '99% صافي'],
                correct: 1,
                explanation: 'التركيزات المثبتة علمياً لترميم الجلد وتنظيم الدهون دون التسبب بتهيج غير مرغوب تقع بين 2% و 5%.'
              },
              {
                id: 'q4',
                question: 'لماذا يُفضل دمج فيتامين E (Tocopherol) مع فيتامين C في سيرومات النضارة؟',
                options: ['لأنهما يعطيان رغوة ممتازة وسهلة الشطف', 'لأنهما يعملان بالتآزر ويعيد فيتامين C تنشيط فيتامين E المضاد للأكسدة لمضاعفة الفعالية', 'لأنهما يلغيان مفعول بعضهما لتجنب تهيج البشرة الحساسة', 'لتفادي ضرورة وضع مواد حافظة بالمنتج'],
                correct: 1,
                explanation: 'فيتامين C وفيتامين E يعملان معاً كفريق متكامل؛ يقوم فيتامين C بإعادة بناء وتنشيط فيتامين E المتأكسد مما يمنح حماية أطول للبشرة.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'peptides-ceramides', 
          title: 'الببتيدات، السيراميد والبانثينول', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'بينما تعمل المقشرات والفيتامينات على تجديد البشرة وتحفيزها، تركز هذه المجموعة بالكامل على البناء والإصلاح والترميم وحماية رطوبة الجلد.' },
            { type: 'interactive_list', data: { 
              title: 'مكونات الترميم والبناء:', 
              items: [
                { title: 'السيراميد (Ceramides):', content: 'الدهون الأساسية التي تمثل 50% من إسمنت حاجز البشرة. ابحثي عن Ceramides (NP, AP, EOP). تعمل على ربط خلايا الجلد ببعضها بقوة لمنع تسرب الرطوبة للخارج ودخول المثيرات للداخل.' },
                { title: 'الببتيدات (Peptides):', content: 'سلاسل أحماض أمينية قصيرة تعمل كإشارات لاسلكية تخبر الخلايا بإنتاج المزيد من الكولاجين والإيلاستين، مما يقلل مظهر التجاعيد التعبيرية بمرور الوقت.' },
                { title: 'البانثينول (Panthenol):', content: 'مشتق من فيتامين B5. يسحب الماء داخل الجلد بامتياز ويهدئ الاحمرار ويسرع شفاء التشققات والجروح الناتجة عن التقشير المفرط.' }
              ] 
            } },
            { type: 'tip_box', data: { title: 'قاعدة ذهبية للسيراميد', text: 'يعمل السيراميد بكفاءة مضاعفة عندما يقترن بـ الكوليسترول (Cholesterol) والأحماض الدهنية (Fatty Acids) بنسبة متوازنة تماثل دهون الجلد الطبيعية.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هي النسبة التقريبية التي يمثلها السيراميد في إسمنت دهون حاجز البشرة؟',
                options: ['5%', '10%', '50%', '90%'],
                correct: 2,
                explanation: 'يمثل السيراميد حوالي 50% من دهون الطبقة القرنية، وهو العنصر الأهم لحمايتها وتماسكها.'
              },
              {
                id: 'q2',
                question: 'كيف تؤثر الببتيدات (Peptides) على تجاعيد الجلد وتماسكها؟',
                options: ['تقشير السطح بعمق لإزالة الخلايا الميتة', 'تعمل كإشارات خلوية تحفز إنتاج الكولاجين والإيلاستين بالجلد', 'تحبس الترطيب مثل الفازلين كحاجز عازل', 'تنظم هرمون الأندروجين المسبب لحب الشباب'],
                correct: 1,
                explanation: 'الببتيدات هي سلاسل بروتينية قصيرة ترسل أوامر لخلايا الأدمة لصنع وتجديد الكولاجين.'
              },
              {
                id: 'q3',
                question: 'ما هي الفائدة الكبرى لمادة البانثينول (Panthenol) للبشرة؟',
                options: ['تقشير الرؤوس السوداء وتنظيف المسام', 'مغناطيس للرطوبة ومهدئ ممتاز للالتهابات ويسرع شفاء الجلد التالف', 'مقاومة بكتيريا حب الشباب وتطهير الجلد', 'تعديل لون ومظهر كريمات الأساس'],
                correct: 1,
                explanation: 'البانثينول (برو-فيتامين B5) هو مرطب ومرمم ومهدئ رائع للبشرة الملتهبة والمتقشرة.'
              },
              {
                id: 'q4',
                question: 'ما المزيج الدهني المثالي والأكثر كفاءة لترميم حاجز البشرة التالف؟',
                options: ['الماء الخالص مع عطور طبيعية صبارية', 'سيراميد وكوليسترول وأحماض دهنية بنسبة متوازنة (3:1:1)', 'حمض الجليكوليك ممزوجاً مع مقشر السكر والليمون', 'زيوت ثقيلة مثل زيت الزيتون الصافي فقط'],
                correct: 1,
                explanation: 'دهون الجلد تترابط في حاجز البشرة بنسبة ذهبية (سيراميد، كوليسترول، أحماض دهنية) والمنتجات التي تحاكي هذه النسبة تعيد بناء الحاجز أسرع.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'acids', 
          title: 'أحماض التقشير (AHA, BHA, PHA)', 
          readTime: 7, 
          content: [
            { type: 'heading', data: { level: 2, text: 'كيف تعمل المقشرات الكيميائية؟' } },
            { type: 'paragraph', data: 'تعمل الأحماض على تكسير الروابط الكيميائية التي تربط خلايا الجلد الميتة بالسطح، مما يسمح لها بالتساقط والكشف عن بشرة جديدة ناعمة.' },
            { type: 'interactive_list', data: { 
              title: 'عائلات الأحماض التجميلية:', 
              items: [
                { title: 'أحماض ألفا هيدروكسي (AHAs):', content: 'مثل Glycolic Acid و Lactic Acid. قابلة للذوبان في الماء وتعمل على تفتيح التصبغات السطحية وترطيب الجلد. حمض الجليكوليك هو الأصغر حجماً والأكثر فاعلية (ولكنه الأكثر تهيجاً).' },
                { title: 'أحماض بيتا هيدروكسي (BHAs):', content: 'مثل Salicylic Acid. أحماض محبة للدهون تخترق الزهم داخل المسام العميقة لتنظيفها وعلاج الرؤوس السوداء وحب الشباب.' },
                { title: 'أحماض بولي هيدروكسي (PHAs):', content: 'مثل Gluconolactone. جزيئات ضخمة تقشر بلطف شديد على سطح الجلد فقط دون التسبب بالتهيج، وهي البديل المثالي للبشارات الحساسة والوردية.' }
              ] 
            } },
            { type: 'myth_buster', data: { myths: [
              { question: '❌ أسطورة: "يجب تقشير البشرة يومياً للحصول على النضارة"', answer: 'حقيقة: التقشير اليومي بالأحماض يدمر حاجز البشرة تماماً ويؤدي إلى احمرار مزمن وبثور تهيجية مائية. 2 إلى 3 مرات أسبوعياً كافية جداً للبشرة.' }
            ] } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'أي نوع من الأحماض يعتبر محباً للدهون وقادراً على التغلغل داخل مسام الزهم لعلاج حب الشباب؟',
                options: ['أحماض ألفا هيدروكسي (AHAs)', 'أحماض بولي هيدروكسي (PHAs)', 'أحماض بيتا هيدروكسي (BHAs) مثل الساليسيليك', 'حمض الهيالورونيك'],
                correct: 2,
                explanation: 'أحماض BHA (حمض الساليسيليك) هي أحماض قابلة للذوبان بالزيت وتخترق الغدد الدهنية لتنظيفها.'
              },
              {
                id: 'q2',
                question: 'ما هو أصغر أحماض AHA حجماً وأسرعها اختراقاً وتأثيراً (وأكثرها تحفيزاً للحساسية)؟',
                options: ['Lactic Acid', 'Glycolic Acid (حمض الجليكوليك)', 'Salicylic Acid', 'Mandellic Acid'],
                correct: 1,
                explanation: 'حمض الجليكوليك هو الأصغر جزيئياً بين أحماض AHA مما يتيح له النفاذ بسرعة وعمق، لكنه يتطلب حذراً للبشرة الحساسة.'
              },
              {
                id: 'q3',
                question: 'لماذا تعتبر أحماض PHA (مثل Gluconolactone) مثالية للبشرة الحساسة والوردية؟',
                options: ['لأنهما لا تقشر الجلد أبداً وتعمل كعازل مائي', 'لأن جزيئاتها ضخمة جداً فلا تخترق لعمق البشرة وتقشر بلطف على السطح فقط دون إحداث تهيج', 'لأنها تحارب بكتيريا الحبوب أسرع من الـ BHA', 'لأنها لا تحتاج لمواد حافظة'],
                correct: 1,
                explanation: 'أحماض PHA جزيئاتها كبيرة جداً بالمقارنة بـ Glycolic Acid، لذا لا تسبب تهيجاً وتعمل بلطف شديد على سطح البشرة.'
              },
              {
                id: 'q4',
                question: 'كم مرة يُنصح باستخدام مقشرات الأحماض أسبوعياً لتفادي تلف الحاجز؟',
                options: ['مرتين باليوم (صباحاً ومساءً)', 'يومياً كجزء رئيسي من كل روتين', 'من 2 إلى 3 مرات أسبوعياً كافٍ جداً', 'مرة واحدة كل شهرين فقط'],
                correct: 2,
                explanation: 'التقشير اليومي المفرط يفكك دهون الحاجز الجلدي، والاعتدال بـ 2 إلى 3 مرات أسبوعياً كافٍ ومفيد.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'brightening', 
          title: 'مكونات التفتيح (أربوتين، ترانيكساميك، كوجيك)', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'تحدث البقع الداكنة والتصبغات نتيجة إفراز مفرط لصبغة الميلانين بواسطة خلايا الميلانين في الجلد. مكونات التفتيح الآمنة تعمل على تثبيط هذا الإنتاج دون تدمير الخلايا.' },
            { type: 'interactive_list', data: { 
              title: 'آليات عمل مكونات التفتيح:', 
              items: [
                { title: 'ألفا أربوتين (Alpha Arbutin):', content: 'مستخلص نباتي يتحلل ببطء إلى هيدروكينون آمن، يثبط إنزيم Tyrosinase المسؤول عن تشكيل الصبغة. النسبة القياسية الفعالة هي 2%.' },
                { title: 'حمض الترانيكساميك (Tranexamic Acid):', content: 'يوقف الإشارات الالتهابية التي تحفز إنتاج الميلانين بعد التعرض للشمس أو حب الشباب، مما يجعله رائعاً لعلاج الكلف والتصبغات الحمراء.' },
                { title: 'حمض الكوجيك (Kojic Acid):', content: 'مستخلص من الفطريات يعيق عمل إنزيم إنتاج الصبغة ويفضل دمجه مع مضادات الأكسدة لتعزيز مفعوله.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'كيف يعمل الألفا أربوتين (Alpha Arbutin) على تفتيح التصبغات؟',
                options: ['عن طريق تقشير وحرق الجلد السطحي التالف', 'عن طريق تثبيط إنزيم Tyrosinase المسؤول عن تشكيل صبغة الميلانين في الخلايا', 'عن طريق إيقاف الدورة الدموية في البشرة', 'عن طريق ترطيب الجلد بشكل كثيف'],
                correct: 1,
                explanation: 'ألفا أربوتين يثبط الإنزيم المسؤول عن بناء صبغة الميلانين تدريجياً وبأمان تام.'
              },
              {
                id: 'q2',
                question: 'ما هي الميزة الفعالة لحمض الترانيكساميك (Tranexamic Acid) في علاج البقع؟',
                options: ['يقوم بتقشير البشرة بسرعة وتأشيرها', 'yمنع الإشارات الالتهابية الناتجة عن الشمس أو الحبوب والتي تحفز إنتاج الصبغة', 'هو زيت ثقيل يحبس الرطوبة', 'يُستخدم كمادة معطرة ممتازة'],
                correct: 1,
                explanation: 'حمض الترانيكساميك يتدخل في المسار الالتهابي الذي يسبق إفراز الميلانين، وهو فعال جداً للكلف والـ PIE.'
              },
              {
                id: 'q3',
                question: 'ما هو المزيج المثالي لروتين تفتيح التصبغات العنيدة بأقصى كفاءة؟',
                options: ['خلط السكر والليمون والصبار يومياً', 'مكون يثبط الصنع (مثل الأربوتين) مع مكون يمنع انتقال الصبغة (مثل النياسيناميد)', 'استخدام واقي شمس منزلي بدون أي سيرومات تفتيح', 'مقشر حمض جليكوليك 30% يومياً'],
                correct: 1,
                explanation: 'الهجوم المزدوج على التصبغات (منع إنتاج الصبغة بالخلايا ومنع انتقالها لسطح الجلد بالنياسيناميد) يعطي أسرع وأفضل النتائج الطبية.'
              },
              {
                id: 'q4',
                question: 'ما هو المصدر الطبيعي لحمض الكوجيك (Kojic Acid) الشائع للتفتيح؟',
                options: ['يستخلص كمنتج ثانوي لتخمير بعض أنواع الفطريات ورز الساكي', 'يُستخلص من قشور الليمون والبرتقال', 'يستخرج من آبار البترول العميقة', 'هو حمض دهني موجود في لحوم الأسماك'],
                correct: 0,
                explanation: 'حمض الكوجيك مستخلص فطري طبيعي ناتج عن عمليات التخمير العضوية وهو مثبط ممتاز لإنزيم Tyrosinase.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 4
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-4',
      title: 'الوحدة 4: فهم التركيزات',
      lessons: [
        { 
          slug: 'first-ingredient-myth', 
          title: 'لماذا المكون الأول ليس الأقوى دائماً', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'يعتقد الكثير من المستهلكين خطأً أن المكونات التي تتصدر بداية قائمة INCI هي المكونات الوحيدة الفعالة، وأن المكونات الموجودة في ذيل القائمة لا قيمة لها. هذا ليس صحيحاً بالضرورة.' },
            { type: 'paragraph', data: 'الماء والمذيبات والمطريات يجب أن تشكل 70% إلى 90% من المنتج كحامل ومذيب للمكونات الأخرى لتصل للجلد بقوام كريمي أو سيروم مقبول.' },
            { type: 'interactive_list', data: { 
              title: 'الفعالية التجميلية لا تقاس بالكمية، بل بنوعية المكون وعمله:', 
              items: [
                { title: 'الريتينول:', content: 'تركيز 0.1% إلى 0.5% هو تركيز قوي جداً وفعال سريرياً لإحداث تغيير في الخلايا. إذا وضع بنسبة 10% فسيحرق الجلد تماماً!' },
                { title: 'الببتيدات:', content: 'فعالة للغاية بتركيزات تقع في أجزاء من المليون (PPM) وتؤدي وظيفتها التنبيهية للخلايا بكفاءة وهي في نهاية القائمة.' },
                { title: 'البانثينول والجليسرين:', content: 'مكونات ترطيب ممتازة وفعالة عند استخدامها بنسب مرتفعة (بين 2% إلى 10%) وتتصدر القوائم عادة.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'لماذا يُكتب الماء أو المذيب كأول مكون في قائمة الـ INCI؟',
                options: ['لأنه المادة الوحيدة الفعالة في الزجاجة', 'لأن التركيبة تحتاج لوسط سائل بنسبة 70% إلى 90% لإذابة المكونات الأخرى وتسهيل توزيعها', 'لأنه يعطي رائحة للمستحضر', 'لأن القوانين تجبر على وضع الماء أولاً دائماً بغض النظر عن النسبة'],
                correct: 1,
                explanation: 'الماء يعمل كمذيب ممتاز وناقل ولا غنى عنه ليشكل أساس القوام الكريمي أو المائي للمستحضر.'
              },
              {
                id: 'q2',
                question: 'هل المكونات الموجودة في ذيل قائمة INCI دائماً غير مجدية؟',
                options: ['نعم، لأنها توضع للتسويق والادعاء الكاذب فقط', 'لا، لأن بعض المكونات كالريتينول والببتيدات فعالة وقوية بتركيزات بالغة الضآلة (مثل 0.1%)', 'نعم، لو كان المنتج رخيص الثمن', 'لا، لأنها تتفاعل مع زجاج العبوة'],
                correct: 1,
                explanation: 'بعض المكونات النشطة لها فاعلية جزيئية هائلة عند تركيزات ضئيلة جداً، وإذا زادت نسبتها تضر الجلد، لذا توضع في ذيل القائمة.'
              },
              {
                id: 'q3',
                question: 'ما هو التركيز المثالي والآمن للريتينول النقي في السيرومات المنزلية؟',
                options: ['10% فما فوق', 'من 0.1% إلى 0.5%', '0.001%', '50%'],
                correct: 1,
                explanation: 'النطاق الطبي الفعال والآمن لتقشير وتجديد البشرة منزلياً بالريتينول الصافي يقع عادة بين 0.1% و 0.5%.'
              },
              {
                id: 'q4',
                question: 'ما كيف ترتبط نسبة المكون بموقعه القانوني في قائمة المكونات؟',
                options: ['تُرتب تصاعدياً من الأقل للأعلى', 'تُرتب عشوائياً حسب التكلفة', 'تُرتب تنازلياً حسب تركيز المادة الفعلي', 'تُرتب أبجدياً بالكامل'],
                correct: 2,
                explanation: 'موقع المكون يُحدد تنازلياً حسب تركيزه الفعلي في التركيبة من المكون ذو التركيز الأكبر للأقل.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'effective-dose', 
          title: 'التركيز الفعال vs الحد الأقصى المفيد', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'لكل مكون نشط نطاق علاجي محدد (Therapeutic Window). زيادة التركيز عن الحد الأقصى المفيد لا تؤدي لزيادة الفعالية، بل ترفع بشكل حاد من احتمالية تهيج الجلد وتدمير الحاجز الواقي.' },
            { type: 'interactive_list', data: { 
              title: 'النطاقات الفعالة للمكونات الشائعة:', 
              items: [
                { title: 'حمض الساليسيليك (BHA):', content: 'النطاق المثالي الفعال والمعتمد طبياً لعلاج الرؤوس السوداء وحب الشباب هو 0.5% إلى 2% فقط للتركيبات التي تترك على الجلد.' },
                { title: 'النياسيناميد (Niacinamide):', content: 'الدراسات العلمية تم إجراؤها بتركيز 2% إلى 5%. التركيزات التسويقية الضخمة مثل 15% أو 20% غير مدعومة علمياً وتسبب تهيجاً للكثيرين.' },
                { title: 'حمض الجليكوليك (AHA):', content: 'النطاق الفعال للتقشير المنزلي الآمن هو 4% إلى 8%. تخطي هذه النسبة بالمنزل دون إشراف يزيد من حروق الجلد الكيميائية.' }
              ] 
            } },
            { type: 'tip_box', data: { title: 'قاعدة هامة', text: 'قبل شراء أي مستحضر تجميلي، ابحثي عن التركيز الفعال المثبت بالدراسات ولا تنخدعي بالسباق الرقمي للشركات التجميلية.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يعني مصطلح "الحد الأقصى المفيد" لمكون تجميلي؟',
                options: ['التركيز الذي إذا زادت النسبة بعده تسبب تهيجاً دون فائدة إضافية حقيقية للجلد', 'الحد الذي يمنع القانون بيع المنتج بسببه', 'أقصى نسبة يمكن للمصانع شراؤها لخلط المكونات', 'النسبة التي تجعل المستحضر مستقراً كيميائياً'],
                correct: 0,
                explanation: 'الحد الأقصى المفيد هو عتبة الفعالية؛ حيث يتوقف تصاعد الفعالية ويبدأ تصاعد التهيج والأعراض الجانبية.'
              },
              {
                id: 'q2',
                question: 'ما هو التركيز الطبي الفعال لحمض الساليسيليك (BHA) في سيرومات المسام وحب الشباب؟',
                options: ['0.01%', 'من 0.5% إلى 2%', '10% إلى 20%', '50%'],
                correct: 1,
                explanation: '2% هي النسبة المعيارية والقصوى الفعالة والآمنة لحمض الساليسيليك لعلاج حب الشباب دون التسبب بأضرار للحاجز.'
              },
              {
                id: 'q3',
                question: 'لماذا يُعتبر تسويق سيروم يحتوي على 20% نياسيناميد غير مفيد سريرياً؟',
                options: ['لأن النياسيناميد لا يذوب بنسبة تفوق 1%', 'لأن النياسيناميد يسبب الحساسية بجميع تركيزاته', 'لأن الفعالية تكتمل علمياً عند 5%، وما فوق ذلك يرفع التهيج فقط دون فائدة مرجوة', 'لأن لونه يصبح أسود'],
                correct: 2,
                explanation: 'الدراسات السريرية أثبتت أن نسبة 2% إلى 5% تعطي النتائج الكاملة للنياسيناميد، والنسب المرتفعة تهدف لجذب المستهلك بأرقام ضخمة فقط.'
              },
              {
                id: 'q4',
                question: 'ما هو النطاق الآمن والفعال لحمض الجليكوليك (AHA) للتقشير المنزلي بانتظام؟',
                options: ['0.1% إلى 0.5%', 'من 4% إلى 8%', '30% إلى 50%', '99%'],
                correct: 1,
                explanation: 'تركيز 4% إلى 8% من حمض الجليكوليك يقدم تقشيراً لطيفاً وفعالاً للمنزل دون تعريض البشرة للحروق الكيميائية.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'marketing-concentrations', 
          title: 'تركيزات التسويق ومتى يتفوق 0.1% على 10%', 
          readTime: 7, 
          content: [
            { type: 'heading', data: { level: 2, text: 'خدعة المزيج الكلي (The Raw Blend Trick)' } },
            { type: 'paragraph', data: 'كيف يمكن لشركة أن تبيع سيروم ببتيدات بتركيز "10%" بسعر رخيص جداً؟ الخدعة تكمن في حساب نسبة المزيج الكلي للمادة الخام.' },
            { type: 'paragraph', data: 'المادة الخام التي تشتريها المصانع تكون عبارة عن 99% ماء ومواد حافظة و 1% فقط ببتيد نشط. عندما تضع الشركة 10% من هذا المزيج المائي في السيروم، فإنها تكتب بوقاحة على العلبة "10% ببتيد"، بينما التركيز الفعلي للببتيد الصافي هو 0.1% فقط!' },
            { type: 'heading', data: { level: 3, text: 'متى يتفوق التركيز المنخفض؟' } },
            { type: 'paragraph', data: 'المكونات المغلفة (Encapsulated) المصممة بنظم توصيل متقدمة (مثل الجسيمات الشحمية Liposomes) تكون شديدة التغلغل وتصل لعمق الجلد دون أن تتأكسد أو تتكسر على السطح.' },
            { type: 'interactive_list', data: { 
              title: 'مقارنة عملية للريتينول:', 
              items: [
                { title: '1% ريتينول حر (Free Retinol):', content: 'يتكسر 50% منه قبل ملامسة الجلد بفعل الهواء، ويسبب تهيجاً وجفافاً وتقشراً كبيراً لسطح الجلد.' },
                { title: '0.1% ريتينول مغلف (Encapsulated):', content: 'يمر بأمان تام عبر حاجز الجلد السطحي ويتحرر تدريجياً داخل خلايا الجلد العميقة ليعطي فاعلية ممتازة وبدون أي أعراض جانبية أو جفاف يذكر.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'كيف تتم خدعة "المزيج الخام" (Raw Blend Trick) في كتابة النسب التجميلية؟',
                options: ['عن طريق كتابة نسبة المحلول المائي التجاري الكلي للمادة المشتراة بدلاً من نسبة المادة النشطة الصافية', 'عن طريق خلط الكريم مع المياه المعقمة في المختبر', 'عن طريق وضع المكونات في نهاية القائمة دون كتابة نسبة مئوية', 'عن طريق كتابة تاريخ الصلاحية بدلاً من التركيز'],
                correct: 0,
                explanation: 'المحلول المشتري يحتوي على ببتيدات صافية بنسب ضئيلة جداً (مثل 1%) مع 99% ماء، لكن الشركة تكتب نسبة المحلول الكلي (10%) لتظهر ضخمة.'
              },
              {
                id: 'q2',
                question: 'إذا كان السيروم يحتوي على 10% من محلول ببتيد تجاري (نسبة الببتيد الصافي فيه هي 1%)، كم تركيز الببتيد الصافي الفعلي في السيروم؟',
                options: ['10%', '5%', '0.1%', '1%'],
                correct: 2,
                explanation: 'الحسبة: 10% مضروبة في 1% تعطي 0.1% ببتيد صافٍ فعلي في التركيبة الكلية.'
              },
              {
                id: 'q3',
                question: 'ما هي الميزة الفائقة للريتينول المغلف (Encapsulated Retinol) بتركيز 0.1%؟',
                options: ['له رائحة عطرية منعشة تشبه الياسمين', 'يخترق أعمق ويتحرر تدريجياً ليعطي نتائج ممتازة تماثل التركيز العالي بدون إحداث الجفاف والتهيج', 'يغير لون المستحضر ليصبح شفافاً تماماً', 'يغسل بالماء فوراً فلا يمتصه الجلد نهائياً'],
                correct: 1,
                explanation: 'الكبسلة تحمي الجزيء الحساس وتوصله لعمق خلايا الجلد المستهدفة ببطء وبأمان تام دون إزعاج الحاجز الخارجي.'
              },
              {
                id: 'q4',
                question: 'لماذا تتفوق نظم التوصيل التجميلية الحديثة (مثل Liposomes) بتركيزات منخفضة؟',
                options: ['لأنها تحمي المادة الفعالة وتوصلها للطبقات الحية دون تكسرها على سطح الجلد', 'لأنها تزيد حجم العبوة تلقائياً', 'لأنها تجعل المنتج رخيصاً جداً في التكلفة', 'لأنها تحل محل المواد الحافظة القوية'],
                correct: 0,
                explanation: 'نظم التوصيل تغلف المادة النشطة لتتخطى حواجز الجلد الخارجية وتتحرر تدريجياً في المواقع المستهدفة.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'ingredient-synergy', 
          title: 'تآزر المكونات وتشبعها', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'تآزر المكونات (Ingredient Synergy) هو عندما تعمل مادتان أو أكثر معاً بطريقة تبادلية لتقديم نتائج أفضل بكثير للبشرة مقارنة باستخدام كل مادة على حدة بشكل منفرد.' },
            { type: 'interactive_list', data: { 
              title: 'أهم الثنائيات التآزرية المثبتة علمياً:', 
              items: [
                { title: 'فيتامين C + فيتامين E + حمض الفيروليك:', content: 'حمض الفيروليك يضاعف ثبات واستقرار فيتامين C النقي بمقدار 8 مرات، بينما فيتامين E يمنع تأكسد الدهون السطحية للجلد بالتكامل معهما.' },
                { title: 'الريتينول + السيراميد:', content: 'الريتينول يحفز تجديد خلايا الجلد ولكنه يضعف حاجز البشرة مؤقتاً في البداية، ويأتي السيراميد ليبني الإسمنت الدهني فوراً ويمنع الجفاف والتهيج.' },
                { title: 'الساليسيليك (BHA) + النياسيناميد:', content: 'حمض الساليسيليك يتغلغل لتنظيف مسام الزهم العميقة، ويقوم النياسيناميد بتهدئة الالتهابات الناتجة عن التنظيف وتنظيم حجم المسام المفتوحة.' }
              ] 
            } },
            { type: 'heading', data: { level: 3, text: 'تشبع البشرة (Saturation)' } },
            { type: 'paragraph', data: 'يعني تشبع البشرة أن خلايا الجلد ومستقبلاتها قد وصلت للحد الأقصى من امتصاص واستغلال المكون النشط. وضع جرعات أعلى أو تكرار الخطوات بعد نقطة التشبع لا يقدم أي فاعلية إضافية، بل يتحول مباشرة إلى تهيج وحروق وحساسية مفرطة.' }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يعني مصطلح "تآزر المكونات" (Ingredient Synergy)؟',
                options: ['تفاعل المكونات لإلغاء مفعول بعضها البعض تجنباً للحساسية', 'عمل مادتين معاً بطريقة تكاملية لتقديم نتيجة تجميلية أفضل من استخدامهما منفردين', 'خلط الزيت والماء بدون استخدام مستحلب صيدلاني', 'تحول الكريم إلى رغوة كثيفة أثناء الشطف'],
                correct: 1,
                explanation: 'التآزر هو التعاون البيولوجي بين المكونات لتسريع الفعالية وحماية استقرار المكونات الأخرى.'
              },
              {
                id: 'q2',
                question: 'أي من المكونات التالية يتآزر مع فيتامين C ويضاعف ثباته وحمايته من الأكسدة بمقدار 8 مرات؟',
                options: ['Salicylic Acid', 'Glycolic Acid', 'Ferulic Acid (حمض الفيروليك)', 'Alcohol Denat'],
                correct: 2,
                explanation: 'حمض الفيروليك هو مضاد أكسدة نباتي رائع أثبتت الدراسات قدرته الفائقة على تثبيت الفيتامين C النقي.'
              },
              {
                id: 'q3',
                question: 'كيف يفيد دمج الريتينول مع السيراميد في نفس الروتين؟',
                options: ['السيراميد يمنع جفاف وحساسية البشرة الناتجة مؤقتاً عن تسريع الريتينول لتجديد الخلايا', 'السيراميد يسرع تقشير البشرة للضعف', 'السيراميد يعادل درجة pH الريتينول لتصبح 3', 'السيراميد يمنع امتصاص الريتينول كلياً لراحة الجلد'],
                correct: 0,
                explanation: 'الريتينول يجدد خلايا الجلد لكنه قد يسبب جفافاً، ويقوم السيراميد بترميم وحماية الحاجز الدهني لتقليل هذه الآثار الجانبية.'
              },
              {
                id: 'q4',
                question: 'ماذا يحدث عند تخطي حد "تشبع البشرة" (Saturation) للمكونات النشطة؟',
                options: ['تتضاعف النضارة وتختفي التجاعيد فوراً', 'تتوقف الفائدة الإضافية كلياً ويبدأ تصاعد التهيج وتدمير الحاجز الجلدي', 'يتوقف إفراز الزهم نهائياً في الغدد', 'تتحول المواد الفعالة إلى ألوان صناعية'],
                correct: 1,
                explanation: 'لخلايا الجلد قدرة محدودة على الامتصاص، وتخطي هذا الحد يسبب فقط تراكماً مهيجاً للمواد الفعالة على السطح.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 5
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-5',
      title: 'الوحدة 5: قراءة التركيبات ككيميائي',
      lessons: [
        { 
          slug: 'formula-structure', 
          title: 'هيكل التركيبة (القاعدة، القوام، الفعالية)', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'أي منتج تجميلي في العالم ليس مجرد خلطة عشوائية، بل هو هيكل صيدلاني دقيق يتألف من خمسة أنظمة رئيسية:' },
            { type: 'interactive_list', data: { 
              title: 'الأنظمة الخمسة المكونة للمستحضر:', 
              items: [
                { title: '1. القاعدة (Base):', content: 'تمثل 70% إلى 90% من المنتج. هي السائل الحامل والمذيب للمواد الأخرى، وتكون عادة ماء مقطراً، أو هيدروسول نباتي، أو غليكولات.' },
                { title: '2. نظام القوام (Texture System):', content: 'المطريات والمستحلبات والمكثفات والشمع. هي التي تحدد هل المنتج سيروم خفيف، لوشن سريع الامتصاص، أم كريم ثقيل غني.' },
                { title: '3. النظام الفعال (Active System):', content: 'المواد النشطة بيولوجياً والتي تهدف لعلاج مشكلة معينة (مثل الريتينول، الأحماض، الفيتامينات، والببتيدات).' },
                { title: '4. نظام الحفظ والاستقرار (Preservation):', content: 'المواد الحافظة ومضادات الأكسدة للتركيبة والمواد الخلابية التي تمنع تعفن أو تأكسد المنتج.' },
                { title: '5. نظام الإنهاء (Finishing System):', content: 'العطور والألوان ومعدلات الـ pH لضبط تجربة الاستخدام الحسية للمستهلك.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو النظام الذي يمثل النسبة الأكبر (70% إلى 90%) في المنتج التجميلي المائي؟',
                options: ['النظام الفعال (Active System)', 'نظام الحفظ (Preservation System)', 'القاعدة (Base)', 'نظام الإنهاء (Finishing System)'],
                correct: 2,
                explanation: 'القاعدة أو المذيب (الماء غالباً) هو المكون الرئيسي لحمل وتوزيع باقي المكونات.'
              },
              {
                id: 'q2',
                question: 'أي نظام تندرج تحته المستحلبات والمكثفات التي تحدد الملمس النهائي للمستحضر؟',
                options: ['Active System', 'Texture System (نظام القوام)', 'Finishing System', 'Preservation System'],
                correct: 1,
                explanation: 'نظام القوام هو المسؤول عن لزوجة ونوعية ملمس المنتج (جل، كريم، لوشن).'
              },
              {
                id: 'q3',
                question: 'ما هو الدور الأساسي لنظام الإنهاء (Finishing System)؟',
                options: ['ترميم حاجز البشرة وحماية الخلايا', 'قتل البكتيريا والفطريات داخل العبوة', 'ضبط العطور، الألوان، ودرجة الـ pH النهائية لتناسب المستهلك والجلد', 'إذابة الدهون والزهم داخل المسام'],
                correct: 2,
                explanation: 'يختص نظام الإنهاء بضبط التجربة الحسية والجمالية والتوازن النهائي للمنتج.'
              },
              {
                id: 'q4',
                question: 'في أي نظام تقع الفيتامينات مثل النياسيناميد والريتينول في التركيبة؟',
                options: ['Base System', 'Texture System', 'Active System (النظام الفعال)', 'Preservation System'],
                correct: 2,
                explanation: 'المكونات النشطة بيولوجياً التي تستهدف علاج مشاكل البشرة تقع في النظام الفعال.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'reverse-engineering', 
          title: 'الهندسة العكسية للمنتجات وتخمين النسب', 
          readTime: 8, 
          content: [
            { type: 'paragraph', data: 'الهندسة العكسية (Reverse Engineering) هي مهارة قراءة قائمة المكونات (INCI) بدقة علمية لتقدير النسب المئوية الفعلية للمكونات، مما يكشف القيمة الحقيقية للمنتج وتكلفة تصنيعه بعيداً عن ألاعيب التسويق.' },
            { type: 'step_process', data: { steps: [
              { number: 1, title: 'تحديد خط الـ 1%', text: 'ابحثي أولاً عن المواد الحافظة كـ Phenoxyethanol أو المكثفات مثل Xanthan Gum. فما بعدها يقل تركيزه بالضرورة عن 1%.' },
              { number: 2, title: 'تقدير حجم القاعدة المائية', text: 'أول مكونين أو ثلاثة (مثل الماء والجليسرين) يمثلان عادة 75% إلى 85% من حجم المستحضر ككل.' },
              { number: 3, title: 'مقارنة موقع المواد الفعالة', text: 'إذا كان النياسيناميد أو البانثينول يسبق خط الـ 1% مباشرة، فنسبته تقع غالباً في النطاق الفعال الطبيعي (من 2% إلى 5%).' },
              { number: 4, title: 'تحليل ذيل القائمة', text: 'الريتينول والببتيدات ومسببات الحساسية العطرية تقع عادة تحت خط الـ 1%، وهذا طبيعي وفعال لخصائصها الجزيئية.' }
            ]}}
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو الهدف الرئيسي من إجراء هندسة عكسية لقائمة الـ INCI؟',
                options: ['معرفة البلد المصنع والباركود التجاري', 'تقدير النسب الفعلية التقريبية للمكونات لكشف قيمة وجودة التركيبة الحقيقية', 'حساب الوزن الإجمالي للمستحضر بالجرامات', 'تحديد رائحة المستحضر قبل فتحه'],
                correct: 1,
                explanation: 'الهندسة العكسية تكشف الخدع التسويقية وتوضح النسب الحقيقية للمواد الفعالة في التركيبة.'
              },
              {
                id: 'q2',
                question: 'أي من المكونات التالية يعتبر أفضل مرجع علمي لتحديد خط الـ 1% الفاصل؟',
                options: ['Glycerin', 'Aqua', 'Phenoxyethanol', 'Petrolatum'],
                correct: 2,
                explanation: 'الفينوكسي إيثانول لا يسمح باستخدامه قانونياً فوق 1%، لذا فهو المرجع الأفضل لتخمين ما يقل عن 1%.'
              },
              {
                id: 'q3',
                question: 'إذا كان مستخلص الشاي الأخضر يقع بعد الفينوكسي إيثانول في القائمة، فما هي نسبته المؤكدة؟',
                options: ['10% فما فوق', '5% بالضبط', 'أقل من 1% بالتأكيد', '0% تماماً'],
                correct: 2,
                explanation: 'أي مادة تلي مادة الـ Phenoxyethanol في القائمة تقع تحت تركيز 1% بالضرورة.'
              },
              {
                id: 'q4',
                question: 'أين تتركز المواد التي تشكل قاعدة المذيبات والترطيب الأساسي في القائمة عادة؟',
                options: ['في نهاية القائمة تماماً بعد أرقام الألوان', 'في بداية القائمة (أول 3 إلى 5 مكونات)', 'موزعة عشوائياً في القائمة', 'تُحذف من القائمة لأسباب تجارية'],
                correct: 1,
                explanation: 'المذيبات والمطريات التي تشكل القاعدة وقوام المنتج تملك التركيز الأكبر وتتصدر القائمة.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 6
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-6',
      title: 'الوحدة 6: الثبات والاستقرار',
      lessons: [
        { 
          slug: 'ingredient-stability', 
          title: 'استقرار المكونات وحساسية الضوء/الهواء', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'المكونات التجميلية النشطة هي جزيئات كيميائية حساسة. عدم استقرار المكون يعني تفاعله السريع مع المحيط (الضوء، الأكسجين، أو الحرارة) مما يؤدي لتحلله التام وفقدان فاعليته البيولوجية، بل وقد يتحول إلى مركبات مؤكسدة تهيج البشرة وتدمر الخلايا.' },
            { type: 'interactive_list', data: { 
              title: 'حساسية أشهر المكونات وكيف تتأثر:', 
              items: [
                { title: 'فيتامين C النقي (L-Ascorbic Acid):', content: 'يتأكسد بسرعة هائلة عند ملامسته للهواء أو الضوء. يتحول من شفاف إلى أصفر ثم بني داكن، وهي علامة على فساده التام وتحوله لمادة مهيجة.' },
                { title: 'الريتينول (فيتامين A):', content: 'شديد التحسس للأشعة فوق البنفسجية والحرارة، لذا يتفكك ويخسر فاعليته بسرعة تحت الشمس، وهو سبب استخدامه ليلاً فقط.' },
                { title: 'الببتيدات وسيروم النحاس:', content: 'مستقرة في الضوء والحرارة، ولكنها تتكسر وتتحلل كلياً في الأوساط ذات الحموضة الشديدة (pH منخفض جداً).' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يحدث بيولوجياً عندما يفقد المكون النشط استقراره الكيميائي؟',
                options: ['تزداد سرعة امتصاص البشرة له للضعف', 'يتحلل ويفقد فاعليته العلاجية تماماً وقد يتحول لمركب مهيج للبشرة', 'يتحول تلقائياً إلى عطر طبيعي', 'يتبخر المنتج كلياً من العبوة'],
                correct: 1,
                explanation: 'عدم الاستقرار يعني تفكك الجزيء لمركبات أخرى غير مفيدة وقد تسبب التهاباً تلامسياً للجلد.'
              },
              {
                id: 'q2',
                question: 'ما الذي يمثله تحول لون سيروم فيتامين C النقي إلى اللون البني الداكن؟',
                options: ['زيادة تركيز الفيتامين ومفعوله المفتح', 'تأكسد فيتامين C بالكامل وفقدان فاعليته التامة وتحوله لمادة مهيجة', 'تفاعل السيروم مع لون زجاجة العبوة بشكل طبيعي', 'مؤشر على جاهزية المنتج للاستخدام السريع'],
                correct: 1,
                explanation: 'فيتامين C المؤكسد يفقد خصائصه كمضاد أكسدة ويصبح جزيئاً غير مستقر يضر بجلد البشرة.'
              },
              {
                id: 'q3',
                question: 'لماذا يُنصح طبياً باستخدام الريتينول في الروتينات الليلية فقط؟',
                options: ['لأن البشرة لا تجدد خلاياها إلا بالنهار', 'لأن الريتينول جزيء شديد الحساسية للضوء والأشعة فوق البنفسجية ويتفكك بفعلها', 'لأنه يمنع عمل واقي الشمس تماماً', 'لأنه يعطي لمعاناً مزعجاً تحت الشمس'],
                correct: 1,
                explanation: 'الريتينويدات عموماً غير مستقرة ضوئياً وتتفكك عند تعرضها للأشعة فوق البنفسجية مما يقلل فاعليتها.'
              },
              {
                id: 'q4',
                question: 'أي بيئة كيميائية تعتبر مدمرة لاستقرار وسلاسل الببتيدات في المستحضرات؟',
                options: ['البيئات المائية المتعادلة (pH 5.5)', 'الأوساط الحمضية الشديدة ذات الـ pH المنخفض جداً (مثل دمجها مع حمض جليكوليك قوي)', 'البيئات المليئة بالسيليكون الخفيف', 'التغليف عديم الهواء'],
                correct: 1,
                explanation: 'الأحماض القوية ذات الـ pH المنخفض تكسر الروابط الببتيدية الضعيفة وتفقدها قدرتها الإشارية الخلوية.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'packaging-impact', 
          title: 'تأثير التغليف وانتهاء الصلاحية الفعلي', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'تصميم عبوة المستحضر ليس قراراً جمالياً فقط، بل هو نظام حماية صيدلاني معقد. العبوة الخاطئة يمكن أن تدمر سيروم غالي الثمن في غضون أسابيع عن طريق تعريضه للضوء والأكسجين والملوثات.' },
            { type: 'interactive_list', data: { 
              title: 'مقارنة علمية لأنظمة التغليف التجميلية:', 
              items: [
                { title: 'البرطمانات المفتوحة (Jars):', content: 'الخيار الأسوأ للمستحضرات النشطة. في كل مرة تفتحينها، يتعرض المنتج بالكامل للهواء والضوء، وتدخل أصابعك آلاف الميكروبات للتركيبة.' },
                { title: 'القطارات الزجاجية (Droppers):', content: 'مقبولة للزيوت والسيرومات المستقرة، ولكنها تدخل دفعة هواء داخل الزجاجة في كل مرة يُفتح فيها الغطاء.' },
                { title: 'المضخات عديمة الهواء (Airless Pumps):', content: 'المعيار الذهبي. نظام مغلق تماماً بمكبس داخلي يرفع المنتج دون السماح بدخول أي هواء أو أكسجين، مما يحمي الريتينول وفيتامين C بامتياز.' }
              ] 
            } },
            { type: 'key_term', data: { term: 'PAO (Period After Opening)', definition: 'الرمز الموجود على العبوة بشكل علبة مفتوحة يوضح عدد الأشهر التي يظل فيها المنتج آمناً ومستقراً بعد الفتح الفعلي (مثال: 12M تعني 12 شهراً).' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو نظام التغليف الأفضل لحماية السيرومات الحساسة للأكسجين كالريتينول؟',
                options: ['البرطمان المفتوح العريض', 'المضخة عديمة الهواء (Airless Pump)', 'القطارة الزجاجية الشفافة كلياً', 'الأنابيب البلاستيكية ذات الفتحة العريضة'],
                correct: 1,
                explanation: 'الـ Airless Pump تمنع دخول أي أكسجين للمستحضر مما يمنع الأكسدة ويحمي ثبات التركيبة لأطول فترة.'
              },
              {
                id: 'q2',
                question: 'لماذا يُنصح بتجنب شراء سيروم فيتامين C معبأ في زجاجة شفافة بالكامل؟',
                options: ['لأن الزجاج الشفاف يتفاعل كيميائياً مع الفيتامين C', 'لأن الضوء ينفذ بسهولة عبر الزجاج الشفاف ويسرع أكسدة وتفكك فيتامين C النقي', 'لأن المستهلك لا يحب رؤية لون السيروم', 'لأنها تزيد وزن المنتج في العبوة'],
                correct: 1,
                explanation: 'الضوء محفز قوي لأكسدة الجزيئات الحساسة، لذا تُستخدم زجاجات معتمة أو داكنة (Amber Glass) لحجب الضوء.'
              },
              {
                id: 'q3',
                question: 'ماذا يمثل الرمز ذو شكل علبة مفتوحة ومكتب عليه 6M أو 12M على المنتج؟',
                options: ['مدة صلاحية المنتج المغلق في المخازن قبل البيع', 'فترة ما بعد الفتح (PAO)، وتوضح صلاحية وسلامة التركيبة بالأشهر بعد فتحها واستخدامها لأول مرة', 'تاريخ انتهاء الترخيص الطبي للمنتج', 'المدة اللازمة لظهور نتائج المنتج المرجوة'],
                correct: 1,
                explanation: 'PAO (Period After Opening) يوضح صلاحية المستحضر الفعلية بعد تعرضه لأول مرة للهواء واللمس أثناء الاستخدام.'
              },
              {
                id: 'q4',
                question: 'كيف تؤثر ملامسة قطارة السيروم لجلد الوجه مباشرة وإعادتها للزجاجة؟',
                options: ['تساعد على امتصاص السيروم أسرع في المرات القادمة', 'تنقل البكتيريا وخلايا الجلد الميتة من الوجه لداخل الزجاجة، مما يسرع نمو الميكروبات ويفسد الحفظ', 'تزيد ثبات فيتامين C داخل التركيبة المائية', 'لا يوجد لها أي تأثير طالما الوجه مغسول بالصابون'],
                correct: 1,
                explanation: 'الملامسة المباشرة تلوث أداة التوزيع بالبكتيريا السطحية للجلد وتدخلها لبيئة المنتج المائية مسببة تلفاً سريعاً.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 7
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-7',
      title: 'الوحدة 7: توافق المكونات',
      lessons: [
        { 
          slug: 'mixing-actives', 
          title: 'دمج الفيتامين C، النياسيناميد، والريتينول', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'دمج المكونات الفعالة لا يعتمد على التخمين، بل على توافق درجات الـ pH وطريقة عمل كل جزيء. تعارض المكونات يمكن أن يؤدي لتهيج كيميائي شديد وحروق سطحية أو إيقاف مفعول المواد تماماً.' },
            { type: 'interactive_list', data: { 
              title: 'قواعد دمج المكونات الثلاثة الكبار:', 
              items: [
                { title: 'الريتينول + النياسيناميد (الثنائي المثالي):', content: 'النياسيناميد يهدئ التهيج والاحمرار الناتج عن الريتينول، ويقوي الحاجز الدهني مما يزيد من قدرة تحمل الجلد للريتينول. يمكن دمجهما معاً ليلاً بأمان.' },
                { title: 'فيتامين C + الريتينول (تجنبي خلطهما):', content: 'فيتامين C النقي يحتاج pH حمضي منخفض جداً (3.5) ليعمل، بينما الريتينول يحتاج pH متعادل (5.5). خلطهما معاً يلغي مفعولهما ويسبب تهيجاً. الأفضل: فيتامين C صباحاً والريتينول مساءً.' },
                { title: 'فيتامين C + النياسيناميد (فصل اختياري):', content: 'الخرافة القديمة تقول أنهما يتنافران. علمياً، يمكن استخدامهما معاً، ولكن للبشرات الحساسة جداً يفضل فصلهما (C صباحاً و النياسيناميد مساءً) لتفادي الاحمرار والتوهج.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'لماذا لا يُنصح بخلط سيروم فيتامين C النقي وسيروم الريتينول معاً في نفس الخطوة؟',
                options: ['لأنهما يتفاعلان وينفجران كيميائياً بالعلبة', 'لأن كل منهما يتطلب درجة pH مختلفة تماماً للاستقرار والامتصاص الجلدي', 'لأن الريتينول يغير لون فيتامين C لشفاف', 'لأن كلاهما زيوت نباتية ثقيلة تسد المسام'],
                correct: 1,
                explanation: 'فيتامين C النقي يتطلب وسطاً حمضياً جداً (pH 3.5) بينما الريتينول يحتاج لوسط متعادل (pH 5.5 إلى 6) وخلطهما يفسد نطاق عمل الاثنين.'
              },
              {
                id: 'q2',
                question: 'أي من الثنائيات التالية يُعتبر ممتازاً للدمج في نفس الخطوة لتقليل تهيج البشرة؟',
                options: ['الريتينول + حمض الجليكوليك', 'الريتينول + النياسيناميد', 'فيتامين C النقي + حمض الساليسيليك 2%', 'الريتينول + البنزويل بيروكسايد'],
                correct: 1,
                explanation: 'النياسيناميد يرمم ويقوي الحاجز الجلدي ويهدئ الاحمرار والتهيج الناتج عن تجديد خلايا الريتينول.'
              },
              {
                id: 'q3',
                question: 'ما هو التوقيت الأفضل لتوزيع فيتامين C والريتينول على مدار اليوم؟',
                options: ['فيتامين C صباحاً والريتينول مساءً', 'الريتينول صباحاً وفيتامين C مساءً', 'خلطهما معاً صباحاً ومساءً', 'تجنب استخدام كلاهما في نفس الأسبوع'],
                correct: 0,
                explanation: 'فيتامين C يحمي البشرة صباحاً كمضاد أكسدة مع واقي الشمس، والريتينول يجدد خلايا الجلد ليلاً بعيداً عن أكسدة الضوء.'
              },
              {
                id: 'q4',
                question: 'ما الذي قد يحدث للبشرة الحساسة عند وضع النياسيناميد وفيتامين C النقي مباشرة فوق بعضهما؟',
                options: ['تتحول المكونات لصبغة سوداء تسد المسام كلياً', 'قد يحدث احمرار وتوهج مؤقت للجلد نتيجة تكون مركب النياسين النفاذ', 'يحدث تقشير فوري وعميق للجلد', 'يتبخر المرطب بالكامل من الوجه'],
                correct: 1,
                explanation: 'الخلط المباشر قد يحول جزءاً من النياسيناميد إلى حمض النيكوتينيك (النياسين) الذي يوسع الأوعية الدموية مسبباً احمراراً وتوهجاً مؤقتاً.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'ph-interactions', 
          title: 'تفاعلات الـ pH والتوقيت (صباحاً/مساءً)', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'درجة حموضة الوسط (pH) هي التي تحدد ما إذا كان المكون النشط حراً وقادراً على اختراق الجلد أم مقيداً وغير فعال. دمج منتجات ذات pH متنافر جداً في نفس اللحظة يفسد التركيبتين كلياً.' },
            { type: 'key_term', data: { term: 'تعارض الـ pH (pH Conflict)', definition: 'خلل كيميائي يحدث عند دمج مستحضر حمضي جداً (مثل مقشر pH 3) مع مستحضر متعادل (مثل كريم ببتيدات pH 6)، مما يؤدي لتعطيل فاعلية أحدهما أو كليهما.' } },
            { type: 'interactive_list', data: { 
              title: 'التوزيع الزمني الأمثل للروتينات:', 
              items: [
                { title: 'الروتين الصباحي (الحماية):', content: 'نركز فيه على الدفاع ضد الأشعة فوق البنفسجية والتلوث والأكسدة. المكونات المثالية: مضادات الأكسدة (فيتامين C)، المرطبات المائية الخفيفة، واقي الشمس.' },
                { title: 'الروتين المسائي (التجديد والترميم):', content: 'نركز فيه على إصلاح الخلايا وتسريع دورانها. المكونات المثالية: الريتينول، أحماض التقشير (AHA/BHA)، الببتيدات، والكريمات المرممة الغنية بالسيراميد.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يحدث كيميائياً عند تطبيق مقشر حمض الجليكوليك (pH 3) مباشرة قبل سيروم ببتيدات النحاس (pH 6)؟',
                options: ['تزداد فاعلية الببتيد لعشرة أضعاف', 'تتكسر الروابط الببتيدية الضعيفة في الوسط الحمضي وتفقد قدرتها الإشارية تماماً', 'يتحول الببتيد لزيت ثقيل يسد المسام', 'يتعادل الـ pH ويصبح الجلد نضراً فوراً'],
                correct: 1,
                explanation: 'الببتيدات حساسة للأحماض الشديدة والـ pH المنخفض، والخلط المباشر يكسر روابطها ويفقدها الفعالية.'
              },
              {
                id: 'q2',
                question: 'ما هو التركيز الوظيفي الأساسي للروتين الصباحي للبشرة؟',
                options: ['العناية وتقشير الطبقة القرنية وإحداث جروح خفيفة مفيدة', 'الدفاع والحماية ضد الأكسدة والجذور الحرة وأشعة الشمس الضارة', 'ترميم دهون الأدمة العميقة', 'تبييض البشرة بالكامل في ثانية واحدة'],
                correct: 1,
                explanation: 'الروتين الصباحي يركز على حماية الجلد من هجمات البيئة الخارجية بمضادات الأكسدة وفلاتر الشمس.'
              },
              {
                id: 'q3',
                question: 'ما هي المواد النشطة التي يُحظر تطبيقها صباحاً لعدم استقرارها الضوئي وزيادتها لتحسس الجلد؟',
                options: ['Hyaluronic Acid', 'Glycerin', 'الريتينويدات (مثل الريتينول) وأحماض التقشير القوية المتروكة', 'Niacinamide'],
                correct: 2,
                explanation: 'الريتينول يتكسر بالضوء، والأحماض تزيل الخلايا الميتة السطحية الحامية للجلد مما يعرضه للحروق تحت الشمس.'
              },
              {
                id: 'q4',
                question: 'كيف يمكنك استخدام منتجين حمضي ومتعادل في نفس الخطوة دون التسبب بتعارض الـ pH؟',
                options: ['عن طريق خلطهما معاً بيدك قبل التطبيق مباشرة', 'عن طريق الانتظار لمدة 15 إلى 20 دقيقة بين الخطوتين لتعود حموضة الجلد لوضعها الطبيعي', 'عن طريق شطف الوجه بالماء والصابون القلوي بينهما', 'لا توجد طريقة ويجب تجنب استخدامهما نهائياً بنفس اليوم'],
                correct: 1,
                explanation: 'الانتظار لعدة دقائق يسمح للبشرة بامتصاص المنتج الأول وإعادة توازن حموضتها الطبيعية قبل استقبال المنتج الثاني.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 8
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-8',
      title: 'الوحدة 8: علم التهيج',
      lessons: [
        { 
          slug: 'irritation-allergy', 
          title: 'التهيج التلامسي vs الحساسية والتحسس الضوئي', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'ردود فعل البشرة السلبية للمنتجات ليست متشابهة. لفهم كيفية العلاج والوقاية، يجب التفريق بدقة علمية بين التهيج الكيميائي التلامسي البسيط وبين التحسس المناعي الحقيقي.' },
            { type: 'interactive_list', data: { 
              title: 'الفروق العلمية بين التفاعلات الجلدية السلبية:', 
              items: [
                { title: 'التهيج التلامسي (Irritation):', content: 'رد فعل كيميائي غير مناعي مباشر. يحدث بسبب تركيز عالٍ لمادة قاسية (مثل الأحماض أو الكحول المجفف) تزيل دهون السطح الحامية. يظهر كجفاف، احمرار طفيف، ووخز خفيف يزول سريعاً.' },
                { title: 'الحساسية الجلدية (Allergy):', content: 'تفاعل مناعي معقد ومفاجئ للجسم. تفرز خلايا المناعة جزيئات دفاعية ضد مادة محددة (مثل العطور أو مستخلص البابونج) حتى بتركيز مجهري. يظهر كحكة شديدة، انتفاخ، وبثور مائية حمراء.' },
                { title: 'التحسس الضوئي (Phototoxicity):', content: 'حدوث حروق كيميائية وتلف للخلايا عندما تمتص مادة تجميلية مطبقة على الوجه أشعة الشمس وتتحول لجزيء سام (مثل الزيوت العطرية الحمضية لليمون والبرتقال).' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو الفارق الرئيسي والجوهري بين التهيج التلامسي والحساسية الجلدية؟',
                options: ['التهيج تفاعل مناعي معقد والحساسية رد فعل غير مناعي', 'التهيج رد فعل كيميائي غير مناعي ناتج عن قسوة المادة، بينما الحساسية تفاعل مناعي من خلايا الجسم ضد مادة محددة', 'لا يوجد أي فرق بينهما وهما نفس الحالة الطبية', 'التهيج يخص البشرة الجافة فقط والحساسية للدهنية'],
                correct: 1,
                explanation: 'التهيج يحدث لأي شخص إذا كانت المادة قوية بما يكفي لتدمير السطح، بينما الحساسية خاصة بأفراد لديهم استجابة مناعية للمادة.'
              },
              {
                id: 'q2',
                question: 'أي من التفاعلات يظهر كحكة قوية جداً وحادة وانتفاخ وبثور صغيرة حتى بتركيز مجهري للمادة؟',
                options: ['التهيج التلامسي البسيط', 'التحسس المناعي الجلدي (Allergy)', 'التطهير الطبيعي (Purging)', 'جفاف البشرة المعتاد'],
                correct: 1,
                explanation: 'الحساسية المناعية تثير الهيستامين وخلايا المناعة مما يسبب الحكة والانتفاخ الجلدي بشكل حاد.'
              },
              {
                id: 'q3',
                question: 'ماذا يعني مصطلح التحسس الضوئي (Phototoxicity) في كيمياء التجميل؟',
                options: ['حساسية المكون الكيميائي لضوء اللمبات المنزلية بالعلبة', 'تفاعل المادة التجميلية مع أشعة الشمس لتتحول لجزيء سام يسبب حروقاً وخلايا تالفة بالجلد', 'تحول السيروم للون شفاف عند تعريضه للشمس', 'مقاومة واقي الشمس للأشعة فوق البنفسجية'],
                correct: 1,
                explanation: 'بعض المواد (مثل بعض الزيوت العطرية) تصبح غير مستقرة وسامة للجلد فور تعرضها للأشعة فوق البنفسجية.'
              },
              {
                id: 'q4',
                question: 'أي من المواد التالية يُحظر وضعه بالنهار للتعرض للشمس لخطورة التسبب بالتحسس الضوئي الشديد؟',
                options: ['Glycerin', 'Hyaluronic Acid', 'الزيوت العطرية الحمضية الخام (مثل زيت الليمون أو البرتقال)', 'Ceramide NP'],
                correct: 2,
                explanation: 'الزيوت العطرية الحمضية غنية بمركبات الفورانوكومارين التي تتفاعل بقوة مع الشمس مسببة حروقاً وبقعاً داكنة حادة.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'comedogenicity', 
          title: 'انسداد المسام، تضرر الحاجز، التطهير (Purging)', 
          readTime: 7, 
          content: [
            { type: 'paragraph', data: 'عندما تظهر بثور جديدة بعد إدخال منتج جديد، يجب التمييز بدقة بين تضرر الحاجز وبين عملية "التطهير" (Purging) الطبيعية لمنع توقيف روتينات فعالة أو مواصلة روتينات مدمرة للبشرة.' },
            { type: 'interactive_list', data: { 
              title: 'تفكيك ظواهر الحبوب والتهيج الجلدي:', 
              items: [
                { title: 'انسداد المسام (Comedogenicity):', content: 'قدرة جزيئات دهنية معينة (مثل زيت جوز الهند أو إيزوبروبيل ميريستات) على التراكم والالتصاق داخل قناة المسام الضيقة، وتكوين رؤوس سوداء أو بيضاء خالية من الالتهاب الجرثومي الأولي.' },
                { title: 'التطهير (Purging):', content: 'عملية إيجابية مؤقتة تحدث عند استخدام مكونات تسرع معدل دوران وتجدد الخلايا (كالريتينول أو حمض الساليسيليك)، فتظهر الحبوب الصغيرة الكامنة تحت الجلد دفعة واحدة وبسرعة للسطح. تنتهي تماماً في غضون 4 إلى 6 أسابيع.' },
                { title: 'تضرر الحاجز الجلدي (Barrier Damage):', content: 'التهاب عام ناتج عن إفراط استخدام الأحماض والمقشرات، ويظهر كاحمرار دائم وحرقان وخز شديد عند تطبيق أبسط كريم ترطيب مائي خفيف.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو مفهوم "التطهير" (Purging) الفعلي للبشرة؟',
                options: ['خروج الملوثات من الجلد بفعل الرغوة الكثيفة للغسول', 'ظهور الحبوب الكامنة تحت الجلد سريعاً للسطح نتيجة استخدام مواد تسرع دوران الخلايا كالريتينول والأحماض', 'تقشير طبقات الأدمة بالكامل وإزالة الكولاجين', 'حدوث التهاب جلدي دائم ومزمن'],
                correct: 1,
                explanation: 'التطهير ليس حباً جديداً، بل حبوب كانت في طور التشكل ودفعها المكون النشط للسطح لتشفى أسرع.'
              },
              {
                id: 'q2',
                question: 'كم هي المدة الزمنية الطبيعية التي يستغرقها التطهير (Purging) للبشرة؟',
                options: ['من 3 إلى 5 أيام فقط', 'من 4 إلى 6 أسابيع كحد أقصى تزامناً مع دورة تجدد البشرة', '6 أشهر فما فوق', 'عام كامل'],
                correct: 1,
                explanation: 'دورة تجدد خلايا الجلد تستغرق حوالي 28 يوماً، لذا يستغرق التطهير من 4 إلى 6 أسابيع كحد أقصى للشفاء التام.'
              },
              {
                id: 'q3',
                question: 'ما هي العلامة الأساسية لتضرر الحاجز الجلدي (Barrier Damage) وليس التطهير؟',
                options: ['اختفاء الرؤوس السوداء من الأنف كلياً', 'شعور بوخز وحرقان حاد ومؤلم عند تطبيق مرطبك المعتاد اللطيف الخالي من المواد الفعالة', 'تحسن نضارة ولمعان البشرة', 'ظهور بثور صغيرة غير مؤلمة في الذقن'],
                correct: 1,
                explanation: 'الحرقان عند وضع مرطب بسيط ومحايد هو المؤشر العلمي القاطع على زوال دهون السطح وتلف الحاجز الواقي للجلد.'
              },
              {
                id: 'q4',
                question: 'أي من المكونات التالية يملك معدل انسداد مسام (Comedogenic Rating) مرتفع ويجب تجنبه للبشرة الدهنية المعرضة للحبوب؟',
                options: ['Dimethicone', 'Glycerin', 'Coconut Oil (زيت جوز الهند)', 'Butylene Glycol'],
                correct: 2,
                explanation: 'زيت جوز الهند يحتوي على نسبة عالية من حمض اللوريك والدهون المشبعة التي تسد مسام البشرة الدهنية بسرعة.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 9
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-9',
      title: 'الوحدة 9: علم حاجز البشرة',
      lessons: [
        { 
          slug: 'barrier-structure', 
          title: 'هيكل الحاجز وفقدان الماء (TEWL)', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'حاجز البشرة (Skin Barrier) هو الغلاف الواقي الخارجي الذي يفصل بين أعضائك الداخلية والبيئة الخارجية المليئة بالميكروبات والملوثات. بدون حاجز سليم، لا يمكن للبشرة الاحتفاظ بالترطيب مهما كانت كمية الماء التي تضعينها.' },
            { type: 'key_term', data: { term: 'TEWL (Transepidermal Water Loss)', definition: 'التبخر الطبيعي للمياه من طبقات الجلد الداخلية والعميقة عبر طبقة البشرة نحو الجو الخارجي.' } },
            { type: 'paragraph', data: 'لتسهيل الفهم، يصف العلماء حاجز البشرة بنموذج **"الطوب والأسمنت" (Bricks and Mortar):**' },
            { type: 'interactive_list', data: { 
              title: 'مكونات جدار حاجز البشرة:', 
              items: [
                { title: 'الخلايا الكيراتينية (Corneocytes):', content: 'هي "الطوب". خلايا ميتة مسطحة وممتلئة ببروتين الكيراتين القوي وتعمل كعناصر هيكلية صلبة للجدار.' },
                { title: 'الإسمنت الدهني (Intercellular Lipids):', content: 'هي المادة الرابطة المتكاملة التي تغلف الطوب وتتألف من السيراميد، الكوليسترول، والأحماض الدهنية الحرة لمنع تبخر الماء وتسلل الميكروبات.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يمثل اختصار TEWL في علم العناية بالبشرة؟',
                options: ['معدل تجدد الخلايا الكيراتينية بالبشرة', 'Transepidermal Water Loss / فقدان الماء وتبخره عبر البشرة للخارج', 'تركيز الدهون الثلاثية في الغدد الدهنية', 'حموضة الغلاف المائي السطحي للجلد'],
                correct: 1,
                explanation: 'TEWL هو المقياس العلمي لتبخر المياه من الجلد، ويرتفع بشدة عند تلف الحاجز الواقي للجلد.'
              },
              {
                id: 'q2',
                question: 'في نموذج "الطوب والأسمنت" لحاجز البشرة، ماذا تمثل الخلايا الكيراتينية الميتة؟',
                options: ['الأسمنت الرابط المطري للجلد', 'أوعية دموية تغذي السطح', 'الطوب الهيكلي الصلب للجدار الواقي', 'الغدد العرقية المفرزة للماء'],
                correct: 2,
                explanation: 'الخلايا الكيراتينية الميتة (Corneocytes) الغنية بالكيراتين تمثل الطوب الحامي لهيكل الجدار.'
              },
              {
                id: 'q3',
                question: 'ما هي عائلات الدهون الثلاثة الرئيسية التي تشكل "الأسمنت" الرابط في حاجز الجلد؟',
                options: ['الجليسرين، البانثينول، والسيليكون', 'السيراميد، الكوليسترول، والأحماض الدهنية الحرة', 'الريتينول، فيتامين C، وحمض الساليسيليك', 'الفازلين، الزيوت المعدنية، والشمع'],
                correct: 1,
                explanation: 'السيراميد والكوليسترول والأحماض الدهنية الحرة بنسب متوازنة هي التي تصنع الحاجز الدهني المتكامل للجلد.'
              },
              {
                id: 'q4',
                question: 'ماذا يحدث لمعدل الـ TEWL والجفاف عندما يتلف الأسمنت الدهني بفعل غسول قاسٍ؟',
                options: ['ينخفض التبخر وتصبح البشرة رطبة تلقائياً', 'يرتفع معدل تبخر الماء بشكل حاد مما يسبب جفافاً شديداً وحساسية مفرطة وعرضة للالتهاب', 'يتحول الجلد لملمس دهني كثيف جداً', 'يتوقف دوران وتجدد الخلايا تماماً'],
                correct: 1,
                explanation: 'تلف الأسمنت الدهني يترك فراغات تسمح للماء بالهروب والتبخر وللعوامل الخارجية الملوثة بالدخول بسهولة.'
              }
            ],
            passingScore: 75
          }
        },
        // ---------------------------------------------------
        // NEW PRODUCTION READY LESSON (31)
        // ---------------------------------------------------
        { 
          slug: 'repair-ingredients', 
          title: 'مدمرات الحاجز ومكونات الإصلاح', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'يتعرض حاجز البشرة يومياً للتلف بسبب التقشير الكيميائي المفرط، أو الغسولات القاسية، أو التعرض لبيئات جافة جداً. ترميم هذا الحاجز يتطلب خطة إسعافية عاجلة قائمة على علم كيمياء الجلد.' },
            { type: 'interactive_list', data: { 
              title: 'أهم مكونات ترميم وإصلاح حاجز الجلد:', 
              items: [
                { title: 'خليط الدهون الفسيولوجية (3:1:1):', content: 'المنتجات التي تحتوي على السيراميد، الكوليسترول، والأحماض الدهنية بنسبة 3:1:1 تعيد بناء الإسمنت الدهني التالف أسرع بمرتين من الترطيب العادي.' },
                { title: 'البانثينول (Panthenol):', content: 'يسكن الوخز والحرقان فوراً، ويحفز نمو الخلايا الكيراتينية السطحية لترميم الشقوق المجهرية.' },
                { title: 'بيتا غلوكان (Beta-Glucan) والسنتيلا:', content: 'مكونات مضادة للالتهاب تنشط وظائف الجلد الدفاعية وتسرع من عملية شفاء الأنسجة الملتهبة.' }
              ] 
            } },
            { type: 'tip_box', data: { title: 'بروتوكول إسعاف الحاجز التالف', text: 'أوقفي تماماً وبلا تردد كل المقشرات (أحماض) والريتينول، وتجنبي الغسولات ذات الرغوة الكثيفة. ركزي لمدة أسبوعين على غسول مائي حليبي خفيف ومرطب غني بالسيراميد والبانثينول فقط.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هي الخطوة الإسعافية الأولى والإلزامية عند اكتشاف تضرر حاجز البشرة؟',
                options: ['زيادة تركيز مقشر الأحماض لتنظيف الخلايا الميتة أسرع', 'التوقف كلياً عن كافة المقشرات الكيميائية والريتينول والتركيز على الترطيب البسيط المرمم', 'تطبيق عطور طبيعية صبارية لتهدئة الجلد', 'استخدام غسول SLS مرتين يومياً'],
                correct: 1,
                explanation: 'إعطاء الجلد فترة راحة من المواد الفعالة والمقشرة أمر أساسي ليتمكن من بناء خلاياه ودهونه التالفة.'
              },
              {
                id: 'q2',
                question: 'أي من الدهون الفسيولوجية التالية يُعتبر الأهم لإعادة بناء "إسمنت" الحاجز الجلدي؟',
                options: ['خليط السيراميد والكوليسترول والأحماض الدهنية بنسبة 3:1:1', 'الزيوت المعدنية النقية فقط دون أي مكونات أخرى', 'البوليمرات والسيليكون', 'الزيوت الأساسية العطرية الحمضية'],
                correct: 0,
                explanation: 'السيراميد والكوليسترول والأحماض الدهنية الحرة بالنسب الطبيعية تحاكي كيمياء الجلد وتساعد في إصلاح سريع للحاجز.'
              },
              {
                id: 'q3',
                question: 'ما هي الفائدة الأساسية لإدخال مستخلص Centella Asiatica (السنتيلا) في كريمات الإصلاح؟',
                options: ['تفتيح البقع البنية ومنع إفراز الميلانين', 'تهدئة الالتهاب الحاد وتسكين التهيج الجلدي وتسريع ترميم الجروح المجهرية', 'إعطاء رغوة ممتازة وسهلة الشطف للغسول', 'تقشير سطح الجلد وتنعيم الخلايا الخشنة'],
                correct: 1,
                explanation: 'نبتة السنتيلا غنية بمركبات الماديكاسوسايد وهي مضاد التهاب ومرمم رائع للبشرة المتضررة.'
              },
              {
                id: 'q4',
                question: 'كم من الوقت يستغرق ترميم واستشفاء حاجز البشرة المتضرر بالكامل عادة؟',
                options: ['24 ساعة فقط', 'من 2 إلى 4 أسابيع من الترطيب المحايد المكثف دون مثيرات', '6 أشهر على الأقل', 'عام كامل'],
                correct: 1,
                explanation: 'ترميم الحاجز الجلدي يتزامن مع دورة تجدد خلايا البشرة ويحتاج بين أسبوعين إلى شهر من الرعاية اللطيفة.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 10
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-10',
      title: 'الوحدة 10: تحليل الادعاءات التسويقية',
      lessons: [
        // ---------------------------------------------------
        // NEW PRODUCTION READY LESSON (32, 33)
        // ---------------------------------------------------
        { 
          slug: 'evaluating-claims', 
          title: 'التفتيح، مضاد الشيخوخة، الترطيب (الواقع والخيال)', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'الادعاءات التجميلية المكتوبة بخط عريض على واجهة المنتجات تخضع لذكاء تسويقي شديد يهدف للعب بالتوقعات النفسية للمستهلكين. إليك تفكيك أشهر هذه الادعاءات:' },
            { type: 'interactive_list', data: { 
              title: 'الواقع العلمي خلف الادعاءات التجارية:', 
              items: [
                { title: 'ادعاء "الترطيب العميق":', content: 'سهل التحقيق جداً. أي منتج يحتوي على الجليسرين الرخيص مع الماء يمكنه ترطيب السطح مؤقتاً، ولا يعني بالضرورة جودة أو فخامة المستحضر.' },
                { title: 'ادعاء "مكافحة علامات تقدم السن":', content: 'الترطيب المؤقت يملأ خلايا السطح بالماء (Plumping) مما يخفي الخطوط التعبيرية الرفيعة لساعات قليلة ويوحي بالشباب الزائف. التغيير البنيوي الحقيقي يتطلب ريتينويدات وببتيدات بتركيز علاجي.' },
                { title: 'ادعاء "التفتيح والنضارة الفورية":', content: 'قد ينتج عن مكونات تفتيح حقيقية (أربوتين، نياسيناميد)، أو عن إضافة ذرات الميكا (Mica) والسيليكون اللامع الذي يعكس الضوء بصرياً ليعطي إيحاء نضارة فوري يزول بمجرد غسل الوجه.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'لماذا يعتبر ادعاء "الترطيب" من أسهل الادعاءات للشركات التجميلية؟',
                options: ['لأنه يتطلب معامل فائقة الدقة', 'لأن أي مرطب بسيط ورخيص كالجليسرين يستطيع جذب الماء للسطح وإعطاء ترطيب مؤقت', 'لأنه يبيض البشرة كلياً', 'لأنه يمنع تلف المستحضر بفعل الضوء'],
                correct: 1,
                explanation: 'جذب الماء للطبقة الخارجية عملية ميكانيكية بسيطة بفضل جزيئات الجليسرين ولا تتطلب تكنولوجيا تجميلية معقدة.'
              },
              {
                id: 'q2',
                question: 'كيف يمكن لمرطب عادي جداً إخفاء الخطوط الرفيعة مؤقتاً ليوحي بأثر "مكافحة التجاعيد"؟',
                options: ['عن طريق تدمير طبقة الأدمة', 'عن طريق انتفاخ خلايا السطح بالماء مؤقتاً (Plumping Effect)', 'عن طريق تقشير البشرة بالكامل في ساعة', 'عن طريق زيادة إنتاج خلايا الصبغة'],
                correct: 1,
                explanation: 'الترطيب يملأ خلايا الجلد الخارجية بالماء كالإسفنج مما يجعل السطح مستوياً ويخفي الخطوط مؤقتاً.'
              },
              {
                id: 'q3',
                question: 'ما الذي يجب التحقق منه في قائمة INCI للتأكد من صدق ادعاء التفتيح الفعلي للبقع؟',
                options: ['وجود كميات كبيرة من الكحول والماء المقرن', 'وجود مكونات مثبتة تثبط الميلانين كالألفا أربوتين، أو النياسيناميد بنسب فعالة تقع قبل خط الـ 1%', 'وجود جزيئات الميكا اللامعة فقط', 'تصدّر السيليكون لبداية القائمة'],
                correct: 1,
                explanation: 'التفتيح الحقيقي للبقع الداكنة يتطلب مكونات فعالة تعمل حيوياً على منع تكوين أو انتقال صبغة الميلانين.'
              },
              {
                id: 'q4',
                question: 'هل النضارة الفورية الملحوظة بعد وضع كريم النضارة تعني دائماً تجديد الكولاجين؟',
                options: ['نعم، لأن البشرة تمتص الكولاجين من السطح فوراً', 'لا، قد تنتج بصرياً عن انعكاس الضوء على جزيئات الميكا (Mica) اللامعة والمطريات السطحية فقط ويختفي الأثر بالغسيل', 'نعم، لو كان الكريم باهظ الثمن', 'نعم، لو كان المنتج طبيعياً وخالياً من الكيماويات'],
                correct: 1,
                explanation: 'العديد من منتجات النضارة الفورية تستخدم ألعاباً بصرية كالميكا لتعطي وهجاً تجميلياً مؤقتاً لا يغير من صحة الجلد الفعلية.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'legal-terms', 
          title: 'مختبر جلدياً، لا يسبب الحساسية، Clean Beauty', 
          readTime: 7, 
          content: [
            { type: 'paragraph', data: 'الشعارات التسويقية واللقطات الرائجة ليست قوانين طبية صارمة. إليك الحقيقة وراء أشهر المسميات التي تضلل المستهلكين:' },
            { type: 'interactive_list', data: { 
              title: 'حقائق علمية خلف الشعارات الشهيرة:', 
              items: [
                { title: 'مختبر جلدياً (Dermatologist Tested):', content: 'تعني ببساطة أن طبيباً جلدياً واحداً على الأقل قام بتطبيق المستحضر على شريحة صغيرة من المتطوعين لفحص عدم حدوث تهيج فوري حاد. لا توجد مواصفات معيارية لعدد المتطوعين أو جودة الفحص.' },
                { title: 'لا يسبب الحساسية (Hypoallergenic):', content: 'لا توجد قوانين رسمية أو فحوصات طبية إلزامية لمنح هذا الشعار. يحق لأي مصنع كتابته إذا استبعد العطور والمكونات الأكثر إحداثاً للتهيج الشائع.' },
                { title: 'التجميل النظيف (Clean Beauty):', content: 'مجرد حركة تجارية تسويقية لترويج منتجات بأسعار مرتفعة عن طريق نشر الخوف الزائف من المكونات الآمنة والضرورية كالمواد الحافظة والسيليكون.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يعني شعار "مختبر جلدياً" (Dermatologist Tested) على المنتج علمياً؟',
                options: ['أن المنتج مصادق عليه كعلاج طبي رسمي من وزارة الصحة لعلاج كافة الأمراض', 'أن طبيباً جلدياً واحداً على الأقل أشرف على تجربة المنتج للتحقق من عدم حدوث تهيج فوري حاد للمتطوعين', 'أن المنتج خالٍ من أي مواد كيميائية', 'أن المنتج يضمن إخفاء التجاعيد بنسبة 100%'],
                correct: 1,
                explanation: 'الاختبار جلدي يضمن فقط عدم إحداث تهيج حاد للبشرة ولا يضمن الفعالية أو تفادي الحساسية المتأخرة.'
              },
              {
                id: 'q2',
                question: 'هل توجد معايير قانونية طبية محددة تفرض على الشركات شروطاً لمنح لقب "Hypoallergenic"؟',
                options: ['نعم، يجب اختباره على 10 آلاف شخص', 'لا توجد معايير قانونية صارمة، ويحق لأي شركة كتابته إذا استبعدت المثيرات العطرية الشائعة', 'نعم، لو كان المنتج مصنعاً في فرنسا فقط', 'نعم، لو كان المنتج عضوياً بالكامل'],
                correct: 1,
                explanation: 'الكلمة تسويقية وفضفاضة كلياً ولا تخضع لقواعد رقابية ملزمة في معظم بلدان العالم.'
              },
              {
                id: 'q3',
                question: 'ما هي الحقيقة العلمية لحركة "التجميل النظيف" (Clean Beauty)؟',
                options: ['هي معيار علمي صارم تتبناه منظمة الصحة العالمية لتنقية المستحضرات', 'حركة تسويقية تجارية تهدف لنشر الخوف من الكيماويات والترويج لبدائل مكلفة دون دليل علمي حقيقي', 'نظام يضمن استخدام 100% زيوت معصرة آمنة للبشرة المتهيجة', 'مجموعة فحوصات تضمن فاعلية كريمات الريتينول'],
                correct: 1,
                explanation: 'Clean Beauty هي شعار تسويقي بحت غير معرف قانونياً ويستغل الجهل الكيميائي للمستهلكين لخلق خوف تجاري.'
              },
              {
                id: 'q4',
                question: 'كيف يمكن للمستهلك الذكي حماية بشرته الحساسة بعيداً عن هذه الشعارات؟',
                options: ['بشراء المنتجات الأغلى ثمناً دائماً', 'بقراءة وفحص قائمة INCI بنفسه للتأكد من خلوها من العطور والمستخلصات المهيجة والكحول البسيط المقشر', 'بالاعتماد التام على نصائح مشاهير وسائل التواصل الاجتماعي', 'بتغيير كريم الترطيب كل أسبوع لتنشيط الخلايا'],
                correct: 1,
                explanation: 'المعرفة العلمية بقراءة المكونات وفحص خلوها من المثيرات الحقيقية هي السبيل الوحيد لحماية بشرتك.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 11
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-11',
      title: 'الوحدة 11: ورشة تحليل المنتجات',
      lessons: [
        // ---------------------------------------------------
        // NEW PRODUCTION READY LESSON (34, 35)
        // ---------------------------------------------------
        { 
          slug: 'analyze-basics', 
          title: 'تحليل الغسولات، التونر، والمرطبات', 
          readTime: 8, 
          content: [
            { type: 'paragraph', data: 'في هذه الورشة العملية، سنطبق المعرفة المكتسبة لتحليل قوائم الـ INCI لأهم ثلاثة منتجات في أي روتين أساسي:' },
            { type: 'interactive_list', data: { 
              title: 'كيفية فحص المنتجات الأساسية:', 
              items: [
                { title: '1. الغسولات (Cleansers):', content: 'تجنبي الغسولات التي تتصدرها كبريتات قاسية مثل Sodium Lauryl Sulfate (SLS). ابحثي عن منظفات لطيفة مثل Cocamidopropyl Betaine أو Decyl Glucoside، وتأكدي من غياب العطور القوية.' },
                { title: '2. التونر (Toners):', content: 'تأكدي من خلو التونر من الكحولات البسيطة المجففة (مثل Alcohol Denat) التي تضاف لتجفيف البشرة بسرعة ولكنها تفجر حاجز السطح. ابحثي عن المرطبات (Glycerin) ومسكنات الالتهاب (Panthenol, Allantoin).' },
                { title: '3. المرطبات (Moisturizers):', content: 'تحققي من وجود الأنظمة الثلاثة للترطيب المتكامل: الماصات للرطوبة (Glycerin)، المطريات لتنعيم الجلد (Caprylic Triglyceride)، والعوازل لمنع التبخر (Dimethicone أو Petrolatum).' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو المكون الأول والمنظف الرئيسي الذي يجب تفاديه في غسولات البشرة الجافة والمعرضة لحب الشباب؟',
                options: ['Decyl Glucoside', 'Sodium Lauryl Sulfate (SLS)', 'Cocamidopropyl Betaine', 'Sodium Hyaluronate'],
                correct: 1,
                explanation: 'كبريتات الصوديوم (SLS) منظف قاسٍ يجرد الجلد من دهونه ويسبب تهيجاً وتلفاً سريعاً للحاجز.'
              },
              {
                id: 'q2',
                question: 'أي من الكحولات التالية يُصنف ككحول بسيط مجفف ويجب الحذر منه في التونر؟',
                options: ['Cetyl Alcohol', 'Alcohol Denat (كحول دينات)', 'Stearyl Alcohol', 'Glycerin'],
                correct: 1,
                explanation: 'كحول دينات (Alcohol Denat) هو كحول طيار بسيط يستخدم لتخفيف قوام المنتجات ولكنه يسبب جفافاً شديداً وحرقان للحاجز الجلدي.'
              },
              {
                id: 'q3',
                question: 'ما هي العناصر الثلاثة التي يجب توافرها في الكريم المرطب ليقدم ترطيباً وحماية متكاملة؟',
                options: ['الماء النقي، العطور، والزيوت العطرية', 'المرطبات الماصة للماء، المطريات المنعمة، والمواد العازلة المانعة للتبخر', 'الأحماض المقشرة، والريتينول، والميكا اللامعة', 'السيليكون والألوان الصناعية فقط'],
                correct: 1,
                explanation: 'التوازن بين الماصات (Humectants)، المطريات (Emollients)، والعوازل (Occlusives) هو أساس صياغة أي مرطب ناجح.'
              },
              {
                id: 'q4',
                question: 'لماذا تضاف المطريات (مثل Caprylic/Capric Triglyceride) في تركيبات كريمات الترطيب؟',
                options: ['لتطهير وتنظيف البشرة وتكوين رغوة', 'لملء الفراغات والتشققات بين خلايا الجلد الميتة لتنعيم السطح الخشن', 'لخفض قلوية المنتج وجعله حمضياً', 'لحفظ السيروم من التأكسد السريع بالهواء'],
                correct: 1,
                explanation: 'المطريات هي دهون تملأ الفراغات بين خلايا الجلد الخشنة لتمنح البشرة ملمساً ناعماً ومظهراً متجانساً.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'analyze-actives', 
          title: 'تحليل سيرومات الريتينول، فيتامين C، والتقشير', 
          readTime: 8, 
          content: [
            { type: 'paragraph', data: 'السيرومات الفعالة النشطة هي المكان الأبرز للتسويق الخادع والمبالغة بالأسعار. إليك الدليل العلمي لتحليل السيرومات الفعالة:' },
            { type: 'interactive_list', data: { 
              title: 'ورشة تحليل السيرومات الفعالة:', 
              items: [
                { title: '1. سيروم الفيتامين C:', content: 'إذا كان يحتوي على حمض الأسكوربيك النقي (L-Ascorbic Acid)، يجب أن يكون بتركيز 10% إلى 20% وفي عبوة معتمة تماماً، ومصحوباً بالـ Ferulic Acid وفيتامين E لضمان ثباته الفعلي.' },
                { title: '2. سيروم الريتينول (فيتامين A):', content: 'تأكدي من خلوه من مشتقات رخيصة وضعيفة الفعالية سريرياً مثل (Retinyl Palmitate) الذي يُضاف فقط للادعاء التجاري دون نتائج نضارة أو تحفيز كولاجين حقيقي.' },
                { title: '3. سيروم أحماض التقشير (AHA/BHA):', content: 'تحققي من موقع الحمض الفعال (مثل Glycolic أو Salicylic Acid)؛ يجب أن يتصدر النصف الأول من القائمة قبل خط الـ 1% لضمان حدوث تقشير حقيقي.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو النطاق الفعال والمقبول سريرياً لتركيز فيتامين C النقي (L-Ascorbic Acid) في السيروم؟',
                options: ['بين 1% و 2%', 'من 10% إلى 20% كحد أقصى', '50%', '0.1%'],
                correct: 1,
                explanation: 'تركيز أقل من 10% يكون ضعيف الفاعلية للتفتيح، وتخطي الـ 20% يزيد فقط التهيج والحساسية دون أي فائدة إضافية.'
              },
              {
                id: 'q2',
                question: 'أي من مشتقات فيتامين A التالية يُعتبر الأضعف سريرياً ولا يحفز تجديد خلايا الجلد أو الكولاجين بفاعلية؟',
                options: ['Retinol', 'Retinaldehyde', 'Retinyl Palmitate', 'Tretinoin'],
                correct: 2,
                explanation: 'Retinyl Palmitate هو مشتق ضخم يتطلب 3 خطوات تحول داخل الجلد مما يجعله ضعيف الفاعلية بالمقارنة مع الريتينول الصافي.'
              },
              {
                id: 'q3',
                question: 'ما هي المكونات الثنائية التي تضمن استقرار وحماية سيروم فيتامين C النقي لأطول فترة ضد الأكسدة؟',
                options: ['Glycerin و Hyaluronic Acid', 'Ferulic Acid (حمض الفيروليك) وفيتامين E', 'Alcohol Denat والسيليكون', 'الريتينول والبنزويل بيروكسايد'],
                correct: 1,
                explanation: 'حمض الفيروليك وفيتامين E مضادات أكسدة ممتازة تعمل بالتكامل لتثبيت الفيتامين C النقي ومنع تأكسده السريع.'
              },
              {
                id: 'q4',
                question: 'لماذا تلجأ بعض الشركات لوضع مشتقات فيتامين C المستقرة بدلاً من الشكل النقي L-Ascorbic Acid؟',
                options: ['لأن المشتقات أقوى بعشرة أضعاف في علاج التجاعيد والتصبغات', 'لأن المشتقات رخيصة وسهلة التذويب والحفظ في الماء ولا تتأكسد بسهولة، مما يسهل التصنيع', 'لأن القوانين تحظر استخدام الشكل النقي', 'لجعل قوام السيروم ثقيلاً وعازلاً'],
                correct: 1,
                explanation: 'المشتقات (مثل Sodium Ascorbyl Phosphate) أسهل في الصياغة التجميلية لأنها لا تتأكسد بسرعة، ولكن كفاءتها الحيوية أقل بكثير.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 12
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-12',
      title: 'الوحدة 12: إتقان INCI واقيات الشمس',
      lessons: [
        // ---------------------------------------------------
        // NEW PRODUCTION READY LESSON (36, 37)
        // ---------------------------------------------------
        { 
          slug: 'uv-filters', 
          title: 'الفلاتر العضوية، المعدنية، والهجينة', 
          readTime: 7, 
          content: [
            { type: 'paragraph', data: 'تنقسم فلاتر واقيات الشمس (UV Filters) التي تمنع ضرر الأشعة فوق البنفسجية إلى عائلتين رئيسيتين، بالإضافة لنظم الدمج الحديثة:' },
            { type: 'interactive_list', data: { 
              title: 'تصنيف فلاتر الحماية من الشمس:', 
              items: [
                { title: '1. الفلاتر المعدنية/الفيزيائية (Mineral):', content: 'تتكون من Zinc Oxide و Titanium Dioxide. تعمل كدرع فيزيائي يعكس ويشتت أشعة الشمس. ممتازة للبشرة المتهيجة والحساسة والأطفال، ولكن عيبها ترك أثر أبيض (White Cast).' },
                { title: '2. الفلاتر العضوية/الكيميائية (Organic):', content: 'مثل Avobenzone و Homosalate. تمتص الأشعة فوق البنفسجية وتحولها داخل الجلد لحرارة خفيفة غير ضارة. تتميز بقوامها الشفاف والشفافية التامة ولكن قد تهيج العيون الحساسة.' },
                { title: '3. الفلاتر الهجينة الحديثة (Hybrid):', content: 'فلاتر متطورة تدمج بين العمل الفيزيائي والكيميائي لتقدم أعلى استقرار وحماية دون التسبب بأي أثر أبيض مزعج.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'كيف تؤدي فلاتر الحماية المعدنية (مثل Zinc Oxide) وظيفتها على الجلد؟',
                options: ['تمتص الأشعة وتحولها إلى رطوبة عميقة للجلد', 'تشكل درعاً فيزيائياً يعكس ويشتت الأشعة فوق البنفسجية كالمرايا', 'تتحلل تحت الشمس لتفتح تصبغات البشرة السطحية', 'تقشر خلايا الجلد التالفة بفعل الحرارة'],
                correct: 1,
                explanation: 'الفلاتر المعدنية تعمل كحواجز ميكانيكية سطحية تعكس الأشعة الضارة بعيداً عن الجلد.'
              },
              {
                id: 'q2',
                question: 'ما هي المشكلة الأبرز عند استخدام واقيات الشمس المعدنية النقية؟',
                options: ['تسبب تهيجاً كيميائياً شديداً وحروقاً', 'تتكسر في دقيقة واحدة تحت أشعة الشمس', 'تترك أثراً أبيض واضحاً وغير محبب على الوجه (White Cast)', 'تمنع امتصاص فيتامين D بالكامل'],
                correct: 2,
                explanation: 'أكاسيد المعادن (الزنك والتيتانيوم) هي مساحيق بيضاء تعكس الضوء مما يترك غشاء أبيض على البشرة.'
              },
              {
                id: 'q3',
                question: 'كيف تعمل فلاتر الحماية العضوية (الكيميائية) على منع تلف الخلايا؟',
                options: ['تعكس الأشعة الضارة وتمنعها من ملامسة الجلد', 'تمتص الأشعة فوق البنفسجية وتحولها داخلياً إلى طاقة حرارية ضئيلة وغير ضارة', 'تتفاعل مع النياسيناميد لتفتيح البقع', 'تتبخر كلياً من على سطح الجلد'],
                correct: 1,
                explanation: 'الفلاتر الكيميائية تمتص الطاقة الضوئية للأشعة وتشتتها كحرارة منخفضة جداً لا تؤذي أنسجة الجلد.'
              },
              {
                id: 'q4',
                question: 'أي فلتر حماية يعتبر الأكثر أماناً وموثوقية وتوصية لأصحاب الأكزيما والوردية؟',
                options: ['Avobenzone', 'Zinc Oxide (أكسيد الزنك)', 'Oxybenzone', 'Octinoxate'],
                correct: 1,
                explanation: 'Zinc Oxide هو فلتر لطيف جداً ومضاد للالتهاب ولا يخترق الجلد، مما يجعله مثالياً للبشرة الملتهبة.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'sunscreen-quality', 
          title: 'الاستقرار الضوئي وكيف تقيم جودة واقي الشمس', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'لا يكفي فحص قيمة الـ SPF لمعرفة جودة واقي الشمس. الأهم هو التحقق من الاستقرار الضوئي (Photostability)، أي قدرة فلاتر الحماية على الاحتفاظ بهيكلها دون التفكك السريع تحت أشعة الشمس القوية.' },
            { type: 'interactive_list', data: { 
              title: 'تفكيك استقرار فلاتر الشمس:', 
              items: [
                { title: 'مشكلة الأفو بنزون (Avobenzone):', content: 'أقوى فلتر حماية ضد أشعة الشيخوخة (UVA)، ولكنه يتفكك بسرعة ويفقد 36% من حمايته بعد ساعة واحدة تحت الشمس ما لم يتم تثبيته بالـ Octocrylene في التركيبة.' },
                { title: 'الفلاتر الحديثة الفائقة الاستقرار:', content: 'مثل Tinosorb S و Tinosorb M و Uvinul A Plus. فلاتر حديثة ومستقرة تماماً ولا تتأثر بالضوء أو الحرارة وتوفر حماية ممتازة وآمنة.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ماذا يعني مصطلح "الاستقرار الضوئي" (Photostability) لواقي الشمس؟',
                options: ['مقاومة العبوة البلاستيكية للذوبان تحت أشعة الشمس', 'قدرة الفلاتر على البقاء نشطة ودون تفكك سريع عند التعرض المستمر للضوء والأشعة', 'تحول لون واقي الشمس للون أصفر في الشمس', 'ثبات رائحة المستحضر التجميلي طوال اليوم'],
                correct: 1,
                explanation: 'الاستقرار الضوئي يضمن استمرار حماية واقي الشمس لعدة ساعات دون أن تتفكك جزيئاته بفعل الطاقة الضوئية.'
              },
              {
                id: 'q2',
                question: 'ما هي المشكلة الكبرى في فلتر الحماية UVA الشهير Avobenzone؟',
                options: ['يصبغ الجلد باللون الأزرق', 'غير مستقر ضوئياً كلياً ويتفكك ويفقد كفاءته بسرعة ما لم يتم تثبيته بمكونات كـ Octocrylene', 'يتطلب تركيزاً يبلغ 50% ليعمل', 'لا يسمح باستخدامه في الدول العربية'],
                correct: 1,
                explanation: 'الـ Avobenzone يمتص أشعة UVA بامتياز ولكنه ينهار كيميائياً بسرعة تحت الشمس ما لم تتم صياغته مع مثبتات ضوئية.'
              },
              {
                id: 'q3',
                question: 'أي من فلاتر الحماية التالية يُصنف ضمن الفلاتر الحديثة المستقرة والآمنة جداً؟',
                options: ['Avobenzone', 'Tinosorb S', 'Oxybenzone', 'Titanium Dioxide'],
                correct: 1,
                explanation: 'Tinosorb S هو فلتر حديث هجين يوفر حماية واسعة الطيف ومقاوم تماماً للتفكك الضوئي.'
              },
              {
                id: 'q4',
                question: 'كيف تقيمين جودة واقي الشمس علمياً بمجرد إلقاء نظرة على قائمة الـ INCI؟',
                options: ['بالبحث عن العطور الطبيعية كأول مكون بالمنتج', 'بالتحقق من وجود فلاتر حماية مستقرة وحديثة مثل Tinosorb أو Mexoryl بدلاً من الاعتماد كلياً على فلاتر قديمة غير مستقرة', 'بمقارنة عدد المكونات الكلي فكلما زاد كان أفضل', 'بالتأكد من خلوه تماماً من الماء'],
                correct: 1,
                explanation: 'نوعية الفلاتر المستخدمة وثباتها هي التي تحدد كفاءة واقي الشمس الفعلي في الحياة اليومية.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 13
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-13',
      title: 'الوحدة 13: قواعد بيانات المكونات',
      lessons: [
        // ---------------------------------------------------
        // NEW PRODUCTION READY LESSON (38)
        // ---------------------------------------------------
        { 
          slug: 'using-databases', 
          title: 'كيف تستخدم CosIng و INCIDecoder و PubChem', 
          readTime: 5, 
          content: [
            { type: 'paragraph', data: 'لتجنب الشائعات والمعلومات المغلوطة على منصات التواصل الاجتماعي، يجب أن تتعلمي كيفية استخدام قواعد البيانات المعتمدة التي يلجأ إليها خبراء التركيبات والهيئات الرقابية عالمياً:' },
            { type: 'interactive_list', data: { 
              title: 'قواعد البيانات العلمية التجميلية واستخدامها:', 
              items: [
                { title: 'CosIng (قاعدة بيانات المفوضية الأوروبية):', content: 'المصدر القانوني الرسمي الأقوى. توضح الوظيفة الرسمية المعتمدة للمادة والتركيزات القصوى المسموح بها قانونياً وأي موانع استخدام أو حظر.' },
                { title: 'INCIDecoder:', content: 'الموقع الأفضل للمستهلك الذكي. يحلل أي قائمة مكونات تقومي بلصقها ويفكك وظائف المكونات بلغة إنجليزية بسيطة ومدعومة بأدلة دراسات.' },
                { title: 'PubChem (المكتبة الوطنية الأمريكية للطب):', content: 'قاعدة بيانات كيميائية ضخمة تبحثين فيها عن الخصائص الفيزيائية للمادة (الوزن الجزيئي بالدالتون، والذوبانية) لفهم مدى تغلغل المادة بالجلد.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هي قاعدة البيانات الرسمية والمعتمدة للمفوضية الأوروبية لتنظيم سلامة المكونات التجميلية؟',
                options: ['Wikipedia', 'CosIng', 'PubChem', 'Google Patents'],
                correct: 1,
                explanation: 'CosIng هي قاعدة البيانات الرسمية التي تحدد القوانين والنسب المسموح بها للمكونات في الاتحاد الأوروبي.'
              },
              {
                id: 'q2',
                question: 'ما هي الفائدة الكبرى لموقع INCIDecoder للمستهلك المبتدئ والذكي؟',
                options: ['بيع المكونات الكيميائية بأسعار مخفضة', 'تحليل ولصق قوائم المكونات وتقديم شرح علمي مبسط وموثق لوظيفة كل مادة بالتركيبة', 'حساب تكلفة تصنيع السيروم بالدولار', 'حظر المنتجات الضارة بالجزائر'],
                correct: 1,
                explanation: 'موقع INCIDecoder يفكك القوائم ويوضح وظائف ومصادر وأمان كل مادة بيسر وسهولة.'
              },
              {
                id: 'q3',
                question: 'ما هي قاعدة البيانات الكيميائية الضخمة التي توضح الوزن الجزيئي وصيغة الجزيئات الفيزيائية؟',
                options: ['CosIng', 'INCIDecoder', 'PubChem', 'Facebook Debugger'],
                correct: 2,
                explanation: 'PubChem هي مكتبة كيميائية ضخمة تابعة للمؤسسات الصحية الأمريكية وتفصل خصائص الجزيئات.'
              },
              {
                id: 'q4',
                question: 'لماذا لا يُنصح بالاعتماد الأعمى على التطبيقات التجارية التي تصنف المواد باللون الأحمر والأخضر؟',
                options: ['لأنها لا تدعم اللغة العربية كلياً', 'لأنها تثير الفزع الكيميائي ولا تراعي تركيز المكون والجرعات الآمنة المصادق عليها علمياً', 'لأنها تحظر بيع واقيات الشمس المعدنية', 'لأن تصميم واجهتها بدائي جداً'],
                correct: 1,
                explanation: 'هذه التطبيقات تصنف مواد مفيدة كالمواد الحافظة والسيليكون كـ "ضارة ومسرطنة" دون أدلة سريرية صحيحة لتخويف المستهلكين.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 14
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-14',
      title: 'الوحدة 14: محو الأمية البحثية',
      lessons: [
        // ---------------------------------------------------
        // NEW PRODUCTION READY LESSON (39, 40)
        // ---------------------------------------------------
        { 
          slug: 'reading-studies', 
          title: 'كيف تعمل الدراسات التجميلية (مختبرياً وسريرياً)', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'عندما تدعي شركة أن "الدراسات أثبتت فاعلية المستحضر"، يجب فحص نوع هذه الدراسات لتجنب الخداع. في البحث العلمي التجميلي، تنقسم التجارب لعدة مستويات:' },
            { type: 'interactive_list', data: { 
              title: 'أنواع التجارب والدراسات التجميلية:', 
              items: [
                { title: 'دراسات في المختبر (In Vitro):', content: 'تجارب تُجرى في بيئة معملية وأنابيب اختبار على خلايا جلدية معزولة. تعطي فكرة أولية ولكنها لا تحاكي تعقيد الجلد البشري الحقيقي الذي يملك حاجزاً يمنع دخول الجزيئات.' },
                { title: 'دراسات في الجسم الحي (In Vivo):', content: 'التجارب السريرية الحقيقية التي تُجرى على متطوعين بشر حقيقيين يطبقون المنتج. هي المعيار الحقيقي والوحيد لقياس مدى نجاح المستحضر.' },
                { title: 'دراسات Ex Vivo:', content: 'تجارب تُجرى على قطع من الجلد البشري الحقيقي المستأصل من عمليات جراحية تجميلية وتوضع في بيئة معملية لفحص الامتصاص.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما الفرق الرئيسي بين دراسات In Vitro ودراسات In Vivo في كيمياء الجلد؟',
                options: ['In Vitro تجرى على الخلايا المعزولة بالمختبر، بينما In Vivo تجرى على متطوعين بشر حقيقيين', 'In Vitro تخص كريمات الترطيب و In Vivo لواقيات الشمس المعدنية', 'لا يوجد أي فرق علمي بينهما', 'In Vitro تخص التجارب التي تدعمها الشركات الكبرى'],
                correct: 0,
                explanation: 'In Vitro تعني بالأنابيب المختبرية المعزولة، و In Vivo تعني على الكائنات الحية والشركاء من البشر.'
              },
              {
                id: 'q2',
                question: 'لماذا لا تعتبر دراسة In Vitro دليلاً قاطعاً ومؤكداً على نجاح سيروم للتجاعيد؟',
                options: ['لأن التجارب المعملية غير معترف بها طبياً', 'لأن خلايا الأنابيب المعزولة لا تمتلك حاجز البشرة المعقد (TEWL) والدهون التي تعيق نفاذ المكون في الواقع', 'لأن السيروم يتأكسد داخل أنابيب الاختبار بسرعة', 'لأن دراسات المختبر أسهل بكثير'],
                correct: 1,
                explanation: 'الجلد الحي يمتلك حواجز دفاعية قوية تمنع تغلغل الجزيئات الضخمة، وهو ما تفتقده الخلايا المعزولة في أنابيب الاختبار.'
              },
              {
                id: 'q3',
                question: 'ما هو المعيار السريري الأقوى والأعلى مصداقية لإثبات كفاءة المستحضرات التجميلية؟',
                options: ['تقييمات وشهادات مستخدمي تيك توك وإنستغرام', 'الدراسات السريرية العشوائية مزدوجة التعمية مقارنة بمرطب وهمي (Randomized Double-Blind Placebo-Controlled)', 'تجارب in vitro البسيطة بالمعمل', 'طول قائمة المكونات التجميلية'],
                correct: 1,
                explanation: 'هذا التصميم يمنع تحيز الباحثين والمتطوعين ويقارن النتائج بدقة ضد مرطب أساسي خالٍ من المواد الفعالة.'
              },
              {
                id: 'q4',
                question: 'ما هي تجارب Ex Vivo في العناية بالبشرة؟',
                options: ['تجارب تجرى على حيوانات التجارب كالفئران', 'تجارب تجرى معملياً على قطع جلدية بشرية حقيقية مستأصلة من جراحات سابقة', 'تجارب تقيس مدى تغلغل العطور في الهواء', 'تجارب تجرى في الفضاء الخارجي للتأكد من انعدام الجاذبية'],
                correct: 1,
                explanation: 'Ex Vivo تعني "خارج الجسم الحي" وتعتمد على أنسجة حقيقية مستأصلة يتم حفظها بالمختبر لأغراض الفحص.'
              }
            ],
            passingScore: 75
          }
        },
        { 
          slug: 'evidence-hierarchy', 
          title: 'التسلسل الهرمي للأدلة وتجنب التضليل', 
          readTime: 6, 
          content: [
            { type: 'paragraph', data: 'ليست كل الادعاءات والأوراق العلمية متساوية في القوة والمصداقية. لفصل الحقيقة العلمية عن "العلم الزائف" والتسويق الملتوي، يجب فهم التسلسل الهرمي للأدلة الطبية:' },
            { type: 'interactive_list', data: { 
              title: 'هرم قوة الأدلة العلمية (من الأقوى للأضعف):', 
              items: [
                { title: '1. المراجعات المنهجية (Systematic Reviews):', content: 'تحليلات إحصائية شاملة تجمع وتلخص نتائج عشرات ومئات التجارب السريرية السابقة لتخرج بخلاصة حاسمة.' },
                { title: '2. التجارب السريرية المحكمة (RCTs):', content: 'دراسات محكومة بدقة تقارن مفعول المادة على عينة بشرية ضد مجموعة ضابطة (Control Group).' },
                { title: '3. دراسات الحالات والتجارب المعملية:', content: 'دراسات تصف حالة فردية واحدة أو تجارب معزولة على الخلايا.' },
                { title: '4. آراء الخبراء وشهادات الاستخدام (Anecdotal Evidence):', content: 'أضعف أنواع الأدلة على الإطلاق؛ تشمل تجارب المؤثرين وآراء أطباء دون دراسات سريرية داعمة.' }
              ] 
            } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هو الدليل العلمي الأقوى والأكثر موثوقية في هرم الأدلة البحثية؟',
                options: ['آراء أطباء الجلد على وسائل التواصل الاجتماعي', 'المراجعات المنهجية والتحليلات المجمعة (Systematic Reviews & Meta-Analyses)', 'التجارب المعملية المعزولة In Vitro', 'شهادات المبيعات التجارية للشركة'],
                correct: 1,
                explanation: 'المراجعات المنهجية تفحص وتغربل نتائج كافة الدراسات السابقة لتقديم الحقيقة العلمية بأعلى دقة وحياد.'
              },
              {
                id: 'q2',
                question: 'أين تقع مراجعات وتقييمات مستخدمي السوشيال ميديا وتجاربهم الفردية في هرم الأدلة؟',
                options: ['في قمة الهرم كمصدر إحصائي موثوق', 'في المرتبة الثانية بعد الدراسات السريرية', 'في قاع الهرم وهي لا تعتبر دليلاً علمياً إطلاقاً (Anecdotal Evidence)', 'تُحذف من الهرم لأسباب تتعلق بالسرية'],
                correct: 2,
                explanation: 'التجارب الفردية تخضع لعوامل نفسية وتأثير البلاسيبو ولا تبنى عليها استنتاجات طبية معيارية.'
              },
              {
                id: 'q3',
                question: 'ما فائدة وجود "مجموعة ضابطة" (Control Group) تستخدم مرطباً وهمياً (Placebo) في التجارب السريرية؟',
                options: ['لزيادة تكلفة الدراسة ومدة البحث', 'للتأكد من أن النتائج الإيجابية المحققة سببها المادة الفعالة حصرياً وليس مجرد عملية ترطيب الجلد الأساسية', 'لمقارنة المنتجات من شركات منافسة', 'لمنع حدوث حساسية لدى المتطوعين الآخرين'],
                correct: 1,
                explanation: 'المجموعة الضابطة توفر مرجعاً للمقارنة للتأكد من الفعالية الخاصة بالمادة النشطة كحمض الساليسيليك مثلاً.'
              },
              {
                id: 'q4',
                question: 'كيف يتفادى المستهلك التضليل البحثي الذي تروج له إعلانات الشركات؟',
                options: ['بتصديق أي مقال يحتوي على كلمة "دراسة علمية"', 'بالتحقق من جودة الدراسة، تمويلها (لمنع تحيز المصلحة)، حجم العينة البشرية، والتأكد من أنها دراسة سريرية وليست معملية معزولة', 'بالاعتماد على ألوان وتصميم العلب التجميلية', 'بالتوقف عن القراءة وتجربة المنتج فوراً'],
                correct: 1,
                explanation: 'المراجعة النقدية للدراسات وتجنب الأبحاث الممولة مباشرة من نفس الشركة يضمن الحياد العلمي.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    },

    // ═══════════════════════════════════════════════════
    // MODULE 15
    // ═══════════════════════════════════════════════════
    {
      id: 'mod-15',
      title: 'الوحدة 15: التحليل الاحترافي للتركيبات',
      lessons: [
        { 
          slug: 'professional-workflow', 
          title: 'سير العمل الشامل (الخطوات العشر لتحليل أي منتج)', 
          readTime: 10, 
          content: [
            { type: 'paragraph', data: 'لتبسيط عملية فحص أي منتج تجميلي كخبير صياغة وتركيبات، قمنا بتلخيص العملية كاملة في 10 خطوات متسلسلة وعملية. اتبع هذا الدليل خطوة بخطوة للوصول للحكم النهائي والدقيق على أي منتج يقع بين يديك:' },
            { type: 'step_process', data: { steps: [
              { number: 1, title: 'تحديد فئة المنتج وادعاءاته', text: 'اقرأ واجهة العبوة الأمامية لتحديد المشكلة التي تدعي الشركة علاجها (مثل: تفتيح البقع، مكافحة التجاعيد، ترطيب).' },
              { number: 2, title: 'تحديد المكون الأول (القاعدة)', text: 'تفقد أول مكون في القائمة لتعرف هل المنتج ذو قاعدة مائية (Aqua) أم دهنية/زيتية لتحديد قوام الامتصاص الأساسي.' },
              { number: 3, title: 'رصد خط الـ 1% الفاصل', text: 'ابحث عن Phenoxyethanol أو Xanthan Gum أو Carbomer لتحديد النقطة التي يقل تركيز كل ما بعدها عن 1%.' },
              { number: 4, title: 'تحليل النخبة (أول 5 مكونات)', text: 'ركز بشدة على أول 5 مكونات، فهي التي تشكل حوالي 80% إلى 90% من حجم المستحضر الكلي وتحدد ملمسه الرئيسي.' },
              { number: 5, title: 'التحقق من تركيز المادة النشطة', text: 'ابحث عن موقع المادة الفعالة الرئيسية (مثل الريتينول أو النياسيناميد)؛ هل تقع قبل خط الـ 1% وبتركيز معترف به علمياً؟' },
              { number: 6, title: 'فحص توازن نظام الترطيب', text: 'في كريمات الترطيب، تأكد من وجود الماصات للترطيب (Humectants)، المطريات (Emollients)، والمواد العازلة (Occlusives) معاً.' },
              { number: 7, title: 'تقييم نظام الاستقرار والحفظ', text: 'تحقق من نوعية المواد الحافظة المستخدمة لضمان أمان التركيبة وخلوها من التعفن البكتيري.' },
              { number: 8, title: 'فحص التغليف والعبوة', text: 'تأكد من ملاءمة العبوة لاستقرار المكونات النشطة (عبوات معتمة وairless pumps للسيرومات الحساسة للأكسدة كفيتامين C).' },
              { number: 9, title: 'رصد مثيرات البشرة المحتملة', text: 'ابحث في ذيل القائمة عن مسببات الحساسية العطرية (مثل Linalool) أو الكحولات المجففة الطيارة (Alcohol Denat).' },
              { number: 10, title: 'وزن السعر مقابل القيمة العلمية', text: 'قارن سعر المنتج بالتركيبة الفعلية لتحديد ما إذا كان يستحق الاقتناء أم أنه مجرد تسويق مبالغ في ثمنه.' }
            ]}},
            { type: 'tip_box', data: { title: 'خلاصة المنهج', text: 'تذكري دائماً أن قراءة ظهر العبوة (INCI) هي الحقيقة الوحيدة الموثقة التي تملكها بشرتك ضد صخب الإعلانات التجارية.' } }
          ],
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'ما هي الخطوة الأكثر أهمية لتحديد ما إذا كان المكون النشط موجوداً بنسبة تجميلية فعالة؟',
                options: ['البحث عن ألوان المنتج في نهاية القائمة', 'تحديد خط الـ 1% ومقارنة موقع المكون النشط بالنسبة له', 'التحقق من رائحة العبوة الخارجية', 'مقارنة اسم الشركة المصنعة بالشركات الأخرى'],
                correct: 1,
                explanation: 'تحديد خط الـ 1% يسمح لنا بمعرفة ما إذا كان المكون الفعال مضافاً بنسبة علاجية حقيقية أم بنسبة تسويقية تافهة تقع في ذيل القائمة.'
              },
              {
                id: 'q2',
                question: 'لماذا يجب فحص نوع العبوة والتغليف (الخطوة 8) قبل شراء سيروم الريتينول أو فيتامين C النقي؟',
                options: ['للتأكد من أنها سهلة الحمل في السفر', 'لضمان استقرار المكونات النشطة الحساسة وحمايتها من الأكسدة والتفكك السريع بفعل الضوء والهواء', 'للتأكد من أن الزجاجة ملونة بلونك المفضل', 'لأن العبوات الشفافة أرخص في السعر دائماً'],
                correct: 1,
                explanation: 'فيتامين C والريتينول جزيئات تتلف بسرعة عند ملامسة الضوء والأكسجين، والتغليف الجيد (عبوة معتمة أو airless) يحميهما.'
              },
              {
                id: 'q3',
                question: 'كيف يساعدنا فحص أول 5 مكونات (الخطوة 4) في الحكم على جودة وقوام المنتج؟',
                options: ['لأن أول 5 مكونات تشكل الجزء الأكبر والأساسي من حجم وقوام المنتج الفعلي (80% إلى 90%)', 'لأنها توضح أرقام الألوان المستخدمة فقط', 'لأنها تظهر باللون الأخضر دائماً', 'لأنها المكونات التي لا تسبب حساسية إطلاقاً'],
                correct: 0,
                explanation: 'أول 5 مكونات في الـ INCI هي التي تمثل الغالبية العظمى لكتلة وحجم المستحضر وتحدد طابعه الأساسي.'
              },
              {
                id: 'q4',
                question: 'ما هي الفائدة من رصد المثيرات المحتملة كالكحول البسيط والعطور (الخطوة 9) في ذيل القائمة؟',
                options: ['لزيادة فاعلية المقشرات الكيميائية بمرور الوقت', 'لحماية حواجز البشرة الحساسة أو المصابة بالوردية من التهيج والتحسس التلامسي والتحسس الضوئي', 'لضمان ثبات رائحة الكريم لأيام طويلة على الوجه', 'لمعرفة تاريخ صلاحية المستحضر التقريبي'],
                correct: 1,
                explanation: 'رصد المثيرات يحمي ذوي البشرة الحساسة من التعرض لالتهابات جلدية تلامسية أو تحسس ضوئي مدمر للحاجز.'
              }
            ],
            passingScore: 75
          }
        }
      ]
    }
  ]
};
