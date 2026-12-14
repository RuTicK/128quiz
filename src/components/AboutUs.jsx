import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  ClipboardCheck,
  Briefcase,
} from 'lucide-react';
import PrivacyNoticeLink from './PrivacyNoticeLink';

const EXPERTISE_AREAS = [
  {
    icon: ShieldCheck,
    color: 'bg-brand-50 text-brand-600',
    title: 'Privacy & Data Protection',
    subtitle: 'การคุ้มครองข้อมูลส่วนบุคคลและความเป็นส่วนตัว',
    description:
      'วางระบบและให้คำปรึกษาการปฏิบัติตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) และมาตรฐานสากล รวมถึงการดำเนินงานภายใต้แบรนด์ PDPA Thailand',
  },
  {
    icon: Database,
    color: 'bg-emerald-50 text-emerald-600',
    title: 'Data Governance & Data Management',
    subtitle: 'การกำกับดูแลและจัดการข้อมูลองค์กร',
    description:
      'ออกแบบโครงสร้างการกำกับดูแลข้อมูล (Data Governance) นโยบายการใช้ข้อมูล และมาตรฐานการบริหารจัดการข้อมูลให้ปลอดภัยและสร้างมูลค่าเพิ่มแก่องค์กร',
  },
  {
    icon: Cpu,
    color: 'bg-indigo-50 text-indigo-600',
    title: 'Digital & AI Transformation',
    subtitle: 'การเปลี่ยนผ่านสู่ดิจิทัลและปัญญาประดิษฐ์',
    description:
      'สนับสนุนองค์กรในการเปลี่ยนผ่านสู่ยุคดิจิทัล อีคอมเมิร์ซ และการประยุกต์ใช้ปัญญาประดิษฐ์ (AI) ในภาคธุรกิจอย่างมีธรรมาภิบาลและปลอดภัย',
  },
  {
    icon: Lock,
    color: 'bg-amber-50 text-amber-600',
    title: 'Cyber Security',
    subtitle: 'ความมั่นคงปลอดภัยไซเบอร์',
    description:
      'ประเมินความเสี่ยง ยกระดับมาตรการรักษาความมั่นคงปลอดภัยทางเทคโนโลยีสารสนเทศ และเตรียมความพร้อมรับมือเหตุละเมิดข้อมูลส่วนบุคคล',
  },
];

const CORE_SERVICES = [
  {
    icon: Briefcase,
    title: 'PDPA & DPO Consultant',
    subtitle: 'บริการที่ปรึกษาและลงมือปฏิบัติจริง',
    description:
      'ให้คำปรึกษาและร่วมวางระบบการคุ้มครองข้อมูลส่วนบุคคลให้สอดคล้องตาม พ.ร.บ. PDPA และประกาศ สคส. ทั้งในรูปแบบโครงการเต็มรูปแบบและรายชั่วโมง',
  },
  {
    icon: ClipboardCheck,
    title: 'Compliance Audit',
    subtitle: 'บริการตรวจสอบและสอบทานระบบ',
    description:
      'ตรวจสอบ สอบทาน และประเมินช่องว่างความสอดคล้อง (Gap Analysis & Audit) ของระบบการทำงานและเอกสารองค์กรให้ครบถ้วนตามมิติของกฎหมาย',
  },
  {
    icon: UserCheck,
    title: 'DPO Outsource Service',
    subtitle: 'บริการเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล',
    description:
      'จัดหาและปฏิบัติหน้าที่เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (Data Protection Officer) ให้แก่ผู้ควบคุมหรือผู้ประมวลผลข้อมูลส่วนบุคคลอย่างมืออาชีพ',
  },
  {
    icon: GraduationCap,
    title: 'Training & Testing',
    subtitle: 'บริการฝึกอบรมและทดสอบทักษะ',
    description:
      'จัดอบรม In-House Training, Workshop, e-Learning และทดสอบวัดระดับความรู้ อาทิ หลักสูตร PDPA in Action และ DPO in Action เพื่อพัฒนาบุคลากรทุกระดับ',
  },
];

