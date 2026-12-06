'use strict';

const finder = require('../../programmes/finder-links.json');
const fields = require('../course-evidence/fields.cjs');
const official = require('../course-evidence/official.cjs');

const recordsByPath = new Map();
for (const [code, courses] of Object.entries(finder)) {
  for (const [name, url] of Object.entries(courses)) {
    const reviewed = official[code]?.[name.trim()];
    recordsByPath.set(url, {name: name.trim(), reviewed});
  }
}

const guidance = {
  overview: ['Use the exact award title and campus when comparing this option with other programmes.', 'استخدم اسم المؤهل والحرم الجامعي بدقّة عند مقارنة هذا الخيار ببرامج أخرى.', '比较不同课程时，请核对准确的学位名称及授课校区。'],
  groupedOverview: ['This catalogue entry groups several options. Start by choosing the exact award or specialisation you want to compare.', 'يجمع هذا الإدراج عدة خيارات. حدّد أولاً اسم المؤهل أو التخصص الذي تود مقارنته.', '此目录条目合并列出多个选项。请先确定要比较的具体学位或专业方向。'],
  curriculum: ['Request the current semester-by-semester module list, including compulsory subjects, electives and assessment methods.', 'اطلب قائمة المقررات لكل فصل، بما فيها المواد الإجبارية والاختيارية وطرق التقييم.', '请索取按学期编排的最新课程清单，并查看必修课、选修课及考核方式。'],
  groupedCurriculum: ['Each route can have its own syllabus. Ask for the core modules and electives for your chosen route.', 'قد تختلف الخطة باختلاف المسار. اطلب قائمة المواد الأساسية والاختيارية للمسار الذي اخترته.', '不同方向的教学计划可能不同。请索取所选方向的核心课和选修课清单。'],
  careers: ['Ask the department which roles recent graduates entered and whether further training is needed for your intended role.', 'اسأل القسم عن الوظائف التي التحق بها الخريجون مؤخراً وأي تدريب إضافي تتطلبه الوظيفة التي تستهدفها.', '可向院系了解近期毕业生的就业去向，以及目标岗位是否需要进一步培训。'],
  foundationCareer: ['Choose a target degree and check which universities accept this foundation and what progression grades they require.', 'حدّد البكالوريوس الذي تستهدفه، وتحقق من الجامعات التي تقبل هذه السنة التأسيسية والدرجات التي تشترطها للانتقال.', '先确定目标本科，再核实哪些大学接受该预科，以及升读所需的成绩。'],
  duration: ['Confirm with the university for your intake', 'تأكّد من الجامعة للدفعة التي تريدها', '请向大学确认所选入学批次的学制'],
  mode: ['Confirm attendance and delivery with the university', 'تأكّد من الجامعة بشأن الحضور وطريقة التدريس', '请向大学确认修读形式及授课方式'],
  entry: ['Ask which qualifications, subject grades and language evidence the department accepts for your intake.', 'اسأل القسم عن المؤهلات ودرجات المواد وإثبات الكفاءة اللغوية المقبولة لدفعتك.', '请向院系确认所选批次接受的学历、学科成绩和语言能力证明。'],
  schoolEntry: ['Take your school qualification and subject grades to admissions to check equivalence and the language requirement for your intake.', 'أرسل شهادتك المدرسية ودرجات المواد إلى القبول للتحقّق من معادلتها ومتطلبات اللغة لدفعتك.', '请将中学毕业资格和各科成绩交予招生部门，确认学历对等性及当期语言要求。'],
  bachelorEntry: ['Check how your pre-university or diploma results meet the subject and language requirements for this award.', 'تحقّق من مطابقة نتائج دراستك قبل الجامعية أو دبلومك لشروط المواد واللغة لهذا المؤهل.', '请确认大学预科或文凭课程成绩是否满足该学位的学科和语言要求。'],
  graduateEntry: ['Ask which prior degree, grades and English-language evidence are accepted. Confirm whether your chosen route requires experience or a proposal.', 'اسأل عن الدرجة السابقة والمعدل وإثبات الإنجليزية المقبول. تحقّق مما إذا كان المسار الذي اخترته يشترط خبرة أو مقترحاً بحثياً.', '请确认接受的前置学位、成绩和英语证明，以及所选方向是否要求工作经验或研究计划。'],
  researchEntry: ['Check the required prior qualification, research proposal, supervisor arrangements and accepted language evidence with the graduate school.', 'راجع كلية الدراسات العليا بشأن المؤهل السابق والمقترح البحثي وترتيبات الإشراف وإثبات اللغة المطلوب.', '请向研究生院确认前置学历、研究计划、导师安排及语言证明要求。']
};

const modeNames = {
  full: ['Full-time', 'دوام كامل', '全日制'],
  coursework: ['Coursework', 'مقررات دراسية', '授课型'],
  research: ['Research', 'بحث', '研究型'],
  mixed: ['Mixed mode', 'مسار يجمع المقررات والبحث', '混合型'],
  project: ['Project', 'مشروع', '项目'],
  conventional: ['Conventional delivery', 'تدريس تقليدي', '常规面授'],
  distance: ['Open and distance learning', 'تعلّم مفتوح وعن بُعد', '开放与远程学习'],
  online: ['Online learning', 'دراسة عبر الإنترنت', '在线学习']
};

