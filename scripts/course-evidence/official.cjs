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

const ukmHealthDuration = ['4 years · UKM Kuala Lumpur', 'أربع سنوات · حرم الجامعة في كوالالمبور', '4年 · UKM吉隆坡校区'];
const ukmHealthEntry = [
  'For international A-level applicants, UKM lists BBB across Biology, Chemistry and either Mathematics or Physics. Other school qualifications are assessed under UKM’s country-specific table; faculty English and interview requirements can also apply.',
  'تذكر UKM للمتقدمين الدوليين بشهادة A-level درجات BBB في الأحياء والكيمياء والرياضيات أو الفيزياء. وتقيّم الشهادات المدرسية الأخرى بحسب جدول كل بلد، وقد تُطبّق متطلبات الكلية للإنجليزية والمقابلة.',
  '国际A-Level申请者须核对UKM公布的BBB要求：生物、化学及数学或物理。其他高中学历按校方的国家对应表评估，亦可能适用院系英语及面试要求。'
];
const ukmHealthIntake = ['September (listed by UKM)', 'سبتمبر بحسب الجامعة', '9月（校方公布）'];

const klustCivilIntake = ['March, June/July and September/October', 'مارس، يونيو/يوليو، وسبتمبر/أكتوبر', '3月、6月/7月和9月/10月'];

