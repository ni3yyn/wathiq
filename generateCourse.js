const fs = require('fs');
const path = require('path');

const courseData = `export const ingredientMasteryPro = {
  slug: 'ingredient-mastery-pro',
  lang: 'ar',
  level: 'advanced',
  totalLessons: 62,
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
        { slug: 'course-intro', title: 'ما هو هذا الكورس (وما ليس هو)', readTime: 3, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'why-inci-matters', title: 'لماذا قوائم المكونات أهم من التسويق', readTime: 4, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'skincare-myths', title: 'أكبر الأساطير في العناية بالبشرة', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-1',
      title: 'الوحدة 1: كيف يعمل نظام INCI فعلياً',
      lessons: [
        { slug: 'what-is-inci', title: 'ما هو INCI ولماذا يجب استخدامه', readTime: 4, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'ingredient-order', title: 'كيف يتم ترتيب المكونات وقاعدة الـ 1%', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'fragrance-allergens', title: 'مسببات الحساسية العطرية', readTime: 4, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'botanicals-ci', title: 'المستخلصات النباتية وأرقام الألوان (CI)', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-2',
      title: 'الوحدة 2: عائلات المكونات الأساسية',
      lessons: [
        { slug: 'water-based', title: 'المكونات المائية (مرطبات ومذيبات)', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'oils-lipids', title: 'الزيوت (نباتية، سيليكون، استرات)', readTime: 7, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'emulsifiers', title: 'المستحلبات بأنواعها', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'surfactants', title: 'المواد الخافضة للتوتر السطحي', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'preservatives-thickeners', title: 'المواد الحافظة والمكثفات', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'ph-adjusters', title: 'ضوابط الحموضة ومضادات الأكسدة', readTime: 4, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-3',
      title: 'الوحدة 3: المكونات الفعالة (Functional Ingredients)',
      lessons: [
        { slug: 'vitamins-abc', title: 'الفيتامينات: A، C، E والنياسيناميد', readTime: 8, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'peptides-ceramides', title: 'الببتيدات، السيراميد والبانثينول', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'acids', title: 'أحماض التقشير (AHA, BHA, PHA)', readTime: 7, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'brightening', title: 'مكونات التفتيح (أربوتين، ترانيكساميك، كوجيك)', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-4',
      title: 'الوحدة 4: فهم التركيزات',
      lessons: [
        { slug: 'first-ingredient-myth', title: 'لماذا المكون الأول ليس الأقوى دائماً', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'effective-dose', title: 'التركيز الفعال vs الحد الأقصى المفيد', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'marketing-concentrations', title: 'تركيزات التسويق ومتى يتفوق 0.1% على 10%', readTime: 7, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'ingredient-synergy', title: 'تآزر المكونات وتشبعها', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-5',
      title: 'الوحدة 5: قراءة التركيبات ككيميائي',
      lessons: [
        { slug: 'formula-structure', title: 'هيكل التركيبة (القاعدة، القوام، الفعالية)', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'reverse-engineering', title: 'الهندسة العكسية للمنتجات وتخمين النسب', readTime: 8, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-6',
      title: 'الوحدة 6: الثبات والاستقرار',
      lessons: [
        { slug: 'ingredient-stability', title: 'استقرار المكونات وحساسية الضوء/الهواء', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'packaging-impact', title: 'تأثير التغليف وانتهاء الصلاحية الفعلي', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-7',
      title: 'الوحدة 7: توافق المكونات',
      lessons: [
        { slug: 'mixing-actives', title: 'دمج الفيتامين C، النياسيناميد، والريتينول', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'ph-interactions', title: 'تفاعلات الـ pH والتوقيت (صباحاً/مساءً)', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-8',
      title: 'الوحدة 8: علم التهيج',
      lessons: [
        { slug: 'irritation-allergy', title: 'التهيج التلامسي vs الحساسية والتحسس الضوئي', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'comedogenicity', title: 'انسداد المسام، تضرر الحاجز، التطهير (Purging)', readTime: 7, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-9',
      title: 'الوحدة 9: علم حاجز البشرة',
      lessons: [
        { slug: 'barrier-structure', title: 'هيكل الحاجز وفقدان الماء (TEWL)', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'repair-ingredients', title: 'مدمرات الحاجز ومكونات الإصلاح', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-10',
      title: 'الوحدة 10: تحليل الادعاءات التسويقية',
      lessons: [
        { slug: 'evaluating-claims', title: 'التفتيح، مضاد الشيخوخة، الترطيب (الواقع والخيال)', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'legal-terms', title: 'مختبر جلدياً، لا يسبب الحساسية، Clean Beauty', readTime: 7, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-11',
      title: 'الوحدة 11: ورشة تحليل المنتجات',
      lessons: [
        { slug: 'analyze-basics', title: 'تحليل الغسولات، التونر، والمرطبات', readTime: 8, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'analyze-actives', title: 'تحليل سيرومات الريتينول، فيتامين C، والتقشير', readTime: 8, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-12',
      title: 'الوحدة 12: إتقان INCI واقيات الشمس',
      lessons: [
        { slug: 'uv-filters', title: 'الفلاتر العضوية، المعدنية، والهجينة', readTime: 7, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'sunscreen-quality', title: 'الاستقرار الضوئي وكيف تقيم جودة واقي الشمس', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-13',
      title: 'الوحدة 13: قواعد بيانات المكونات',
      lessons: [
        { slug: 'using-databases', title: 'كيف تستخدم CosIng و INCIDecoder و PubChem', readTime: 5, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-14',
      title: 'الوحدة 14: محو الأمية البحثية',
      lessons: [
        { slug: 'reading-studies', title: 'كيف تعمل الدراسات التجميلية (مختبرياً وسريرياً)', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] },
        { slug: 'evidence-hierarchy', title: 'التسلسل الهرمي للأدلة وتجنب التضليل', readTime: 6, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    },
    {
      id: 'mod-15',
      title: 'الوحدة 15: التحليل الاحترافي للتركيبات',
      lessons: [
        { slug: 'professional-workflow', title: 'سير العمل الشامل (الخطوات العشر لتحليل أي منتج)', readTime: 10, content: [{ type: 'paragraph', data: 'محتوى الدرس سيتم إضافته لاحقاً...' }] }
      ]
    }
  ]
};
`;

const targetPath = path.join(__dirname, 'src', 'data', 'courses', 'ar', 'ingredient-mastery-pro.js');
fs.writeFileSync(targetPath, courseData, 'utf-8');
console.log('Created course file');