function titleMode(title, i) {
  const modes = [];
  if (/\bfull[- ]time\b/i.test(title)) modes.push('full');
  if (/\b(?:coursework|CW)\b/i.test(title)) modes.push('coursework');
  if (/\bby research\b|\b(?:full research|research mode)\b|[(/&]\s*research\s*[/)&]/i.test(title)) modes.push('research');
  if (/\b(?:mixed|mix)[- ]mode\b|\(mixed\s*[/]/i.test(title)) modes.push('mixed');
  if (/\bcoursework\s*&\s*project\b/i.test(title)) modes.push('project');
  if (/\(conventional\)/i.test(title)) modes.push('conventional');
  if (/\bODL\b|\bopen distance learning\b/i.test(title)) modes.push('distance');
  if (/\((?:100%\s*)?online(?: learning)?\)|-\s*online learning\b/i.test(title)) modes.push('online');
  if (!modes.length) return null;
  const values = modes.map(mode => modeNames[mode][i]).join([' · ', '، ', '、'][i]);
  return [values + ' (catalogue)', values + ' (بحسب الدليل)', values + '（目录标注）'][i];
}

function titleDuration(title, i) {
  const match = title.match(/\b(\d+(?:\.\d+)?(?:\s*[-–]\s*\d+(?:\.\d+)?)?)[- ]years?\b/i);
  if (!match) return null;
  const value = match[1].replace(/-/g, '–');
  if (/shortened/i.test(title)) return [value + ' years, shortened route (catalogue)', value + ' سنة، المسار المختصر بحسب الدليل', value + '年，缩短学制方向（目录标注）'][i];
  return [value + ' years (catalogue)', value + ' سنة بحسب الدليل', value + '年（目录标注）'][i];
}

function isGrouped(name) {
  // Ignore delivery-format qualifiers before looking for multiple awards.
  const subjects = name.replace(/\((?:coursework|research|mixed[- ]mode|odl|full[- ]time|cw|[ /&,-])+\)/gi, '');
  return /\s\/\s|various speciali|all speciali|all programmes|miscellaneous|several speciali|\([^)]*,[^)]*,|^faculty of\b/i.test(subjects);
}

function admissionGuide(title) {
  if (/\bfoundation|pre-university|a-level|ausmat/i.test(title)) return guidance.schoolEntry;
  if (/\bby research|research mode|\bph\.?d\b|doctor of philosophy/i.test(title)) return guidance.researchEntry;
  if (/\b(postgraduate|master|mba|m\.?sc\b|doctorate|doctor of business)/i.test(title)) return guidance.graduateEntry;
  if (/\b(bachelor|bsc\b|bba\b|b\.eng\b|mbbs\b)/i.test(title)) return guidance.bachelorEntry;
  return guidance.entry;
}

/**
 * Return localized public-facing evidence for one existing course URL.
 * Fields are plain text, ready for the caller's usual HTML escaping.
 * Only university-sourced values are marked "official". Raw catalogue titles
 * can independently specify a mode or duration. Remaining text is guidance.
 * Tuition is intentionally left in the original currency/period in the finder.
 */
function courseEvidence(pathname, language = 'en') {
  const lang = String(language).toLowerCase().split(/[-_]/)[0];
  const i = ['en', 'ar', 'zh'].indexOf(lang);
  if (i === -1) throw new Error('Unsupported catalogue language: ' + language);
  const canonical = new URL(pathname.startsWith('programmes/') ? '/' + pathname : pathname, 'https://www.nextgenzcentre.space/')
    .pathname.replace(/^\/programmes\/(?:ar|zh)\//, '/programmes/');
  const row = recordsByPath.get(canonical);
  if (!row) throw new Error('Course evidence requested for an unknown course: ' + pathname);
  const title = row.name;
  const grouped = isGrouped(title);
  const field = grouped ? null : fields.find(f => f.match.test(title));
  const mode = titleMode(title, i);
  const duration = titleDuration(title, i);
  const foundation = /foundation|pre-university|a-level|ausmat/i.test(title);
  const result = {
    sourceUrl: row.reviewed?.sourceUrl || null,
    verified: Boolean(row.reviewed),
    overview: grouped ? guidance.groupedOverview[i] : (field?.overview || guidance.overview)[i],
    curriculum: (grouped ? guidance.groupedCurriculum : guidance.curriculum)[i],
    entry: admissionGuide(title)[i],
    careers: (foundation ? guidance.foundationCareer : guidance.careers)[i],
    duration: duration || guidance.duration[i],
    mode: mode || guidance.mode[i],
    intake: null,
    basis: {overview:'guidance', curriculum:'guidance', entry:'guidance', careers:'guidance', duration:duration ? 'finder-title' : 'guidance', mode:mode ? 'finder-title' : 'guidance', intake:null}
  };
  if (field) {
    const topics = field.topics[i];
    result.curriculum = ['Check the module list for ' + topics + '.', 'راجع قائمة المقررات للتعرّف إلى ' + topics + '.', '可在课程大纲中查看' + topics + '。'][i];
    if (!foundation) {
      const careers = field.careers[i];
      result.careers = ['Career directions to explore include ' + careers + '. Check the qualifications for the roles that interest you.',
        'من المسارات المهنية التي يمكنك استكشافها ' + careers + '. تحقّق من المؤهلات المطلوبة للوظيفة التي تهمك.',
        '可了解' + careers + '等职业方向，并核实目标岗位要求的资格。'][i];
    }
  }
  if (row.reviewed) {
    for (const key of Object.keys(result.basis)) {
      if (row.reviewed[key]) {
        result[key] = row.reviewed[key][i];
        result.basis[key] = 'official';
      }
    }
  }
  return result;
}
module.exports = {courseEvidence};
