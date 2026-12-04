'use strict';

// Each tuple contains reviewed English, Arabic and Simplified Chinese copy.
// These are subject-level reading and career questions, never claims that a
// particular university teaches every topic or qualifies a graduate to practise.
const fields = [
  {
    match: /\b(pharmacy|pharmaceutical|pharmacology|pharmacotherapy)\b/i,
    overview: ['Pharmacy connects the science of medicines with their use in healthcare.', 'تجمع الصيدلة بين علوم الدواء واستخدام الأدوية في الرعاية الصحية.', '药学关注药物科学及药物在医疗保健中的应用。'],
    topics: ['pharmaceutical science, medicines management and practical training', 'علوم الصيدلة وإدارة الأدوية والتدريب العملي', '药物科学、药物管理和实践训练'],
    careers: ['pharmaceutical research, industry or pharmacy practice', 'البحوث الدوائية أو صناعة الأدوية أو الممارسة الصيدلانية', '药物研究、制药行业或药学实践']
  },
  {
    match: /\b(accountancy|accounting|auditing|taxation|accountants?|acca)\b/i,
    overview: ['Accounting examines how organisations record, interpret and report financial activity.', 'تبحث المحاسبة في كيفية تسجيل النشاط المالي للمؤسسات وتفسيره والإبلاغ عنه.', '会计研究机构如何记录、解释和报告财务活动。'],
    topics: ['reporting, audit, taxation and accounting information systems', 'التقارير المالية والتدقيق والضرائب ونظم المعلومات المحاسبية', '财务报告、审计、税务和会计信息系统'],
    careers: ['financial reporting, audit support or tax services', 'إعداد التقارير المالية أو دعم التدقيق أو الخدمات الضريبية', '财务报告、审计支持或税务服务']
  },
  {
    match: /\b(nursing|midwifery|midwife|nurse)\b/i,
    overview: ['Nursing combines care planning, patient communication and supervised practice.', 'يجمع التمريض بين تخطيط الرعاية والتواصل مع المرضى والممارسة تحت الإشراف.', '护理学结合照护规划、患者沟通和督导实践。'],
    topics: ['patient assessment, evidence-based care and supervised placements', 'تقييم حالة المريض والرعاية المستندة إلى الأدلة والتدريب تحت الإشراف', '患者评估、循证护理和督导实习'],
    careers: ['patient care, community health or nursing education', 'رعاية المرضى أو الصحة المجتمعية أو تعليم التمريض', '患者护理、社区健康或护理教育']
  },
  {
    match: /\b(dentistry|dental|oral|orthodontics|periodont|prosthodont|endodont)/i,
    overview: ['Oral health spans clinical practice, technical work and research, depending on the particular award.', 'تشمل صحة الفم الممارسة السريرية والعمل التقني والبحث، ويختلف المسار بحسب المؤهل.', '口腔健康涵盖临床实践、技术工作和科研，具体方向取决于所选学位。'],
    topics: ['oral health sciences, technical skills and supervised practice', 'علوم صحة الفم والمهارات التقنية والممارسة تحت الإشراف', '口腔健康科学、专业技能和督导实践'],
    careers: ['oral health services, dental technology or research', 'خدمات صحة الفم أو تقنيات الأسنان أو البحث', '口腔健康服务、牙科技术或研究']
  },
  {
    match: /\b(psycholog|counsell?|psychother|behavio[u]?ral science|mental health)/i,
    overview: ['This field examines behaviour, development and mental health from different professional perspectives.', 'يدرس هذا المجال السلوك والنمو والصحة النفسية من زوايا مهنية متعددة.', '这一领域从不同专业角度研究行为、发展和心理健康。'],
    topics: ['research methods, assessment and supervised experience', 'مناهج البحث والتقييم والخبرة العملية تحت الإشراف', '研究方法、评估和督导实践'],
    careers: ['behavioural research, community support or further professional training', 'البحث السلوكي أو الدعم المجتمعي أو التدريب المهني المتقدم', '行为研究、社区支持或进阶专业培训']
  },
  {
    match: /\b(medicine|medical|health|clinical|surgery|surgeon|mbbs|physiotherapy|optometr|nutrition|dietetic|biomedic|chiropractic|radiograph|rehabilitation|physiology|anatomy|hospital|audiolog|pathology|occupational therap|paramedic|osteopathy)/i,
    overview: ['Health programmes can lead towards clinical practice, health services or research. The award determines which route to investigate.', 'تتنوّع مسارات الدراسة الصحية بين الممارسة السريرية والخدمات الصحية والبحث، ويحدد نوع المؤهل المسار المناسب.', '健康类课程可能侧重临床实践、健康服务或科研，可根据具体学位了解相应方向。'],
    topics: ['the specialist subjects, practical assessments and any supervised training', 'المواد التخصصية والتقييمات العملية وأي تدريب تحت الإشراف', '专业科目、操作考核及督导实习安排'],
    careers: ['health services, health research or further specialist training', 'الخدمات الصحية أو البحوث الصحية أو التدريب التخصصي المتقدم', '健康服务、健康研究或进阶专业培训']
  },
  {
    match: /\b(agri\w*|horticultur\w*|aquacultur\w*|aquatic|plantation|forestry|fisher\w*|veterinar\w*|animal science|food\s+(?:science|technology|processing|safety|industry|studies))\b/i,
    overview: ['Agriculture and food-related studies connect biological systems with the production and management of living resources.', 'تربط الدراسات الزراعية والغذائية بين الأنظمة الحيوية وإنتاج الموارد الحية وإدارتها.', '农业和食品相关学科关注生物系统与生物资源的生产管理。'],
    topics: ['field or laboratory work, production systems and the chosen specialisation', 'العمل الميداني أو المخبري ونظم الإنتاج ومواد التخصص المختار', '田野或实验室实践、生产系统及所选专业方向'],
    careers: ['production, quality management or applied research in the chosen sector', 'الإنتاج أو إدارة الجودة أو البحث التطبيقي في القطاع المختار', '所选行业的生产、质量管理或应用研究']
  },
  {
    match: /\b(education|teaching|teacher|tesol|tesl|tvet|pedagogy|curriculum|early childhood|educational|learning design)\b/i,
    overview: ['Education examines how people learn and how teaching and assessment can support them.', 'تبحث التربية في كيفية التعلّم ودور التدريس والتقويم في دعم المتعلمين.', '教育学研究学习过程，以及教学与评估如何支持学习者。'],
    topics: ['learning theory, curriculum design and any teaching practice', 'نظريات التعلّم وتصميم المناهج وأي تدريب على التدريس', '学习理论、课程设计及教学实习'],
    careers: ['learning support, curriculum development or teacher training', 'دعم التعلّم أو تطوير المناهج أو إعداد المعلمين', '学习支持、课程开发或师资培训']
  },
  {
    match: /\b(cyber\s?security|information security|digital forensic\w*)\b/i,
    overview: ['Information security examines how organisations protect information and manage digital risk.', 'يبحث أمن المعلومات في حماية بيانات المؤسسات وإدارة المخاطر الرقمية.', '信息安全关注机构如何保护数据和管理数字风险。'],
    topics: ['systems security, risk management and supervised laboratory assessment', 'أمن النظم وإدارة المخاطر والتقييم المخبري تحت الإشراف', '系统安全、风险管理和实验室考核'],
    careers: ['security operations, risk assessment or information governance', 'العمليات الأمنية أو تقييم المخاطر أو حوكمة المعلومات', '安全运营、风险评估或信息治理']
  },
  {
    match: /\b(data scien\w*|data analyt\w*|data engineering|artificial intelligence|business analyt\w*|machine learning)\b/i,
    overview: ['Data-focused study examines how to turn observations into evidence for technical or business decisions.', 'تبحث دراسات البيانات في تحويل المشاهدات إلى أدلة تساعد في اتخاذ قرارات تقنية أو إدارية.', '数据类学习关注如何整理和分析观察结果，为技术或商业决策提供依据。'],
    topics: ['statistics, programming, data management and applied projects', 'الإحصاء والبرمجة وإدارة البيانات والمشروعات التطبيقية', '统计、编程、数据管理和应用项目'],
    careers: ['analytics, data management or research support', 'التحليل أو إدارة البيانات أو دعم البحث', '数据分析、数据管理或科研支持']
  },
  {
    match: /\b(comput\w*|software|informatic\w*|information tech\w*|information systems?|digital technology|ict|network\w*|digital transformation|game development|information scien\w*)\b/i,
    overview: ['Computing brings together software, data and systems. Course titles may emphasise one of these areas.', 'تجمع الحوسبة بين البرمجيات والبيانات والنظم، وقد يركّز البرنامج على أحد هذه المجالات.', '计算类研究涉及软件、数据和系统，不同专业名称可能各有侧重。'],
    topics: ['programming, systems design, team projects and specialist options', 'البرمجة وتصميم النظم والمشروعات الجماعية والخيارات التخصصية', '编程、系统设计、团队项目和专业选修方向'],
    careers: ['software development, systems analysis or technical operations', 'تطوير البرمجيات أو تحليل النظم أو العمليات التقنية', '软件开发、系统分析或技术运营']
  },
  {
    match: /\b(architect\w*|quantity survey\w*|building survey\w*|built environment|town planning|regional planning|landscape design|construction|real estate|urban planning|property management)\b/i,
    overview: ['The built environment brings together the design, planning, costing and management of places.', 'تجمع دراسات البيئة المبنية بين تصميم الأماكن وتخطيطها وتقدير تكاليفها وإدارتها.', '建成环境学科涵盖空间设计、规划、造价和管理。'],
    topics: ['studio or site work, project assessment and the route to professional recognition', 'العمل في المرسم أو الموقع وتقييم المشروعات ومسار الاعتراف المهني', '设计工作室或现场实践、项目考核和专业认可路径'],
    careers: ['design support, project coordination or built-environment services', 'دعم التصميم أو تنسيق المشروعات أو خدمات البيئة المبنية', '设计支持、项目协调或建成环境服务']
  },
  {
    match: /\b(engineer\w*|mechatronic\w*|mechanical|electr\w*|aircraft|aviation|aerospace|mechatr\w*|manufactur\w*|robotic\w*|automoti\w*|technician|marine technology|welding|industrial technology|telecommunicat\w*|nautical)\b/i,
    overview: ['Engineering and technical study develops ways to design, build, operate or improve systems in a particular discipline.', 'تهتم الدراسات الهندسية والتقنية بتصميم النظم وبنائها وتشغيلها وتحسينها ضمن تخصص محدد.', '工程与技术学科研究如何在特定专业领域设计、建造、运行或改进系统。'],
    topics: ['the engineering discipline, design projects, laboratories and any industrial training', 'تخصص الهندسة ومشروعات التصميم والمختبرات وأي تدريب صناعي', '专业方向、设计项目、实验室和产业实习安排'],
    careers: ['technical design, operations or project delivery in the chosen discipline', 'التصميم التقني أو التشغيل أو تنفيذ المشروعات في التخصص المختار', '所选专业的技术设计、运营或项目实施']
  },
  {
    match: /\b(law|laws|legal|jurispruden\w*|llb|llm|shariah|syariah|shari'ah)\b/i,
    overview: ['Legal studies examine rules, institutions and their interpretation within a particular jurisdiction.', 'تبحث الدراسات القانونية في القواعد والمؤسسات وتفسيرها ضمن نظام قانوني محدد.', '法律研究关注特定法域的规则、制度及其解释。'],
    topics: ['legal reasoning, research, the jurisdiction covered and available practical work', 'الاستدلال القانوني والبحث والنظام القانوني المدروس والتدريب العملي المتاح', '法律推理、研究方法、适用法域和实践机会'],
    careers: ['legal research, compliance or further professional training', 'البحث القانوني أو الامتثال أو التدريب المهني المتقدم', '法律研究、合规或进阶职业培训']
  },
  {
    match: /\b(islam\w*|quran\w*|sunnah|hadith|usuluddin|aqidah|akidah|fiqh|religio\w*|theolog\w*|dakwah|da'wah)\b/i,
    overview: ['This field can involve the study of texts, ideas and institutions within a religious tradition.', 'قد يشمل هذا المجال دراسة النصوص والأفكار والمؤسسات ضمن تقليد ديني معين.', '这一领域可以涉及宗教传统中的文本、思想与制度研究。'],
    topics: ['the texts studied, language of instruction and research methods', 'النصوص المقررة ولغة التدريس ومناهج البحث', '研读文本、教学语言和研究方法'],
    careers: ['research, education or community institutions related to the specialisation', 'البحث أو التعليم أو المؤسسات المجتمعية المرتبطة بالتخصص', '与专业相关的研究、教育或社群机构']
  },
  {
    match: /\b(financ\w*|banking|econom\w*|actuar\w*|insurance|investment|fintech|wealth|risk management)\b/i,
    overview: ['Finance and economics examine how resources, investment and risk shape decisions.', 'يدرس التمويل والاقتصاد أثر الموارد والاستثمار والمخاطر في اتخاذ القرارات.', '金融与经济学研究资源、投资和风险如何影响决策。'],
    topics: ['quantitative methods, financial institutions and applied analysis', 'الأساليب الكمية والمؤسسات المالية والتحليل التطبيقي', '定量方法、金融机构和应用分析'],
    careers: ['financial analysis, risk services or economic research', 'التحليل المالي أو خدمات المخاطر أو البحوث الاقتصادية', '金融分析、风险服务或经济研究']
  },
  {
    match: /\b(logistic\w*|transport\w*|supply chain|maritime|port management|shipping)\b/i,
    overview: ['Transport and logistics focus on the movement of goods or people and the systems that organise it.', 'يركّز النقل والخدمات اللوجستية على حركة السلع أو الأفراد والنظم التي تنظّمها.', '交通与物流关注人员或货物的流动以及相关组织系统。'],
    topics: ['operations planning, the transport sector covered and industry projects', 'تخطيط العمليات وقطاع النقل الذي يتناوله البرنامج ومشروعات القطاع', '运营规划、涉及的运输行业和实践项目'],
    careers: ['operations planning, supply-chain coordination or transport services', 'تخطيط العمليات أو تنسيق سلاسل الإمداد أو خدمات النقل', '运营规划、供应链协调或运输服务']
  },
  {
    match: /\b(tourism|hospitality|culinary|hotel|restaurant|event management|food service|foodservice)\b/i,
    overview: ['Hospitality and tourism examine the services and operations that shape a visitor’s experience.', 'تبحث الضيافة والسياحة في الخدمات والعمليات التي تشكّل تجربة الزائر.', '酒店与旅游学科研究影响访客体验的各类服务与运营。'],
    topics: ['service operations, practical training and any industry placement', 'عمليات الخدمة والتدريب العملي وأي تدريب ميداني في القطاع', '服务运营、技能实践及行业实习'],
    careers: ['visitor services, events or hospitality operations', 'خدمات الزوّار أو الفعاليات أو تشغيل مرافق الضيافة', '游客服务、活动或酒店运营']
  },
  {
    match: /\b(business|manag\w*|market\w*|human resource\w*|entrepreneur\w*|leadership|administr\w*|commerce|mba|dba|bba|corporate|sales|organisational|organizational)\b/i,
    overview: ['Business and management examine how organisations make decisions, allocate resources and work with people.', 'تبحث دراسات الأعمال والإدارة في كيفية اتخاذ المؤسسات للقرارات وتوزيع الموارد والعمل مع الأفراد.', '商业与管理研究组织如何作出决策、分配资源并开展协作。'],
    topics: ['the balance of case studies, quantitative work and specialist modules', 'التوازن بين دراسات الحالة والعمل الكمّي ومقررات التخصص', '案例研究、定量分析和专业模块之间的比重'],
    careers: ['operations, business analysis or coordination in the chosen sector', 'العمليات أو تحليل الأعمال أو التنسيق في القطاع المختار', '所选行业的运营、商业分析或协调工作']
  },
  {
    match: /\b(communicat\w*|journalism|broadcast\w*|cinema\w*|film|media|animation|graphic\w*|visual|creative|perform\w*|theat\w*|dance|music\w*|artistic|fine arts|design|advertising|photograph\w*|fashion)\b/i,
    overview: ['Creative and communication fields explore how ideas take shape for particular audiences.', 'تبحث مجالات الإبداع والاتصال في صياغة الأفكار وتقديمها لجمهور محدد.', '创意与传播学科探讨如何针对不同受众构思和呈现内容。'],
    topics: ['the medium, portfolio or production work, and assessment of individual projects', 'الوسيط المستخدم وأعمال ملف الإنجاز أو الإنتاج وطريقة تقييم المشروعات الفردية', '表达媒介、作品集或制作实践，以及个人项目考核方式'],
    careers: ['content production, communication or independent creative work', 'إنتاج المحتوى أو الاتصال أو العمل الإبداعي المستقل', '内容制作、传播或独立创作']
  },
  {
    match: /\b(language|linguist\w*|translation|interpretation|literature|arabic|english|malay studies|chinese studies)\b/i,
    overview: ['Language and literature programmes can focus on communication, the structure of language or the interpretation of texts.', 'قد تركز برامج اللغات والآداب على التواصل أو بنية اللغة أو تفسير النصوص.', '语言文学课程可以侧重交流、语言结构或文本解读。'],
    topics: ['language proficiency levels, text analysis and any translation or writing practice', 'مستويات الكفاءة اللغوية وتحليل النصوص وأي تدريب على الترجمة أو الكتابة', '语言能力要求、文本分析以及翻译或写作实践'],
    careers: ['language services, communication or further research', 'الخدمات اللغوية أو الاتصال أو البحث المتقدم', '语言服务、传播或继续研究']
  },
  {
    match: /\b(sport\w*|fitness|recreation|exercise|physical education)\b/i,
    overview: ['Sport and exercise studies can focus on participation, physical performance or the delivery of sport programmes.', 'قد تركز دراسات الرياضة والتمارين على المشاركة أو الأداء البدني أو تنظيم البرامج الرياضية.', '体育与运动学科可以侧重体育参与、运动表现或体育项目的实施。'],
    topics: ['exercise science, practical assessments and any supervised coaching', 'علوم التمارين والتقييمات العملية وأي تدريب رياضي تحت الإشراف', '运动科学、实践考核及督导教练训练'],
    careers: ['recreation, sporting programmes or further specialist training', 'الترفيه أو البرامج الرياضية أو التدريب التخصصي المتقدم', '休闲活动、体育项目或后续专业培训']
  },
  {
    match: /\b(environ\w*|sustainab\w*|conserv\w*|earth scien\w*|geolog\w*|geograph\w*|climate|renewable|biodiversity)\b/i,
    overview: ['Environmental studies examine how natural systems and human activity interact.', 'تبحث الدراسات البيئية في التفاعل بين الأنظمة الطبيعية والأنشطة البشرية.', '环境研究关注自然系统与人类活动之间的相互作用。'],
    topics: ['field measurement, data analysis and environmental policy or management', 'القياس الميداني وتحليل البيانات والسياسات البيئية أو الإدارة البيئية', '实地测量、数据分析以及环境政策或管理'],
    careers: ['environmental monitoring, sustainability programmes or field research', 'الرصد البيئي أو برامج الاستدامة أو البحث الميداني', '环境监测、可持续发展项目或野外研究']
  },
  {
    match: /\b(physics|physic\w*|math\w*|statistic\w*|chem\w*|biolo\w*|biotech\w*|microbi\w*|biochemi\w*|molecul\w*|material\w*|genetic\w*|science|sciences|forensic\w*|life sciences)\b/i,
    overview: ['Science programmes investigate questions using measurement, experimentation or mathematical analysis.', 'تتناول البرامج العلمية الأسئلة باستخدام القياس أو التجريب أو التحليل الرياضي.', '理科课程通过测量、实验或数学分析研究科学问题。'],
    topics: ['laboratory or quantitative methods, specialist subjects and assessed projects', 'الأساليب المخبرية أو الكمية والمواد التخصصية والمشروعات الخاضعة للتقييم', '实验或定量方法、专业科目和考核项目'],
    careers: ['technical services, data analysis or postgraduate research in the discipline', 'الخدمات التقنية أو تحليل البيانات أو البحث المتقدم في التخصص', '本领域的技术服务、数据分析或研究生阶段科研']
  },
  {
    match: /\b(social|sociol\w*|politic\w*|policy|anthropolog\w*|history|humanit\w*|international relations|development studies|human development|governance|philosophy of|community|diplomac\w*)\b/i,
    overview: ['Social sciences and humanities examine people, institutions and their historical or social contexts.', 'تدرس العلوم الاجتماعية والإنسانية الأفراد والمؤسسات ضمن سياقاتها التاريخية أو الاجتماعية.', '社会科学与人文学科研究个人、制度及其历史与社会背景。'],
    topics: ['research methods, sources and the communities or institutions covered', 'مناهج البحث والمصادر والمجتمعات أو المؤسسات التي يشملها البرنامج', '研究方法、资料来源和涉及的社群或机构'],
    careers: ['research support, public services or community programmes', 'دعم البحوث أو الخدمات العامة أو البرامج المجتمعية', '科研支持、公共服务或社区项目']
  }
];

module.exports = fields;