const CREDENTIALS = [
  {
    icon: Award,
    badge: 'กระทรวงการคลัง',
    title: 'ที่ปรึกษา ประเภทนิติบุคคล ระดับ 1',
    description:
      'ขึ้นทะเบียนเป็นที่ปรึกษาระดับสูงสุด (ระดับ 1) กับศูนย์ข้อมูลที่ปรึกษา กระทรวงการคลัง รองรับโครงการภาครัฐและเอกชน',
  },
  {
    icon: CheckCircle2,
    badge: 'สถาบันคุณวุฒิวิชาชีพ (สคช.)',
    title: 'องค์กรที่ทำหน้าที่ให้บริการฝึกอบรม',
    description:
      'ได้รับการรับรองหลักสูตรฝึกอบรมในสาขาอุตสาหกรรมดิจิทัลและความมั่นคงปลอดภัย เช่น หลักสูตร DPO in Action',
  },
  {
    icon: Users,
    badge: 'เครือข่ายมาตรฐานสากล',
    title: 'ผู้เชี่ยวชาญกว่า 50 ท่าน & พันธมิตร DDTI / ICDL',
    description:
      'รวมผู้เชี่ยวชาญจากภาครัฐและเอกชนกว่า 50 ท่าน พร้อมการสนับสนุนจากสถาบันพัฒนาและทดสอบทักษะดิจิทัล (DDTI) และมาตรฐาน ICDL',
  },
];

