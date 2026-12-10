export type Page = "home" | "about" | "courses" | "admissions" | "student-life" | "news" | "gallery" | "contact";
export type RoutePage = Page | "not-found";

export const SITE_URL = "https://www.nyamurorovtc.co.zw";

type PageSeo = {
  title: string;
  description: string;
  path: string;
  ogImage: string;
  ogImageAlt: string;
};

export const PAGE_SEO: Record<Page, PageSeo> = {
  home: {
    title: "Nyamururo VTC (Nyamuroro Vocational Training Centre) | Gokwe North, Zimbabwe",
    description:
      "Nyamururo Vocational Training Centre (Nyamuroro VTC) in Gokwe North, Zimbabwe offers 1-year and short VTC courses in Hospitality, Building, Carpentry, Mechanics, Plumbing, Welding & ICT.",
    path: "/",
    ogImage: `${SITE_URL}/images/news/hub-opening-group.jpg`,
    ogImageAlt: "Nyamururo Vocational Training Centre and AI, Digital and Innovation Hub in Gokwe North, Zimbabwe",
  },
  about: {
    title: "About Nyamururo VTC (Nyamuroro) | Gokwe North, Zimbabwe",
    description:
      "Learn about Nyamururo Vocational Training Centre (Nyamuroro VTC) in Gokwe North, Nembudziya, Midlands, Zimbabwe — our practical VTC workshops, training philosophy, and community impact.",
    path: "/about",
    ogImage: `${SITE_URL}/images/departments/building-brick-structure.jpg`,
    ogImageAlt: "Practical brickwork and construction training at Nyamururo Vocational Training Centre",
  },
  courses: {
    title: "VTC Courses & Short Courses in Zimbabwe | Nyamururo VTC",
    description:
      "Explore 7 confirmed VTC programmes at Nyamururo VTC in Gokwe North, Zimbabwe (Hospitality, Building, Carpentry & Joinery, Clothing & Textiles, Motor Mechanics, Plumbing, Metal Fabrication & Welding) plus 1, 3 & 6-month short courses and ICT Hub.",
    path: "/courses",
    ogImage: `${SITE_URL}/images/departments/welding-steel-trusses.jpg`,
    ogImageAlt: "Metal Fabrication and Welding trainees assembling steel roof trusses at Nyamururo VTC",
  },
  admissions: {
    title: "VTC Admissions, Fees & January 2027 Intake | Nyamururo VTC",
    description:
      "Apply online for the January 2027 VTC intake at Nyamururo VTC (Nyamuroro) in Gokwe North, Zimbabwe. Boarding VTC fees ($390/term), day fees ($140/term), short courses, and FAQs.",
    path: "/admissions",
    ogImage: `${SITE_URL}/images/departments/carpentry-cabinet-finishing.jpg`,
    ogImageAlt: "Carpentry and Joinery trainees working in the Nyamururo VTC workshop",
  },
  "student-life": {
    title: "Student Life & VTC Workshops | Nyamururo Vocational Training Centre",
    description:
      "Discover hands-on VTC workshop training, collaboration, and student projects across Hospitality, Motor Mechanics, Carpentry, Building, and Welding at Nyamururo VTC in Gokwe North, Zimbabwe.",
    path: "/student-life",
    ogImage: `${SITE_URL}/images/departments/welding-steel-prep.jpg`,
    ogImageAlt: "Nyamururo VTC trainees collaborating on steel fabrication in the campus workshop",
  },
  news: {
    title: "News, Events & VTC Intakes | Nyamururo Vocational Training Centre",
    description:
      "Official announcements from Nyamururo VTC (Nyamuroro) including the opening of Zimbabwe's first rural AI, Digital and Innovation Hub in Gokwe North and January 2027 VTC intake updates.",
    path: "/news",
    ogImage: `${SITE_URL}/images/news/hub-opening-group.jpg`,
    ogImageAlt: "Official opening of the Nyamururo AI, Digital and Innovation Hub in Gokwe North, Zimbabwe",
  },
  gallery: {
    title: "Campus & VTC Workshop Gallery | Nyamururo Vocational Training Centre",
    description:
      "Browse photos of practical VTC workshops, student projects, and the ICT Innovation Hub at Nyamururo Vocational Training Centre in Gokwe North, Zimbabwe.",
    path: "/gallery",
    ogImage: `${SITE_URL}/images/departments/hospitality-cooking-2.jpg`,
    ogImageAlt: "Hospitality trainees preparing meals in the Nyamururo VTC training kitchen",
  },
  contact: {
    title: "Contact Nyamururo VTC | Gokwe North, Nembudziya, Zimbabwe",
    description:
      "Contact Nyamururo Vocational Training Centre (Nyamuroro VTC) in Nyamururo, Gokwe North, Nembudziya, Zimbabwe. Call +263 77 634 7715 / +263 77 380 6274 or email nyamurorovtc2025@gmail.com.",
    path: "/contact",
    ogImage: `${SITE_URL}/images/news/hub-opening-group.jpg`,
    ogImageAlt: "Nyamururo Vocational Training Centre in Gokwe North, Zimbabwe",
  },
};

function setMetaTag(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

export function applyPageSeo(page: RoutePage) {
  if (page === "not-found") {
    document.title = "Page Not Found | Nyamururo Vocational Training Centre";
    setMetaTag("name", "robots", "noindex, follow");
    setMetaTag(
      "name",
      "description",
      "The requested page could not be found on Nyamururo Vocational Training Centre. Explore our vocational courses, admissions, news, or contact us.",
    );
    return;
  }

  const seo = PAGE_SEO[page];
  const canonicalUrl = `${SITE_URL}${seo.path}`;

  document.title = seo.title;
  setCanonical(canonicalUrl);
  setMetaTag("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
  setMetaTag("name", "description", seo.description);

  setMetaTag("property", "og:title", seo.title);
  setMetaTag("property", "og:description", seo.description);
  setMetaTag("property", "og:url", canonicalUrl);
  setMetaTag("property", "og:image", seo.ogImage);
  setMetaTag("property", "og:image:alt", seo.ogImageAlt);

  setMetaTag("name", "twitter:title", seo.title);
  setMetaTag("name", "twitter:description", seo.description);
  setMetaTag("name", "twitter:image", seo.ogImage);
}
