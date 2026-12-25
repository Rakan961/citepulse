export const SOLUTIONS_CATALOG = [
  {
    slug: 'llms-txt-generator-validator',
    category: 'GEO & Agentic Search',
    sampleDomain: 'stripe.com',
    en: {
      title: 'llms.txt & llms-full.txt Validator + 1-Click Generator | CitePulse',
      metaDescription:
        'Audit whether ChatGPT, Claude, and Perplexity can ingest your domain via llmstxt.org v2.1 standards — and auto-generate production llms.txt files in 60 seconds.',
      heroHeading: 'Stop Being Invisible to ChatGPT, Claude & Perplexity Answer Engines',
      subtitle:
        'Validate your /llms.txt structure, link syntax, and crawler access against live AI answer-engine ingestion rules — then download ready-to-ship files built from your live site.',
      painPoints: [
        '73% of B2B SaaS websites either lack /llms.txt completely or serve HTML 404 SPA shells that poison LLM context windows.',
        'Client-side React/Next bundles without clean markdown context cause AI engines to hallucinate competitor pricing instead of yours.',
        'Blocking OAI-SearchBot or PerplexityBot in legacy robots.txt policies silently removes your brand from high-intent buyer comparisons.'
      ],
      checklist: [
        'Valid H1 brand declaration and blockquote summary at the top of /llms.txt',
        'Clean Markdown section headers (## Docs, ## Pricing, ## API) with absolute HTTPS links',
        'Companion /llms-full.txt deep context document for enterprise buyer prompts',
        'Explicit Allow: / directives for OAI-SearchBot, ClaudeBot, and PerplexityBot'
      ],
      faqs: [
        {
          q: 'Does CitePulse generate /llms.txt from my real website content?',
          a: 'Yes. CitePulse crawls your live canonical pages, extracts verified headings, value propositions, navigation links, and structured entities, and formats a valid llmstxt.org v2.1 file automatically.'
        },
        {
          q: 'Should I allow all AI bots in robots.txt?',
          a: 'CitePulse separates search/citation bots (OAI-SearchBot, PerplexityBot, ChatGPT-User) from bulk training scrapers (CCBot, Bytespider) so you capture buyer traffic while protecting proprietary IP.'
        }
      ]
    },
    ar: {
      title: 'فاحص ومولّد ملفات llms.txt لمحركات الذكاء الاصطناعي | كشّاف AI',
      metaDescription:
        'افحص جاهزية موقعك للظهور في إجابات ChatGPT وClaude وPerplexity وولّد ملفات llms.txt وllms-full.txt القياسية جاهزة للنشر خلال 60 ثانية.',
      heroHeading: 'توقّف عن الاختفاء من إجابات وترشيحات ChatGPT وClaude وPerplexity',
      subtitle:
        'تحقّق من بنية /llms.txt وصلاحيات زواحف البحث بالذكاء الاصطناعي، واحصل فوراً على ملفات جاهزة للنشر مبنية من محتوى موقعك الفعلي.',
      painPoints: [
        'أكثر من 73% من مواقع الشركات تفتقر لملف /llms.txt أو ترجع صفحة SPA فارغة تربك نماذج الذكاء الاصطناعي.',
        'غياب الملخصات المهيكلة يجعل محركات الإجابة ترشّح منافسيك عند سؤال العملاء عن أفضل حل في مجالك.',
        'حظر زواحف البحث مثل OAI-SearchBot بالخطأ في robots.txt يلغي ظهور علامتك التجارية في مقارنات الشراء.'
      ],
      checklist: [
        'ترويسة H1 واضحة متبوعة بملخص اقتباسي معتمد وفق معيار llmstxt.org',
        'أقسام روابط Markdown نظيفة للأسعار والتوثيق والمنتجات بروابط HTTPS كاملة',
        'ملف /llms-full.txt موسّع لاستفسارات المشتريات المؤسسية المعقدة',
        'قواعد سماح صريحة لزواحف البحث والاستشهاد بالذكاء الاصطناعي في robots.txt'
      ],
      faqs: [
        {
          q: 'هل يولّد كشّاف AI ملف llms.txt مخصصاً لموقعي الفعلي؟',
          a: 'نعم، يقوم المحرك بقراءة الصفحة الحية واستخراج العناوين والوصف والروابط الأساسية والبيانات المهيكلة لبناء ملف جاهز للرفع مباشرة.'
        },
        {
          q: 'ما الفرق بين زواحف التدريب وزواحف البحث المباشر؟',
          a: 'يفصل كشّاف AI بين زواحف الإجابة الفورية التي تجلب عملاء (مثل OAI-SearchBot وPerplexityBot) وزواحف جمع البيانات الضخمة لتمنحك تحكماً دقيقاً.'
        }
      ]
    }
  },
  {
    slug: 'ai-search-geo-visibility-audit',
    category: 'GEO & Agentic Search',
    sampleDomain: 'vercel.com',
    en: {
      title: 'Generative Engine Optimization (GEO / AEO) Live Domain Audit | CitePulse',
      metaDescription:
        'Measure your 0-100 AI Search & Answer Engine Optimization score across 12 AI crawlers, SSR text density, entity JSON-LD @graph, and FAQ citation hooks.',
      heroHeading: 'Turn AI Answer Engines Into Your Highest-Converting Inbound Channel',
      subtitle:
        'Enterprise buyers now shortlist vendors inside AI chat before ever clicking a traditional blue link. See your exact GEO citation score in under 4 seconds.',
      painPoints: [
        'Buyers researching "best platform for X" inside AI assistants never see JS-only pages that render empty HTML on initial HTTP GET.',
        'Missing Organization, SoftwareApplication, and FAQPage JSON-LD entities prevent answer engines from citing your pricing and differentiators.',
        'Marketing teams lack quantifiable benchmarks showing how much pipeline leaks to AI-optimized competitors.'
      ],
      checklist: [
        '12-bot AI Crawler Matrix audit across OpenAI, Anthropic, Perplexity, Google, and Apple',
        'Server-rendered prose word count and HTML-to-script signal ratio verification',
        'Schema.org @graph entity completeness and question-answer citation hooks',
        'Dollar-denominated Inbound AI Pipeline Leak quantification'
      ],
      faqs: [
        {
          q: 'How is GEO different from traditional SEO?',
          a: 'Traditional SEO optimizes for backlink rank and click-through rate; GEO optimizes for clean server-rendered entity facts, structured citations, and llmstxt.org feeds that LLMs quote directly.'
        },
        {
          q: 'How fast is a live GEO scan?',
          a: 'CitePulse executes parallel HTTP, robots.txt, llms.txt, TLS, and DNS checks in 1.5–3.8 seconds against live infrastructure.'
        }
      ]
    },
    ar: {
      title: 'فحص تحسين محركات الإجابة الذكية (GEO / AEO) المباشر | كشّاف AI',
      metaDescription:
        'قِس درجة جاهزية نطاقك للظهور في محركات الإجابة الذكية عبر 12 زاحف AI وكثافة النص في السيرفر وبيانات JSON-LD المهيكلة.',
      heroHeading: 'حوّل محركات الذكاء الاصطناعي إلى أقوى قناة لجلب العملاء الجاهزين للشراء',
      subtitle:
        'المشترون اليوم يختارون المزودين عبر محادثات الذكاء الاصطناعي قبل زيارة جوجل التقليدي. اكتشف درجتك الفعلية خلال أقل من 4 ثوانٍ.',
      painPoints: [
        'المواقع المعتمدة كلياً على JavaScript في المتصفح تبدو فارغة أمام زواحف الذكاء الاصطناعي السريعة.',
        'غياب مخططات JSON-LD للأسئلة الشائعة والمنظمة يمنع استشهاد الذكاء الاصطناعي بمزايا منتجك وأسعارك.',
        'فرق التسويق لا تملك أداة تربط فجوات الظهور الذكي بقيمة المبيعات المفقودة بالدولار.'
      ],
      checklist: [
        'مصفوفة فحص 12 زاحف ذكاء اصطناعي (OpenAI، Anthropic، Perplexity، Google، Apple)',
        'قياس كثافة النصوص المقروءة من الخادم ونسبة الإشارة إلى الكود',
        'فحص تكامل كيانات Schema.org @graph والأسئلة الجاهزة للاقتباس',
        'حساب قيمة الفرص البيعية المتسربة شهرياً وسنوياً بالدولار'
      ],
      faqs: [
        {
          q: 'ما الفرق بين GEO والـSEO التقليدي؟',
          a: 'الـSEO يركز على ترتيب الروابط، بينما GEO يضمن قدرة نماذج الذكاء الاصطناعي على قراءة حقائق منتجك وأسعارك والاستشهاد بك مباشرة كخيار موصى به.'
        },
        {
          q: 'كم يستغرق الفحص الحي؟',
          a: 'ينفذ كشّاف AI جميع الفحوصات الشبكية بالتوازي خلال 1.5 إلى 3.8 ثانية فقط.'
        }
      ]
    }
  },
  {
    slug: 'outlook-550-5-7-515-dmarc-fix',
    category: 'Email Deliverability & DNS',
    sampleDomain: 'cloudflare.com',
    en: {
      title: 'Fix Outlook 550 5.7.515, Gmail Bulk Blocking & DMARC Failures | CitePulse',
      metaDescription:
        'Live DNS diagnostic for DMARC p=quarantine/reject, SPF alignment, DKIM selectors, BIMI, and MTA-STS — stop cold and lifecycle emails from bouncing.',
      heroHeading: 'Eliminate Outlook 550 5.7.515 Rejections & Silent Spam-Folder Leaks',
      subtitle:
        'Google, Yahoo, and Microsoft now strictly reject unaligned high-volume senders. Audit your live DNS authentication records and copy hardened TXT fixes instantly.',
      painPoints: [
        'DMARC set to p=none no longer satisfies strict enterprise gateway filters and invites domain spoofing.',
        'Missing rua aggregate reporting leaves revenue teams blind when transactional and outbound SDR sequences get quarantined.',
        'Unconfigured MTA-STS and TLS-RPT downgrade SMTP transport trust scores with Microsoft 365 and Google Workspace.'
      ],
      checklist: [
        'Live _dmarc TXT policy check (p=quarantine or p=reject + rua/ruf telemetry)',
        'Multi-selector DKIM public key discovery across Google, Microsoft selector1/2, SendGrid, Postmark, and SES',
        'BIMI brand logo TXT verification (default._bimi) for inbox trust badges',
        'MTA-STS (_mta-sts) and SMTP TLS Reporting (_smtp._tls) readiness'
      ],
      faqs: [
        {
          q: 'Why are our outbound emails suddenly bouncing with 550 5.7.515?',
          a: 'Microsoft Outlook enforces strict SPF, DKIM, and DMARC alignment for domains sending over 5,000 messages/day. CitePulse pinpoints the exact missing record and outputs the exact DNS TXT value to paste.'
        },
        {
          q: 'Can I test a custom DKIM selector?',
          a: 'Yes — pass your custom DKIM selector in the scanner options and CitePulse queries <selector>._domainkey.<domain> live via DNS.'
        }
      ]
    },
    ar: {
      title: 'حل خطأ Outlook 550 5.7.515 ومشاكل DMARC ووصول البريد | كشّاف AI',
      metaDescription:
        'فحص DNS مباشر لسجلات DMARC وSPF ومفاتيح DKIM وBIMI وMTA-STS لإيقاف ارتداد رسائل المبيعات وذهابها إلى الرسائل غير المرغوبة.',
      heroHeading: 'أوقف رفض رسائلك في Outlook وحظر Gmail الصامت لرسائل المبيعات',
      subtitle:
        'تفرض Microsoft وGoogle وYahoo مصادقة صارمة على النطاقات التجارية. افحص سجلات DNS الحية وانسخ سجلات الإصلاح الجاهزة فوراً.',
      painPoints: [
        'سياسة DMARC بوضع p=none تترك نطاقك عرضة للانتحال وتخفّض سمعة الإرسال لدى بوابات الشركات.',
        'غياب بريد تقارير rua يمنع فريقك من اكتشاف حظر حملات البريد والفواتير.',
        'نقص سجلات MTA-STS وTLS-RPT يضعف ثقة مزودي البريد المؤسسي في تشفير رسائلك.'
      ],
      checklist: [
        'فحص مباشر لسجل _dmarc وقوة السياسة (quarantine / reject) وتقارير rua',
        'اكتشاف مفاتيح DKIM عبر أشهر المزودين (Google، Microsoft، Amazon SES، SendGrid، Postmark)',
        'التحقق من سجل BIMI لإظهار شعار العلامة التجارية داخل صندوق الوارد',
        'فحص سجلات _mta-sts و_smtp._tls لحماية نقل البريد المشفر'
      ],
      faqs: [
        {
          q: 'لماذا ترتد رسائلنا برمز 550 5.7.515 لدى عملاء الشركات؟',
          a: 'لأن خوادم Outlook ترفض الرسائل غير المتوافقة تماماً مع SPF وDKIM وDMARC. يحدد كشّاف AI السجل الناقص ويعطيك النص الجاهز للصق في لوحة DNS.'
        },
        {
          q: 'هل يمكنني فحص مُعرّف DKIM خاص؟',
          a: 'نعم، يمكنك إدخال أي Selector مخصص وسيقوم المحرك بفحصه مباشرة عبر DNS.'
        }
      ]
    }
  },
  {
    slug: 'spf-10-dns-lookup-limit-checker',
    category: 'Email Deliverability & DNS',
    sampleDomain: 'github.com',
    en: {
      title: 'SPF 10-DNS-Lookup Limit Recursive Checker & Flattener Guide | CitePulse',
      metaDescription:
        'Recursively trace include:, a, mx, ptr, and redirect mechanisms in your SPF TXT record to detect RFC 7208 PermError (>10 DNS lookups) before emails fail.',
      heroHeading: 'Catch Hidden SPF PermErrors Before Your CRM & Billing Emails Fail',
      subtitle:
        'Adding one too many SaaS marketing tools silently pushes your SPF record past RFC 7208’s strict 10-lookup ceiling, breaking authentication across every sender.',
      painPoints: [
        'Stacking Google Workspace, HubSpot, Salesforce, Zendesk, and SendGrid includes easily exceeds 10 nested DNS queries.',
        'Multiple v=spf1 TXT records on the root zone cause instant RFC PermError across all receiving mail servers.',
        'Permissive +all or ?all qualifiers allow anyone on the internet to spoof executive emails from your domain.'
      ],
      checklist: [
        'Recursive DNS resolution counting every nested include, a, mx, exists, and redirect lookup',
        'Duplicate v=spf1 TXT collision detection on apex domain',
        'Strict ~all / -all qualifier enforcement vs dangerous +all',
        'Consolidated, deduplicated SPF TXT fix recommendation'
      ],
      faqs: [
        {
          q: 'What happens if my SPF record has 11 DNS lookups?',
          a: 'Receiving servers abort evaluation with SPF PermError, causing DMARC alignment to fail if DKIM is not independently aligned.'
        },
        {
          q: 'Does CitePulse walk nested include chains live?',
          a: 'Yes. CitePulse resolves nested include domains recursively in real time with loop protection to count your exact RFC 7208 lookup total.'
        }
      ]
    },
    ar: {
      title: 'فاحص حد 10 استعلامات SPF المتداخلة في DNS | كشّاف AI',
      metaDescription:
        'تتبّع سلاسل include المتداخلة في سجل SPF لاكتشاف خطأ PermError عند تجاوز حد 10 استعلامات RFC 7208 مع توليد سجل مصحح.',
      heroHeading: 'اكتشف خطأ تجاوز حد 10 استعلامات SPF الخفي قبل تعطل بريدك',
      subtitle:
        'إضافة عدة أدوات تسويق ودعم في سجل SPF يرفع الاستعلامات المتداخلة فوق الحد المسموح (10)، مما يبطل مصادقة البريد بالكامل.',
      painPoints: [
        'دمج Google Workspace مع HubSpot وZendesk وSendGrid غالباً ما يتجاوز 10 استعلامات DNS فرعية دون علمك.',
        'وجود أكثر من سجل v=spf1 واحد على نفس النطاق يسبب فشل PermError فوري لدى جميع المستلمين.',
        'استخدام +all يسمح لأي جهة بانتحال بريد شركتك الرسمي.'
      ],
      checklist: [
        'حساب تراجعي حي لجميع استعلامات include وmx وa وredirect المتداخلة',
        'كشف تعارض السجلات المزدوجة v=spf1 على النطاق الرئيسي',
        'التحقق من إنهاء السجل بـ ~all أو -all الآمن',
        'توليد سجل SPF موحّد وجاهز للتطبيق في لوحة تحكم النطاق'
      ],
      faqs: [
        {
          q: 'ماذا يحدث إذا وصل عدد استعلامات SPF إلى 11؟',
          a: 'تتوقف خوادم البريد عن الفحص وتُسجّل خطأ PermError يؤدي إلى رفض الرسائل أو تحويلها للسبام.'
        },
        {
          q: 'هل يفحص كشّاف AI السلاسل المتداخلة فعلياً؟',
          a: 'نعم، يتتبع المحرك كل نطاق فرعي مضمّن عبر DNS المباشر مع حماية من الحلقات المفرغة.'
        }
      ]
    }
  },
  {
    slug: 'agency-seo-geo-lead-gen-scorecards',
    category: 'Agencies & Growth Teams',
    sampleDomain: 'shopify.com',
    en: {
      title: 'White-Label GEO, SEO & Deliverability Prospecting Scorecards for Agencies | CitePulse',
      metaDescription:
        'Close $3,000–$10,000/mo retainers by sending prospects a live 50+ point AI-Search & Revenue-Leak Scorecard branded with your agency CTA.',
      heroHeading: 'Turn Cold Agency Outreach Into High-Ticket Retainers With Live Proof',
      subtitle:
        'Stop sending generic "we can improve your SEO" cold emails. Send a live interactive audit of the prospect’s own domain with quantified dollar leaks and your booking CTA.',
      painPoints: [
        'Prospects ignore text-only cold emails without concrete, verifiable technical findings on their own domain.',
        'Manual pre-sales technical SEO + DNS + AI visibility audits take senior analysts 2–3 hours per prospect.',
        'Generic PDF tools lack live AI-crawler (GEO) and outbound email deliverability revenue-leak metrics.'
      ],
      checklist: [
        '60-second prospect audit generating a permanent shareable /r/:shareId scorecard URL',
        'Custom White-Label Agency Pitch banner with your agency name, executive note, and Calendly/Stripe CTA',
        'Head-to-head Competitor Battlecard showing exactly where the prospect trails their #1 rival',
        '1-click print/PDF executive summary for board and CMO presentations'
      ],
      faqs: [
        {
          q: 'How do agencies use CitePulse to close retainers?',
          a: 'Scan a prospect domain, attach your Agency Pitch Link in Workspace, and send the personalized scorecard showing their exact GEO & DMARC gaps plus annual recoverable pipeline.'
        },
        {
          q: 'Which plan supports Agency White-Label Pitch Links?',
          a: 'You can preview and test pitch links immediately in Workspace, and scale unlimited prospect scorecards on the Growth & Agency ($199/mo) tier.'
        }
      ]
    },
    ar: {
      title: 'تقارير فحص بالعلامة البيضاء لوكالات التسويق والـSEO | كشّاف AI',
      metaDescription:
        'أغلق عقود استشارات شهرية عالية القيمة بإرسال بطاقة أداء حية تكشف فجوات الذكاء الاصطناعي والـSEO والبريد لنطاق العميل مع زر حجز وكالتك.',
      heroHeading: 'حوّل رسائل المبيعات الباردة لوكالتك إلى عقود شهرية بأدلة تقنية حية',
      subtitle:
        'بدل الرسائل العامة، أرسل للعميل المحتمل تقريراً تفاعلياً حياً لنطاقه يوضح خسائره المالية بالدولار مع شريط وكالتك وزر حجز الاجتماع.',
      painPoints: [
        'أصحاب الشركات يتجاهلون عروض التسويق النظرية التي لا تقدم تشخيصاً حقيقياً لموقعهم.',
        'إعداد فحص تقني يدوي لكل عميل محتمل يستنزف ساعتين إلى ثلاث ساعات من فريقك.',
        'أدوات الـSEO القديمة لا تفحص ظهور الذكاء الاصطناعي (GEO) ولا مشاكل وصول البريد في تقرير واحد.'
      ],
      checklist: [
        'رابط تقرير عام فوري (/r/:shareId) جاهز للإرسال عبر البريد أو LinkedIn أو واتساب',
        'شريط عرض الوكالة المخصص باسم وكالتك وملاحظتك التنفيذية ورابط الحجز المباشر',
        'مقارنة تنافسية مباشرة (Battlecard) تُظهر تفوق المنافس على نطاق العميل بالأرقام',
        'نسخة طباعة وتصدير PDF تنفيذية أنيقة لعروض الإدارة العليا'
      ],
      faqs: [
        {
          q: 'كيف تساعد المنصة وكالات التسويق على مضاعفة الإغلاق البيعي؟',
          a: 'افحص نطاق العميل في ثوانٍ، أضف شريط وكالتك من لوحة العمل، وأرسل له رابطاً يثبت الفجوات التقنية وحجم الإيرادات القابلة للاسترداد.'
        },
        {
          q: 'ما الباقة المناسبة للوكالات؟',
          a: 'باقة Growth & Agency بقيمة $199 شهرياً مصممة خصيصاً للوكالات والاستشاريين مع تقارير وعروض عملاء غير محدودة.'
        }
      ]
    }
  },
  {
    slug: 'mena-arabic-bilingual-seo-geo-audit',
    category: 'MENA & Bilingual Growth',
    sampleDomain: 'emirates.com',
    en: {
      title: 'Arabic RTL & Bilingual (EN/AR) Technical SEO & AI-Search Audit | CitePulse',
      metaDescription:
        'Audit hreflang en/ar reciprocity, HTML dir="rtl" semantics, Arabic UTF-8 OpenGraph encoding, and bilingual AI citation readiness for MENA enterprises.',
      heroHeading: 'Built-In Arabic RTL & Bilingual Intelligence for Global & MENA Brands',
      subtitle:
        'Verify hreflang tags, RTL document semantics, bilingual Schema.org entities, and regional email authentication across Saudi, UAE, Egyptian, and global domains.',
      painPoints: [
        'Broken or one-way hreflang="ar" / "x-default" tags split search equity and serve the wrong language in Gulf & MENA SERPs.',
        'Missing lang and dir attributes degrade accessibility, browser layout, and Arabic LLM entity extraction.',
        'Western audit tools rarely offer native Arabic RTL executive reports for Arabic-speaking decision-makers.'
      ],
      checklist: [
        'Hreflang tag validation (en, ar, x-default) and canonical alignment',
        'HTML lang and dir attribute verification for clean bilingual rendering',
        'Full native Arabic RTL + English LTR report interface toggleable in one click',
        'Bilingual JSON-LD and llms.txt templates for dual-language websites'
      ],
      faqs: [
        {
          q: 'Can I share reports with clients in Arabic RTL?',
          a: 'Yes! Append ?lang=ar to any CitePulse scorecard URL or click the header language toggle for a complete native Arabic RTL executive experience.'
        }
      ]
    },
    ar: {
      title: 'فحص المواقع العربية وثنائية اللغة (RTL / Hreflang / GEO) | كشّاف AI',
      metaDescription:
        'افحص وسوم hreflang للغتين العربية والإنجليزية وخصائص dir="rtl" والبيانات المهيكلة وجاهزية الظهور في الذكاء الاصطناعي للشركات في الشرق الأوسط والعالم.',
      heroHeading: 'منصة الفحص الوحيدة المصممة أصلياً للمواقع العربية وثنائية اللغة',
      subtitle:
        'تحقّق من صحة وسوم hreflang وتوجيه RTL والترميز العربي السليم وجاهزية الاستشهاد باللغتين العربية والإنجليزية في محركات الذكاء الاصطناعي.',
      painPoints: [
        'أخطاء وسوم hreflang تؤدي لظهور النسخة الخاطئة من موقعك لعملاء الخليج والمنطقة العربية.',
        'غياب خصائص lang وdir يضعف فهم محركات البحث والذكاء الاصطناعي لهوية المحتوى العربي.',
        'معظم أدوات الفحص العالمية لا توفر تقارير تنفيذية عربية احترافية لأصحاب القرار.'
      ],
      checklist: [
        'فحص توافق وسوم hreflang (العربية، الإنجليزية، وx-default) مع الرابط القانوني Canonical',
        'التحقق من ضبط خصائص HTML lang وdir والترميز السليم UTF-8',
        'واجهة وتقارير تنفيذية كاملة بالعربية (RTL) والإنجليزية (LTR) بضغطة زر',
        'قوالب إصلاح JSON-LD وllms.txt جاهزة للمواقع ثنائية اللغة'
      ],
      faqs: [
        {
          q: 'هل يمكن إرسال التقرير للعميل باللغة العربية مباشرة؟',
          a: 'بالتأكيد! أي رابط تقرير يدعم ?lang=ar لعرض البطاقة التنفيذية والتوصيات بالكامل باللغة العربية وتنسيق RTL احترافي.'
        }
      ]
    }
  },
  {
    slug: 'saas-security-headers-tls-audit',
    category: 'Security & Enterprise Trust',
    sampleDomain: 'linear.app',
    en: {
      title: 'SaaS Security Headers, HSTS, CSP & Live TLS X.509 Certificate Audit | CitePulse',
      metaDescription:
        'Pass enterprise procurement security questionnaires faster: audit TLS 1.3, certificate expiry, HSTS, CSP, X-Frame-Options, and RFC 9116 security.txt live.',
      heroHeading: 'Pass Enterprise Security Reviews Faster With Hardened HTTP & TLS Posture',
      subtitle:
        'Enterprise procurement teams scan vendor domains before signing six-figure contracts. Detect missing HSTS, CSP, TLS expiry risks, and copy Nginx/Vercel/Express configs.',
      painPoints: [
        'Missing Strict-Transport-Security (HSTS) and Content-Security-Policy headers trigger automated red flags in buyer vendor-risk platforms.',
        'Expiring or misconfigured TLS certificates cause catastrophic browser warnings and instant conversion collapse.',
        'Leaking Server / X-Powered-By version headers exposes attack surface details unnecessarily.'
      ],
      checklist: [
        'Live node:tls handshake verifying TLS 1.2/1.3 protocol, cipher suite, and days until X.509 expiry',
        'HSTS, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy checks',
        'RFC 9116 /.well-known/security.txt disclosure policy check',
        'Copy-paste Nginx, Vercel vercel.json, and Node/Express security header snippets'
      ],
      faqs: [
        {
          q: 'Does CitePulse perform a real TLS handshake?',
          a: 'Yes. CitePulse connects directly to port 443 with SNI to inspect the live X.509 certificate chain, issuer, validity window, and negotiated TLS version.'
        }
      ]
    },
    ar: {
      title: 'فحص ترويسات الأمان وشهادات TLS/SSL وHSTS للشركات | كشّاف AI',
      metaDescription:
        'اجتز مراجعات الأمان لمشتريات الشركات الكبرى: فحص حي لبروتوكول TLS 1.3 وصلاحية الشهادة وترويسات HSTS وCSP وملف security.txt.',
      heroHeading: 'اجتز فحوصات أمان الشركات الكبرى وارفع موثوقية نطاقك فوراً',
      subtitle:
        'فرق المشتريات وأمن المعلومات تفحص نطاقك آلياً قبل توقيع العقود. اكتشف ترويسات الأمان الناقصة وانسخ إعدادات Nginx وVercel وExpress الجاهزة.',
      painPoints: [
        'غياب ترويسات HSTS وContent-Security-Policy يظهر كنقاط ضعف حمراء في تقارير تقييم الموردين.',
        'اقتراب انتهاء شهادة SSL/TLS دون تنبيه قد يوقف الموقع والمبيعات فجأة.',
        'كشف إصدارات الخادم عبر ترويسة X-Powered-By يمنح المهاجمين معلومات مجانية.'
      ],
      checklist: [
        'مصافحة TLS حية للتحقق من بروتوكول TLS 1.3 والجهة المصدرة والأيام المتبقية لانتهاء الشهادة',
        'فحص شامل لترويسات HSTS وCSP وX-Content-Type-Options وReferrer-Policy وPermissions-Policy',
        'التحقق من وجود ملف الإفصاح الأمني القياسي /.well-known/security.txt',
        'أكواد إصلاح فورية جاهزة للنسخ لبيئات Nginx وVercel وExpress'
      ],
      faqs: [
        {
          q: 'هل يتم فحص شهادة التشفير بشكل حي؟',
          a: 'نعم، يتصل المحرك مباشرة بالمنفذ 443 لقراءة شهادة X.509 الفعلية وتاريخ انتهائها وبروتوكول التشفير المستخدم.'
        }
      ]
    }
  },
  {
    slug: 'competitor-seo-geo-battlecard',
    category: 'Agencies & Growth Teams',
    sampleDomain: 'notion.so',
    en: {
      title: 'Head-to-Head Competitor GEO, SEO & Deliverability Battlecard | CitePulse',
      metaDescription:
        'Compare any two domains side by side across 50+ live AI-Search, Technical SEO, TLS Security, and Email Deliverability signals in seconds.',
      heroHeading: 'Benchmark Your Domain Against Your #1 Competitor Across 50+ Live Signals',
      subtitle:
        'Run a simultaneous dual-domain audit to uncover exactly why a competitor outranks you in AI answers, organic search, and enterprise inbox placement.',
      painPoints: [
        'Single-site audits lack competitive context when justifying engineering prioritization to leadership.',
        'Competitors shipping /llms.txt and rich FAQ Schema capture disproportionate AI assistant recommendations.',
        'Sales teams need objective technical proof showing prospects why your infrastructure is more trustworthy.'
      ],
      checklist: [
        'Parallel dual-domain live execution across all 4 pillars (GEO, SEO, Security, Deliverability)',
        'Pillar-by-pillar winner breakdown and exact numeric score deltas',
        'Actionable gap list highlighting checks your competitor passes that your domain currently fails',
        'Permanent shareable /compare/domainA-vs-domainB battlecard URL'
      ],
      faqs: [
        {
          q: 'Can I compare any two public domains without signing in?',
          a: 'Yes! Toggle "Compare vs Competitor" on the home scanner, enter both domains, and get an instant side-by-side battlecard.'
        }
      ]
    },
    ar: {
      title: 'مقارنة النطاقات التنافسية المباشرة (Battlecard) في الذكاء الاصطناعي والـSEO | كشّاف AI',
      metaDescription:
        'قارن موقعك بمنافسك الأول جنباً إلى جنب عبر أكثر من 50 إشارة حية في ظهور الذكاء الاصطناعي والـSEO التقني والأمان وموثوقية البريد.',
      heroHeading: 'قارن نطاقك بمنافسك الأول وجهاً لوجه عبر +50 فحصاً حياً',
      subtitle:
        'شغّل فحصاً مزدوجاً متزامناً لتكتشف بدقة لماذا يتفوق منافسك في ترشيحات الذكاء الاصطناعي ونتائج البحث ووصول البريد.',
      painPoints: [
        'فحص موقعك وحده لا يكفي لإقناع الإدارة بأولوية الإصلاحات دون مقارنة مباشرة بالمنافسين.',
        'المنافسون الذين يعتمدون ملفات llms.txt والبيانات المهيكلة يستحوذون على حصة الأسد من ترشيحات AI.',
        'فرق المبيعات والوكالات تحتاج لمقارنة رقمية موضوعية تثبت الفجوات التقنية بوضوح.'
      ],
      checklist: [
        'فحص متوازٍ للنطاقين عبر الركائز الأربع (الذكاء الاصطناعي، الـSEO، الأمان، والبريد)',
        'تحديد الفائز في كل ركيزة وفارق النقاط الدقيق بين الموقعين',
        'قائمة الفجوات الحرجة التي ينجح فيها المنافس ويفشل فيها نطاقك حالياً',
        'رابط مقارنة دائم قابل للمشاركة (/compare/domainA-vs-domainB)'
      ],
      faqs: [
        {
          q: 'هل يمكنني تشغيل المقارنة التنافسية مجاناً وبدون تسجيل دخول؟',
          a: 'نعم، فعّل وضع "مقارنة مع منافس" في الفاحص الرئيسي وأدخل النطاقين لتحصل على بطاقة المقارنة الكاملة خلال ثوانٍ.'
        }
      ]
    }
  }
];

export function getSolutionBySlug(slug) {
  if (!slug || typeof slug !== 'string') return null;
  const normalized = slug.trim().toLowerCase();
  return SOLUTIONS_CATALOG.find((item) => item.slug === normalized) || null;
}