export default function AboutUs({ onBack, hasSavedProgress, previousStep }) {
  const backLabel =
    previousStep === 'assessment'
      ? 'กลับไปทำแบบประเมินต่อ'
      : previousStep === 'result'
      ? 'กลับไปหน้ารายงานผล'
      : hasSavedProgress
      ? 'กลับหน้าหลัก (ทำต่อจากจุดเดิม)'
      : 'กลับหน้าแบบประเมิน';

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.99]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </button>

        <a
          href="https://dbcgroup.asia/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99]"
        >
          <Globe className="h-4 w-4" />
          <span>เยี่ยมชมเว็บไซต์ dbcgroup.asia</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Hero Section */}
      <section className="overflow-hidden rounded-3xl border border-brand-200/80 bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 p-6 text-white shadow-lg sm:p-8 lg:p-10">
        <div className="max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-brand-100 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>เกี่ยวกับผู้จัดทำแบบประเมิน • About Us</span>
          </div>

          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
            บริษัท ดีบีซี กรุ๊ป จำกัด{' '}
            <span className="block text-brand-200 sm:inline">(DBC Group)</span>
          </h1>

          <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
            <strong>Digital Business Consult (DBC Group)</strong> ผู้เชี่ยวชาญและผู้ให้บริการที่ปรึกษาด้านธุรกิจดิจิทัล
            การกำกับดูแลข้อมูล และการคุ้มครองข้อมูลส่วนบุคคล (PDPA) แบบครบวงจร (รวมถึงการดำเนินงานภายใต้แบรนด์{' '}
            <strong>PDPA Thailand</strong>) นำโดย <strong>ดร.อุดมธิปก ไพรเกษตร</strong> ประธานเจ้าหน้าที่บริหารและผู้ก่อตั้ง
            ผู้มีประสบการณ์ด้านธุรกิจดิจิทัลมากกว่า 20 ปี เพื่อช่วยยกระดับองค์กรทั้งภาครัฐและเอกชนให้เติบโตอย่างมั่นคงและถูกต้องตามกฎหมาย
          </p>

          {/* Motto Callout */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-brand-200">
              ปรัชญาองค์กร (Philosophy)
            </div>
            <p className="mt-1 text-base font-bold text-white sm:text-lg">
              &ldquo;Privacy First. Data Next. Trust and Transformation Always.&rdquo;
            </p>
            <p className="mt-1 text-xs text-brand-100 sm:text-sm">
              เคารพความเป็นส่วนตัว ขับเคลื่อนด้วยข้อมูล สร้างความไว้วางใจ สู่การเปลี่ยนผ่านอย่างยั่งยืน
            </p>
          </div>
        </div>
      </section>

      {/* Credentials & Recognition */}
      <section aria-labelledby="credentials-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-brand-600" />
          <h2 id="credentials-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            การรับรองมาตรฐานและเครือข่ายผู้เชี่ยวชาญ
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CREDENTIALS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900 sm:text-base">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Core Areas of Expertise */}
      <section aria-labelledby="expertise-heading" className="space-y-4">
        <div>
          <h2 id="expertise-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            ขอบเขตความเชี่ยวชาญหลัก 4 ด้าน
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            โซลูชันด้านข้อมูล ดิจิทัล และความปลอดภัยเพื่อรองรับการดำเนินธุรกิจยุคใหม่อย่างครบวงจร
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {EXPERTISE_AREAS.map((area) => {
            const Icon = area.icon;
            return (
              <div
                key={area.title}
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${area.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 sm:text-base">{area.title}</h3>
                  <p className="text-xs font-semibold text-brand-700">{area.subtitle}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {area.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Core Services */}
      <section aria-labelledby="services-heading" className="space-y-4">
        <div>
          <h2 id="services-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            บริการหลักของ DBC Group
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            ครอบคลุมตั้งแต่การให้คำปรึกษา การสอบทานมาตรฐาน การจัดหา DPO จนถึงการฝึกอบรมและพัฒนาบุคลากร
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900">{service.title}</h3>
                <p className="text-xs font-semibold text-brand-700">{service.subtitle}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{service.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact & Office Information */}
      <section
        aria-labelledby="contact-heading"
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="mb-5 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-brand-600" />
            <h2 id="contact-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
              ช่องทางการติดต่อ (Contact Us)
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            หากต้องการคำปรึกษาเชิงลึกหลังทราบผลประเมิน 128 ข้อ สามารถติดต่อทีมงาน บริษัท ดีบีซี กรุ๊ป จำกัด ได้ตามช่องทางด้านล่าง
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Direct Channels */}
          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">โทรศัพท์ / สอบถามบริการ</div>
                <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 font-semibold text-slate-900">
                  <a href="tel:020290707" className="hover:text-brand-600">
                    02-029-0707
                  </a>
                  <span className="text-slate-300">|</span>
                  <a href="tel:0800719899" className="hover:text-brand-600">
                    080-071-9899
                  </a>
                  <span className="text-slate-300">|</span>
                  <a href="tel:0816325918" className="hover:text-brand-600">
                    081-632-5918
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">อีเมล</div>
                <a
                  href="mailto:pdpa@dbcgroup.asia"
                  className="mt-0.5 block font-semibold text-brand-700 hover:underline"
                >
                  pdpa@dbcgroup.asia
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">LINE Official Account & Facebook</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-slate-900">
                  <a
                    href="https://line.me/R/ti/p/@pdpathailand"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                  >
                    LINE OA: @pdpathailand <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="text-slate-300">•</span>
                  <a
                    href="https://www.facebook.com/PDPAThailand"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-700 hover:underline"
                  >
                    Facebook: PDPA Thailand <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Globe className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">เว็บไซต์ทางการ</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <a
                    href="https://dbcgroup.asia/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                  >
                    dbcgroup.asia <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://pdpathailand.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                  >
                    pdpathailand.com <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Office Addresses */}
          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <div>
                <div className="text-xs font-bold text-slate-900">
                  สำนักงานใหญ่ (ที่อยู่สำหรับจัดส่งเอกสาร)
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  บริษัท ดีบีซี กรุ๊ป จำกัด เลขที่ 125/55 ซอยวิภาวดีรังสิต 60 แยก 12
                  แขวงตลาดบางเขน เขตหลักสี่ กรุงเทพมหานคร 10210
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <div>
                <div className="text-xs font-bold text-slate-900">ที่ตั้งสำนักงาน</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  ห้อง 71002 อาคารปฏิบัติการวิศวกรรมอุตสาหการ มหาวิทยาลัยเกษตรศาสตร์
                  แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900
                </p>
              </div>
            </div>

            <div className="px-1 text-xs text-slate-500">
              <PrivacyNoticeLink prefixText="นโยบายการคุ้มครองข้อมูลส่วนบุคคล: " />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50/70 p-5 text-center sm:flex-row sm:p-6 sm:text-left">
        <div>
          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
            พร้อมตรวจสอบความพร้อมมาตรฐาน PDPA ขององค์กรคุณแล้วหรือยัง?
          </h3>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
            ประเมินตนเองครบ 10 ด้าน 128 ข้อ หรือเลือกประเมินแยกทีละด้านได้ทันที พร้อมรายงาน PDF
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99] sm:w-auto"
        >
          <span>{backLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
