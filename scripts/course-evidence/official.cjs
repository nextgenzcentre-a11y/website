'use strict';

// Course-specific summaries of university admissions and faculty pages. Keys
// are the exact finder institution and title, so identically named courses
// at different universities cannot inherit the wrong duration or requirements.
const fullTime = ['Full-time', 'دوام كامل', '全日制'];
const fullTimeCoursework = ['Full-time coursework', 'دوام كامل بنظام المقررات', '全日制授课型'];
const oneYear = ['1 year', 'سنة واحدة', '1年'];
const oneYearTwoSemesters = ['1 year (2 semesters)', 'سنة واحدة (فصلان دراسيان)', '1年（2个学期）'];
const campusOrDistance = ['Conventional or open and distance learning', 'دراسة تقليدية أو تعلّم مفتوح وعن بُعد', '常规面授或开放与远程学习'];
const marchJulyNovember = ['March, July and November', 'مارس ويوليو ونوفمبر', '3月、7月及11月'];

module.exports = {
  UM: {
    "Bachelor of Nursing Science": {
      sourceUrl: "https://study.um.edu.my/bachelor-of-nursing-science",
      overview: ["UM’s nursing degree prepares students for patient-facing clinical care. UM lists international tuition of RM149,200 before 6% SST; confirm the payable total for your intake.","يُعدّ برنامج التمريض في جامعة مالايا الطلبة لتقديم الرعاية السريرية المباشرة للمرضى. وتعلن الجامعة رسوماً دراسية دولية قدرها 149,200 رينغيت ماليزي قبل ضريبة المبيعات والخدمات البالغة 6%. تحقّق من الإجمالي المستحق لدفعتك.","马来亚大学护理学学士培养学生为患者提供临床护理。校方公布的国际生学费为149,200马币，不含6%销售与服务税；请核实当期应缴总额。"],
      duration: ["4 years (8 regular semesters and 1 special semester)","أربع سنوات (ثمانية فصول عادية وفصل خاص)","4年（8个常规学期及1个特别学期）"],
      intake: ["October, subject to availability","أكتوبر بحسب توفّر المقاعد","10月，视当期开放情况而定"],
      curriculum: ["Clinical nursing practice runs alongside medical-surgical, paediatric and community nursing. The final year includes a research project and an internship.","يترافق التدريب السريري مع دراسة التمريض الباطني والجراحي وتمريض الأطفال وصحة المجتمع. وتشمل السنة الأخيرة مشروعاً بحثياً وتدريباً ميدانياً.","临床护理实践与内外科护理、儿科护理和社区护理并行。最后一年设有研究项目及实习。"],
      entry: ["For the international senior high school route, UM lists a 65% overall average and at least 65% (or grade B) in biology, chemistry and either physics or mathematics. Check the separate secondary-school subject conditions and qualification routes. Academic IELTS 6.0 is one accepted English option.","لمسار الثانوية العامة الدولي، تشترط جامعة مالايا معدلاً عاماً لا يقل عن 65% ودرجة 65% (أو تقدير B) على الأقل في الأحياء والكيمياء وأحد مادتي الفيزياء أو الرياضيات. راجع شروط مواد المرحلة الثانوية والمسارات الأخرى للمؤهلات. ومن خيارات إثبات اللغة آيلتس الأكاديمي بدرجة 6.0.","国际高中毕业申请者须达到总平均分65%，生物、化学及物理或数学各科达到65%或B。另请核对中学科目要求及其他学历路径。学术类雅思6.0是可接受的英语证明之一。"],
      careers: ["If you intend to practise as a nurse after graduation, check registration requirements in the country where you plan to work before accepting an offer.","إذا كنت تنوي مزاولة التمريض بعد التخرّج، فتحقّق من شروط التسجيل المهني في البلد الذي تخطّط للعمل فيه قبل قبول العرض.","若计划毕业后从事护理工作，请在接受录取前核实目标工作国家的执业注册要求。"],
      mode: fullTimeCoursework
    },
    "Bachelor of Biomedical Science": {
      sourceUrl: "https://study.um.edu.my/bachelor-of-biomedical-science",
      overview: ["This laboratory- and research-focused degree studies human health and disease. UM lists international tuition of RM149,200 before 6% SST; confirm the payable total for your intake.","يركّز هذا البرنامج على المختبرات والبحث في صحة الإنسان وأمراضه. وتعلن جامعة مالايا رسوماً دراسية دولية قدرها 149,200 رينغيت ماليزي قبل ضريبة المبيعات والخدمات البالغة 6%. تحقّق من الإجمالي المستحق لدفعتك.","本学位侧重实验室与科研，研究人体健康与疾病。校方公布的国际生学费为149,200马币，不含6%销售与服务税；请核实当期应缴总额。"],
      duration: ["4 years (8 semesters)","أربع سنوات (ثمانية فصول دراسية)","4年（8个学期）"],
      intake: ["October, subject to availability","أكتوبر بحسب توفّر المقاعد","10月，视当期开放情况而定"],
      curriculum: ["Students complete an industrial attachment in year three and return to UM for a final-year research project. Compare the placement and research options when choosing between biomedical degrees.","يقضي الطلبة فترة تدريب لدى جهة خارجية في السنة الثالثة، ثم يعودون إلى الجامعة لإنجاز مشروع بحثي في السنة الأخيرة. قارن فرص التدريب والبحث عند الاختيار بين برامج العلوم الطبية الحيوية.","学生在第三年参加行业实习，最后一年返校完成研究项目。比较不同生物医学学位时，可重点了解实习及研究方向。"],
      entry: ["UM’s international A-level route lists at least ABB across biology, chemistry and either physics or mathematics. For matriculation or foundation, UM lists a minimum CGPA of 3.50 plus science subject grades. Academic IELTS 6.0 is one accepted English option.","يشترط مسار المستوى المتقدّم الدولي (A-Level) في جامعة مالايا درجات ABB على الأقل في الأحياء والكيمياء وأحد مادتي الفيزياء أو الرياضيات. ويشترط مسار السنة التأسيسية أو ما قبل الجامعة معدلاً تراكمياً لا يقل عن 3.50 إلى جانب درجات محدّدة في العلوم. ومن خيارات إثبات اللغة آيلتس الأكاديمي بدرجة 6.0.","国际A-Level申请路径要求生物、化学及物理或数学三科至少达到ABB。大学预科或基础课程路径要求CGPA至少3.50，并达到理科单科成绩要求。学术类雅思6.0是可接受的英语证明之一。"],
      careers: ["UM lists laboratory science, clinical research and public health among the career directions. This is distinct from a nursing qualification for patient care.","تذكر جامعة مالايا علوم المختبرات والبحث السريري والصحة العامة ضمن المسارات المهنية. وهذه الدرجة تختلف عن مؤهل التمريض المخصّص لرعاية المرضى.","校方列出的职业方向包括实验室科学、临床研究及公共卫生。本学位不同于面向患者护理的护理专业资格。"],
      mode: fullTimeCoursework
    },
    'Master of Business Administration (MBA)': {
      sourceUrl: 'https://study.um.edu.my/master-of-business-administration-coursework',
      overview: ['UM’s MBA combines business decision-making with a research project and a choice of concentrations.', 'يجمع ماجستير إدارة الأعمال في جامعة مالايا بين اتخاذ القرارات الإدارية ومشروع بحثي مع إمكانية اختيار مجال للتركيز.', '马来亚大学的工商管理硕士结合商业决策训练、研究项目及可选专业方向。'],
      duration: ['3 semesters full-time', 'ثلاثة فصول دراسية بدوام كامل', '全日制3个学期'], mode: fullTimeCoursework,
      intake: ['March and October, subject to availability', 'مارس وأكتوبر بحسب توفّر المقاعد', '3月及10月，视当期开放情况而定'],
      curriculum: ['Students study strategy, operations, managerial economics and finance, and complete a research project within the 46-credit programme.', 'يدرس الطلبة الاستراتيجية والعمليات والاقتصاد الإداري والتمويل، وينجزون مشروعاً بحثياً ضمن برنامج من 46 ساعة معتمدة.', '课程共46学分，涵盖战略、运营、管理经济学与金融，并设研究项目。'],
      entry: ['UM requires at least three years of full-time work after the first degree and a faculty interview. IELTS Academic 6.0 is one accepted English route. Check the applicable degree and grade requirements.', 'تشترط الجامعة ثلاث سنوات على الأقل من العمل بدوام كامل بعد الدرجة الجامعية الأولى ومقابلة مع الكلية. ومن خيارات إثبات اللغة درجة 6.0 في آيلتس الأكاديمي. راجع شروط المؤهل والمعدل التي تنطبق عليك.', '校方要求取得首个学位后至少有三年全职工作经验，并通过院系面试。英语证明可采用学术类雅思6.0；请同时核对适用的学位及成绩条件。'],
      careers: ['UM gives business analysis, management consulting, operations and strategic planning as examples of career directions.', 'تذكر الجامعة تحليل الأعمال والاستشارات الإدارية وإدارة العمليات والتخطيط الاستراتيجي ضمن الأمثلة على المسارات المهنية.', '校方列举的职业方向包括商业分析、管理咨询、运营和战略规划。']
    },
    'Foundation in Life Sciences': {
      sourceUrl: 'https://study.um.edu.my/foundation-in-life-sciences',
      overview: ['This pre-university route prepares students for applications to science-related degrees at UM and other Malaysian public institutions.', 'يهيّئ هذا المسار قبل الجامعي الطلبة للتقدّم إلى تخصصات علمية في جامعة مالايا وغيرها من الجامعات الماليزية الحكومية.', '这一大学预科为学生日后申请马来亚大学及马来西亚其他公立院校的科学类学位做准备。'],
      duration: oneYearTwoSemesters, mode: fullTimeCoursework,
      intake: ['July for the published 2026/2027 session; ask about the next cycle', 'يوليو للعام المعلن 2026/2027، واستفسر عن الدورة المقبلة', '已公布的2026/2027学年为7月入学；下一学年请另行确认'],
      curriculum: ['Both semesters include biology, mathematics, chemistry and physics, alongside laboratory work and academic skills.', 'يدرس الطلبة الأحياء والرياضيات والكيمياء والفيزياء في الفصلين، إلى جانب العمل المخبري والمهارات الأكاديمية.', '两个学期均涉及生物、数学、化学和物理，并包含实验和学术技能训练。'],
      entry: ['UM lists biology, mathematics, physics, chemistry and English. Use the international entry table for the grades required for your school qualification.', 'تدرج الجامعة الأحياء والرياضيات والفيزياء والكيمياء والإنجليزية. راجع جدول القبول الدولي لمعرفة الدرجات المطلوبة لشهادتك المدرسية.', '校方列有生物、数学、物理、化学和英语的要求。请按所持中学学历查看国际生入学成绩表。'],
      careers: ['Possible next steps include applying for degrees in science, engineering, medicine or pharmacy. Check the degree’s own selection criteria.', 'تشمل الخطوات الممكنة التقدّم إلى بكالوريوس العلوم أو الهندسة أو الطب أو الصيدلة. راجع شروط الاختيار للدرجة المقصودة.', '后续可申请理学、工程、医学或药学等本科方向，具体须符合目标学位的遴选条件。']
    },
    'Bachelor of Computer Science (AI, SE, Sys & Network, Info Sys, Multimedia)': {
      sourceUrl: 'https://fsktm.um.edu.my/undergraduate',
      overview: ['This catalogue entry groups five separately named UM degrees. Select your particular computing award before assessing the requirements.', 'يجمع هذا الإدراج خمس درجات منفصلة في جامعة مالايا. حدّد الدرجة التي ترغب في دراستها قبل مراجعة الشروط.', '这一目录条目汇集马来亚大学五个独立命名的学位。请先选定具体专业，再核对入学条件。'],
      curriculum: ['Compare the separate degree pages for artificial intelligence, software engineering, computer systems and networks, information systems, or multimedia computing.', 'قارن صفحات برامج الذكاء الاصطناعي وهندسة البرمجيات ونظم الحاسوب والشبكات ونظم المعلومات والحوسبة متعددة الوسائط.', '请分别查看人工智能、软件工程、计算机系统与网络、信息系统及多媒体计算的课程计划。']
    },
    'Bachelor of Pharmacy': {
      sourceUrl: 'https://study.um.edu.my/bachelor-of-pharmacy-with-honours',
      overview: ['UM’s honours degree connects pharmaceutical science with community, hospital and industrial pharmacy practice.', 'تربط درجة الصيدلة مع مرتبة الشرف في جامعة مالايا العلوم الصيدلانية بالممارسة في صيدليات المجتمع والمستشفيات والقطاع الصناعي.', '马来亚大学的荣誉药学学士将药物科学与社区、医院及工业药学实践相结合。'],
      duration: ['4 years (8 semesters)', 'أربع سنوات (ثمانية فصول دراسية)', '4年（8个学期）'], mode: fullTimeCoursework,
      intake: ['October, subject to availability', 'أكتوبر بحسب توفّر المقاعد', '10月，视当期开放情况而定'],
      curriculum: ['Study covers pharmaceutical chemistry, medicines formulation, pharmacy practice, clinical placements and a research project.', 'تشمل الدراسة الكيمياء الصيدلانية وتصميم المستحضرات والممارسة الصيدلانية والتدريب السريري ومشروعاً بحثياً.', '课程涵盖药物化学、药物制剂、药学实践、临床实习及研究项目。'],
      entry: ['UM’s international entry routes specify grades in biology and chemistry plus physics or mathematics. The programme also requires an interview and a test.', 'تحدّد مسارات القبول الدولي درجات في الأحياء والكيمياء مع الفيزياء أو الرياضيات. ويتطلب البرنامج أيضاً مقابلة واختباراً.', '国际生入学要求列明生物、化学及物理或数学的成绩条件，并设面试和测试。'],
      careers: ['UM lists community and hospital pharmacy, quality control, pharmaceutical regulation and research among the possible directions.', 'تدرج الجامعة صيدلة المجتمع والمستشفيات ومراقبة الجودة والتنظيم الدوائي والبحث ضمن المسارات الممكنة.', '校方列举的方向包括社区及医院药学、质量控制、药事监管和科研。']
    }
  },
  UPM: {
    'Foundation Studies for Agricultural Science': {
      sourceUrl: 'https://asasi.upm.edu.my/akademik/program_pengajian/asasi_sains_pertanian_kemasukan_antarabangsa-2380',
      overview: ['UPM identifies P00053 as the agricultural science foundation for international applicants preparing for a bachelor’s degree.', 'تخصّص جامعة بوترا الرمز P00053 لمسار التأسيس في العلوم الزراعية للطلبة الدوليين استعداداً للدراسة الجامعية.', '博特拉大学以P00053标识面向国际申请人的农业科学预科，帮助学生为本科学习做准备。'],
      duration: oneYearTwoSemesters,
      curriculum: ['The foundation combines agriculture with biology, chemistry, physics and mathematics. It also includes English and introductory information technology.', 'يجمع المسار الزراعة والأحياء والكيمياء والفيزياء والرياضيات، ويشمل أيضاً الإنجليزية ومبادئ تقنية المعلومات.', '预科内容包括农业、生物、化学、物理和数学，并设有英语和信息技术基础。'],
      careers: ['The programme prepares students for degree study at UPM. Confirm the eligible bachelor’s programme and progression grades for your intake.', 'يهيئ المسار للدراسة الجامعية في جامعة بوترا. تحقق من برامج البكالوريوس المتاحة وشروط الانتقال لدفعتك.', '本预科帮助学生衔接博特拉大学学位课程，请核实当期可衔接的本科专业及成绩条件。']
    }
  },
  APU: {
    'Foundation in Engineering': {
      sourceUrl: 'https://training.apu.edu.my/node/252',
      overview: ['APU’s engineering foundation is a pre-university route into the first year of an engineering degree.', 'السنة التأسيسية الهندسية في جامعة آسيا باسيفيك مسار قبل جامعي يهيئ لدخول السنة الأولى من بكالوريوس الهندسة.', '亚太科技大学的工程预科是通往工程类本科一年级的大学先修途径。'],
      duration: oneYear, mode: fullTime,
      curriculum: ['The route covers engineering mathematics, mechanics, programming and design, with academic communication and research skills.', 'يشمل المسار الرياضيات الهندسية والميكانيكا والبرمجة والتصميم، إلى جانب التواصل الأكاديمي ومهارات البحث.', '课程涉及工程数学、力学、编程和设计，同时培养学术沟通及研究能力。'],
      entry: ['For IGCSE or O Levels, APU asks for five credits at grade C or above, including mathematics and one of physics, chemistry or technical science. Other qualification routes are listed separately.', 'تشترط الجامعة في مسار IGCSE أو O Level خمس مواد بدرجة C على الأقل، منها الرياضيات وإحدى مواد الفيزياء أو الكيمياء أو العلوم التقنية. وللشهادات الأخرى مسارات قبول منفصلة.', '持IGCSE或O Level资格者需至少五科达到C级，其中须包括数学，以及物理、化学或技术科学其中一科。其他学历另有相应要求。'],
      careers: ['APU lists electrical and electronic, mechatronic, mechanical and computer engineering among the degree routes a foundation student can explore.', 'تدرج الجامعة الهندسة الكهربائية والإلكترونية والميكاترونيات والهندسة الميكانيكية وهندسة الحاسوب ضمن خيارات البكالوريوس للطالب بعد المسار التأسيسي.', '校方列出的后续本科方向包括电气与电子工程、机电一体化、机械工程和计算机工程。']
    }
  },
  MMU: {
    'Bachelor of Accounting (Hons.)': {
      sourceUrl: 'https://www.mmu.edu.my/cyberjaya/undergraduate/business-accounting/bachelor-of-accounting-hons/',
      overview: ['MMU’s Cyberjaya accounting degree combines financial reporting and professional practice with analytical and digital skills.', 'يجمع بكالوريوس المحاسبة في حرم سايبرجايا بين إعداد التقارير المالية والممارسة المهنية والمهارات التحليلية والرقمية.', '多媒体大学赛城校区的会计学位结合财务报告、专业实务以及分析与数字技能。'],
      duration: ['3 years at Cyberjaya', 'ثلاث سنوات في حرم سايبرجايا', '赛城校区3年'],
      curriculum: ['Published subjects include financial reporting, tax, audit and accounting analytics, followed by an accounting internship.', 'تشمل المواد المنشورة التقارير المالية والضرائب والتدقيق وتحليل البيانات المحاسبية، إضافة إلى تدريب في المحاسبة.', '已公布的课程包括财务报告、税务、审计与会计数据分析，并设会计实习。'],
      entry: ['MMU publishes separate routes for STPM, matriculation or foundation, and diplomas. Check the subject and minimum-grade conditions for your qualification.', 'تحدّد الجامعة مسارات منفصلة لشهادات STPM والبرامج التحضيرية والتأسيسية والدبلومات. راجع شروط المواد والحد الأدنى للدرجات بحسب مؤهلك.', '校方为STPM、大学预科及文凭等学历列有不同途径，请按所持资格核实科目与最低成绩条件。'],
      careers: ['MMU lists audit, tax, financial reporting, forensic accounting and accounting information systems as possible directions.', 'تذكر الجامعة التدقيق والضرائب والتقارير المالية والمحاسبة القضائية ونظم المعلومات المحاسبية ضمن المسارات الممكنة.', '校方列举的方向包括审计、税务、财务报告、法务会计及会计信息系统。']
    },
    'Foundation in Engineering': {
      sourceUrl: 'https://www.mmu.edu.my/programmes-by-faculty-all/programmes-by-faculty-faie/foundation-in-engineering/',
      overview: ['This English-medium foundation prepares students for engineering degrees in MMU’s engineering faculties.', 'يُدرَّس هذا المسار التأسيسي بالإنجليزية ويهيّئ الطلبة لبرامج البكالوريوس في كليات الهندسة بجامعة الوسائط المتعددة.', '这一英语授课的预科为学生日后衔接多媒体大学工程院系的本科课程做准备。'],
      duration: oneYear,
      curriculum: ['MMU’s trimester structure includes engineering mathematics, physics, mechanics and academic English.', 'تضم الفصول الدراسية الثلاثة الرياضيات الهندسية والفيزياء والميكانيكا والإنجليزية الأكاديمية.', '三个学期的学习内容包括工程数学、物理、力学和学术英语。'],
      entry: ['The SPM or O-Level route asks for five credits at grade C or above, including English, mathematics and an engineering-related subject. MMU lists UEC and equivalent routes separately.', 'يتطلب مسار SPM أو O Level خمس مواد بدرجة C على الأقل، منها الإنجليزية والرياضيات ومادة ذات صلة بالهندسة. وتدرج الجامعة شروط UEC والشهادات المعادلة بصورة منفصلة.', 'SPM或O Level途径要求至少五科达到C级，包括英语、数学和一门工程相关科目。UEC及同等学历另有要求。'],
      careers: ['Possible next steps include degrees in MMU’s Faculty of Artificial Intelligence and Engineering or Faculty of Engineering and Technology.', 'من خيارات متابعة الدراسة برامج البكالوريوس في كلية الذكاء الاصطناعي والهندسة أو كلية الهندسة والتكنولوجيا في الجامعة.', '后续可了解该校人工智能与工程学院、工程与技术学院的本科学位。']
    }
  },
  UniRazak: {
    'Foundation in Arts': {
      sourceUrl: 'https://unirazak.edu.my/programmes/foundation-in-arts-2/',
      overview: ['UNIRAZAK’s foundation builds pre-university study skills through business and social science subjects.', 'يطوّر البرنامج التأسيسي في جامعة تون عبد الرزاق مهارات الدراسة قبل الجامعية عبر مواد في الأعمال والعلوم الاجتماعية.', '敦阿都拉萨大学的预科通过商科与社会科学科目培养大学学习技能。'],
      duration: ['1 year full-time (50 credits)', 'سنة بدوام كامل (50 ساعة معتمدة)', '全日制1年（50学分）'], mode: campusOrDistance, intake: marchJulyNovember,
      curriculum: ['Students study economics, information technology, law and management alongside English and research skills.', 'يدرس الطلبة الاقتصاد وتقنية المعلومات والقانون والإدارة، إلى جانب الإنجليزية ومهارات البحث.', '学习内容包括经济学、信息技术、法律、管理、英语和研究技能。'],
      entry: ['UNIRAZAK lists a five-credit SPM route or five O-Level subjects at C or above. International applicants can use IELTS 4.0 or TOEFL 450 for English.', 'من المسارات المعتمدة خمس مواد ناجحة بمستوى الاعتماد في SPM أو خمس مواد بدرجة C على الأقل في O Level. وللطلبة الدوليين يُقبل آيلتس 4.0 أو توفل 450 لإثبات الإنجليزية.', '校方接受SPM五科优等或O Level五科C级及以上等途径。国际申请人可提交雅思4.0或托福450作为英语证明。']
    },
    'Diploma in Management': {
      sourceUrl: 'https://unirazak.edu.my/programmes/diploma-in-management/',
      overview: ['UNIRAZAK’s diploma introduces the functions of an organisation and how they work together.', 'يعرّف دبلوم جامعة تون عبد الرزاق بوظائف المؤسسة وكيفية تكاملها.', '敦阿都拉萨大学的管理文凭课程介绍机构内不同职能及它们之间的协作方式。'],
      duration: ['At least 2 years 4 months full-time', 'سنتان وأربعة أشهر على الأقل بدوام كامل', '全日制最短2年4个月'], mode: campusOrDistance, intake: marchJulyNovember,
      curriculum: ['Subjects include operations, supply chains, accounting, human resources and a workplace capstone project.', 'تشمل المواد إدارة العمليات وسلاسل الإمداد والمحاسبة والموارد البشرية ومشروعاً ختامياً حول قضايا مكان العمل.', '课程包含运营、供应链、会计、人力资源及职场议题的综合项目。'],
      entry: ['UNIRAZAK publishes routes including SPM with three credits and equivalent qualifications. IELTS 5.0 is one international English option.', 'تدرج الجامعة مسارات منها SPM بثلاث مواد ناجحة بمستوى الاعتماد أو مؤهل معادل. ومن خيارات الإنجليزية للطلبة الدوليين آيلتس 5.0.', '校方接受SPM三科优等及同等学历等途径；国际申请人的英语证明可采用雅思5.0。'],
      careers: ['The university gives administration, human resources, project support, operations and marketing as examples of career directions.', 'تذكر الجامعة الإدارة والموارد البشرية ودعم المشروعات والعمليات والتسويق ضمن المسارات المهنية الممكنة.', '校方举例的职业方向包括行政、人力资源、项目支持、运营和市场营销。']
    }
  },
  UCSI: {
    'Foundation in Arts': {
      sourceUrl: 'https://www.ucsiuniversity.edu.my/programmes/foundation-in-arts',
      overview: ['At Springhill, UCSI combines a common academic core with electives that students choose for their intended degree.', 'يجمع مسار جامعة UCSI في حرم سبرينغهيل بين مقررات أساسية واختيارات يحدّدها الطالب بحسب البكالوريوس الذي يستهدفه.', '思特雅大学斯普林希尔校区的文科预科结合通识核心课程及面向目标本科的选修课。'],
      duration: oneYear, mode: fullTime,
      intake: ['January, May and September', 'يناير ومايو وسبتمبر', '1月、5月及9月'],
      curriculum: ['Core subjects include English, mathematics, critical thinking and ICT. Students choose six electives from business and social science subjects.', 'تشمل المواد الأساسية الإنجليزية والرياضيات والتفكير النقدي وتقنية المعلومات والاتصالات. ويختار الطالب ست مواد اختيارية من الأعمال والعلوم الاجتماعية.', '必修课包括英语、数学、思维训练及信息与通信技术；学生另选六门商科或社会科学科目。'],
      entry: ['UCSI lists five SPM or O-Level credits, three UEC credits, or a recognised equivalent qualification.', 'تقبل الجامعة خمس مواد ناجحة بمستوى الاعتماد في SPM أو O Level، أو ثلاثاً في UEC، أو مؤهلاً معترفاً بمعادلته.', '校方要求SPM或O Level五科优等、UEC三科优等，或获认可的同等学历。'],
      careers: ['The foundation can lead towards degrees in business, communications, social sciences, hospitality or tourism.', 'يمكن أن يمهّد المسار لبكالوريوس في الأعمال أو الاتصال أو العلوم الاجتماعية أو الضيافة أو السياحة.', '预科可衔接商科、传播、社会科学、酒店或旅游等本科方向。']
    }
  },
  USM: {
    'Bachelor of Education (TESOL) with Honours': {
      sourceUrl: 'https://admission.usm.my/undergraduate/undergraduate-international?catid=78&id=770%3Aus6145004-bachelor-of-education-honours-tesol&view=article',
      overview: ['USM’s teacher education degree focuses on teaching English to speakers of other languages. Its admissions code is US6145004.', 'يركز بكالوريوس إعداد المعلمين في جامعة العلوم الماليزية على تدريس الإنجليزية للناطقين بلغات أخرى. ورمزه للقبول US6145004.', '马来西亚理科大学的教育学位专攻面向其他语言使用者的英语教学，招生代码为US6145004。'],
      duration: ['4 years (8 semesters)', 'أربع سنوات (ثمانية فصول دراسية)', '4年（8个学期）'],
      curriculum: ['USM lists linguistics, curriculum design, language teaching methods, educational technology and classroom teaching practice.', 'تدرج الجامعة علم اللغة وتصميم المناهج وطرائق تدريس اللغات وتقنيات التعليم والتدريب على التدريس في الصف.', '校方列有语言学、课程设计、语言教学法、教育技术以及课堂教学实习。'],
      entry: ['USM lists school-leaving or relevant diploma routes. Its international requirements include a selection test and interview, and IELTS 6.0 is one accepted English route.', 'تقبل الجامعة مسارات منها شهادة نهاية الدراسة الثانوية أو دبلوم ذو صلة. وتشمل شروط القبول الدولي اختباراً ومقابلة، ومن خيارات إثبات الإنجليزية آيلتس 6.0.', '校方列有高中毕业资格或相关文凭途径。国际生遴选包括测试及面试，雅思6.0为认可的英语证明之一。']
    }
  }
};