module.exports = {
  IUKL: {
    'Master in Electronics Engineering (By Research)': {
      sourceUrl: 'https://klust.edu.my/programme/master-electronics-engineering/',
      overview: ['This KLUST master’s is a research degree. Compare potential projects in electronics communications, microelectronics or industrial robotics before choosing a supervisor.', 'هذا الماجستير في KLUST درجة بحثية. قارن مشاريع بحوث اتصالات الإلكترونيات والإلكترونيات الدقيقة والروبوتات الصناعية قبل اختيار المشرف.', '这是KLUST的研究型硕士。选择导师前，可比较电子通信、微电子与工业机器人方向的研究课题。'],
      duration: ['2–4 years full-time', 'سنتان إلى أربع سنوات بدوام كامل', '全日制2至4年'],
      mode: ['By research', 'بحثي', '研究型'],
      intake: klustCivilIntake,
      curriculum: ['Research methods and postgraduate English support the thesis work. Students must pass a proposal defence before proceeding to data collection and analysis, then complete a dissertation and oral examination.', 'تدعم مقررات مناهج البحث والإنجليزية للدراسات العليا إعداد الأطروحة. يجب اجتياز مناقشة المقترح قبل جمع البيانات وتحليلها، ثم إتمام الأطروحة والامتحان الشفهي.', '研究方法和研究生英语为论文研究打基础。学生通过开题答辩后开展数据收集与分析，最后提交论文并参加口试。'],
      entry: ['KLUST lists a related bachelor’s degree with CGPA 2.75. Applicants with 2.50 to below 2.75 may be assessed internally; those with 2.00 to below 2.50 also need at least five years’ relevant experience. IELTS 5.0 is one listed English option.', 'تشترط KLUST بكالوريوس ذا صلة بمعدل 2.75. وقد يخضع أصحاب معدل 2.50 إلى أقل من 2.75 لتقييم داخلي. ويحتاج أصحاب معدل 2.00 إلى أقل من 2.50 أيضاً إلى خبرة ذات صلة لا تقل عن خمس سنوات. وآيلتس 5.0 أحد خيارات إثبات الإنجليزية.', 'KLUST列出的相关本科CGPA门槛为2.75。2.50至低于2.75可经校内评估；2.00至低于2.50还须具备至少五年相关经验。雅思5.0是校方列出的英语选项之一。'],
    },
    'Bachelor of Mechanical Engineering with Honours': {
      sourceUrl: 'https://klust.edu.my/programme/bachelor-of-mechanical-engineering-hons/',
      overview: ['This 135-credit KLUST degree moves from engineering drawing and materials to designing and testing mechanical systems.', 'ينتقل هذا البرنامج في KLUST، المؤلف من 135 ساعة معتمدة، من الرسم الهندسي والمواد إلى تصميم الأنظمة الميكانيكية واختبارها.', 'KLUST的机械工程荣誉学士共135学分，从工程制图与材料基础进阶到机械系统设计与测试。'],
      duration: ['4 years', 'أربع سنوات', '4年'],
      mode: fullTime,
      intake: klustCivilIntake,
      curriculum: ['Students study fluid mechanics and thermodynamics before taking manufacturing and control engineering. The published plan puts industrial training in year three and system design and a two-part thesis project in year four.', 'يدرس الطلاب ميكانيكا الموائع والديناميكا الحرارية قبل التصنيع وهندسة التحكم. وتضع الخطة المنشورة التدريب الصناعي في السنة الثالثة، وتصميم الأنظمة ومشروع الأطروحة من جزأين في السنة الرابعة.', '学生先学习流体力学和热力学，再修读制造工艺与控制工程。公开培养方案在第三年安排行业实习，第四年安排系统设计和两阶段毕业论文项目。'],
      entry: ['For A-level applicants, KLUST specifies two D grades or higher, in Mathematics and either Physics or Chemistry. The IB route lists at least 26 points with at least 4 in Mathematics and Physics or Chemistry. IELTS 5.0 is one listed English option.', 'تحدد KLUST لحملة A-Level درجتي D أو أعلى في الرياضيات والفيزياء أو الكيمياء. ويتطلب مسار البكالوريا الدولية 26 نقطة على الأقل ودرجة 4 على الأقل في الرياضيات والفيزياء أو الكيمياء. وآيلتس 5.0 أحد خيارات الإنجليزية.', 'KLUST列明A-Level须在数学及物理或化学取得两科D或以上。IB要求总分至少26分，数学及物理或化学至少4分。校方列出的英语选项之一是雅思5.0。'],
    },
    'Diploma in Civil Engineering': {
      sourceUrl: 'https://klust.edu.my/programme/diploma-in-civil-engineering/',
      overview: ['KLUST, formerly IUKL, offers this 98-credit diploma for students who want practical civil engineering training after secondary school. It can also be a route to further study; check credit transfer separately.', 'تقدم جامعة KLUST، المعروفة سابقاً باسم IUKL، هذا الدبلوم من 98 ساعة معتمدة للتدريب العملي في الهندسة المدنية بعد الثانوية. ويمكن متابعة الدراسة بعده، مع التحقق من معادلة الساعات بشكل منفصل.', 'KLUST（原IUKL）的土木工程文凭为98学分，适合中学毕业后希望接受实务训练的学生，也可作为升学途径；学分转换须另行确认。'],
      duration: ['2.5 years', 'سنتان ونصف', '2.5年'],
      mode: fullTime,
      intake: klustCivilIntake,
      curriculum: ['Surveying and engineering drawing lead into soil, concrete and structures labs. The study plan includes industrial training and a final project.', 'تلي المساحة والرسم الهندسي مختبرات التربة والخرسانة والمنشآت. وتشمل الخطة تدريباً صناعياً ومشروعاً نهائياً.', '课程从测量与工程制图开始，随后学习土力、混凝土及结构实验，并包含行业实习和毕业项目。'],
      entry: ['For O-level applicants, KLUST lists three C grades including Mathematics and a science, technical or vocational subject, plus a pass in English. IELTS 5.0 is one listed way to meet the English-language requirement.', 'تدرج KLUST لحملة O-Level ثلاث درجات C تشمل الرياضيات ومادة علمية أو تقنية أو مهنية، مع النجاح في الإنجليزية. وآيلتس 5.0 أحد الخيارات المدرجة لإثبات إجادة الإنجليزية.', 'KLUST列明O-Level须取得三个C，其中包括数学及一门科学、技术或职业科目，且英语及格。雅思5.0是校方列出的英语语言证明选项之一。'],
    },
    'Bachelor of Civil Engineering with Honours': {
      sourceUrl: 'https://klust.edu.my/programme/bachelor-of-civil-engineering-hons/',
      overview: ['KLUST, formerly IUKL, offers this 140-credit honours degree for students who want to design and analyse infrastructure. Unlike the diploma, the degree includes final-year infrastructure and high-rise design projects.', 'تقدم جامعة KLUST، المعروفة سابقاً باسم IUKL، هذه الدرجة مع مرتبة الشرف من 140 ساعة معتمدة للراغبين في تصميم البنية التحتية وتحليلها. وبخلاف الدبلوم، تشمل السنة الأخيرة مشاريع لتصميم البنية التحتية والمباني الشاهقة.', 'KLUST（原IUKL）的土木工程荣誉学士为140学分，面向希望学习基础设施设计与分析的学生。与文凭课程不同，学位最后一年包括基础设施与高层建筑设计项目。'],
      duration: ['4 years', 'أربع سنوات', '4年'],
      mode: fullTime,
      intake: klustCivilIntake,
      curriculum: ['After surveying and materials, the degree progresses into structural design, soil and water engineering. KLUST lists industrial training in year three and a two-part thesis in year four.', 'بعد دراسة المساحة والمواد، ينتقل الطالب إلى التصميم الإنشائي وهندسة التربة والمياه. وتدرج KLUST التدريب الصناعي في السنة الثالثة وأطروحة من جزأين في السنة الرابعة.', '学生先学习测量与材料，再进入结构设计、岩土与水工程。校方列明第三年安排行业实习，第四年完成分两阶段的论文。'],
      entry: ['KLUST lists two A-level passes at grade D or higher, including Mathematics and either Physics or Chemistry. For a diploma or HND, it lists CGPA 2.00; IELTS 5.0 is one published English option.', 'تذكر KLUST النجاح في مادتين من A-Level بدرجة D أو أعلى، تشمل الرياضيات والفيزياء أو الكيمياء. وتذكر معدل 2.00 للدبلوم أو HND، وآيلتس 5.0 كأحد خيارات اللغة الإنجليزية.', 'KLUST列明A-Level须两科达到D或以上，包括数学及物理或化学。文凭或HND途径列出的CGPA为2.00，英语证明选项之一为雅思5.0。'],
    },
    'Master of Civil Engineering (By Research)': {
      sourceUrl: 'https://klust.edu.my/programme/master-civil-engineering/',
      overview: ['This is KLUST’s supervised research master’s in civil engineering, not a taught civil engineering degree. Water resources is one possible research area, alongside structures, geotechnics, transport and environmental engineering.', 'هذا ماجستير بحثي في الهندسة المدنية تحت الإشراف في جامعة KLUST، وليس ماجستيراً بنظام المقررات. وتعد الموارد المائية أحد مجالات البحث إلى جانب المنشآت والجيوتكنيك والنقل والهندسة البيئية.', '这是KLUST的导师指导型土木工程研究硕士，并非授课型。水资源是研究方向之一，其他方向包括结构、岩土、交通和环境工程。'],
      duration: ['2–4 years full-time', 'سنتان إلى أربع سنوات بدوام كامل', '全日制2至4年'],
      mode: ['By research (Structure A)', 'بحثي (المسار A)', '研究型（Structure A）'],
      intake: klustCivilIntake,
      curriculum: ['Students work with an appointed supervisor, attend seminars and defend a research proposal. Progress reports and a final thesis defence are part of the published route.', 'يعمل الطالب مع مشرف معيّن ويحضر ندوات ويناقش مقترح البحث. ويتضمن المسار المنشور تقارير تقدم ومناقشة نهائية للأطروحة.', '学生在指定导师指导下开展研究，参加研讨并进行开题答辩。校方公布的培养环节还包括进度报告和最终论文答辩。'],
      entry: ['KLUST lists a relevant bachelor’s degree with CGPA 2.75. It describes internal assessment for 2.50 to below 2.75; the 2.00 to below 2.50 route also requires at least five years’ relevant experience. IELTS 5.0 is one English option.', 'تذكر KLUST درجة بكالوريوس ذات صلة بمعدل 2.75. ويخضع معدل 2.50 إلى أقل من 2.75 لتقييم داخلي، فيما يتطلب مسار 2.00 إلى أقل من 2.50 خمس سنوات على الأقل من الخبرة ذات الصلة أيضاً. وآيلتس 5.0 أحد خيارات اللغة.', 'KLUST列出的相关本科CGPA门槛为2.75。2.50至低于2.75须参加校内评估；2.00至低于2.50还须至少五年相关经验。雅思5.0是英语选项之一。'],
    },
    'Doctor of Philosophy in Civil Engineering': {
      sourceUrl: 'https://klust.edu.my/programme/doctor-philosophy-civil-engineering/',
      overview: ['KLUST’s civil engineering doctorate is a supervised research route. Applicants can plan a specialist project in areas such as pavement, structural design or water and wastewater engineering.', 'دكتوراه الهندسة المدنية في KLUST مسار بحثي تحت الإشراف. ويمكن للمتقدمين التخطيط لمشروع متخصص في مجالات مثل رصف الطرق أو التصميم الإنشائي أو هندسة المياه والصرف الصحي.', 'KLUST土木工程博士采用导师指导的研究模式，可围绕路面工程、结构设计或给排水工程等方向开展专题研究。'],
      duration: ['3–6 years full-time; 4–6 years part-time', 'ثلاث إلى ست سنوات بدوام كامل؛ أربع إلى ست بدوام جزئي', '全日制3至6年；非全日制4至6年'],
      mode: ['Supervised research', 'بحث تحت الإشراف', '导师指导研究'],
      intake: klustCivilIntake,
      curriculum: ['Alongside the proposal and final thesis defences, KLUST lists a research dissemination requirement: publish a paper in an international journal or present at a conference.', 'إلى جانب مناقشة المقترح والأطروحة النهائية، تذكر KLUST شرطاً لنشر البحث: نشر ورقة في مجلة دولية أو تقديمها في مؤتمر.', '除开题与最终论文答辩外，校方还列出成果传播要求：在国际期刊发表论文，或在会议上作报告。'],
      entry: ['KLUST lists a relevant master’s degree or recognised equivalent; prerequisite courses may apply to applicants without a relevant background. IELTS 5.0 is one published English option.', 'تذكر KLUST درجة ماجستير ذات صلة أو ما يعادلها من مؤهل معترف به، وقد تفرض مقررات تمهيدية على من ليست لديهم خلفية ذات صلة. وآيلتس 5.0 أحد الخيارات المنشورة لإثبات اللغة.', 'KLUST列出相关硕士学位或获认可的同等学历；缺乏相关背景的申请者可能须修先修课程。雅思5.0是校方公布的英语选项之一。'],
    },
  },
  IMU: {
    "Master of Science Public Health (Conventional)": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/public-health-msc/",
      duration: ["1 year full-time; 2–6 years part-time (IMU’s published degree duration)","سنة بدوام كامل أو سنتان إلى ست بدوام جزئي بحسب مدة الدرجة المنشورة","校方公布的学制为全日制1年、非全日制2至6年"],
      mode: ["Conventional; campus-based teaching","دراسة تقليدية في الحرم الجامعي","常规校内授课"],
      intake: ["March and September","مارس وسبتمبر","3月和9月"],
      curriculum: ["The MSc covers epidemiology, occupational and environmental health, and health service management. The required research project accounts for nine of the minimum 40 credits. This listing is for the campus route, rather than distance learning.","تتناول الدرجة علم الوبائيات والصحة المهنية والبيئية وإدارة الخدمات الصحية. ويشكّل المشروع البحثي الإلزامي تسع وحدات من الحد الأدنى البالغ 40 وحدة. هذا المسار للدراسة في الحرم وليس للتعلّم عن بُعد.","课程涵盖流行病学、职业与环境卫生及医疗服务管理。必修研究项目占最低40学分中的9学分。本条目为校内学习路径，并非远程班。"],
      entry: ["IMU normally requires a relevant bachelor’s degree with CGPA 2.50. It may assess applicants from 2.00 to below 2.50 individually. IELTS 6.0 is one listed international English route.","تطلب IMU عادةً بكالوريوس ذا صلة بمعدل 2.50. وقد تقيّم الطلبات ذات المعدل من 2.00 إلى أقل من 2.50 حالةً بحالة. آيلتس 6.0 أحد خيارات الإنجليزية للطلبة الدوليين.","IMU通常要求相关本科及CGPA 2.50。CGPA在2.00至低于2.50的申请者可接受个别评估。国际生英语证明可选择雅思6.0。"],
    },
    "Master of Science Public Health (ODL)": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/public-health-msc/",
      duration: ["1 year full-time; 2–6 years part-time (IMU’s published degree duration)","سنة بدوام كامل أو سنتان إلى ست بدوام جزئي بحسب مدة الدرجة المنشورة","校方公布的学制为全日制1年、非全日制2至6年"],
      mode: ["Open and distance learning (ODL)","تعلّم مفتوح وعن بُعد","开放与远程学习（ODL）"],
      intake: ["March, September and December (published for part-time ODL)","مارس وسبتمبر وديسمبر للتعلّم عن بُعد بدوام جزئي بحسب الجامعة","校方公布的非全日制远程班为3月、9月和12月入学"],
      curriculum: ["The MSc covers epidemiology, occupational and environmental health, and health service management. The required research project accounts for nine of the minimum 40 credits. Confirm the timetable and any in-person requirements with IMU before applying.","تتناول الدرجة علم الوبائيات والصحة المهنية والبيئية وإدارة الخدمات الصحية. ويشكّل المشروع البحثي الإلزامي تسع وحدات من الحد الأدنى البالغ 40 وحدة. قبل التقديم، تحقّق من الجدول وأي متطلبات للحضور مع الجامعة.","课程涵盖流行病学、职业与环境卫生及医疗服务管理。必修研究项目占最低40学分中的9学分。申请前请向校方确认课表及是否须到校。"],
      entry: ["IMU normally requires a relevant bachelor’s degree with CGPA 2.50. It may assess applicants from 2.00 to below 2.50 individually. IELTS 6.0 is one listed international English route.","تطلب IMU عادةً بكالوريوس ذا صلة بمعدل 2.50. وقد تقيّم الطلبات ذات المعدل من 2.00 إلى أقل من 2.50 حالةً بحالة. آيلتس 6.0 أحد خيارات الإنجليزية للطلبة الدوليين.","IMU通常要求相关本科及CGPA 2.50。CGPA在2.00至低于2.50的申请者可接受个别评估。国际生英语证明可选择雅思6.0。"],
    },
    "Master of Science Analytical & Pharmaceutical Chemistry (Conventional)": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/analytical-and-pharmaceutical-chemistry-msc/",
      duration: ["1 year full-time; 2–6 years part-time (IMU’s published degree duration)","سنة بدوام كامل أو سنتان إلى ست بدوام جزئي بحسب مدة الدرجة المنشورة","校方公布的学制为全日制1年、非全日制2至6年"],
      mode: ["Conventional; campus-based teaching","دراسة تقليدية في الحرم الجامعي","常规校内授课"],
      intake: ["March, September and November","مارس وسبتمبر ونوفمبر","3月、9月和11月"],
      curriculum: ["IMU combines qualitative and quantitative analysis coursework with pharmaceutical chemistry and two research modules. Research accounts for 22 of the 43 required credits. This listing is for the campus route, rather than distance learning.","تجمع الدراسة بين مقررات التحليل النوعي والكمي والكيمياء الصيدلانية ومقررين بحثيين. ويشكّل البحث 22 من أصل 43 وحدة مطلوبة. هذا المسار للدراسة في الحرم وليس للتعلّم عن بُعد.","课程结合定性与定量分析、药物化学及两门研究模块。研究占毕业所需43学分中的22学分。本条目为校内学习路径，并非远程班。"],
    },
    "Master of Science Analytical & Pharmaceutical Chemistry (ODL)": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/analytical-and-pharmaceutical-chemistry-msc/",
      duration: ["1 year full-time; 2–6 years part-time (IMU’s published degree duration)","سنة بدوام كامل أو سنتان إلى ست بدوام جزئي بحسب مدة الدرجة المنشورة","校方公布的学制为全日制1年、非全日制2至6年"],
      mode: ["Open and distance learning (ODL)","تعلّم مفتوح وعن بُعد","开放与远程学习（ODL）"],
      intake: ["March, September and November","مارس وسبتمبر ونوفمبر","3月、9月和11月"],
      curriculum: ["IMU combines qualitative and quantitative analysis coursework with pharmaceutical chemistry and two research modules. Research accounts for 22 of the 43 required credits. Confirm the timetable and any in-person requirements with IMU before applying.","تجمع الدراسة بين مقررات التحليل النوعي والكمي والكيمياء الصيدلانية ومقررين بحثيين. ويشكّل البحث 22 من أصل 43 وحدة مطلوبة. قبل التقديم، تحقّق من الجدول وأي متطلبات للحضور مع الجامعة.","课程结合定性与定量分析、药物化学及两门研究模块。研究占毕业所需43学分中的22学分。申请前请向校方确认课表及是否须到校。"],
    },
    "Master of Science Molecular Medicine (Conventional)": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/molecular-medicine-msc/",
      duration: ["1 year full-time; 2–6 years part-time (IMU’s published degree duration)","سنة بدوام كامل أو سنتان إلى ست بدوام جزئي بحسب مدة الدرجة المنشورة","校方公布的学制为全日制1年、非全日制2至6年"],
      mode: ["Conventional; campus-based teaching","دراسة تقليدية في الحرم الجامعي","常规校内授课"],
      intake: ["March and September","مارس وسبتمبر","3月和9月"],
      curriculum: ["IMU’s MSc combines modules on the molecular basis of disease with an individual research project. The university assesses the research through a dissertation, presentations and an oral examination. This listing is for the campus route, rather than distance learning.","يجمع الماجستير بين مقررات الأساس الجزيئي للأمراض ومشروع بحثي فردي. وتقيّم الجامعة البحث برسالة وعروض ومناقشة شفوية. هذا المسار للدراسة في الحرم وليس للتعلّم عن بُعد.","硕士课程结合疾病分子基础模块和个人研究项目。校方通过论文、报告和口试评估研究成果。本条目为校内学习路径，并非远程班。"],
    },
    "Master of Science Molecular Medicine (ODL)": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/molecular-medicine-msc/",
      duration: ["1 year full-time; 2–6 years part-time (IMU’s published degree duration)","سنة بدوام كامل أو سنتان إلى ست بدوام جزئي بحسب مدة الدرجة المنشورة","校方公布的学制为全日制1年、非全日制2至6年"],
      mode: ["Open and distance learning (ODL)","تعلّم مفتوح وعن بُعد","开放与远程学习（ODL）"],
      intake: ["March and September","مارس وسبتمبر","3月和9月"],
      curriculum: ["IMU’s MSc combines modules on the molecular basis of disease with an individual research project. The university assesses the research through a dissertation, presentations and an oral examination. Confirm the timetable and any in-person requirements with IMU before applying.","يجمع الماجستير بين مقررات الأساس الجزيئي للأمراض ومشروع بحثي فردي. وتقيّم الجامعة البحث برسالة وعروض ومناقشة شفوية. قبل التقديم، تحقّق من الجدول وأي متطلبات للحضور مع الجامعة.","硕士课程结合疾病分子基础模块和个人研究项目。校方通过论文、报告和口试评估研究成果。申请前请向校方确认课表及是否须到校。"],
    },
    "Master of Counselling": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/counselling-master/",
      duration: ["2–5 years full-time; 4–8 years part-time","سنتان إلى خمس بدوام كامل، أو أربع إلى ثماني سنوات بدوام جزئي","全日制2至5年，非全日制4至8年"],
      mode: ["Conventional; campus-based teaching","دراسة تقليدية في الحرم الجامعي","常规校内授课"],
      intake: ["September","سبتمبر","9月"],
      curriculum: ["Training includes a counselling practicum, an internship and a research project. Electives may cover family counselling, crisis and grief, or expressive arts therapy.","يشمل التدريب ممارسةً ميدانية في الإرشاد وتدريباً عملياً ومشروعاً بحثياً. وقد تتاح مقررات في الإرشاد الأسري أو الأزمات والحزن أو العلاج بالفنون التعبيرية.","课程包含辅导实务、实习和研究项目。选修方向可能包括家庭辅导、危机与哀伤辅导或表达性艺术治疗。"],
      entry: ["IMU lists a bachelor’s degree with CGPA 2.75 or equivalent. It may consider 2.00–2.74 after internal assessment. Shortlisted candidates must pass an interview.","تشترط الجامعة بكالوريوس بمعدل 2.75 أو ما يعادله، وقد تنظر في معدلات 2.00 إلى 2.74 بعد تقييم داخلي. وعلى المرشحين في القائمة المختصرة اجتياز مقابلة.","IMU要求本科CGPA 2.75或同等资格；2.00至2.74可经校内评估。进入候选名单的申请者须通过面试。"],
    },
    "Master of Pharmacy Practice": {
      sourceUrl: "https://imu.edu.my/academics/postgraduates/pharmacy-practice-master/",
      duration: ["1 year full-time; confirm the part-time limit with IMU","سنة بدوام كامل؛ تحقّق من الحد الأقصى للدوام الجزئي مع الجامعة","全日制1年；非全日制最长修读期限请向校方确认"],
      intake: ["March and September","مارس وسبتمبر","3月和9月"],
      curriculum: ["This postgraduate degree is for pharmacy graduates. IMU offers four streams: clinical pharmacy, social and administrative pharmacy, pharmacy management, and clinical research. Each combines taught modules and a research project.","تستهدف هذه الدرجة خريجي الصيدلة. تقدّم IMU أربعة مسارات: الصيدلة السريرية، والصيدلة الاجتماعية والإدارية، وإدارة الصيدلة، والبحوث السريرية. ويجمع كل مسار بين مقررات ومشروع بحثي.","此研究生课程面向药学毕业生。IMU提供临床药学、社会与管理药学、药学管理及临床研究四个方向，均包含授课模块和研究项目。"],
    },
    "Bachelor of Science (Hons) in Biomedical Science": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/biomedical-science/",
      duration: ["3 years (IMU award)","ثلاث سنوات لدرجة IMU","3年（IMU本校学位）"],
      intake: ["March, July and September","مارس ويوليو وسبتمبر","3月、7月及9月"],
      curriculum: ["IMU’s own degree takes three years; partner routes may take longer. IMU describes microbiology and pathology laboratory practice, research and a final-semester industry placement opportunity.","تستغرق درجة IMU ثلاث سنوات وقد تطول مسارات الجامعات الشريكة. وتشمل الدراسة تطبيقات مختبرية في الأحياء الدقيقة وعلم الأمراض والبحث وفرصة تدريب صناعي في الفصل الأخير.","IMU本校学位为三年，合作院校路径可能更长。学习包括微生物及病理实验、研究，并有机会在最后一学期参加行业实习。"],
    },
    "Bachelor of Science (Hons) in Dietetics with Nutrition": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/dietetics-with-nutrition/",
      duration: ["4 years (IMU award)","أربع سنوات لدرجة IMU","4年（IMU本校学位）"],
      intake: ["July and September","يوليو وسبتمبر","7月及9月"],
      curriculum: ["Final-year students give dietary consultations under qualified dietitians’ supervision in IMU’s Student Dietetics Clinic. This is a dietetics degree, not a general nutrition degree.","يقدّم طلبة السنة النهائية استشارات غذائية تحت إشراف اختصاصيي الحميات في العيادة الطلابية بالجامعة. وهذا تخصص في الحميات وليس درجة عامة في التغذية.","最后一年学生在IMU学生膳食诊所由合格营养师指导提供饮食咨询。这是膳食学学位，而非一般营养学学位。"],
    },
    "Bachelor of Medicine & Bachelor of Surgery (MBBS) (IMU)": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/medicine/",
      duration: ["5 years (IMU award)","خمس سنوات لدرجة IMU","5年（IMU本校学位）"],
      intake: ["February and September","فبراير وسبتمبر","2月及9月"],
      curriculum: ["IMU’s own MBBS runs for ten semesters. Its separate transfer route takes the initial phase at IMU and the later phase at a partner medical school, with a different fee structure.","يمتد برنامج الطب بجامعة IMU عشرة فصول. وفي مسار الانتقال المنفصل تُدرَس المرحلة الأولى في IMU والمرحلة التالية في كلية طب شريكة برسوم مختلفة.","IMU本校医学学士共十个学期。另有转学路径，先在IMU完成第一阶段再到合作医学院修读后续阶段，费用结构不同。"],
    },
    "Bachelor of Pharmacy (Hons) (IMU)": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/pharmacy/",
      duration: ["4 years (IMU award)","أربع سنوات لدرجة IMU","4年（IMU本校学位）"],
      intake: ["March and September","مارس وسبتمبر","3月及9月"],
      curriculum: ["The four-year IMU award is distinct from partner-university routes, which IMU lists at four to seven years. The programme includes real-world pharmacy experience and optional research or elective postings.","تختلف درجة IMU التي تستغرق أربع سنوات عن مسارات الجامعات الشريكة التي تمتد من أربع إلى سبع سنوات. ويتضمن البرنامج خبرة عملية في الصيدلة وفرصاً اختيارية للبحث أو التدريب.","IMU本校学位为四年，不同于校方列出的四至七年合作路径。课程提供药学实践，以及可选的研究或选修实习机会。"],
    },
    "Bachelor of Dental Surgery (BDS) (IMU)": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/dentistry/",
      duration: ["5 years (IMU award)","خمس سنوات لدرجة IMU","5年（IMU本校学位）"],
      intake: ["February and September","فبراير وسبتمبر","2月及9月"],
      curriculum: ["IMU introduces students to the clinical setting in the first semester and supervised patient treatment from year two. Training opportunities include clinics, hospitals and outreach.","يتعرف الطلبة إلى البيئة السريرية في الفصل الأول ويبدؤون علاج المرضى تحت الإشراف من السنة الثانية. وتشمل فرص التدريب العيادات والمستشفيات والمبادرات المجتمعية.","第一学期接触临床环境，第二年起在监督下治疗患者。训练机会包括诊所、医院与社区服务。"],
    },
    "Bachelor in Digital Health (Hons)": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/digital-health/",
      duration: ["3 years (IMU award)","ثلاث سنوات لدرجة IMU","3年（IMU本校学位）"],
      intake: ["March, July and September","مارس ويوليو وسبتمبر","3月、7月及9月"],
      curriculum: ["The degree combines computing, data analytics and health sciences for students who want to apply digital systems to healthcare rather than train in a clinical profession.","يجمع البرنامج الحوسبة وتحليل البيانات والعلوم الصحية لمن يرغب في تطبيق الأنظمة الرقمية في الرعاية الصحية بدلاً من التأهل لمهنة سريرية.","课程把计算机、数据分析和健康科学结合起来，适合希望将数字系统应用于医疗保健而非从事临床培训的学生。"],
    },
    "Bachelor of Applied Science (Hons) in Medical Biotechnology": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/medical-biotechnology/",
      duration: ["3 years (IMU award)","ثلاث سنوات لدرجة IMU","3年（IMU本校学位）"],
      intake: ["July and September","يوليو وسبتمبر","7月及9月"],
      curriculum: ["IMU combines applied biotechnology with enterprise management. Its three-year award is separate from partner degrees, which IMU lists at three and a half to four years.","تجمع IMU التكنولوجيا الحيوية التطبيقية وإدارة المشاريع. وتختلف درجتها التي تستغرق ثلاث سنوات عن درجات الشركاء التي تمتد من ثلاث سنوات ونصف إلى أربع سنوات.","课程结合应用生物技术与企业管理。IMU的三年制学位不同于三年半至四年的合作院校学位。"],
    },
    "Bachelor of Nursing (Hons)": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/nursing/",
      duration: ["4 years (IMU award)","أربع سنوات لدرجة IMU","4年（IMU本校学位）"],
      intake: ["September","سبتمبر","9月"],
      curriculum: ["IMU’s full-time degree provides clinical exposure in public and private hospitals and other agencies. Compare it with IMU’s separate nursing distance-learning option, not as the same route.","يتيح البرنامج بدوام كامل خبرة سريرية في المستشفيات الحكومية والخاصة وجهات أخرى. وهو مسار منفصل عن خيار التمريض عن بُعد في IMU.","全日制课程提供在公立医院、私立医院及其他机构的临床实践机会，与IMU另设的护理远程课程不同。"],
    },
    "Bachelor of Science (Hons) in Bioveterinary Science": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/bioveterinary-science/",
      duration: ["3 years (IMU award)","ثلاث سنوات لدرجة IMU","3年（IMU本校学位）"],
      intake: ["March and September","مارس وسبتمبر","3月及9月"],
      curriculum: ["The IMU award is a three-year bioscience degree with veterinary applications and industry exposure. Veterinary Medicine at a partner university is a separate transfer route.","درجة IMU في العلوم الحيوية تمتد ثلاث سنوات وتركّز على التطبيقات البيطرية والخبرة الصناعية. ودراسة الطب البيطري في جامعة شريكة مسار انتقال منفصل.","IMU本校是三年制生物科学学位，侧重兽医应用及行业实践。到合作大学修读兽医学属于单独的转学路径。"],
    },
    "Bachelor of Business Administration with Healthcare Management (Honours)": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/business-administration-with-healthcare-management/",
      duration: ["3 years (IMU award)","ثلاث سنوات لدرجة IMU","3年（IMU本校学位）"],
      intake: ["March, July and September","مارس ويوليو وسبتمبر","3月、7月及9月"],
      curriculum: ["This is a business degree focused on healthcare management, not a clinical qualification. IMU lists a University of Dundee second-degree pathway for this programme.","هذه درجة في الأعمال تركز على إدارة الرعاية الصحية وليست مؤهلاً سريرياً. وتذكر IMU مسار درجة ثانية مع جامعة دندي لهذا البرنامج.","这是专注医疗管理的商科学位，而非临床资格。IMU列有与邓迪大学合作的第二学位路径。"],
    },
    "Bachelor of Science (Hons) in Chiropractic": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/chiropractic/",
      duration: ["5 years (IMU award)","خمس سنوات لدرجة IMU","5年（IMU本校学位）"],
      intake: ["March and September","مارس وسبتمبر","3月及9月"],
      curriculum: ["IMU lists practical work from the first semester at its clinical skills and simulation centre and clinic. The IMU degree itself is a five-year route.","تذكر IMU تدريباً عملياً منذ الفصل الأول في مركز المهارات السريرية والمحاكاة والعيادة. وتستغرق درجة IMU خمس سنوات.","IMU称从第一学期起即可在临床技能与模拟中心及诊所进行实践。IMU本校课程为五年。"],
    },
    "Bachelor of Science (Hons) in Pharmaceutical Chemistry": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/pharmaceutical-chemistry/",
      duration: ["3 years (IMU award)","ثلاث سنوات لدرجة IMU","3年（IMU本校学位）"],
      intake: ["March, July and September","مارس ويوليو وسبتمبر","3月、7月及9月"],
      curriculum: ["IMU’s applied chemistry degree includes pharmaceutical engineering, biotechnology and data analytics. It is distinct from the Bachelor of Pharmacy.","تتضمن هذه الدرجة في الكيمياء التطبيقية الهندسة الصيدلانية والتكنولوجيا الحيوية وتحليل البيانات، وهي مختلفة عن بكالوريوس الصيدلة.","该应用化学课程涵盖制药工程、生物技术和数据分析，有别于药学学士。"],
    },
    "Bachelor of Science (Hons) in Psychology": {
      sourceUrl: "https://imu.edu.my/academics/undergraduate/psychology/",
      duration: ["3 years (IMU award)","ثلاث سنوات لدرجة IMU","3年（IMU本校学位）"],
      intake: ["March, July and September","مارس ويوليو وسبتمبر","3月、7月及9月"],
      curriculum: ["IMU’s undergraduate route covers psychological theories and practice and offers applied learning at its Mind Health Centre. It is separate from IMU’s postgraduate Clinical Psychology programme.","يغطي برنامج البكالوريوس نظريات علم النفس وتطبيقاته ويتيح التعلم العملي في مركز الصحة النفسية. وهو منفصل عن برنامج الدراسات العليا في علم النفس السريري.","本科课程涵盖心理学理论与实践，并通过IMU心理健康中心提供应用学习，有别于该校的临床心理学研究生课程。"],
    },
  },
  UKM: {
    "Bachelor of Social Sciences (Psychology)": {
      sourceUrl: "https://www.ukm.my/studyukm/psychology-bachelor-of-social-sciences-hons/",
      overview: ["This UKM Bangi degree covers basic and applied psychology, including how people think, feel and behave. It is an undergraduate route, not clinical psychology training.", "تغطي هذه الدرجة في حرم UKM بانغي علم النفس الأساسي والتطبيقي، بما في ذلك التفكير والمشاعر والسلوك. وهي درجة بكالوريوس وليست تدريباً في علم النفس السريري.", "该课程在UKM万宜校区开设，涵盖基础和应用心理学，包括思维、情绪与行为。这是本科课程，不是临床心理学专业训练。"],
      duration: ["3.5 years (7 semesters) on StudyUKM; confirm the route before applying", "ثلاث سنوات ونصف (سبعة فصول) بحسب StudyUKM؛ تحقّق من المسار قبل التقديم", "StudyUKM列为3.5年（7学期）；申请前请核实所选方向"],
      intake: ["September, as listed by StudyUKM", "سبتمبر بحسب StudyUKM", "StudyUKM列出的入学月份为9月"],
      curriculum: ["UKM’s psychology centre describes a supervised dissertation in which students design and analyse their own study, plus an eight-week psychology-related placement. Confirm the study plan for your route.", "يوضح مركز علم النفس في UKM أن الطالب يصمّم بحثه ويحلّله بإشراف أكاديمي، ويكمل تدريباً عملياً ذا صلة بعلم النفس لمدة ثمانية أسابيع. تحقّق من خطة مسارك.", "UKM心理学中心介绍了由导师指导、学生独立设计与分析的毕业研究，以及八周与心理学相关的实习。请核实所选方向的培养方案。"],
      entry: ["StudyUKM asks international applicants for 12 years of schooling and a recognised high-school qualification. Check the published subject and English requirements and whether your route requires an interview.", "تشترط StudyUKM للمتقدمين الدوليين إتمام اثنتي عشرة سنة دراسية والحصول على شهادة ثانوية معترف بها. تحقّق من شروط المواد والإنجليزية، وما إذا كان مسارك يتطلب مقابلة.", "StudyUKM要求国际申请人完成12年学校教育并持获认可的高中学历。请核实公布的科目和英语要求，以及所选方向是否需要面试。"],
    },
    "Bachelor of Audiology with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-audiology-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["Training combines hearing and balance assessment for children and adults with clinical practice and research.","يجمع التدريب بين تقييم السمع والتوازن لدى الأطفال والبالغين والممارسة السريرية والبحث.","课程结合儿童及成人听力与平衡评估、临床实践和研究。"],
    },
    "Bachelor of Biomedical Science with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-biomedical-science-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["The degree prepares students to work with diagnostic laboratory equipment and laboratory teams assessing disease and treatment response.","يؤهّل البرنامج الطلبة لاستخدام معدات المختبرات التشخيصية والعمل ضمن فرق تختص بتقييم الأمراض والاستجابة للعلاج.","课程训练学生使用诊断实验室设备，并与实验室团队合作评估疾病及治疗反应。"],
    },
    "Bachelor of Diagnostic Imaging and Radiotherapy with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-diagnostic-imaging-and-radiotherapy-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["The course covers two disciplines: diagnostic imaging using methods such as CT and MRI, and radiotherapy for treating conditions such as cancer.","يغطي البرنامج تخصصين: التصوير التشخيصي بوسائل مثل التصوير المقطعي والرنين المغناطيسي، والعلاج الإشعاعي لحالات مثل السرطان.","课程覆盖两个领域：使用CT、磁共振等技术的诊断影像，以及用于癌症等疾病的放射治疗。"],
    },
    "Bachelor of Dietetics with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-dietetics-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["UKM combines nutrition and dietetics coursework with clinical nutrition practice, hospital dietetics and outpatient counselling.","تجمع الجامعة بين مقررات التغذية والحميات والتدريب على التغذية السريرية في المستشفيات والإرشاد في العيادات الخارجية.","课程将营养和膳食学与临床营养训练、医院膳食管理及门诊咨询相结合。"],
    },
    "Bachelor of Science Nutrition with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-nutrition-science-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["Students study how food is processed, how nutrients affect metabolism, and how social and psychological factors shape food choices.","يدرس الطلبة معالجة الأغذية وتأثير المغذيات في الأيض ودور العوامل الاجتماعية والنفسية في اختيار الطعام.","学生学习食品加工、营养素对代谢的影响，以及社会和心理因素如何影响食物选择。"],
    },
    "Bachelor of Forensic Science with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-forensic-science-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["The programme trains students to test evidence, interpret results and relate laboratory findings to a case.","يدرّب البرنامج الطلبة على فحص الأدلة وتفسير النتائج وربط نتائج المختبر بالقضية.","课程训练学生检验证据、解释结果，并将实验室发现与案件联系起来。"],
    },
    "Bachelor of Occupational Therapy with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-occupational-therapy-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["The focus is on assessing and improving everyday and work skills, with interventions in settings such as homes, schools and workplaces.","يركز البرنامج على تقييم مهارات الحياة اليومية والعمل وتنميتها من خلال تدخلات في المنزل والمدرسة ومكان العمل.","课程侧重评估和改善日常生活及工作技能，干预场景包括家庭、学校和工作场所。"],
    },
    "Bachelor of Optometry with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-optometry-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["The first two years cover foundations such as visual anatomy, optics, lenses and clinical methods. Clinical subjects in year three prepare students for placements.","تغطي السنتان الأوليان أساسيات مثل تشريح الجهاز البصري والبصريات والعدسات والأساليب السريرية. وتهيّئ مقررات السنة الثالثة الطلبة للتدريب السريري.","前两年学习视觉解剖、光学、镜片和临床方法等基础，第三年的临床课程为实习做准备。"],
    },
    "Bachelor of Physiotherapy with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-physiotherapy-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["Students learn to assess patients, select treatment techniques and conduct research, including how family and community contexts affect rehabilitation.","يتعلم الطلبة تقييم المرضى واختيار أساليب العلاج وإجراء البحوث، بما يشمل أثر الأسرة والمجتمع في إعادة التأهيل.","学生学习评估患者、选择治疗方法及开展研究，并了解家庭与社区对康复的影响。"],
    },
    "Bachelor of Speech Science with Honours": {
      sourceUrl: "https://www.ukm.my/studyukm/bachelor-of-speech-science-with-honours/",
      duration: ukmHealthDuration,
      intake: ukmHealthIntake,
      entry: ukmHealthEntry,
      curriculum: ["Students examine how people produce speech and how listeners recognise it, including the planning and physical processes behind speaking.","يدرس الطلبة كيفية إنتاج الكلام وكيف يتعرّف إليه المستمعون، بما يشمل التخطيط والعمليات الجسدية اللازمة للنطق.","学生研究言语的产生与感知，包括发音前规划及实际发声过程。"],
    },
  },
  UTM: {
    'Master in Chemical Engineering (Coursework)': {
      sourceUrl: 'https://admission.utm.my/programmes/master-in-chemical-engineering/',
      overview: ['This taught master’s is based at UTM Johor Bahru. It includes a 10-credit project; electives include sustainable energy management and polymer science. UTM lists RM31,000 in international fees.', 'يُقدّم هذا الماجستير بالمقررات في UTM بجوهور بهرو، ويضم مشروعاً من 10 ساعات معتمدة. وتشمل الاختيارات إدارة الطاقة المستدامة وعلوم البوليمرات. تنشر الجامعة رسوماً قدرها 31,000 رينغيت للطلبة الدوليين.', '该授课型硕士在UTM新山校区开设，含10学分的项目。选修方向包括可持续能源管理和高分子科学。校方公布的国际学生费用为31,000令吉。'],
      duration: ['1–4 years', 'سنة إلى أربع سنوات', '1至4年'],
      mode: ['Full-time coursework, blended delivery', 'دوام كامل بالمقررات، بتدريس مدمج', '全日制授课型，混合教学'],
      curriculum: ['The core pairs advanced reaction engineering and separations with computational methods and managing technical projects.', 'تجمع المواد الأساسية هندسة التفاعلات المتقدمة وتقنيات الفصل مع الطرق الحاسوبية وإدارة المشاريع التقنية.', '核心课程结合高级反应工程、分离技术、计算方法及技术项目管理。'],
    },
    'Master of Gas Engineering and Management (Coursework)': {
      sourceUrl: 'https://admission.utm.my/programmes/master-of-gas-engineering-and-management/',
      overview: ['UTM’s METMA1AJA programme combines natural gas engineering and management at its Johor Bahru campus. UTM lists RM31,000 in international fees.', 'يجمع برنامج UTM برمز METMA1AJA بين هندسة الغاز الطبيعي والإدارة في حرم جوهور بهرو. تنشر الجامعة رسوماً قدرها 31,000 رينغيت للطلبة الدوليين.', 'UTM新山校区的METMA1AJA课程结合天然气工程与管理。校方公布的国际学生费用为31,000令吉。'],
      duration: ['1–4 years', 'سنة إلى أربع سنوات', '1至4年'],
      mode: ['Full-time coursework, face-to-face', 'دوام كامل بالمقررات، حضورياً', '全日制授课型，面授'],
      curriculum: ['Of the 40 credits, 21 are core courses, 9 are electives and 10 are master’s project work.', 'من أصل 40 ساعة معتمدة، تتألف الخطة من 21 ساعة للمقررات الأساسية و9 للاختيارية و10 لمشروع الماجستير.', '课程共40学分，包括21学分必修课、9学分选修课和10学分硕士项目。'],
      entry: ['UTM invites applicants with degrees in science, technology or engineering. Graduates from other fields may be considered if they have relevant experience.', 'تقبل الجامعة طلبات حملة درجات العلوم أو التكنولوجيا أو الهندسة. وقد تنظر في طلبات خريجي تخصصات أخرى لديهم خبرة ذات صلة.', 'UTM欢迎科学、技术或工程专业的毕业生申请。其他专业毕业生如有相关经验，也可获考虑。'],
    },
    'Master in Bioprocess Engineering (Coursework)': {
      sourceUrl: 'https://fkt.utm.my/master-in-bioprocess-eng/',
      overview: ['This taught degree is based at UTM Johor Bahru. Its 40 credits include a 10-credit research project; compare it with a research master’s if you want a thesis-led route.', 'يُدرّس هذا الماجستير بالمقررات في UTM بجوهور بهرو، ويتضمن مشروعاً بحثياً من 10 ساعات ضمن 40 ساعة معتمدة. قارنه بالماجستير البحثي إذا كنت تريد مساراً يقوم على الأطروحة.', '该授课型硕士设在UTM新山校区，40学分中有10学分用于研究项目。若希望以学位论文为主，可与研究型硕士比较。'],
      duration: ['1–4 years', 'سنة إلى أربع سنوات', '1至4年'],
      mode: fullTimeCoursework,
      curriculum: ['The faculty combines bioprocess coursework with research and introduces manufacturing practice and food-production hazard control.', 'تجمع الكلية مقررات العمليات الحيوية بالبحث، وتعرّف بممارسات التصنيع وضبط المخاطر في إنتاج الأغذية.', '课程将生物过程学习与研究结合，并介绍良好生产规范及食品生产危害控制。'],
      entry: ['The faculty lists a 2.50 CGPA for relevant degrees in science, engineering or technology and IELTS 6.0 as one English option. Other qualifications have a separate experience route.', 'تذكر الكلية معدلاً 2.50 لدرجات العلوم أو الهندسة أو التكنولوجيا ذات الصلة، وآيلتس 6.0 كأحد خيارات اللغة. وللمؤهلات الأخرى مسار منفصل يعتمد على الخبرة.', '院系列出的相关理工类学位最低CGPA为2.50；雅思6.0是英语证明选项之一。其他学位另有工作经验途径。'],
    },
    'Master in Petroleum Engineering (Coursework)': {
      sourceUrl: 'https://fkt.utm.my/master-of-petroleum-engineering-2-2/',
      overview: ['UTM publishes a 47-credit petroleum engineering plan, including field development and a graduate project. Verify the schedule for your campus and intake rather than reading the annual academic calendar as the duration.', 'تنشر UTM خطة هندسة بترول من 47 ساعة معتمدة تشمل تطوير الحقول ومشروع الدراسات العليا. تحقّق من الجدول لحرمك ودفعتك ولا تعتبر التقويم السنوي مدة للبرنامج.', 'UTM公布47学分培养方案，包括油气田开发及研究生项目。请核实所选校区与批次的安排，不要把年度校历当成学制。'],
      curriculum: ['Students study reservoir rock and fluid behaviour, then use reservoir and production engineering in field-development work.', 'يدرس الطلبة خصائص صخور المكامن وموائعها، ثم يطبقون هندسة المكامن والإنتاج في أعمال تطوير الحقول.', '学生先学习储层岩石与流体性质，再将油藏与生产工程应用到油气田开发项目。'],
      entry: ['The faculty lists a 3.00 CGPA for relevant degrees and gives a work-experience route for candidates below that threshold. Have UTM confirm the rule for your application.', 'تذكر الكلية معدلاً 3.00 للمؤهلات ذات الصلة، ومساراً قائماً على الخبرة لمن يقل معدلهم عن ذلك. اطلب تأكيد الشرط لطلبك من UTM.', '院系列出相关专业学位CGPA 3.00的要求，并为低于该门槛的申请人列出工作经验途径。请让校方确认适用于你的条件。'],
    },
    'Master in Process Plant Management (Coursework)': {
      sourceUrl: 'https://fkt.utm.my/wp-content/uploads/2025/09/Study-Plan-for-New-Student-METL.pdf',
      overview: ['UTM’s METL study plan is designed around running process plants safely and efficiently. Compare it with the chemical engineering master’s if you prefer technical depth in reaction and separation engineering.', 'تتمحور خطة UTM برمز METL حول تشغيل مصانع العمليات بكفاءة وأمان. قارنها بماجستير الهندسة الكيميائية إذا أردت التعمق في تقنيات التفاعلات والفصل.', 'UTM的METL学习计划侧重工艺工厂的安全与高效运行。若更希望深入学习反应和分离技术，可与化学工程硕士比较。'],
      curriculum: ['The study plan combines plant equipment, troubleshooting and process control with safety, energy use and financial management. The master’s project runs in two parts.', 'تجمع الخطة معدات المصانع واستكشاف الأعطال والتحكم في العمليات مع السلامة والطاقة والإدارة المالية. ويتألف مشروع الماجستير من جزأين.', '培养方案把设备、故障排查和过程控制与安全、能源利用及财务管理结合起来，硕士项目分两部分。'],
    },
    'Master of Engineering (Construction Management) (Coursework)': {
      sourceUrl: 'https://civil.utm.my/postgraduate/postgraduate_mkap/',
      overview: ['UTM’s MKAP route focuses on delivering construction projects rather than specialising in structural design. Its 40-credit plan includes a two-part master’s project.', 'يركز مسار MKAP في UTM على تنفيذ مشروعات البناء بدلاً من التخصص في التصميم الإنشائي. وتشمل خطته من 40 ساعة مشروع ماجستير بجزأين.', 'UTM的MKAP方向侧重工程项目交付，而非结构设计专攻。40学分计划包含分两部分完成的硕士项目。'],
      duration: ['1–4 years per the faculty', 'سنة إلى أربع سنوات وفق الكلية', '院系标注1至4年'],
      curriculum: ['Core modules address site safety, scheduling, contracts and construction sustainability. The faculty lists BIM and project finance among the electives.', 'تتناول المواد الأساسية سلامة المواقع والجدولة والعقود والاستدامة في البناء. وتدرج الكلية نمذجة معلومات البناء وتمويل المشاريع ضمن الاختيارات.', '必修内容包括现场安全、进度安排、合同及可持续施工。选修方向包括建筑信息模型与项目财务。'],
      entry: ['The faculty asks for civil engineering or an equivalent qualification. It lists CGPA 2.50 for direct consideration and five years of related work for the 2.00 to below 2.50 route.', 'تطلب الكلية مؤهلاً في الهندسة المدنية أو ما يعادله. وتذكر معدل 2.50 للنظر المباشر وخمس سنوات من الخبرة ذات الصلة لمسار 2.00 إلى أقل من 2.50.', '院系要求土木工程学位或同等资格，列明CGPA 2.50的申请条件；2.00至低于2.50的途径要求五年相关经验。'],
    },
  },
  UNITEN: {
    'Master of Structural Engineering (Coursework & Project)': {
      sourceUrl: 'https://www.uniten.edu.my/all-programmes/college-of-engineering-coe/master-in-structural-engineering-by-coursework-project',
      overview: ['UNITEN’s Structure C option combines 30 credits of modules with a 10-credit project, unlike a research-only degree. The university lists RM30,300 international tuition before registration, visa, accommodation, semester advance and applicable tax.', 'يجمع مسار Structure C في UNITEN بين 30 ساعة مقررات ومشروع من 10 ساعات، بخلاف المسار البحثي فقط. تنشر الجامعة رسوماً دراسية دولية قدرها 30,300 رينغيت لا تشمل التسجيل أو التأشيرة أو السكن أو الدفعة المقدمة للفصل أو الضريبة المطبقة.', 'UNITEN的Structure C方向为30学分授课加10学分项目，有别于纯研究学位。校方公布国际生学费30,300马币，不含注册、签证、住宿、学期预付款及适用税费。'],
      duration: ['1–3 years full-time; 2–4 years part-time', 'سنة إلى ثلاث بدوام كامل؛ سنتان إلى أربع بدوام جزئي', '全日制1至3年；非全日制2至4年'],
      curriculum: ['The taught component includes finite-element analysis, structural dynamics, concrete design and methods for assessing or rehabilitating structures.', 'يتضمن الجزء الدراسي تحليل العناصر المحدودة وديناميكا المنشآت وتصميم الخرسانة وأساليب تقييم المنشآت أو تأهيلها.', '授课涵盖有限元分析、结构动力学、混凝土设计，以及结构评估与修复方法。'],
      entry: ['The university lists a related degree with CGPA 2.50 and IELTS 5.0 as one English option. It separately describes internal assessment for lower grades and prerequisites for unrelated backgrounds.', 'تذكر الجامعة درجة ذات صلة بمعدل 2.50 وآيلتس 5.0 كأحد خيارات اللغة، وتوضح تقييماً داخلياً للمعدلات الأقل ومتطلبات تمهيدية للتخصصات غير المرتبطة.', '校方列出相关学位CGPA 2.50，雅思5.0是英语选项之一；较低成绩有内部评估途径，非相关背景另有先修要求。'],
    },
  },
  UMPSA: {
    'Master of Science (Industrial Mathematics) (Mixed Mode)': {
      sourceUrl: 'https://ips.umpsa.edu.my/index.php/en/ips-offer/admission-information/master-of-science-industrial-mathematics',
      overview: ['UMPSA offers two sub-specialisations, Data Computing and Computational Mathematics. Compare them by deciding whether your proposed dissertation is mainly data-driven or focuses on modelling and simulation.', 'تقدم UMPSA تخصصين فرعيين هما حوسبة البيانات والرياضيات الحاسوبية. قارن بينهما بحسب ما إذا كان مشروعك يعتمد أساساً على البيانات أو يركز على النمذجة والمحاكاة.', 'UMPSA提供数据计算和计算数学两个细分方向。可根据拟研究项目是偏数据分析还是偏建模与仿真来选择。'],
      duration: ['1.5–3 years full-time; 2–4 years part-time', 'سنة ونصف إلى ثلاث بدوام كامل؛ سنتان إلى أربع بدوام جزئي', '全日制1.5至3年；非全日制2至4年'],
      mode: ['Mixed mode with coursework and dissertation', 'مسار مختلط يجمع المقررات والأطروحة', '混合型，含课程及论文'],
      curriculum: ['The 42-credit plan uses case studies and tools such as Python, R and MATLAB. Students complete a dissertation on an applied or industrial problem.', 'تستخدم الخطة من 42 ساعة دراسات حالة وأدوات مثل Python وR وMATLAB، ويعد الطالب أطروحة عن مسألة تطبيقية أو صناعية.', '42学分计划采用案例教学，使用Python、R及MATLAB等工具，并要求完成应用或工业问题的论文。'],
    },
  },
  LUC: {
    'Bachelor of Biomedical Science (Honours)': {
      sourceUrl: 'https://www.lincoln.edu.my/bachelor-of-biomedical-sciences-honours/',
      overview: ['Lincoln’s Biomedical Sciences degree centres on laboratory and diagnostic science, not physician training. Ask how placements are allocated and whether graduates meet the requirements for the laboratory role you want.', 'تركّز درجة لينكولن في العلوم الطبية الحيوية على علوم المختبر والتشخيص، لا تدريب الأطباء. استفسر عن توزيع التدريب العملي ومتطلبات الوظيفة المخبرية التي تستهدفها.', '林肯大学学院生物医学科学学位侧重实验室与诊断科学，并非医生培养。请核实实习分配方式及目标实验室岗位的要求。'],
      duration: ['4 years full-time; 6 years part-time', 'أربع سنوات بدوام كامل؛ ست سنوات بدوام جزئي', '全日制4年；非全日制6年'],
      curriculum: ['Modules in cell biochemistry, genetics and microbiology lead into biomedical practicums and an industrial training period.', 'تمهّد مواد الكيمياء الحيوية الخلوية والوراثة والأحياء الدقيقة لتدريبات طبية حيوية وفترة تدريب في القطاع.', '细胞生物化学、遗传学及微生物学等课程之后安排生物医学实训和行业实习。'],
      entry: ['The published pre-university routes depend on the student’s science subjects and qualifications. International applicants should confirm acceptable English evidence along with science grade equivalence.', 'تختلف مسارات القبول قبل الجامعي المنشورة باختلاف المواد العلمية والمؤهل. على المتقدم الدولي التحقق من إثبات اللغة المقبول ومعادلة درجات العلوم.', '校方列出的大学预科入学途径因理科科目和资格而异。国际申请人应核实英语证明和理科成绩对等要求。'],
    },
  },
  MAHSA: {
    'Bachelor of Medicine and Bachelor of Surgery (MBBS)': {
      sourceUrl: 'https://mahsa.edu.my/faculties/faculty-of-medicine/mbbs.php',
      overview: ['MAHSA teaches the foundations of medicine by organ system before hospital-based rotations. Confirm your cohort’s clinical sites before budgeting for transport or housing.', 'تدرّس ماهسا أساسيات الطب بحسب أجهزة الجسم قبل الدورات السريرية في المستشفيات. تحقّق من مواقع التدريب لدفعتك قبل تقدير تكاليف النقل أو السكن.', '玛莎大学先按器官系统教授医学基础，再安排医院轮转。估算交通和住宿费用前，请确认该届学生的临床教学地点。'],
      duration: ['5 years', 'خمس سنوات', '5年'],
      curriculum: ['Early study combines biomedical sciences with clinical exposure. Later rotations cover medicine, surgery, psychiatry, orthopaedics and primary care.', 'تجمع الدراسة المبكرة العلوم الطبية الحيوية والتعرّف إلى العمل السريري. وتشمل الدورات اللاحقة الطب والجراحة والطب النفسي وجراحة العظام والرعاية الأولية.', '前期结合生物医学基础及早期临床接触，后期轮转涉及内科、外科、精神科、骨科及初级保健。'],
      entry: ['MAHSA says updated entry rules apply to intakes from 1 January 2027. Check the table for your own qualifications and intake rather than using an earlier year’s grades.', 'توضح ماهسا أن شروط القبول المحدّثة تسري على الدفعات اعتباراً من 1 يناير 2027. راجع جدول مؤهلك ودفعتك بدلاً من الاعتماد على درجات الأعوام السابقة.', '校方说明，自2027年1月1日起的入学批次适用更新后的条件。请按自身学历及入学批次查表，而非沿用往年的分数门槛。'],
      careers: ['Check the licensing and supervised training rules in the country where you intend to practise. A medical degree is not itself a licence to practise.', 'تحقّق من شروط الترخيص والتدريب تحت الإشراف في البلد الذي تنوي العمل فيه. لا تمنح الشهادة الطبية وحدها ترخيص المزاولة.', '请核实拟执业国家的注册及受监督培训要求。医学学位本身不等于执业许可。'],
    }
  },
  MEDIU: {
    'Bachelor of Computer Science (General / Computer Networking)': {
      sourceUrl: 'https://fcit.mediu.edu.my/programme-of-study/',
      overview: ['The faculty lists Computer Science (Hons) and Computer Science (Honours) in Computer Networking as separate degrees. Choose one before comparing tuition or applying.', 'تدرج الكلية علوم الحاسوب مع مرتبة الشرف وعلوم الحاسوب مع مرتبة الشرف في الشبكات كدرجتين منفصلتين. اختر إحداهما قبل مقارنة الرسوم أو التقديم.', '该学院将计算机科学荣誉学士与计算机网络方向的计算机科学荣誉学士列为独立学位。请先选定学位再比较学费或提交申请。'],
      duration: ['Computer Networking: 4 years full-time on campus', 'شبكات الحاسوب: أربع سنوات بدوام كامل في الحرم', '计算机网络方向：校内全日制4年'],
      curriculum: ['Compare the general degree’s algorithms and software development with the networking degree’s network design and cloud computing.', 'قارن الخوارزميات وتطوير البرمجيات في الدرجة العامة بتصميم الشبكات والحوسبة السحابية في درجة الشبكات.', '普通方向侧重算法与软件开发；网络方向可重点查看网络设计和云计算。'],
      entry: ['The faculty lists IELTS 5.0 as one English option for on-campus applicants. Check if your qualification route requires Additional Mathematics or a bridging mathematics subject.', 'تذكر الكلية آيلتس 5.0 ضمن خيارات إثبات اللغة للدراسة في الحرم. تحقّق مما إذا كان مسار مؤهلك يشترط الرياضيات الإضافية أو مقرراً استدراكياً.', '校内学习可用雅思5.0作为英语证明之一。请按学历途径确认是否需要附加数学或数学衔接课。'],
    }
  },
  OUM: {
    "Bachelor of Business Administration / HRM / Management (Fee for 9 Credits)": {
      sourceUrl: "https://fbm.oum.edu.my/programme/",
      overview: ["OUM lists Business Administration, Human Resource Management and Management as separate awards. The nine-credit figure in this catalogue row is not the full fee for any of the three degrees.","تدرج جامعة ماليزيا المفتوحة إدارة الأعمال وإدارة الموارد البشرية والإدارة كدرجات منفصلة. والمبلغ المدرج لتسع ساعات معتمدة ليس إجمالي رسوم أي من الدرجات الثلاث.","马来西亚开放大学分别开设工商管理、人力资源管理和管理学学位。目录中按9学分列出的金额不是任何一个学位的总费用。"],
      duration: ["Varies by award and study plan","تختلف بحسب الدرجة والخطة الدراسية","因学位及学习计划而异"],
      intake: ["Check the intake on the selected award page","تحقّق من دفعة الالتحاق في صفحة الدرجة المختارة","请在所选学位页面核实入学批次"],
      entry: ["Choose the exact award first. Ask OUM for the entry route, delivery and assessment arrangements for international students, and a full programme fee breakdown rather than a nine-credit estimate.","اختر الدرجة أولاً، ثم اطلب من الجامعة مسار القبول وطريقة التدريس والتقييم للطلبة الدوليين وبيان الرسوم الكاملة بدلاً من تقدير تسع ساعات.","请先选定学位，再向校方确认国际生入学、授课及考核安排，并索取全课程费用明细，而非9学分估价。"],
    },
  },
  UUM: {
    "Bachelor of Public Management with Honours": {
      sourceUrl: "https://www2.mqa.gov.my/Mqr/English/epapariptaAA.cfm?IDAkrKP=18327",
      overview: ["Malaysia’s qualifications register records UUM’s conventional Bachelor of Public Management with Honours at Sintok. The current 122-credit structure replaces the older 125-credit, four-year listing.","يسجّل سجل المؤهلات الماليزي بكالوريوس الإدارة العامة مع مرتبة الشرف في جامعة أوتارا بسينتوك بنمط تقليدي. والخطة الحالية من 122 ساعة تحلّ محل الخطة القديمة من 125 ساعة وأربع سنوات.","马来西亚资格名册列明北方大学新笃校区的常规公共管理荣誉学士。现行122学分结构取代旧版四年、125学分计划。"],
      duration: ["3 years (6 regular semesters and 1 short semester)","ثلاث سنوات (ستة فصول عادية وفصل قصير)","3年（6个常规学期及1个短学期）"],
      mode: ["Full-time, conventional delivery","دوام كامل بنمط تقليدي","全日制常规授课"],
      entry: ["The accreditation record confirms the registered study structure, not international admission grades. If you found a separate distance-learning listing, ask UUM which registration and requirements apply to your offer.","يؤكد سجل الاعتماد هيكل الدراسة ولا يحدد درجات القبول الدولي. إذا وجدت إدراجاً مستقلاً للتعلّم عن بُعد، فتحقّق من الجامعة من التسجيل والشروط التي تنطبق على عرضك.","认证名册确认修读结构，不列国际生录取成绩。如另看到远程学习版本，请向校方确认录取通知对应的注册及申请要求。"],
    },
    "Bachelor of Business Administration (Logistics & Transportation) with Honours": {
      sourceUrl: "https://www2.mqa.gov.my/Mqr/English/epapariptaAA.cfm?IDAkrKP=19838",
      overview: ["Malaysia’s qualifications register lists the current award as Bachelor in Logistics and Transportation Management with Honours from semester 1 of 2026/2027. The finder retains its previous BBA title.","يسجّل سجل المؤهلات الماليزي الاسم الحالي «بكالوريوس إدارة الخدمات اللوجستية والنقل مع مرتبة الشرف» اعتباراً من الفصل الأول 2026/2027. ويعرض دليل البحث الاسم السابق.","马来西亚资格名册显示，自2026/2027学年第1学期起，现行学位名称为物流与运输管理荣誉学士；课程目录保留旧BBA名称。"],
      duration: ["4 years (8 semesters)","أربع سنوات (ثمانية فصول دراسية)","4年（8学期）"],
      mode: ["Full-time, conventional delivery","دوام كامل بنمط تقليدي","全日制常规授课"],
      curriculum: ["The accredited award has 138 credits. Use the current name when matching an offer letter or asking UUM for the latest module list.","يتضمن المؤهل المعتمد 138 ساعة معتمدة. استخدم الاسم الحالي عند مراجعة خطاب القبول أو طلب قائمة المقررات من الجامعة.","该认证学位为138学分。核对录取通知或向校方索取最新课程清单时，请使用当前学位名称。"],
      entry: ["The accreditation record confirms the award structure, not international entry grades. Ask UUM admissions for the education and English thresholds for your qualification.","يؤكّد سجل الاعتماد هيكل المؤهل وليس درجات القبول الدولي. راجع جامعة أوتارا لمعرفة شروط المؤهل والإنجليزية لمسارك.","认证名册确认学位结构，不代表国际生录取分数。请向北方大学招生处核实所持学历及英语标准。"],
    },
  },
  IIUM: {
    "Master in Halal Industry Science (MSHIS)": {
      sourceUrl: "https://www2.mqa.gov.my/Mqr/English/epapariptaAA.cfm?IDAkrKP=18014",
      overview: ["The Malaysian Qualifications Register lists IIUM’s Master in Halal Industry Science as an accredited master’s. Its previous title was Master of Science (Halal Industry Science).","يُدرج سجل المؤهلات الماليزي ماجستير علوم صناعة الحلال في الجامعة الإسلامية العالمية كدرجة ماجستير معتمدة. وكان اسمها السابق ماجستير العلوم (علوم صناعة الحلال).","马来西亚资格名册将国际伊斯兰大学清真产业科学硕士列为认证学位，旧称理学硕士（清真产业科学）。"],
      duration: ["Registered range: 1–3 years full-time; 2–6 years part-time","المدة المسجّلة: سنة إلى ثلاث بدوام كامل، وسنتان إلى ست بدوام جزئي","名册所列学制：全日制1至3年，非全日制2至6年"],
      mode: ["Conventional delivery; confirm your eligible study mode with IIUM","تدريس تقليدي؛ تحقّق مع الجامعة من نمط الدراسة المتاح لك","常规授课；请向校方确认可申请的修读形式"],
      intake: ["Check the current intake with IIUM","تحقّق من موعد الالتحاق الحالي لدى الجامعة","请向校方确认当前入学批次"],
      entry: ["When comparing this with IIUM’s Halal Industry Management programme, use the exact award name. Ask INHART which research and admission requirements apply and whether your preferred mode is open to international students.","عند مقارنته بماجستير إدارة صناعة الحلال، استخدم اسم الدرجة الدقيق. اسأل معهد أبحاث الحلال عن شروط البحث والقبول وإتاحة نمط الدراسة المختار للطلبة الدوليين.","与校方清真产业管理项目比较时，请核对准确学位名称。向清真研究学院确认研究及入学要求，以及拟选修读形式是否向国际生开放。"],
    },
    "Master Degree - ISTAC (Research / Mixed Mode)": {
      sourceUrl: "https://conference.iium.edu.my/icritc2024/wp-content/uploads/2024/04/ICRTC-24-Programme-Book-ISTAC.pdf#page=102",
      overview: ["IIUM’s ISTAC lists two MA routes in Islamic Thought and Civilisation: research and mixed mode. This listing is a comparison point, not a single award with one fee or duration.","يعرض معهد الفكر والحضارة الإسلامية في الجامعة الإسلامية العالمية مسارين للماجستير: البحث والمسار المختلط. هذا الإدراج للمقارنة وليس درجة واحدة برسوم ومدة موحّدتين.","马来西亚国际伊斯兰大学ISTAC曾列出伊斯兰思想与文明硕士的研究型和混合型。此目录条目用于比较，并非统一学费和学制的单一方向。"],
      mode: ["Research or mixed mode; verify current availability","بحثي أو مختلط؛ تحقّق من التوفّر الحالي","研究型或混合型；请核实当前是否开设"],
      entry: ["Choose a route before applying. Check current availability, whether a proposal is required, supervisor fit and the fee schedule with ISTAC; the linked institute publication describes the two routes, not current admission rules.","اختر المسار أولاً، ثم اسأل المعهد عن توفّره ومقترح البحث والمشرف وجدول الرسوم. مرجع المعهد يوضح المسارين ولا يثبت شروط القبول الحالية.","申请前先选方向，并向学院核实是否招生、研究计划、导师及收费。所附学院资料说明两种方向，并非当前招生细则。"],
      duration: ["Varies by route: check with ISTAC","تختلف بحسب المسار؛ استفسر من المعهد","因方向而异，请向ISTAC核实"],
      intake: ["Varies by route: check with ISTAC","تختلف بحسب المسار؛ استفسر من المعهد","因方向而异，请向ISTAC核实"],
    },
    "Bachelor Degree in Environmental Design (KAED)": {
      sourceUrl: "https://academy.iium.edu.my/open-channel-programme/",
      overview: ["KAED is IIUM’s built-environment faculty, not one degree called Environmental Design. The university lists distinct paths such as Landscape Architecture and Quantity Surveying.","كلية العمارة والتصميم البيئي في الجامعة الإسلامية العالمية ليست درجة واحدة باسم التصميم البيئي؛ فالجامعة تعرض تخصصات منفصلة مثل هندسة المناظر الطبيعية وحصر الكميات.","KAED是国际伊斯兰大学的建筑与环境设计学院，并非单一的环境设计学位。校方分别列出景观建筑、工料测量等方向。"],
      curriculum: ["Start by choosing the exact award. Landscape Architecture and Quantity Surveying are separate programmes and should not be compared using one shared study plan or price.","حدّد اسم الدرجة أولاً. هندسة المناظر الطبيعية وحصر الكميات برنامجان منفصلان ولا ينبغي مقارنتهما على أساس خطة أو رسوم واحدة.","请先确定具体学位。景观建筑与工料测量是不同专业，不宜套用同一课程计划或费用。"],
      entry: ["The linked Open Channel directory is one admissions route. Ask IIUM which route and current requirements apply to your nationality and selected degree.","دليل القبول المفتوح المرتبط يمثل أحد مسارات التقديم. اسأل الجامعة عن المسار والشروط الحالية المناسبة لجنسيتك والدرجة المختارة.","附链接为开放招生渠道之一。请向校方核实适用于你国籍及所选学位的申请渠道与最新条件。"],
      duration: ["Varies by award: use the official programme page","تختلف بحسب الدرجة؛ راجع صفحة البرنامج الرسمي","因学位而异，请查看各项目官网"],
      mode: ["Varies by award: use the official programme page","تختلف بحسب الدرجة؛ راجع صفحة البرنامج الرسمي","因学位而异，请查看各项目官网"],
      intake: ["Varies by award: use the official programme page","تختلف بحسب الدرجة؛ راجع صفحة البرنامج الرسمي","因学位而异，请查看各项目官网"],
    },
  },
  MSU: {
    "Bachelor in Biomedical Science (Honours)": {
      sourceUrl: "https://www.msu.edu.my/faculty-health-life-sciences/bachelor-biomedical-science.php",
      overview: ["MSU’s four-year Biomedical Science degree combines biological and medical sciences with practical laboratory training and research.","يجمع بكالوريوس العلوم الطبية الحيوية بجامعة الإدارة والعلوم بين العلوم البيولوجية والطبية والتدريب المخبري والبحث على مدى أربع سنوات.","管理与科学大学四年制生物医学科学学位结合生物与医学、实验室实训和研究。"],
      duration: ["4 years","أربع سنوات","4年"],
      curriculum: ["MSU lists a placement at the end of the programme. Possible settings include diagnostic laboratories, hospitals and research centres; confirm the placement arrangements before enrolling.","تذكر الجامعة تدريباً مهنياً في نهاية البرنامج، وقد يكون في مختبر تشخيص أو مستشفى أو مركز أبحاث. تحقّق من ترتيبات التدريب قبل التسجيل.","校方列明课程末期设实习，场所可包括诊断实验室、医院及研究中心。注册前请核实实习安排。"],
      entry: ["MSU lists a minimum CGPA of 2.00 for its matriculation or foundation route, with subject conditions. Check your particular science subjects and English-language evidence with admissions.","تذكر الجامعة معدلاً لا يقل عن 2.00 لمسار السنة التأسيسية أو ما قبل الجامعة، مع شروط للمواد. راجع القبول بشأن درجات العلوم وإثبات اللغة المناسبين لمؤهلك.","预科或大学预科路径列最低CGPA 2.00，并有科目条件。请向招生处核实个人理科成绩及英语证明。"],
    },
    "Foundation in Engineering and Technology": {
      sourceUrl: "https://www.msu.edu.my/faculty-information-sciences-engineering/foundation-engineering-technology.php",
      overview: ["MSU’s engineering and technology foundation is a pre-university route built around engineering fundamentals, mathematics and problem solving.","يمهّد البرنامج التأسيسي للهندسة والتقنية في جامعة الإدارة والعلوم للدراسة الجامعية عبر أساسيات الهندسة والرياضيات وحل المشكلات.","马来西亚管理与科学大学工程与技术预科以工程基础、数学与问题解决为核心。"],
      duration: ["1 year","سنة واحدة","1年"],
      curriculum: ["The programme is organised into three semesters and includes programming in the third.","يتألف البرنامج من ثلاثة فصول ويشمل البرمجة في الفصل الثالث.","课程分为3学期，第3学期包含编程。"],
      entry: ["MSU lists five O-level subjects at C or above. Its engineering-specific SPM or equivalent route calls for five credits including mathematics and physics; check subject equivalency before applying.","تذكر الجامعة خمس مواد في O-Level بتقدير C فأعلى. ويشترط مسار SPM أو ما يعادله للهندسة خمسة تقديرات معتمدة تشمل الرياضيات والفيزياء؛ تحقّق من معادلة المواد.","O-Level路径列为5科C或以上；工程类SPM或同等学历路径要求5科优等，包括数学和物理。申请前请核对科目对等性。"],
    },
    "Master in Business Administration (MBA) (Coursework)": {
      sourceUrl: "https://www.msu.edu.my/graduate-school-management/master-business-administration.php",
      overview: ["The MSU MBA develops general management skills around strategy, entrepreneurship and leadership.","يطوّر ماجستير إدارة الأعمال بجامعة الإدارة والعلوم مهارات الإدارة العامة عبر الاستراتيجية وريادة الأعمال والقيادة.","马来西亚管理与科学大学MBA围绕战略、创业与领导力培养综合管理能力。"],
      duration: ["1½–5 years, published range","من سنة ونصف إلى خمس سنوات بحسب المدة المنشورة","校方公布学制范围为1.5至5年"],
      curriculum: ["Compare this coursework route if you want structured study in strategy and management decision-making rather than a research-only degree.","قارن هذا المسار بالمقررات إذا كنت تريد دراسة منظّمة للاستراتيجية واتخاذ القرارات الإدارية بدلاً من درجة بحثية بحتة.","如希望系统学习战略及管理决策，而非纯研究学位，可考虑该授课型方向。"],
      entry: ["MSU lists a relevant bachelor’s with CGPA 2.50. Some applicants from 2.00 may qualify through assessment, experience or prerequisites, depending on the degree background.","تذكر الجامعة بكالوريوس ذا صلة بمعدل 2.50. قد يُنظر في بعض الطلبات من معدل 2.00 عبر تقييم أو خبرة أو مقررات تمهيدية، حسب خلفية المؤهل.","相关本科通常要求CGPA 2.50；部分CGPA 2.00起的申请者可视本科背景通过评估、经验或先修课申请。"],
    },
  },
  UPSI: {
    "Diploma in Music": {
      sourceUrl: "https://kemasukan.upsi.edu.my/wp-content/uploads/2025/06/Syarat-Kemasukan.pdf#page=10",
      overview: ["UPSI’s Diploma in Music combines musicianship, performance and music production. It is a different award from the Bachelor of Education (Music).", "يجمع دبلوم الموسيقى في UPSI بين المهارات الموسيقية والأداء والإنتاج. وهو مؤهل مختلف عن بكالوريوس التربية في الموسيقى.", "UPSI的音乐文凭结合音乐素养、表演和音乐制作，与音乐教育学士是不同的资格。"],
      mode: ["Full-time according to the Malaysian Qualifications Register", "دوام كامل بحسب سجل المؤهلات الماليزي", "马来西亚资格名录列为全日制"],
      duration: ["UPSI’s faculty profile lists 2.5 years; the qualifications register lists 3 years. Confirm the timetable for your intake.", "يذكر دليل الكلية في UPSI سنتين ونصف، بينما يذكر سجل المؤهلات ثلاث سنوات. تحقّق من مدة دفعتك قبل التقديم.", "UPSI学院简介列为2.5年，资格名录列为3年。申请前请向校方核实当期学制。"],
      curriculum: ["UPSI’s published study guide includes music theory, ensemble or choir, songwriting and digital audio production. Its 2025 industrial training guide lists a 12-week placement for the music diploma.", "يشمل دليل الدراسة في UPSI نظرية الموسيقى والعزف الجماعي أو الغناء الجماعي وتأليف الأغاني والإنتاج الصوتي الرقمي. ويذكر دليل التدريب لعام 2025 تدريباً عملياً مدته 12 أسبوعاً.", "UPSI学习指南涵盖乐理、合奏或合唱、歌曲创作和数字音频制作。该校2025年实习指南列出十二周的实习。"],
      entry: ["UPSI’s admissions guide asks for an English self-introduction, two contrasting performance pieces and one unaccompanied song, plus a faculty interview. Confirm the submission format and academic eligibility for your intake.", "يطلب دليل القبول في UPSI تعريفاً بالنفس بالإنجليزية، وأداء مقطوعتين متباينتين وأغنية بلا مصاحبة، إلى جانب مقابلة الكلية. تحقّق من صيغة الإرسال وشروط القبول لدفعتك.", "UPSI招生指南要求英文自我介绍、两首风格有对比的演奏或演唱作品、一首无伴奏歌曲，以及学院面试。请核实当期提交方式和学术资格。"],
    },
    "Doctor of Education (EdD)": {
      sourceUrl: "https://ips.upsi.edu.my/programmes-offered/doctor-of-education/",
      overview: ["UPSI’s EdD focuses on leadership and educational policy, with an emphasis on decision-making in education organisations.","يركّز دكتور التربية في جامعة السلطان إدريس على القيادة والسياسة التعليمية واتخاذ القرارات في المؤسسات التعليمية.","苏丹依德理斯教育大学的教育博士聚焦教育领导力、政策与机构决策。"],
      duration: ["6–10 semesters for international students","من ستة إلى عشرة فصول للطلبة الدوليين","国际生为6至10学期"],
      mode: ["Full-time for international students","دوام كامل للطلبة الدوليين","国际生全日制"],
      entry: ["The EdD page lists no part-time route for international applicants. Ask the graduate institute to confirm how your master’s qualification and proposed area fit the EdD route.","لا تذكر صفحة البرنامج مساراً جزئياً للمتقدمين الدوليين. راجع معهد الدراسات العليا للتحقّق من ملاءمة مؤهل الماجستير وموضوعك المقترح.","项目页面未列国际生非全日制途径。请向研究生院确认硕士学历与拟研究方向是否符合本教育博士。"],
    },
  },
  UniKL: {
    'Bachelor of Electrical Engineering Technology (Sustainable Energy) with Honours': {
      sourceUrl: 'https://www.unikl.edu.my/programme/bachelor-of-electrical-engineering-technology-sustainable-energy-with-honours/',
      overview: ['At UniKL British Malaysian Institute in Gombak, this degree focuses on renewable electricity. UniKL publishes international tuition of RM12,350 per semester and RM98,800 total, excluding visa processing and applicable tax. The finder reference is not the total.', 'تُدرّس هذه الدرجة في المعهد البريطاني الماليزي التابع لجامعة UniKL في غومباك وتركّز على الكهرباء المتجددة. تنشر الجامعة رسوماً دولية قدرها 12,350 رينغيت للفصل و98,800 رينغيت إجمالاً، دون رسوم معالجة التأشيرة والضريبة المطبقة. رقم الدليل ليس الإجمالي.', '该学位由UniKL鹅唛的英马学院开设，侧重可再生电力。校方公布国际生学费为每学期12,350马币、全程98,800马币，不含签证办理及适用税费。目录参考价并非总额。'],
      duration: ['4 years', 'أربع سنوات', '4年'],
      mode: fullTime,
      intake: ['January and September per the programme page; verify current dates', 'يناير وسبتمبر وفق صفحة البرنامج؛ تحقّق من التواريخ الحالية', '课程页列出1月及9月；请核实当期日期'],
      curriculum: ['The degree covers solar and wind energy applications and electrical systems, with a final-year project and industrial training.', 'تتناول الدرجة تطبيقات الطاقة الشمسية وطاقة الرياح والأنظمة الكهربائية، وتشمل مشروع التخرج والتدريب الصناعي.', '课程涵盖太阳能、风能应用及电气系统，并设有毕业项目和行业实习。'],
      entry: ['Use UniKL’s separate international entry link to check whether your qualification meets the requirements. Ask for a written total including visa costs and tax.', 'راجع رابط القبول الدولي المنفصل للتحقّق من مطابقة مؤهلك للشروط. واطلب إجمالياً مكتوباً يشمل تكاليف التأشيرة والضريبة.', '请通过校方国际生要求链接核实学历资格，并索取含签证费用及税费的书面总价。'],
    },
    "Bachelor of Multimedia Technology (Hons) in Computer Animation": {
      sourceUrl: "https://www.unikl.edu.my/programme/bachelor-of-multimedia-technology-hons-in-computer-animation/",
      overview: ["UniKL’s animation degree combines production technique and creative work. UniKL lists RM13,000 per semester for international students, excluding visa processing.","يجمع برنامج الرسوم المتحركة في جامعة كوالالمبور بين تقنيات الإنتاج والعمل الإبداعي. وتذكر الجامعة رسوماً قدرها 13,000 رينغيت لكل فصل للطلبة الدوليين، باستثناء معالجة التأشيرة.","吉隆坡大学该动画学位结合制作技术与创作。校方列示国际生每学期学费13,000马币，不含签证办理费。"],
      duration: ["9 semesters in the published study plan","تسعة فصول وفق الخطة المنشورة","公布的学习计划为9学期"],
      curriculum: ["The final-year project is split across semesters seven and eight, followed by industrial training in semester nine.","يمتد مشروع التخرج على الفصلين السابع والثامن، ويليه تدريب صناعي في الفصل التاسع.","毕业项目分布在第7和第8学期，第9学期为行业实习。"],
      entry: ["Among its routes, UniKL lists a relevant qualification or foundation at CGPA 2.00 and IELTS 5.0 or equivalent for international students. Check how the university assesses your qualification.","تشمل المسارات المنشورة مؤهلاً مناسباً أو برنامجاً تأسيسياً بمعدل 2.00، وآيلتس 5.0 أو ما يعادله للطلبة الدوليين. تحقّق من كيفية تقييم مؤهلك.","校方列出的途径包括CGPA 2.00的相关学历或预科；国际生英语要求为雅思5.0或同等成绩。请按所持学历核对。"],
    },
  },
  UM: {
    "Master of Accounting / Marketing / Management": {
      sourceUrl: "https://fpe.um.edu.my/umbs-programmes",
      overview: ["UM lists Master of Accounting, Master of Marketing and Master of Management as three separate awards. Choose one before comparing requirements, duration or fees.","تدرج جامعة مالايا ماجستير المحاسبة والتسويق والإدارة كدرجات منفصلة. حدّد الدرجة قبل مقارنة الشروط والمدة والرسوم.","马来亚大学分别开设会计、市场营销与管理硕士。请先选定学位，再比较申请条件、学制和费用。"],
      curriculum: ["Compare reporting and accountability in Accounting, marketing decision-making in Marketing, and general business decision-making in Management. The faculty directory links the individual awards.","قارن بين التقارير والمساءلة في المحاسبة، والقرارات التسويقية في التسويق، والقرارات الإدارية العامة في الإدارة. يربط دليل الكلية بكل درجة على حدة.","可按侧重点比较：会计的报告与问责、市场营销的营销决策，以及管理的综合商业决策。学院目录链接各独立学位。"],
      entry: ["Use the individual programme page to check academic eligibility and English requirements. Do not use the catalogue’s combined tuition reference as a quote for any one of these awards.","تحقّق من أهلية القبول ومتطلبات الإنجليزية في صفحة الدرجة المختارة. لا تستخدم الرسوم المرجعية المجمّعة في الدليل بوصفها عرض سعر لأي درجة.","请到所选项目页面核对学术及英语条件。目录的合并学费参考不应视为任一学位的报价。"],
      duration: ["Varies by award: use the official programme page","تختلف بحسب الدرجة؛ راجع صفحة البرنامج الرسمي","因学位而异，请查看各项目官网"],
      mode: ["Varies by award: use the official programme page","تختلف بحسب الدرجة؛ راجع صفحة البرنامج الرسمي","因学位而异，请查看各项目官网"],
      intake: ["Varies by award: use the official programme page","تختلف بحسب الدرجة؛ راجع صفحة البرنامج الرسمي","因学位而异，请查看各项目官网"],
    },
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
    "PhD by Research (Science & Tech Cluster)": {
      sourceUrl: "https://sgs.upm.edu.my/upload/dokumen/20260408095929Postgraduate_Student_Handbook_2026_-_with_cover_compressed.pdf#page=15",
      overview: ["This catalogue page groups research fields, not one science and technology doctorate with a shared syllabus. Use UPM’s graduate handbook to choose the field and faculty that match your project.","يجمع هذا الإدراج مجالات بحثية، وليس دكتوراه واحدة في العلوم والتقنية بخطة مشتركة. استخدم دليل الدراسات العليا بجامعة بوترا لاختيار المجال والكلية المناسبين لمشروعك.","此目录条目汇集多个研究领域，并非采用统一课程计划的单一理工博士。请依据博特拉大学研究生手册选择与课题相符的领域和院系。"],
      mode: ["Research doctorate","دكتوراه بحثية","研究型博士"],
      duration: ["Check the candidature period for your faculty and mode","تحقّق من مدة القيد بحسب الكلية ونمط الدراسة","请按院系及修读形式核实修业年限"],
      entry: ["For a useful first enquiry, share your proposed research question, prior degrees and relevant research experience. Ask the faculty which field, supervisor, facilities and current intake fit the project.","للاستفسار الأول، شارك سؤال البحث المقترح ودرجاتك السابقة وخبرتك البحثية. اسأل الكلية عن المجال والمشرف والمرافق والدفعة الأنسب لمشروعك.","初次咨询时可提供拟研究问题、既往学位及研究经历，并向院系核实适合课题的研究领域、导师、设施和当期入学安排。"],
    },
    "Master of Clinical Psychology": {
      sourceUrl: "https://medic.upm.edu.my/upload/dokumen/20240130150949MoCP_UPM_Brochure_2024_240126_104412.pdf",
      overview: ["UPM’s 48-credit professional master’s combines coursework, clinical placements and research.","يجمع ماجستير علم النفس السريري المهني في جامعة بوترا بين المقررات والتدريب السريري والبحث ضمن 48 ساعة معتمدة.","博特拉大学该专业硕士共48学分，结合授课、临床实习与研究。"],
      duration: ["2 years (4 semesters)","سنتان (أربعة فصول دراسية)","2年（4学期）"],
      curriculum: ["Clinical assessment and intervention are taught alongside supervised practice and a research project.","يدرس الطلبة التقييم والتدخل السريري إلى جانب التدريب تحت الإشراف ومشروع بحثي.","课程包括临床评估与干预、督导实习及研究项目。"],
      entry: ["The 2024 faculty brochure lists a psychology bachelor’s with CGPA 2.75 as one route and IELTS 6.0 for overseas applicants. Check the current intake notice for interviews and any revised requirements.","يذكر دليل الكلية لعام 2024 أن بكالوريوس علم النفس بمعدل 2.75 أحد مسارات القبول، وأن آيلتس 6.0 مطلوب للمتقدمين من الخارج وفق هذا الدليل. راجع إعلان الدفعة الحالية للمقابلة وأي تحديث للشروط.","学院2024年简章列出心理学本科CGPA 2.75的申请路径，并列海外申请者雅思6.0。面试及更新要求以当期招生公告为准。"],
    },
    "Bachelor of Science in Agribusiness with Honours": {
      sourceUrl: "https://akademik.upm.edu.my/upload/dokumen/20241007151242Fakulti_Pertanian_2024-2025.pdf#page=35",
      overview: ["UPM’s Faculty of Agriculture lists Agribusiness as a separate degree from Agricultural Science and Aquaculture.","تدرج كلية الزراعة في جامعة بوترا الأعمال الزراعية كتخصص مستقل عن العلوم الزراعية والاستزراع المائي.","博特拉大学农业学院将农业商业列为独立学位，与农业科学和水产养殖不同。"],
      duration: ["8 semesters in the faculty study plan","ثمانية فصول بحسب خطة الكلية","学院学习计划为8学期"],
      curriculum: ["Use the Agribusiness study plan when comparing routes; this is the farm and food-sector business pathway, not the general Agricultural Science degree.","ارجع إلى خطة الأعمال الزراعية عند مقارنة المسارات؛ فهذا تخصص الأعمال في قطاعَي الزراعة والأغذية وليس درجة العلوم الزراعية العامة.","比较方向时请查看农业商业学习计划；这是面向农业及食品行业的商业方向，并非通用农业科学学位。"],
    },
    "PhD Industry (Medical / Science & Tech / Social Science)": {
      sourceUrl: "https://sgs.upm.edu.my/programme_of_study/programme_by_industry/phd_by_industry-2862",
      overview: ["UPM’s PhD by Industry is a work-based research route, not a single taught award covering all fields in this listing.","دكتوراه الصناعة في جامعة بوترا مسار بحثي مرتبط بمكان العمل، وليست درجة واحدة بالمقررات تشمل جميع المجالات المدرجة.","博特拉大学产业博士是在工作场所开展研究的方向，并非覆盖目录中所有领域的单一授课学位。"],
      mode: ["Workplace-based research with university and industry supervision","بحث في مكان العمل بإشراف جامعي وصناعي","在工作场所研究，由大学与行业共同指导"],
      curriculum: ["The proposed project is conducted in industry. UPM still requires programme milestones including progress reports, a comprehensive examination and a thesis.","يُجرى المشروع المقترح في جهة العمل، مع استمرار متطلبات الجامعة مثل تقارير التقدّم والامتحان الشامل والأطروحة.","项目在行业单位进行，但仍须完成校方规定的进度报告、综合考试和论文等环节。"],
      entry: ["Start by identifying a UPM supervisor and a workplace supervisor who fit your proposed project. Check employer support and faculty-specific admission requirements before applying.","ابدأ بتحديد مشرف من الجامعة وآخر من جهة العمل يناسبان مشروعك. تحقّق من دعم جهة العمل وشروط الكلية قبل التقديم.","先为拟议项目确定匹配的校内导师和工作单位导师，再核实雇主支持及院系入学条件。"],
      intake: ["Confirm with UPM for the selected research field","تحقّق من الجامعة بحسب مجال البحث المختار","请按拟选研究领域向校方核实"],
    },
    "Bachelor of Computer and Communication System Engineering with Honours": {
      sourceUrl: "https://eng.upm.edu.my/upload/dokumen/20241018043927KKK_BI_Bachelor_of_Computer_and_Communication_Systems_Engineering_with_Honours.pdf#page=1",
      overview: ["UPM’s Computer and Communication Systems Engineering programme is a 136-credit engineering degree, not a general computer science course.","برنامج هندسة أنظمة الحاسوب والاتصالات في جامعة بوترا درجة هندسية من 136 ساعة معتمدة، وليس برنامج علوم حاسوب عاماً.","博特拉大学计算机与通信系统工程为136学分的工程学位，并非通用计算机科学课程。"],
      duration: ["4 years (8 semesters)","أربع سنوات (ثمانية فصول دراسية)","4年（8学期）"],
      curriculum: ["Its focus is engineering problem-solving and the design and development of computing and communication systems.","يركّز البرنامج على حل المشكلات الهندسية وتصميم أنظمة الحاسوب والاتصالات وتطويرها.","课程侧重工程问题解决，以及计算与通信系统的设计和开发。"],
      entry: ["Use programme code UP6523002 when checking entry. The faculty brochure lists separate qualification routes; ask UPM how it assesses your international maths and science results.","استخدم رمز البرنامج UP6523002 عند مراجعة القبول. يورد دليل الكلية مسارات مستقلة للمؤهلات؛ اسأل الجامعة عن معادلة نتائج الرياضيات والعلوم الدولية.","核对入学条件时请使用课程编号UP6523002。学院简章分列不同学历路径，请向校方确认国际数学和理科成绩如何评估。"],
    },
    "Bachelor of Aerospace Engineering with Honours": {
      sourceUrl: "https://eng.upm.edu.my/upload/dokumen/20241017222513KAA_BI_Bachelor_of_Aerospace_Engineering_with_Honours.pdf#page=1",
      overview: ["UPM identifies its aerospace engineering award as UP6525001, with a dedicated eight-semester study route.","تعرّف جامعة بوترا بكالوريوس هندسة الطيران والفضاء بالرمز UP6525001، وله مسار دراسي من ثمانية فصول.","博特拉大学航空航天工程学位编号UP6525001，设有独立的8学期学习路径。"],
      duration: ["8 semesters","ثمانية فصول دراسية","8学期"],
      curriculum: ["The faculty introduces aeronautical and astronautical engineering, including aerodynamics, aerospace materials and structures.","تقدّم الكلية أساسيات هندسة الطيران والفضاء، بما فيها الديناميكا الهوائية والمواد والهياكل الجوية والفضائية.","学院课程介绍航空与航天工程，包括空气动力学、航空航天材料与结构。"],
      entry: ["The programme brochure separates STPM, foundation and relevant diploma pathways. International students should verify how prior mathematics and science study will be assessed.","يفصل دليل البرنامج بين مسارات STPM والتأسيسي والدبلوم ذي الصلة. على الطلبة الدوليين التحقّق من كيفية تقييم دراستهم السابقة في الرياضيات والعلوم.","简章分列STPM、预科及相关文凭路径；国际申请者应确认既往数学与理科学习如何评估。"],
    },
    "Bachelor of Human Development Science with Information Technology (Honours)": {
      sourceUrl: "https://eco1.upm.edu.my/upload/dokumen/20251104110413BUKU_PANDUAN_PROGRAM_Fakulti_Ekologi_Manusia_2025-2026.pdf#page=32",
      overview: ["UPM’s Faculty of Human Ecology lists this as the information technology route in Human Development Science, separate from its management route.","تدرج كلية البيئة البشرية في جامعة بوترا هذا البرنامج باعتباره مسار تقنية المعلومات ضمن علوم التنمية البشرية، وهو منفصل عن مسار الإدارة.","博特拉大学人类生态学院将此列为人类发展科学的信息技术方向，与管理方向不同。"],
      duration: ["4 years (8 semesters) in the 2025/2026 handbook","أربع سنوات (ثمانية فصول) بحسب دليل 2025/2026","2025/2026年手册列为4年（8学期）"],
      curriculum: ["The 2025/2026 faculty guide sets out 126 credits and a dedicated study plan joining human development with information technology. Compare that plan with pure computing degrees if your goal is a technical career.","يحدد دليل الكلية لعام 2025/2026 مجموع 126 ساعة وخطة مستقلة تجمع التنمية البشرية وتقنية المعلومات. قارنها بمسارات الحوسبة البحتة إذا كان هدفك مهنة تقنية.","2025/2026年学院手册列有126学分，设结合人类发展与信息技术的独立学习计划。如目标是技术岗位，可与纯计算机学位比较。"],
    },
    'Foundation Studies for Agricultural Science': {
      sourceUrl: 'https://asasi.upm.edu.my/akademik/program_pengajian/asasi_sains_pertanian_kemasukan_antarabangsa-2380',
      overview: ['UPM identifies P00053 as the agricultural science foundation for international applicants preparing for a bachelor’s degree.', 'تخصّص جامعة بوترا الرمز P00053 لمسار التأسيس في العلوم الزراعية للطلبة الدوليين استعداداً للدراسة الجامعية.', '博特拉大学以P00053标识面向国际申请人的农业科学预科，帮助学生为本科学习做准备。'],
      duration: oneYearTwoSemesters,
      curriculum: ['The foundation combines agriculture with biology, chemistry, physics and mathematics. It also includes English and introductory information technology.', 'يجمع المسار الزراعة والأحياء والكيمياء والفيزياء والرياضيات، ويشمل أيضاً الإنجليزية ومبادئ تقنية المعلومات.', '预科内容包括农业、生物、化学、物理和数学，并设有英语和信息技术基础。'],
      careers: ['The programme prepares students for degree study at UPM. Confirm the eligible bachelor’s programme and progression grades for your intake.', 'يهيئ المسار للدراسة الجامعية في جامعة بوترا. تحقق من برامج البكالوريوس المتاحة وشروط الانتقال لدفعتك.', '本预科帮助学生衔接博特拉大学学位课程，请核实当期可衔接的本科专业及成绩条件。']
    }
  },
  APU: {
    "Foundation in Computing (100% Online)": {
      sourceUrl: "https://new.apu.edu.my/node/250",
      overview: ["APU’s Foundation in Computing (ODL) is the online route, distinct from its campus foundation.","هذا المسار التأسيسي في الحوسبة بجامعة آسيا والمحيط الهادئ يُقدّم عن بُعد ويختلف عن المسار الحضوري.","亚太科技大学的计算机预科ODL为线上方向，不同于校内预科。"],
      duration: ["1 year","سنة واحدة","1年"],
      mode: ["100% online (ODL)","عبر الإنترنت بالكامل","全线上远程学习（ODL）"],
      curriculum: ["Early modules cover IT and communication; later semesters introduce programming, multimedia and further mathematics.","تغطي المقررات الأولى تقنية المعلومات والتواصل، ثم تأتي البرمجة والوسائط المتعددة والرياضيات المتقدمة.","前期学习信息技术与沟通，随后学习编程、多媒体及进阶数学。"],
      entry: ["APU lists five IGCSE or O-level credits including mathematics on that route, and IELTS 4.0 as one English-language option for international applicants.","تذكر الجامعة خمسة تقديرات معتمدة في IGCSE أو O-Level، بما فيها الرياضيات، وآيلتس 4.0 كأحد خيارات إثبات اللغة للمتقدمين الدوليين.","IGCSE或O-Level路径要求5科达到C或以上，包括数学；国际申请者可用雅思4.0作为英语证明之一。"],
    },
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
    "Executive Master of Business Administration (ODL)": {
      sourceUrl: "https://www.mmu.edu.my/programmes-by-faculty-all/programmes-by-faculty-odl/emba/",
      overview: ["This is MMU’s Executive MBA through open and distance learning. Compare it with the campus route if you need a study pattern that fits work commitments.","هذا هو ماجستير إدارة الأعمال التنفيذي بنظام التعليم المفتوح وعن بُعد في جامعة الوسائط المتعددة. قارنه بالمسار الحضوري إذا أردت نمطاً يلائم التزامات العمل.","这是多媒体大学的开放与远程学习行政工商管理硕士。如需兼顾工作，请与校内授课方向比较。"],
      duration: ["Candidature: 1–3 years full-time or 2–5 years part-time","مدة القيد: من سنة إلى ثلاث بدوام كامل أو من سنتين إلى خمس بدوام جزئي","修业期：全日制1至3年，非全日制2至5年"],
      mode: ["Open and distance learning","تعليم مفتوح وعن بُعد","开放与远程学习"],
      curriculum: ["The programme includes core business subjects, electives and a final project. Check assessment scheduling and the expected weekly workload before choosing full- or part-time study.","يتضمن البرنامج مقررات أعمال أساسية واختيارية ومشروعاً نهائياً. تحقّق من مواعيد التقييم والعبء الأسبوعي قبل اختيار الدوام الكامل أو الجزئي.","课程包括核心商科科目、选修课与结业项目。选择全日制或非全日制前，请核实考核安排和每周学习量。"],
      entry: ["MMU lists a relevant bachelor’s with CGPA 2.50 as a standard route and IELTS 6.0 or equivalent. Other routes may require internal assessment, relevant experience or prerequisite courses.","تذكر الجامعة بكالوريوس ذا صلة بمعدل 2.50 كمسار اعتيادي وآيلتس 6.0 أو ما يعادله. وقد تتطلب المسارات الأخرى تقييماً داخلياً أو خبرة مناسبة أو مقررات تمهيدية.","标准路径为相关本科学历CGPA 2.50，英语要求雅思6.0或同等成绩。其他路径可能需要内部评估、相关经验或先修课。"],
    },
    "Diploma in Information Technology": {
      sourceUrl: "https://www.mmu.edu.my/wp-content/uploads/2026/05/International-Student-Guide_May-2026.pdf#page=12",
      overview: ["MMU’s May 2026 international guide lists the diploma at Cyberjaya and Melaka with RM28,000 in programme fees. Confirm campus availability and separate registration, visa and other charges.","يذكر دليل الطلبة الدوليين الصادر عن جامعة الوسائط المتعددة في مايو 2026 أن الدبلوم متاح في سايبرجايا وملاكا برسوم برنامج قدرها 28,000 رينغيت. تحقّق من توفّر الحرم والرسوم المنفصلة للتسجيل والتأشيرة وغيرها.","多媒体大学2026年5月国际生指南列出赛城及马六甲校区，课程费用为28,000马币。请另行核实校区开放情况及注册、签证等费用。"],
      duration: ["2 years","سنتان","2年"],
      curriculum: ["MMU’s Cyberjaya study plan covers programming, databases, software design, operating systems and computer networking.","تغطي خطة سايبرجايا البرمجة وقواعد البيانات وتصميم البرمجيات وأنظمة التشغيل وشبكات الحاسوب.","赛城校区的学习计划涵盖编程、数据库、软件设计、操作系统及计算机网络。"],
      entry: ["The international O-Level route lists at least three C grades including mathematics, plus a pass in English. The guide lists IELTS 4.5 or equivalent for English proficiency.","يشترط المسار الدولي لشهادة O-Level ثلاثة تقديرات C على الأقل تشمل الرياضيات، مع النجاح في الإنجليزية. ويذكر الدليل آيلتس 4.5 أو ما يعادله لإثبات اللغة.","国际O-Level路径要求至少3科C（含数学），并通过英语科目；指南列英语能力证明为雅思4.5或同等成绩。"],
    },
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
    "Diploma in Interior Architecture": {
      sourceUrl: "https://www.ucsiuniversity.edu.my/programmes/diploma-interior-architecture",
      overview: ["UCSI’s diploma develops interior design through studio projects, technical drawing and industry experience. UCSI publishes an approximate international total of RM80,031; ask for the itemized total for your nationality and intake.","يطوّر دبلوم UCSI مهارات التصميم الداخلي عبر مشاريع الاستوديو والرسم التقني والخبرة المهنية. وتقدّر الجامعة إجمالي الرسوم الدولية بـ80,031 رينغيت؛ اطلب تفصيلاً يناسب جنسيتك ودفعتك.","UCSI室内建筑文凭结合设计工作室项目、技术制图与行业实践。校方估算国际生总费用为80,031马币；请按国籍和入学批次索取明细。"],
      duration: ["2½ years (7 semesters), including 6 months of industry experience","سنتان ونصف (سبعة فصول)، منها ستة أشهر من الخبرة المهنية","2.5年（7学期），含6个月行业实践"],
      mode: ["Full-time","دوام كامل","全日制"],
      intake: ["February, May and September","فبراير ومايو وسبتمبر","2月、5月及9月"],
      curriculum: ["The course develops spatial design and construction drawing. The study plan ends with a six-month industry placement.","يطوّر البرنامج مهارات تصميم الفراغات والرسم الإنشائي، وتختتم الخطة بتدريب مهني مدته ستة أشهر.","课程培养空间设计与施工制图能力，学习计划最后安排六个月行业实践。"],
      entry: ["UCSI lists three O-Level credits and Academic IELTS 4.0 as one English option for international applicants. Check whether a portfolio review applies to your route.","تشترط الجامعة ثلاثة تقديرات معتمدة في O-Level، وتذكر آيلتس الأكاديمي 4.0 كأحد خيارات اللغة للمتقدمين الدوليين. تحقّق مما إذا كان مسارك يتطلب مراجعة ملف الأعمال.","UCSI列出O-Level三科达到C或以上，国际申请者可用学术类雅思4.0作为英语证明之一。请核实是否需要作品集评审。"],
    },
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
