import { CSSProperties, FormEvent, MouseEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { ALLOWED_UPLOAD_TYPES, Enquiry, MAX_UPLOAD_BYTES, RetryableError, flushQueue, postEnquiry, postWithFiles, queueEnquiry, sendDirect } from "./submissions";
import { Page, RoutePage, applyPageSeo } from "./seo";
import { WaveCanvas, WaveText, useScrollReveal } from "./motion";

type IconName = "arrow" | "menu" | "close" | "map" | "phone" | "mail" | "tool" | "growth" | "people" | "briefcase" | "search" | "calendar" | "chevron";

const photos = {
  hospitality: "/images/departments/hospitality-cooking-2.webp",
  hospitalityCooking: "/images/departments/hospitality-cooking-1.jpg",
  hospitalityPrep: "/images/departments/hospitality-prep-vegetables.jpg",
  sewing: "https://images.unsplash.com/photo-1791511241332-a712092ecfe1?auto=format&fit=crop&w=1400&q=82",
  plumbing: "https://images.unsplash.com/photo-1598898471321-caacbd2a41b9?auto=format&fit=crop&w=1400&q=82",
  ict: "/images/ict-hub/hub-digital-skills.jpg",
  software: "/images/ict-hub/hub-learners-coding.jpg",
  product: "/images/ict-hub/hub-design-session.jpg",
  marketing: "/images/ict-hub/hub-collaboration.jpg",
  buildingTank: "/images/departments/building-masonry-tank.jpg",
  buildingStructure: "/images/departments/building-brick-structure.jpg",
  buildingHouse: "/images/departments/building-block-house.webp",
  carpentryCabinet: "/images/departments/carpentry-cabinet-finishing.webp",
  carpentrySaw: "/images/departments/carpentry-table-saw.jpg",
  carpentryShelf: "/images/departments/carpentry-shelf-workshop.jpg",
  carpentryBed: "/images/departments/carpentry-wooden-bed.jpg",
  carpentryCeiling: "/images/departments/carpentry-ceiling-trusses.jpg",
  mechanicsWorkshop: "/images/departments/motor-mechanics-workshop.webp",
  metalWorkbench: "/images/departments/metal-fabrication-workbench.jpg",
  weldingTrusses: "/images/departments/welding-steel-trusses.webp",
  weldingSteelPrep: "/images/departments/welding-steel-prep.jpg",
  weldingYardFabrication: "/images/departments/welding-yard-fabrication.jpg",
  weldingArcSpark: "/images/departments/welding-arc-spark.jpg",
  hubOpeningGroup: "/images/news/hub-opening-group.jpg",
  hubOpeningCohort: "/images/news/hub-opening-ceremony-1.jpg",
  hubOpeningTeam: "/images/news/hub-opening-ceremony-2.jpg",
};

const navItems: { label: string; page: Page }[] = [
  { label: "Home", page: "home" },
  { label: "About Us", page: "about" },
  { label: "Courses", page: "courses" },
  { label: "Admissions", page: "admissions" },
  { label: "Student Life", page: "student-life" },
  { label: "News & Events", page: "news" },
  { label: "Contact", page: "contact" },
];

const courses = [
  {
    title: "Hospitality",
    category: "Services",
    status: "Confirmed programme",
    image: photos.hospitality,
    imageAlt: "Nyamururo VTC Hospitality trainees in chef uniforms preparing dishes in the training kitchen",
    description: "Develop practical skills for hospitality and service environments, including relevant food service, guest service and hospitality operations.",
  },
  {
    title: "Building",
    category: "Construction",
    status: "Confirmed programme",
    image: photos.buildingHouse,
    imageAlt: "Concrete-block building project with decorative brickwork pillars at Nyamururo VTC",
    description: "Explore practical construction skills, building techniques, materials and the processes involved in construction projects.",
  },
  {
    title: "Carpentry and Joinery",
    category: "Construction",
    status: "Confirmed programme",
    image: photos.carpentryCabinet,
    imageAlt: "Carpentry and Joinery trainees finishing a custom wooden counter in the Nyamururo VTC workshop",
    description: "Develop practical woodworking skills, working with tools, materials and techniques used to produce and assemble wooden structures and products.",
  },
  {
    title: "Clothing and Textiles",
    category: "Creative trades",
    status: "Confirmed programme",
    image: photos.sewing,
    imageAlt: "Sewing machine and textile tailoring representing the Clothing and Textiles programme at Nyamururo VTC",
    description: "Explore garment construction, textile handling, sewing techniques and practical clothing production.",
  },
  {
    title: "Motor Mechanics",
    category: "Engineering trades",
    status: "Confirmed programme",
    image: photos.mechanicsWorkshop,
    imageAlt: "Motor Mechanics trainees and instructor inspecting transmission components in the workshop",
    description: "Explore vehicle systems, mechanical components, maintenance procedures and practical automotive repair skills.",
  },
  {
    title: "Plumbing",
    category: "Construction",
    status: "Confirmed programme",
    image: photos.plumbing,
    imageAlt: "Pipework and plumbing fittings representing the Plumbing programme at Nyamururo VTC",
    description: "Develop practical knowledge of plumbing systems, pipework, fittings, installation techniques and maintenance.",
  },
  {
    title: "Metal Fabrication and Welding",
    category: "Engineering trades",
    status: "Confirmed programme",
    image: photos.weldingTrusses,
    imageAlt: "Metal Fabrication and Welding trainees assembling a structural steel frame on site",
    description: "Explore metalworking, measuring, cutting, shaping and assembling metal components alongside practical welding, metal joining techniques, equipment handling and workshop safety.",
  },
];

const digitalPathways = [
  {
    title: "Software Development",
    headline: "Turn Ideas Into Working Technology.",
    description: "Explore the process of building digital products and software through programming, logical thinking, problem solving and practical development projects.",
    image: photos.software,
  },
  {
    title: "Product Design",
    headline: "Design Digital Experiences That Matter.",
    description: "Learn how to understand users, identify problems and design useful digital experiences through user research, information architecture, wireframing, prototyping and interface design.",
    image: photos.product,
  },
  {
    title: "Digital Marketing",
    headline: "Connect Ideas With the Right Audience.",
    description: "Explore digital communication, content creation, online marketing strategies, audience engagement and the use of digital channels to help organisations reach their goals.",
    image: photos.marketing,
  },
];

const news = [
  {
    category: "News",
    date: "1 October 2026",
    title: "Nyamururo AI, Digital and Innovation Hub officially opened",
    summary: "Opened on 1 October 2026 in Gokwe North as Zimbabwe's first rural AI digital innovation hub—established by the Ministry of Youth Empowerment, Development and Vocational Training, UNDP Zimbabwe, and Uncommon.org, with support from the Ministry of ICT and other ministries.",
    image: photos.hubOpeningGroup,
    imageAlt: "Official opening group photo of the Nyamururo AI, Digital and Innovation Hub in Gokwe North",
  },
  {
    category: "Events",
    date: "January 2027 Intake",
    title: "Applications open for January 2027 vocational intake",
    summary: "Nyamururo VTC is now recruiting for January 2027 across all seven vocational programmes (Hospitality, Building, Carpentry and Joinery, Clothing and Textiles, Motor Mechanics, Plumbing, and Metal Fabrication and Welding). Please note: the ICT Innovation Hub is not currently accepting applications.",
    image: photos.carpentryShelf,
    imageAlt: "Carpentry and Joinery trainee beside a completed wooden shelf at Nyamururo VTC",
  },
];

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    map: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 1.9Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="m3 7 9 6 9-6" /></>,
    tool: <><path d="m14.7 6.3 3-3a5 5 0 0 1-6.4 6.4l-6.6 6.6a2 2 0 0 0 3 3l6.6-6.6a5 5 0 0 0 6.4-6.4l-3 3Z" /></>,
    growth: <><path d="M4 20V10m6 10V4m6 16v-7m4 7V7" /></>,
    people: <><circle cx="9" cy="8" r="3" /><circle cx="18" cy="10" r="2" /><path d="M3 20c0-4 2-7 6-7s6 3 6 7m1-5c3 0 5 2 5 5" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V4h8v3M3 12h18" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4m8-4v4M3 10h18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, "");
const VALID_PAGES: Page[] = ["home", "about", "courses", "admissions", "student-life", "news", "gallery", "contact"];

function pageToPath(page: Page): string {
  return page === "home" ? `${BASE_PATH}/` : `${BASE_PATH}/${page}`;
}

function getPageFromLocation(): RoutePage {
  const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase() as Page;
  if (VALID_PAGES.includes(hash)) {
    const cleanPath = pageToPath(hash);
    if (window.location.pathname !== cleanPath) {
      window.history.replaceState({}, "", cleanPath);
    }
    return hash;
  }
  const relPath = BASE_PATH && window.location.pathname.startsWith(BASE_PATH)
    ? window.location.pathname.slice(BASE_PATH.length)
    : window.location.pathname;
  const slug = relPath.replace(/^\/+|\/+$/g, "").toLowerCase();
  if (!slug || slug === "index.html") return "home";
  return VALID_PAGES.includes(slug as Page) ? (slug as Page) : "not-found";
}

function goTo(page: Page) {
  const target = pageToPath(page);
  const navigate = () => {
    if (window.location.pathname !== target || window.location.hash) {
      window.history.pushState({}, "", target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
  if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    doc.startViewTransition(navigate);
  } else {
    navigate();
  }
}

function handleNavClick(page: Page, after?: () => void) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    goTo(page);
    after?.();
  };
}

function Action({ children, page, variant = "primary", onClick }: { children: ReactNode; page?: Page; variant?: "primary" | "light" | "outline" | "text"; onClick?: () => void }) {
  const content = typeof children === "string" ? <WaveText text={children} /> : children;
  if (page) {
    return <a className={`action action-${variant}`} href={pageToPath(page)} onClick={handleNavClick(page, onClick)}>{content}<Icon name="arrow" size={17} /></a>;
  }
  return <button className={`action action-${variant}`} onClick={() => onClick?.()}>{content}<Icon name="arrow" size={17} /></button>;
}

function openCourse(courseTitle: string) {
  window.sessionStorage.setItem("selectedCourse", courseTitle);
  goTo("courses");
  window.setTimeout(() => document.getElementById("course-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
}

function applyForCourse(courseTitle: string, studyOption = "One-year programme") {
  window.sessionStorage.setItem("applicationCourse", courseTitle);
  window.sessionStorage.setItem("applicationStudyOption", studyOption);
  goTo("admissions");
  window.setTimeout(() => document.getElementById("application-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
}

function Brand({ light = false }: { light?: boolean }) {
  return <a className={`brand ${light ? "brand-light" : ""}`} href={pageToPath("home")} onClick={handleNavClick("home")} aria-label="Nyamururo VTC home">
    <img className="brand-logo" src="/assets/cacee.svg" alt="Nyamururo Vocational Training Centre" width={483} height={565} />
  </a>;
}

function Header({ page }: { page: RoutePage }) {
  const [open, setOpen] = useState(false);
  return <>
    <div className="announcement"><span>Institutional notice</span><p>Contact the centre directly for verified admissions and intake information.</p><a href={pageToPath("contact")} onClick={handleNavClick("contact")}><WaveText text="Enquire" /> <Icon name="arrow" size={14} /></a></div>
    <header className="header">
      <div className="container nav-wrap">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => <a key={item.page} href={pageToPath(item.page)} className={page === item.page ? "active" : ""} aria-current={page === item.page ? "page" : undefined} onClick={handleNavClick(item.page)}><WaveText text={item.label} /></a>)}
        </nav>
        <Action page="admissions">Apply now</Action>
        <button className="menu-button" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" size={26} /></button>
      </div>
    </header>
    <div className={`mobile-drawer ${open ? "open" : ""}`} aria-hidden={!open} inert={!open}>
      <div className="drawer-top"><Brand /><button className="icon-button" onClick={() => setOpen(false)} aria-label="Close menu"><Icon name="close" size={26} /></button></div>
      <nav aria-label="Mobile navigation">{navItems.map((item) => <a key={item.page} href={pageToPath(item.page)} onClick={handleNavClick(item.page, () => setOpen(false))}><WaveText text={item.label} /><Icon name="arrow" /></a>)}</nav>
      <Action page="admissions" onClick={() => setOpen(false)}>Start an application</Action>
    </div>
    {open && <button className="drawer-overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}
  </>;
}

function SectionHeading({ label, title, copy, centered = false }: { label?: string; title: string; copy?: string; centered?: boolean }) {
  return <div className={`section-heading ${centered ? "centered" : ""}`} data-reveal="">
    {label && <span className="eyebrow">{label}</span>}
    <h2 className="wave-trigger">{title}</h2>
    {copy && <p>{copy}</p>}
  </div>;
}

function Image({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return <img className={className} src={src} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding={priority ? "sync" : "async"} />;
}

function CourseCard({ course, onSelect, index = 0 }: { course: (typeof courses)[number] & { imageAlt?: string }; onSelect?: () => void; index?: number }) {
  return <article className="course-card" data-reveal="" style={{ "--reveal-delay": `${(index % 4) * 0.08}s` } as CSSProperties}>
    <div className="course-image"><Image src={course.image} alt={course.imageAlt ?? `Representative photography for the ${course.title} programme`} /><span>{course.status}</span></div>
    <div className="course-body"><p className="course-category">{course.category}</p><h3>{course.title}</h3><p>{course.description}</p>
      <div className="course-formats"><span>1-year programme</span><span>1, 3 or 6-month short courses</span></div>
      {onSelect ? (
        <button className="text-link" onClick={onSelect}><WaveText text="Open course" /> <Icon name="arrow" size={16} /></button>
      ) : (
        <a className="text-link" href={pageToPath("courses")} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); openCourse(course.title); }}><WaveText text="Open course" /> <Icon name="arrow" size={16} /></a>
      )}
    </div>
  </article>;
}

function InnovationHub({ compact = false }: { compact?: boolean }) {
  return <section className={`innovation-hub ${compact ? "compact" : ""}`}>
    <div className="container">
      <div className="hub-intro">
        <div className="hub-copy" data-reveal="">
          <span className="hub-kicker"><i /> The ICT Innovation Hub</span>
          <h2 className="wave-trigger">Build for the<br /><em>Digital Future.</em></h2>
          <p>Nyamururo VTC is expanding access to digital skills through a new ICT programme delivered by Uncommon in partnership with UNDP, the Ministry of Youth, the Ministry of ICT, and the Ministry of Skills and Development.</p>
          <p>The programme introduces learners to digital careers through software development, product design and digital marketing.</p>
          <div className="hub-facts"><div className="hub-date"><span>Launch milestone</span><strong>Officially opened 1 October 2026</strong></div><div className="hub-date"><span>Programme duration</span><strong>One year</strong></div></div>
        </div>
        <div className="hub-image" data-reveal="" style={{ "--reveal-delay": "0.14s" } as CSSProperties}><Image src={photos.ict} alt="Learners working on laptops inside the Nyamururo VTC ICT Innovation Hub" /><span>Nyamururo VTC · ICT Innovation Hub</span></div>
      </div>
      <div className="pathway-grid">
        {digitalPathways.map((pathway, index) => <article className="pathway-card" key={pathway.title} data-reveal="" style={{ "--reveal-delay": `${index * 0.1}s` } as CSSProperties}>
          <div className="pathway-image"><Image src={pathway.image} alt={`Learner representing the ${pathway.title} pathway`} /><span>0{index + 1}</span></div>
          <div><p>{pathway.title} · One year</p><h3>{pathway.headline}</h3><p>{pathway.description}</p><a className="hub-link" href={pageToPath("courses")} onClick={handleNavClick("courses")}><WaveText text={`Explore ${pathway.title}`} /> <Icon name="arrow" size={16} /></a></div>
        </article>)}
      </div>
    </div>
  </section>;
}

function Footer() {
  return <footer className="footer">
    <div className="container footer-grid">
      <div className="footer-lead"><Brand light /><p>Nyamururo Vocational Training Centre (Nyamuroro VTC) — practical vocational training and short courses in Gokwe North, Nembudziya, Zimbabwe.</p><p className="footer-contact"><a href="mailto:nyamurorovtc2025@gmail.com">nyamurorovtc2025@gmail.com</a><br /><a href="tel:+263776347715">+263 77 634 7715</a> · <a href="tel:+263773806274">+263 77 380 6274</a></p></div>
      <div><h3>Explore</h3>{navItems.slice(1, 5).map((n) => <a key={n.page} href={pageToPath(n.page)} onClick={handleNavClick(n.page)}><WaveText text={n.label} /></a>)}</div>
      <div><h3>Information</h3><a href={pageToPath("admissions")} onClick={handleNavClick("admissions")}><WaveText text="How to apply" /></a><a href={pageToPath("news")} onClick={handleNavClick("news")}><WaveText text="Announcements" /></a><a href={pageToPath("gallery")} onClick={handleNavClick("gallery")}><WaveText text="Gallery" /></a><a href={pageToPath("contact")} onClick={handleNavClick("contact")}><WaveText text="Contact" /></a></div>
      <div><h3>Location</h3><p>Nyamururo, Gokwe North<br />Nembudziya<br />Zimbabwe</p></div>
    </div>
    <div className="container footer-bottom">
      <span>© {new Date().getFullYear()} Nyamururo VTC · Gokwe North, Zimbabwe</span>
      <span className="footer-credits">Designed by Munyaradzi Mamu · Developed by <a href="https://zimnovate.co.zw" target="_blank" rel="noopener noreferrer">Zimnovate</a>, <a href="https://vincentmugondora.com" target="_blank" rel="noopener noreferrer">vincentmugondora.com</a></span>
    </div>
  </footer>;
}

function Home() {
  const benefits = [
    ["tool", "Practical Learning", "Build confidence through hands-on training, workshop practice and applied technical knowledge."],
    ["briefcase", "Career Development", "Develop practical capabilities that can support further learning and professional growth."],
    ["growth", "Entrepreneurship", "Explore how trade skills can create pathways toward self-employment and small enterprise."],
    ["people", "Community Development", "Help strengthen communities through useful skills, capable people and shared progress."],
  ] as [IconName, string, string][];
  return <main>
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="location-tag"><Icon name="map" size={16} /> Nyamururo VTC (Nyamuroro) · Gokwe North, Zimbabwe</div>
          <h1 className="wave-trigger">
            <span className="reveal-line"><span style={{ "--line-delay": "0.05s" } as CSSProperties}>Build Skills.</span></span>
            <span className="reveal-line"><span style={{ "--line-delay": "0.18s" } as CSSProperties}><em>Shape Your Future.</em></span></span>
          </h1>
          <p>Practical vocational training at Nyamururo Vocational Training Centre in Gokwe North, Zimbabwe—offering 1-year VTC programmes, flexible short courses, and digital skills through the ICT Innovation Hub.</p>
          <div className="button-row"><Action page="courses">Explore our courses</Action><Action page="admissions" variant="text">How to apply</Action></div>
          <div className="hero-note"><span>01</span><p>Practical skills.<br />Real opportunities.<br />A stronger future.</p></div>
        </div>
        <div className="hero-visual"><Image src={photos.weldingTrusses} alt="Nyamururo VTC trainees assembling structural steel roof trusses on campus" priority /><div className="photo-credit">Nyamururo VTC · Gokwe North, Zimbabwe</div><div className="hero-stamp"><strong>Learn</strong><span>by doing</span></div></div>
      </div>
    </section>

    <section className="section intro-section"><div className="container split-grid">
      <div className="image-frame intro-image" data-reveal=""><Image src={photos.mechanicsWorkshop} alt="Motor Mechanics trainees and instructor inspecting transmission components in the Nyamururo VTC workshop" /><span>Nyamururo VTC · Motor Mechanics workshop</span></div>
      <div className="intro-copy" data-reveal="" style={{ "--reveal-delay": "0.12s" } as CSSProperties}><SectionHeading label="Who we are" title="Skills That Open Doors." /><p className="lead">Nyamururo Vocational Training Centre (also known as Nyamuroro VTC) serves learners across Gokwe North, Nembudziya, Midlands and Zimbabwe through practical, skills-focused education.</p><p>Vocational learning builds technical competence, self-reliance and confidence—helping learners explore pathways into work, further learning or entrepreneurship.</p><Action page="about" variant="text">Learn more about us</Action></div>
    </div></section>

    <section className="section courses-section"><div className="container">
      <div className="heading-row"><SectionHeading label="Explore your future" title="Find Your Path." copy="Start with a verified programme and discover where practical learning could take you." /><Action page="courses" variant="outline">Browse all courses</Action></div>
      <div className="course-grid">{courses.slice(0, 3).map((course, i) => <CourseCard course={course} index={i} key={course.title} />)}</div>
    </div></section>

    <InnovationHub compact />

    <section className="section benefits-section"><div className="container">
      <SectionHeading title="Learn by Doing. Prepare for What's Next." copy="An education grounded in practical experience, personal growth and community possibility." />
      <div className="benefit-grid">{benefits.map(([icon, title, text], i) => <article key={title} data-reveal="" style={{ "--reveal-delay": `${i * 0.09}s` } as CSSProperties}><span className="benefit-number">0{i + 1}</span><Icon name={icon} size={28} /><h3>{title}</h3><p>{text}</p></article>)}</div>
    </div></section>

    <section className="section action-gallery"><div className="container">
      <div className="gallery-heading"><SectionHeading label="Practical learning in action" title="Turning Knowledge Into Practical Skills." /><p data-reveal="" style={{ "--reveal-delay": "0.1s" } as CSSProperties}>Learning becomes meaningful when ideas are tested, techniques are practised and students can see the progress they have made.</p></div>
      <div className="editorial-gallery" data-reveal="">
        <div className="gallery-main"><Image src={photos.weldingArcSpark} alt="Trainees arc welding steel channels on the Nyamururo VTC training grounds" /><span>Building skill through practice</span></div>
        <Image src={photos.buildingTank} alt="Building trainees constructing brick masonry walls and timber formwork" />
        <Image src={photos.carpentrySaw} alt="Carpentry trainee operating a table saw in the woodworking workshop" />
      </div>
      <p className="image-disclaimer">Nyamururo VTC practical training and workshop photography.</p>
    </div></section>

    <section className="section process-section"><div className="container">
      <div className="heading-row"><SectionHeading label="Admissions" title="Your Journey Starts Here." /><Action page="admissions">Start your application</Action></div>
      <div className="process-grid">{["Explore available courses", "Check entry requirements", "Contact the admissions office or obtain the official form", "Submit your application following the centre’s instructions"].map((item, i) => <article key={item} data-reveal="wipe" style={{ "--reveal-delay": `${i * 0.11}s` } as CSSProperties}><span>{String(i + 1).padStart(2, "0")}</span><h3>{item}</h3></article>)}</div>
    </div></section>

    <section className="section student-section"><div className="container student-grid">
      <div data-reveal=""><SectionHeading label="Student life" title="More Than a Classroom." /><p className="lead">Training is also about collaborating, taking pride in a project and learning alongside others.</p><p>Explore a future space for approved stories from workshops, student projects, campus activities and graduation moments.</p><Action page="student-life" variant="text">Discover student life</Action></div>
      <div className="student-images" data-reveal="" style={{ "--reveal-delay": "0.14s" } as CSSProperties}><Image src={photos.carpentryCabinet} alt="Carpentry trainees finishing a custom wooden counter together" /><Image src={photos.weldingSteelPrep} alt="Welding and metal fabrication trainees preparing steel channels on campus" /></div>
    </div></section>

    <section className="section news-section"><div className="container">
      <div className="heading-row"><SectionHeading label="News & announcements" title="What's Happening at Nyamururo." /><Action page="news" variant="outline">View all news</Action></div>
      <div className="news-grid">{news.map((item, i) => <NewsCard item={item} index={i} key={item.title} />)}</div>
    </div></section>

    <ClosingCTA />
  </main>;
}

function NewsCard({ item, index = 0 }: { item: typeof news[number]; index?: number }) {
  return <article className="news-card" data-reveal="" style={{ "--reveal-delay": `${index * 0.1}s` } as CSSProperties}><Image src={item.image} alt={item.imageAlt} /><div className="news-meta"><span>{item.category}</span><time>{item.date}</time></div><h3>{item.title}</h3><p>{item.summary}</p><a className="text-link" href={pageToPath("news")} onClick={handleNavClick("news")}><WaveText text="Read full announcement" /> <Icon name="arrow" size={16} /></a></article>;
}

function ClosingCTA() {
  return <section className="closing-cta"><div className="container" data-reveal=""><span className="eyebrow">Start your journey</span><h2 className="wave-trigger">Ready to Take the Next Step?</h2><p>Explore our training programmes and speak with the centre about the right path for your future.</p><div className="button-row"><Action page="courses" variant="light">Explore courses</Action><Action page="contact" variant="outline">Contact admissions</Action></div></div></section>;
}

function PageHero({ label, title, copy, image, imageAlt = "" }: { label: string; title: string; copy: string; image?: string; imageAlt?: string }) {
  return <section className={`page-hero ${image ? "with-image" : ""}`}><div className="container"><div><span className="eyebrow">{label}</span><h1 className="wave-trigger"><span className="reveal-line"><span>{title}</span></span></h1><p>{copy}</p></div>{image && <Image src={image} alt={imageAlt} priority />}</div></section>;
}

function About() {
  return <main><PageHero label="About Nyamururo VTC" title="Practical education, rooted in community." copy="A public vocational training centre (VTC) serving learners in Nyamururo, Gokwe North, Nembudziya and across Zimbabwe." image={photos.buildingStructure} imageAlt="Completed brick structure constructed by Building trainees at Nyamururo VTC" />
    <section className="section"><div className="container content-grid"><SectionHeading label="Our purpose" title="Creating pathways through practical learning." /><div><p className="lead">Nyamururo VTC (also known as Nyamuroro Vocational Training Centre) provides a hands-on setting where learners develop useful technical skills through guided, practical education.</p><p>The centre’s official history, mission and vision are awaiting approved wording. This website intentionally avoids making claims that have not been verified.</p></div></div></section>
    <section className="section soft-section"><div className="container three-grid"><InfoBlock number="01" title="Training philosophy" text="Learning by doing, practising techniques and building confidence through purposeful work." /><InfoBlock number="02" title="Learning environment" text="A practical setting designed around instruction, workshops, tools, teamwork and safe practice." /><InfoBlock number="03" title="Community contribution" text="Skills education can help people participate in local enterprise and strengthen their communities." /></div></section>
    <section className="section"><div className="container split-grid"><div className="image-frame"><Image src={photos.carpentrySaw} alt="Carpentry trainee working at a table saw in the Nyamururo VTC workshop" /></div><div><SectionHeading label="Our approach" title="Capability built one project at a time." /><p className="lead">Practical education brings knowledge and application together.</p><p>At Nyamururo VTC, the goal is to create an environment where learners can understand a technique, practise it with care and see tangible progress in their work.</p><Action page="courses" variant="text">Explore available courses</Action></div></div></section><ClosingCTA /></main>;
}

function InfoBlock({ number, title, text }: { number: string; title: string; text: string }) {
  return <article className="info-block"><span>{number}</span><h3>{title}</h3><p>{text}</p></article>;
}

function Courses() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() => courses.find((course) => course.title === window.sessionStorage.getItem("selectedCourse")) ?? courses[0]);
  const [studyOption, setStudyOption] = useState("One-year programme");
  const categories = ["All", "Construction", "Engineering trades", "Services", "Creative trades"];
  const filtered = useMemo(() => courses.filter((c) => (filter === "All" || c.category === filter) && c.title.toLowerCase().includes(query.toLowerCase())), [filter, query]);
  const selectCourse = (course: typeof courses[number]) => {
    setSelected(course);
    window.sessionStorage.setItem("selectedCourse", course.title);
    window.setTimeout(() => document.getElementById("course-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };
  return <main><PageHero label="Courses & programmes" title="Build a skill. Create your next opportunity." copy="Explore all seven confirmed VTC programmes in Gokwe North, Zimbabwe—available as one-year boarding or day programmes and 1, 3 or 6-month short courses—plus digital pathways through the ICT Innovation Hub." />
    <section className="section"><div className="container">
      <div className="filter-bar"><label><Icon name="search" /><span className="sr-only">Search courses</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses" /></label>
        <div className="filter-pills">{categories.map((f) => <button className={filter === f ? "active" : ""} onClick={() => setFilter(f)} key={f}>{f}</button>)}</div>
      </div>
      {filtered.length ? <div className="course-grid course-directory">{filtered.map((c) => <CourseCard course={c} onSelect={() => selectCourse(c)} key={c.title} />)}</div> : <div className="empty-state"><h2>No courses found</h2><p>Try a different search or filter.</p></div>}
      <div className="course-detail" id="course-detail"><div><span className="eyebrow">Confirmed vocational programme</span><h2>{selected.title}</h2><p className="lead">{selected.description}</p><div className="study-option-picker"><strong>Choose a study option</strong>{["One-year programme", "1-month short course", "3-month short course", "6-month short course"].map((option) => <button key={option} className={studyOption === option ? "active" : ""} onClick={() => setStudyOption(option)}>{option}</button>)}</div></div>
        <div className="detail-list">{[["Course overview", selected.description], ["Learning approach", "Practical, skills-focused learning supported by instruction and applied activities."], ["Full programme duration", "One year."], ["Short-course options", "One month, three months or six months."], ["Entry requirements", "Contact the centre for confirmed entry requirements for your selected study option."], ["Qualification", "The qualification and examining body require confirmation from the centre."], ["Fees", "Boarding students: $390 per term. Day students: $140 per term. Short courses: fees depend on how long the course will take—contact the centre for exact figures."], ["How to apply", "Choose a study option, then complete the application interest form to receive the official application instructions."]].map(([k, v]) => <div key={k}><strong>{k}</strong><p>{v}</p></div>)}<button className="action action-primary" onClick={() => applyForCourse(selected.title, studyOption)}>Apply for {studyOption} <Icon name="arrow" size={17} /></button></div>
      </div>
    </div></section>
    <InnovationHub />
    <ClosingCTA />
  </main>;
}

function Admissions() {
  const [openFaq, setOpenFaq] = useState(0);
  const faqs = [
    ["When is the next intake?", "Nyamururo VTC is now accepting applications for the January 2027 intake across all seven vocational programmes. The ICT Innovation Hub is not currently accepting applications."],
    ["How long are the vocational courses?", "Each of the seven vocational programmes has a one-year study option. Short courses are also available for one month, three months or six months."],
    ["How long is the ICT Innovation Hub programme?", "The ICT Innovation Hub programme runs for one year across its Software Development, Product Design and Digital Marketing pathways."],
    ["What documents are required?", "The official document list is awaiting confirmation from the centre. Do not submit original documents without guidance."],
    ["What are the course fees?", "Boarding students pay $390 per term, and day students pay $140 per term. For short courses (1, 3 or 6 months), fees depend on how long the course will take—contact the centre for exact short-course fees."],
    ["Does this form secure a place?", "Submitting this form sends your application directly to the Nyamururo VTC admissions team (nyamurorovtc2025@gmail.com), who will contact you with official registration steps and confirmation."],
  ];
  return <main><PageHero label="Admissions" title="Your practical journey begins with a clear next step." copy="Apply for the January 2027 VTC intake at Nyamururo Vocational Training Centre (Nyamuroro VTC) in Gokwe North, Zimbabwe—boarding ($390/term), day ($140/term), and short-course options available." />
    <section className="admissions-options"><div className="container"><span className="eyebrow">Learning opportunities</span><div className="admission-choice-grid"><article><span>01</span><h2>Seven vocational programmes</h2><p>Choose a one-year programme or a focused short course lasting one month, three months or six months.</p><Action page="courses" variant="text">Browse vocational courses</Action></article><article className="digital-choice"><span>02 · New</span><h2>ICT Innovation Hub</h2><p>Choose a one-year digital pathway in software development, product design or digital marketing.</p><Action page="courses" variant="text">Explore the Innovation Hub</Action></article></div></div></section>
    <section className="section"><div className="container content-grid"><SectionHeading label="How to apply" title="A simple four-step process." /><div className="vertical-process">{["Explore the available programmes", "Review confirmed entry requirements", "Request the official application form and instructions", "Submit your application as directed by the centre"].map((s, i) => <div key={s}><span>{i + 1}</span><p>{s}</p></div>)}</div></div></section>
    <section className="section soft-section" id="application-form"><div className="container form-layout"><div><SectionHeading label="Apply" title="Start your application." copy="Select a programme and share your details, or visit the centre in person to drop off your application." /><div className="notice">Submissions go directly to <strong>nyamurorovtc2025@gmail.com</strong>. You can also drop off applications in person at Nyamururo VTC or call +263 77 634 7715 / +263 77 380 6274 Monday to Friday, 07:45 – 16:00.</div></div><ApplicationForm /></div></section>
    <section className="section"><div className="container faq-layout"><SectionHeading label="Frequently asked questions" title="Helpful answers, without the guesswork." /><div className="faq-list">{faqs.map(([q, a], i) => <article className={openFaq === i ? "open" : ""} key={q}><button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i}><span>{q}</span><b>+</b></button>{openFaq === i && <p>{a}</p>}</article>)}</div></div></section>
  </main>;
}

function ApplicationForm({ contact = false }: { contact?: boolean }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [queued, setQueued] = useState(false);
  useEffect(() => {
    const retry = () => {
      void flushQueue();
    };
    retry();
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, []);
  const selectedCourse = window.sessionStorage.getItem("applicationCourse") ?? courses[0].title;
  const selectedStudyOption = window.sessionStorage.getItem("applicationStudyOption") ?? "One-year programme";
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const next: Record<string, string> = {};
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const course = String(data.get("course") ?? "").trim();
    const studyOption = String(data.get("studyOption") ?? "").trim();
    const method = String(data.get("method") ?? "Phone").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!name) next.name = "Please enter your full name.";
    if (!phone) next.phone = "Please enter a phone number.";
    if (contact && !message) next.message = "Please tell us how we can help.";
    if (method === "Email" && !email) next.email = "Please enter your email address so we can reply.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const badFile = files.find((f) => f.size > MAX_UPLOAD_BYTES || !ALLOWED_UPLOAD_TYPES.includes(f.type));
    if (badFile) {
      setSubmitError(`"${badFile.name}" cannot be uploaded. Please use PDF, JPG, PNG or Word files under 5 MB.`);
      return;
    }

    const subject = contact
      ? `Nyamururo VTC Contact Enquiry — ${name}`
      : `Nyamururo VTC Application — ${course} (${name})`;
    const mailBody = [
      `Full Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email || "Not provided"}`,
      `Programme: ${course}`,
      `Study Option: ${studyOption}`,
      `Preferred Contact Method: ${method}`,
      ...(!contact && files.length ? [`Attached Documents (attach manually in email): ${files.map((f) => f.name).join(", ")}`] : []),
      "",
      ...(contact ? ["Message:", message] : []),
    ].join("\n");
    setMailtoHref(`mailto:nyamurorovtc2025@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`);
    setSubmitting(true);
    setSubmitError(null);
    setSubmitted(false);
    setQueued(false);
    const enquiry: Enquiry = {
      type: contact ? "contact" : "application",
      name,
      phone,
      email,
      programme: course,
      studyOption,
      preferredContact: method,
      message: contact ? message : "",
      attachments: files.map((f) => f.name).join(", "),
    };
    try {
      if (files.length > 0) {
        // Documents go to the Apps Script, which saves them to Google Drive.
        await postWithFiles(enquiry, files);
      } else {
        try {
          await postEnquiry(enquiry);
        } catch (err) {
          if (!(err instanceof RetryableError)) throw err;
          // The submit function is unreachable: send straight to FormSubmit instead.
          try {
            await sendDirect(enquiry, subject, []);
          } catch {
            // Keep the text enquiry on this device and retry later.
            queueEnquiry(enquiry);
            setQueued(true);
            form.reset();
            return;
          }
        }
      }
      setSubmitted(true);
      setFiles([]);
      form.reset();
    } catch {
      setSubmitError("We could not send your submission automatically right now. Please click below to send it directly via your email app.");
    } finally {
      setSubmitting(false);
    }
  };
  return <form className="enquiry-form" onSubmit={submit} noValidate>
    {queued && <div className="success" role="status"><strong>Saved on this device.</strong><p>Your connection dropped, so your details are saved and will be sent automatically when you are back online. If it is urgent, call +263 77 634 7715 or +263 77 380 6274.</p></div>}
    {submitted && <div className="success" role="status"><strong>{contact ? "Enquiry sent successfully." : "Application submitted successfully."}</strong><p>Your details have been sent to nyamurorovtc2025@gmail.com. Our team will respond via your preferred contact method.</p></div>}
    {submitError && <div className="form-error" role="alert"><strong>Automatic submission unavailable</strong><p>{submitError}</p>{mailtoHref && <a className="action action-primary" href={mailtoHref}>Send via email app <Icon name="arrow" size={17} /></a>}</div>}
    <div className="field-row"><Field label="Full name" name="name" error={errors.name} /><Field label="Phone number" name="phone" type="tel" error={errors.phone} /></div>
    <div className="field-row"><Field label="Email address (optional)" name="email" type="email" error={errors.email} /><label className="field"><span>Programme applying for</span><select name="course" defaultValue={selectedCourse}><optgroup label="Vocational programmes">{courses.map((course) => <option key={course.title}>{course.title}</option>)}</optgroup><optgroup label="ICT Innovation Hub">{digitalPathways.map((pathway) => <option key={pathway.title}>{pathway.title}</option>)}</optgroup><option>Not sure yet</option></select></label></div>
    <label className="field"><span>Preferred study option</span><select name="studyOption" defaultValue={selectedStudyOption}><option value="One-year programme">One-year vocational programme</option><option value="1-month short course">1-month vocational short course</option><option value="3-month short course">3-month vocational short course</option><option value="6-month short course">6-month vocational short course</option><option value="One-year ICT Innovation Hub programme">One-year ICT Innovation Hub programme</option></select></label>
    <fieldset><legend>Preferred contact method</legend><label><input type="radio" name="method" value="Phone" defaultChecked /> Phone</label><label><input type="radio" name="method" value="Email" /> Email</label></fieldset>
    {contact ? (
      <label className="field"><span>Message</span><textarea name="message" rows={5} aria-invalid={!!errors.message} />{errors.message && <small>{errors.message}</small>}</label>
    ) : (
      <div className="field upload-field">
        <span>Upload documents <em>(Optional)</em></span>
        <p className="upload-hint">Optional — attach your result slip, CV, or supporting documents if available (PDF, JPG, PNG, DOC/DOCX).</p>
        <input
          type="file"
          name="attachment"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />
        {files.length > 0 && (
          <ul className="upload-list">
            {files.map((f) => <li key={f.name}>{f.name} ({Math.max(1, Math.round(f.size / 1024))} KB)</li>)}
          </ul>
        )}
      </div>
    )}
    <button className="action action-primary" type="submit" disabled={submitting}>{submitting ? "Sending..." : contact ? "Send contact enquiry" : "Submit application"} <Icon name="arrow" size={17} /></button>
  </form>;
}

function Field({ label, name, type = "text", error }: { label: string; name: string; type?: string; error?: string }) {
  return <label className="field"><span>{label}</span><input name={name} type={type} aria-invalid={!!error} />{error && <small>{error}</small>}</label>;
}

function StudentLife() {
  const workshopHighlights = [
    { src: photos.hospitalityPrep, dept: "Hotel & Hospitality", title: "Culinary preparation & knife skills", caption: "Hospitality trainees in full chef attire preparing fresh ingredients in the training kitchen." },
    { src: photos.mechanicsWorkshop, dept: "Motor Mechanics", title: "Transmission & gearbox inspection", caption: "Trainees and their instructor examining mechanical assemblies together in the mechanics bay." },
    { src: photos.carpentryCabinet, dept: "Carpentry and Joinery", title: "Cabinet & counter finishing", caption: "Hands-on joinery and surface finishing on a full-scale timber counter." },
    { src: photos.metalWorkbench, dept: "Metal Fabrication and Welding", title: "Bench vice & steel forming", caption: "Measuring, bending and checking steel stirrups and structural components." },
    { src: photos.buildingHouse, dept: "Building", title: "Blockwork & structural masonry", caption: "Constructing full-scale concrete-block walls with decorative brickwork pillars." },
    { src: photos.weldingArcSpark, dept: "Metal Fabrication and Welding", title: "Arc welding & steel fabrication", caption: "Trainees welding and cutting steel channels outdoors during practical fabrication." },
    { src: photos.carpentryCeiling, dept: "Carpentry and Joinery", title: "Interior ceiling installation", caption: "Teamwork on scaffolding fitting ceiling boards to timber roof trusses." },
  ];
  return <main><PageHero label="Student life" title="Learn together. Make something real." copy="A future home for approved stories about workshops, classroom learning, projects and the people who make the centre a community." image={photos.weldingSteelPrep} imageAlt="Metal Fabrication and Welding trainees preparing steel channels together at Nyamururo VTC" />
    <section className="section"><div className="container"><SectionHeading label="The student experience" title="More than technical knowledge." copy="Practical education also develops problem-solving, communication, patience and pride in work." /><div className="three-grid"><InfoBlock number="01" title="Workshop practice" text="Build familiarity with tools, materials and methods through guided practice." /><InfoBlock number="02" title="Collaboration" text="Learn alongside peers, share ideas and solve practical challenges together." /><InfoBlock number="03" title="Student projects" text="Put learning into action through purposeful exercises and completed work." /></div></div></section>
    <section className="section soft-section"><div className="container">
      <div className="heading-row"><SectionHeading label="Life in the workshops" title="Trainees at work across departments." copy="Real moments from Nyamururo VTC workshops and practical training sites." /><Action page="gallery" variant="outline">Open full gallery</Action></div>
      <div className="workshop-grid">{workshopHighlights.map((item) => <article className="workshop-card" key={item.title}><div className="workshop-image"><Image src={item.src} alt={`${item.dept}: ${item.title}`} /><span>{item.dept}</span></div><div className="workshop-body"><h3>{item.title}</h3><p>{item.caption}</p></div></article>)}</div>
      <div className="feature-banner"><Image src={photos.carpentryShelf} alt="Carpentry trainee beside a completed three-tier wooden shelf in the workshop" /><div><span className="eyebrow">Real work, real learning</span><h2>Every project is a chance to progress.</h2><Action page="gallery" variant="light">View the gallery</Action></div></div>
    </div></section></main>;
}

function News() {
  const [category, setCategory] = useState("All");
  const categories = ["All", "News", "Events"];
  const shown = category === "All" ? news : news.filter((n) => n.category === category);
  return <main><PageHero label="News & events" title="Stories, notices and centre updates." copy="A clear editorial space for verified announcements and approved stories from Nyamururo VTC." />
    <section className="section soft-section"><div className="container">
      <div className="featured-news">
        <div className="featured-news-copy">
          <span className="eyebrow">Featured news · 1 October 2026</span>
          <h2>Nyamururo AI, Digital and Innovation Hub Officially Opened</h2>
          <p className="lead">The Nyamururo AI, Digital and Innovation Hub officially opened at Nyamururo Vocational Training Centre in Gokwe North, Zimbabwe on 1 October 2026.</p>
          <p>It is Zimbabwe&apos;s first rural AI digital innovation hub, designed to expand digital skills, coding, and AI access for rural youth through practical training in software development, product design, and digital marketing.</p>
          <div className="featured-news-details">
            <div><strong>Opening date</strong><p>1 October 2026</p></div>
            <div><strong>Location</strong><p>Nyamururo Vocational Training Centre, Gokwe North, Zimbabwe</p></div>
            <div><strong>Partners</strong><p>Established by Zimbabwe&apos;s Ministry of Youth Empowerment, Development and Vocational Training, UNDP Zimbabwe, and Uncommon.org, with support from the Ministry of Information Communication Technology (ICT) and other ministries.</p></div>
          </div>
        </div>
        <div className="featured-news-photos">
          <figure className="featured-news-main"><Image src={photos.hubOpeningGroup} alt="Official opening of the Nyamururo VTC AI, Digital and Innovation Hub on 1 October 2026 with partners, officials, and learners" /><figcaption>Official opening group photo in front of the Nyamururo VTC AI, Digital and Innovation Hub</figcaption></figure>
          <figure><Image src={photos.hubOpeningCohort} alt="Pioneer learners celebrating outside the Nyamururo VTC AI, Digital and Innovation Hub" /></figure>
          <figure><Image src={photos.hubOpeningTeam} alt="Pioneer learners with the Uncommon.org facilitation and leadership team" /></figure>
        </div>
      </div>
    </div></section>
    <section className="section"><div className="container"><div className="filter-pills news-filters">{categories.map((c) => <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="news-grid">{shown.map((item) => <NewsCard item={item} key={item.title} />)}</div><div className="notice below">Official announcements and January 2027 intake notices from Nyamururo Vocational Training Centre.</div></div></section>
  </main>;
}

function Gallery() {
  const [department, setDepartment] = useState("All");
  const departments = ["All", "Hotel & Hospitality", "ICT Innovation Hub", "Building", "Carpentry and Joinery", "Motor Mechanics", "Metal Fabrication and Welding"];
  const images: { src: string; alt: string; dept: string; verified: boolean }[] = [
    { src: photos.hospitality, alt: "Nyamururo VTC Hospitality trainees in chef uniforms cooking together in the training kitchen", dept: "Hotel & Hospitality", verified: true },
    { src: photos.hospitalityPrep, alt: "Hospitality trainees slicing fresh vegetables during practical culinary training", dept: "Hotel & Hospitality", verified: true },
    { src: photos.hospitalityCooking, alt: "Hospitality trainees preparing hot dishes on the training kitchen stove", dept: "Hotel & Hospitality", verified: true },
    { src: photos.hubOpeningGroup, alt: "Official opening of the Nyamururo VTC AI, Digital and Innovation Hub on 1 October 2026", dept: "ICT Innovation Hub", verified: true },
    { src: photos.hubOpeningCohort, alt: "Pioneer learners celebrating outside the Nyamururo VTC AI, Digital and Innovation Hub", dept: "ICT Innovation Hub", verified: true },
    { src: photos.hubOpeningTeam, alt: "Pioneer cohort with Uncommon.org mentors at the Nyamururo VTC AI, Digital and Innovation Hub", dept: "ICT Innovation Hub", verified: true },
    { src: photos.ict, alt: "Learners working on laptops inside the Nyamururo VTC ICT Innovation Hub", dept: "ICT Innovation Hub", verified: true },
    { src: photos.software, alt: "ICT Innovation Hub learners practising programming on laptops", dept: "ICT Innovation Hub", verified: true },
    { src: photos.marketing, alt: "Official visit and launch session at the Nyamururo VTC ICT Innovation Hub", dept: "ICT Innovation Hub", verified: true },
    { src: photos.product, alt: "Guided digital skills and design session in the ICT Innovation Hub", dept: "ICT Innovation Hub", verified: true },
    { src: photos.buildingHouse, alt: "Concrete-block building project with decorative brickwork pillars", dept: "Building", verified: true },
    { src: photos.mechanicsWorkshop, alt: "Motor Mechanics trainees and instructor inspecting transmission assemblies", dept: "Motor Mechanics", verified: true },
    { src: photos.carpentryCabinet, alt: "Carpentry and Joinery trainees finishing a custom timber counter", dept: "Carpentry and Joinery", verified: true },
    { src: photos.weldingTrusses, alt: "Metal Fabrication and Welding trainees erecting a structural steel roof frame", dept: "Metal Fabrication and Welding", verified: true },
    { src: photos.weldingArcSpark, alt: "Trainees arc welding steel channels on the Nyamururo VTC grounds", dept: "Metal Fabrication and Welding", verified: true },
    { src: photos.buildingTank, alt: "Building trainees constructing masonry walls and timber formwork", dept: "Building", verified: true },
    { src: photos.carpentrySaw, alt: "Carpentry and Joinery trainee operating a table saw in the woodworking workshop", dept: "Carpentry and Joinery", verified: true },
    { src: photos.metalWorkbench, alt: "Metal Fabrication and Welding trainee forming steel stirrups at a bench vice", dept: "Metal Fabrication and Welding", verified: true },
    { src: photos.weldingSteelPrep, alt: "Metal Fabrication and Welding trainees laying out steel channels for assembly", dept: "Metal Fabrication and Welding", verified: true },
    { src: photos.carpentryCeiling, alt: "Trainees installing ceiling boards onto timber roof trusses", dept: "Carpentry and Joinery", verified: true },
    { src: photos.buildingStructure, alt: "Completed brick and wire-mesh structure built during practical training", dept: "Building", verified: true },
    { src: photos.weldingYardFabrication, alt: "Metal Fabrication and Welding team preparing steel sections in the yard", dept: "Metal Fabrication and Welding", verified: true },
    { src: photos.carpentryShelf, alt: "Carpentry and Joinery trainee beside a finished three-tier wooden shelf", dept: "Carpentry and Joinery", verified: true },
    { src: photos.carpentryBed, alt: "Handcrafted wooden bed frame with turned legs", dept: "Carpentry and Joinery", verified: true },
  ];
  const visible = department === "All" ? images : images.filter((img) => img.dept === department);
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => {
    setSelected(null);
  }, [department]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (selected === null) return;
      if (e.key === "Escape") setSelected(null);
      if (e.key === "ArrowRight") setSelected((selected + 1) % visible.length);
      if (e.key === "ArrowLeft") setSelected((selected - 1 + visible.length) % visible.length);
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [selected, visible.length]);
  return <main><PageHero label="Gallery" title="Practical learning, in focus." copy="Workshop and practical project photography from Nyamururo VTC departments." />
    <section className="section"><div className="container">
      <div className="filter-pills news-filters">{departments.map((d) => <button key={d} className={department === d ? "active" : ""} onClick={() => setDepartment(d)}>{d}</button>)}</div>
      <div className="masonry-gallery">{visible.map((img, i) => <button key={img.src} onClick={() => setSelected(i)}><Image src={img.src} alt={img.alt} /><span><small>{img.dept}</small>{img.alt}</span></button>)}</div>
    </div></section>
    {selected !== null && visible[selected] && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer"><button className="lightbox-close" onClick={() => setSelected(null)} aria-label="Close image"><Icon name="close" size={28} /></button><button onClick={() => setSelected((selected - 1 + visible.length) % visible.length)} aria-label="Previous image">‹</button><figure><Image src={visible[selected].src} alt={visible[selected].alt} /><figcaption>{visible[selected].alt} · {visible[selected].verified ? `${visible[selected].dept} · Nyamururo VTC` : "Temporary representative photography"}</figcaption></figure><button onClick={() => setSelected((selected + 1) % visible.length)} aria-label="Next image">›</button></div>}
  </main>;
}

function Contact() {
  return <main><PageHero label="Contact us" title="Let’s talk about your next step." copy="Reach out to Nyamururo Vocational Training Centre by phone, email or enquiry form." />
    <section className="section"><div className="container contact-grid"><div><SectionHeading label="Centre information" title="Visit or contact Nyamururo VTC." /><div className="contact-list"><div><Icon name="map" /><span><strong>Location</strong><p>Nyamururo, Gokwe North, Nembudziya, Zimbabwe</p></span></div><div><Icon name="phone" /><span><strong>Telephone</strong><p><a href="tel:+263776347715">+263 77 634 7715</a><br /><a href="tel:+263773806274">+263 77 380 6274</a></p></span></div><div><Icon name="mail" /><span><strong>Email</strong><p><a href="mailto:nyamurorovtc2025@gmail.com">nyamurorovtc2025@gmail.com</a></p></span></div><div><Icon name="calendar" /><span><strong>Opening hours</strong><p>Monday – Friday<br />07:45 – 16:00</p></span></div></div><div className="map-placeholder"><Icon name="map" size={36} /><strong>Map location pending verification</strong><p>An accurate map will be added after the centre confirms its precise location.</p></div></div><ApplicationForm contact /></div></section>
  </main>;
}

function NotFound() {
  return <main>
    <PageHero label="404 · Page not found" title="We couldn&apos;t find that page." copy="The link you followed may be outdated or mistyped. Use the links below to explore Nyamururo Vocational Training Centre." />
    <section className="section"><div className="container">
      <div className="button-row">
        <Action page="home">Back to home</Action>
        <Action page="courses" variant="outline">Explore courses</Action>
        <Action page="admissions" variant="text">Admissions</Action>
        <Action page="contact" variant="text">Contact us</Action>
      </div>
    </div></section>
  </main>;
}

function IntakeFloatingNotice({ page }: { page: RoutePage }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (page === "admissions" || page === "not-found") {
      setVisible(false);
      return;
    }
    if (visible) return;
    const delay = window.sessionStorage.getItem("intakeNoticeShown") ? 30000 : 2500;
    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem("intakeNoticeShown", "1");
      setVisible(true);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [visible, page]);
  if (!visible || page === "admissions" || page === "not-found") return null;
  return <aside className="intake-toast" aria-label="January 2027 Intake announcement">
    <button className="intake-toast-close" onClick={() => setVisible(false)} aria-label="Dismiss intake notice"><Icon name="close" size={16} /></button>
    <span className="intake-toast-badge">January 2027 Intake</span>
    <h3>Applications Now Open</h3>
    <p>Recruiting across all 7 vocational programmes (1-year &amp; short courses). ICT Hub closed for this intake.</p>
    <div className="intake-toast-actions">
      <a className="action action-primary" href={pageToPath("admissions")} onClick={handleNavClick("admissions", () => { setVisible(false); window.setTimeout(() => document.getElementById("application-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120); })}>Apply now <Icon name="arrow" size={15} /></a>
      <a className="intake-toast-link" href={pageToPath("courses")} onClick={handleNavClick("courses", () => setVisible(false))}>Courses</a>
    </div>
  </aside>;
}

function App() {
  const [page, setPage] = useState<RoutePage>(getPageFromLocation);
  useEffect(() => {
    const update = () => setPage(getPageFromLocation());
    window.addEventListener("popstate", update);
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("hashchange", update);
    };
  }, []);
  useEffect(() => {
    applyPageSeo(page);
  }, [page]);
  useScrollReveal(page);
  const pages: Record<RoutePage, ReactNode> = {
    home: <Home />, about: <About />, courses: <Courses />, admissions: <Admissions />,
    "student-life": <StudentLife />, news: <News />, gallery: <Gallery />, contact: <Contact />,
    "not-found": <NotFound />,
  };
  return <><WaveCanvas /><Header page={page} />{pages[page]}<Footer /><IntakeFloatingNotice page={page} /></>;
}

export default App;
