import React, { useEffect, useRef, useState } from 'react';
import Auditorium from '../../assets/Infrastracture/Ground.jpg';
import groundImg from '../../assets/Infrastracture/Auditorium1.jpeg';
import sideviewImg from '../../assets/Infrastracture/image.jpeg';
import classroomImg from '../../assets/School/classrooms.jpg';
import officeImg from '../../assets/School/office.avif';
import prayerImg from '../../assets/School/students.png';
import studentsImg from '../../assets/School/students.jpg';
import footballImg from '../../assets/Sports/Football.jpg';
import hockeyImg from '../../assets/Sports/Hocky.jpg';
import nccImg from '../../assets/NCC/ncc.jpeg';
import scoutsImg from '../../assets/Scouts/Scouts.jpg';
import bandImg from '../../assets/Band/Band.jpeg';
import jrcImg from '../../assets/JRC/JRC-Cadets.png';
import basketballImg from '../../assets/Sports/basketball.png';
import nss1Img from '../../assets/NSS/nss1.png';
import rrcImg from '../../assets/RRC/rcc.jpg';
import ysm from '../../assets/Ysm/image.png'
import physicsLabImg from '../../assets/Labs/physics.png';
import chemistryLabImg from '../../assets/Labs/Chemistry.png';
import bioLabImg from '../../assets/Labs/bio.png';
import computerLabImg from '../../assets/Labs/computerLab.png';
import libraryShelvesImg from '../../assets/library/library1.jpeg';
import libraryCabinetsImg from '../../assets/library/library2.jpeg';
import libraryReadingImg from '../../assets/library/library3.jpeg';
import libraryReferenceImg from '../../assets/library/library4.jpeg';
import { useScrollReveal } from '../../utils/useScrollReveal';
import { PageHero } from '../../components/public/PageHero';
import  Electoral from '../../assets/Litracy/image.png';
import drugimg from '../../assets/drugs/image.png';
import ngcImg from '../../assets/green/green.jpg';
import {
  IconBuilding,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
} from '../../components/common/Icons';
import './FacilitiesPage.css';

const SLIDE_MS = 5000;

const FACILITY_STATS = [
  { value: '2,100+', label: 'Active Students' },
  { value: '50+', label: 'Years of Eminence' },
  { value: '11+', label: 'Student Wings & Clubs' },
  { value: '100%', label: 'Board Exam Rigor' },
];

const FACILITY_LINKS = [
  { id: 'facilities-clubs', label: 'Clubs' },
  { id: 'facilities-labs', label: 'Labs' },
  { id: 'facilities-library', label: 'Library' },
  { id: 'facilities-infrastructure', label: 'Infrastructure' },
];

const scrollToFacility = (id) => {
  const target = document.getElementById(id);
  if (!target) return;
  const header = document.querySelector('.public-header');
  const headerStyle = header ? window.getComputedStyle(header) : null;
  const headerCovers =
    headerStyle && (headerStyle.position === 'fixed' || headerStyle.position === 'sticky');
  const offset = headerCovers ? header.getBoundingClientRect().height + 16 : 16;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
};

const YOUTH_WINGS = [
  {
    tag: 'National Cadet Corps (NCC)',
    title: 'NCC Unit — 4(TN) Engr Coy NCC',
    image: nccImg,
    alt: 'NCC Cadets 4(TN) Engr Coy',
    paragraphs: [
      'The NCC unit of St. Britto Higher Secondary School, Madurai, plays a cornerstone role in cultivating discipline, national unity, and leadership among youth. Operating under the expert mentorship of 4(TN) Engr Coy NCC, cadets actively participate in social service campaigns, flood relief assistance, drill competitions, and ceremonial guard-of-honour presentations.',
      'Regular weekly parades, physical fitness sessions, and drill practices are conducted on the school grounds to build endurance, focus, and teamwork. Cadets actively attend Combined Annual Training Camps (CATC) and specialized engineering camps, where they receive hands-on training in map reading, field craft, disaster management, and weapon handling. Cadets are systematically trained and mentored to appear for and excel in the NCC “A” Certificate examination.',
    ],
    points: [
      'Swachh Bharat cleanliness drives and tree plantation',
      'Blood donation awareness, traffic control, and anti-drug rallies',
    ],
  },
  {
    tag: 'Bharat Scouts Movement',
    title: 'Scout Movement — St. Britto Troop',
    image: scoutsImg,
    alt: 'Bharat Scouts Movement',
    paragraphs: [
      'At our school, more than 100 Scout boys actively participate in the Bharat Scout Movement. They receive systematic and regular training to develop their skills, discipline, leadership qualities, and character.',
      'The Bharat Scouts and Guides is a worldwide youth movement established to promote the physical, mental, and spiritual development of young people. It was founded in 1907 in England by Lieutenant General Robert Baden-Powell.',
      'The movement is a voluntary organization that nurtures good character, a spirit of service, discipline, leadership, and responsibility among students. Its primary objective is to develop young people into responsible and ideal citizens. Through practical training, students learn to help others, protect the environment, and build self-confidence.',
      'The Scout Movement at our school is successfully guided and coordinated by Mr. S. Ponraj, Graduate Teacher, St. Britto Higher Secondary School, Madurai – 16.',
    ],
  },
  {
    tag: 'School Band Troupe',
    title: 'St. Britto Band Troupe (Estd. 1994)',
    image: bandImg,
    alt: 'Britto Band Troupe',
    paragraphs: [
      'The St. Britto Band Troupe was started in the year 1994 and has been functioning wonderfully until today. Our school band plays a primary role in grandly kicking off all the functions held at the school.',
      'The main objective of the Britto Band Troupe is to welcome special guests during events and entertain them. Our Britto Band Troupe takes the lead and adds grandeur to all functions and parade events held at the school.',
      'From the time the Britto Band Troupe was founded, the following teachers have served as secretaries and guided the troupe wonderfully:',
    ],
    points: [
      '1994-1999: Teacher Mr. A. Carlos Justin',
      '1999-2008: Teacher Mr. A. Louis Amalraj',
      '2008-2017: Teacher Mr. M. S. Agnel Cretus',
      '2017-present: Teacher Mr. K. Jeyaseelan has been serving as the secretary of the Britto Band Troupe and leading it wonderfully',
    ],
  },
];

const SERVICE_WINGS = [
  {
    tag: 'JRC Wing',
    title: 'Junior Red Cross (JRC)',
    image: jrcImg,
    alt: 'Junior Red Cross Cadets',
    paragraphs: [
      'The school-level student wing of the global Red Cross Society, known as the Junior Red Cross (JRC), has been functioning in our school since its very inception. This organization carries out various activities in our school, which are listed below.',
      'From June to February, training classes are held three times a month depending on the circumstances. In these sessions, discussions and explanations are provided on:',
    ],
    points: [
      'History of the movement',
      'Health and first-aid training',
      'Personal hygiene',
      'Environmental awareness',
      'Drug awareness and its consequences',
      'Self-discipline, public welfare, national integration, and international friendship',
    ],
    closing: [
      'All of these activities are being wonderfully implemented under the guidance of the School Correspondent Rev. Fr. A. Louis and Headmaster Rev. Fr. D. Maria Arul selvam and a teacher who serves as the school’s JRC Counsellor.',
    ],
  },
  {
    tag: 'NSS Unit',
    title: 'National Service Scheme (NSS)',
    image: nss1Img,
    alt: 'NSS Community Volunteers',
    paragraphs: [
      'With the motto "Not Me But You," students of Classes 11 and 12 participate voluntarily and carry out various activities with great enthusiasm. Every year, the NSS students of our school adopt villages, interact with the villagers during a seven-day special camp, and perform many good deeds.',
    ],
    points: [
      'Every morning, dedicated NSS volunteers assist with traffic regulation and road safety near the school entrance, ensuring that all students arrive at school safely and smoothly.',
      'Volunteers actively organize and assist in general medical check-up camps on campus as well as during annual special camps,  providing essential healthcare support to students and local residents.',
      'They conduct medical camps at the school and during special camps, providing various forms of assistance.',
      "In collaboration with police officers, along with the anti-drug and Singapenn (Women's Safety) wing police personnel, they help school students act with awareness."
    ],
  },
  {
    tag: 'RRC Movement',
    title: 'Red Ribbon Club (RRC)',
    image: rrcImg,
    alt: 'Red Ribbon Club',
    paragraphs: [
      'The Red Ribbon Club (RRC) is a voluntary organization formed to create awareness about HIV and AIDS among school students. This club has been actively functioning in our school to empower students with accurate health information and social responsibility.',
      'Throughout the academic year, regular awareness sessions and peer-education classes are conducted for students. In these sessions, discussions and guidance are provided on healthy living, adolescent health, prevention of infectious diseases, blood donation awareness, and avoiding high-risk behaviours and substance abuse.',
      'To engage students creatively, various competitions such as essay writing, drawing, elocution, and quizzes are organized on health and social awareness themes. The club also observes World AIDS Day every year on December 1st by organizing awareness rallies, human chains, and pledge-taking ceremonies to spread the message to the wider community.',
    ],
  },
];

const SPECIALISED_CLUBS = [
  {
    tag: 'Creating Awareness | Building a Drug-Free Future',
    title: 'Anti-Drug Club',
    image: drugimg,
    alt: 'Anti-Drug Club campus awareness',
    paragraphs: [
      'The Anti-Drug Club of our school is committed to spreading awareness about the harmful effects of drug abuse and inspiring students to lead healthy, responsible and drug-free lives. Under the guidance of Mr. A. Francis Manuel, Secretary of the Anti-Drug Club, various awareness activities are conducted to educate and empower students.',
      'Awareness rallies, competitions, and informative talks by experts are organized to highlight the dangers of drug abuse and encourage students to make positive life choices. Through these initiatives, the club instils self-discipline, awareness and a sense of responsibility among students.',
      '“Say No to Drugs..... Say Yes to Life!”',
    ],
  },
  {
    tag: 'To create a new society',
    title: 'Young Students Movement / Young Catholic Students Movement',
    image: ysm,
    alt: 'Young Students Movement and Young Catholic Students Movement',
    paragraphs: [
      'Based on truth, justice, love, equality, and fraternity, students in society must develop themselves while also developing others to create a new society.',
      'Everyone should live with dignity in society. Equality, justice, love, truth, and peace should all prevail. Every human being must respect their fellow human beings. Individual freedom must grow. All people must act in harmony. Creating a new society that encompasses all of these is the aim of our movement.',
    ],
  },
 
  {
    tag: 'Creating Political Awarness among Students',
    title: 'Electoral Litracy Club',
    image: Electoral,
    alt: 'Electoral Litracy Club',
    paragraphs: [
      'The Electoral Literacy Club (ELC) is an initiative of the Election Commission of India (ECI) to create awareness among school students about democracy, elections, voting rights and responsible citizenship. An Electoral Literacy Club is a platform to engage school students through interesting activities and hands-on experience to sensitise them on their electoral rights and familiarise them with the electoral process of registration and voting. Activities and Games are designed to stimulate and motivate students provoking them to think and ask questions. Through ELC, Election Commission of India aims at strengthening the culture of electoral participation among young and future voters.To educate and empower students with electoral knowledge and develop responsible future voters who understand the importance of democracy, free and fair elections, and active participation in the electoral process.',
    ],
  },
  {
    tag: 'Environmental Awareness & Conservation',
    title: 'National Green Corps (NGC)',
    image: ngcImg,
    alt: 'National Green Corps (NGC) eco-club',
    paragraphs: [
      'The National Green Corps (NGC) is an organization established to foster environmental awareness and a nature-conservation mindset among school students. It is a Government of India programme that works through school eco-clubs to sensitize children about environmental issues and conservation.',
      'Objectives of the National Green Corps:',
    ],
    points: [
      'To create awareness among students about environmental protection.',
      'To protect and grow trees and plants.',
      'To prevent deforestation.',
      'To conserve water resources and use them economically.',
      'To reduce air, water, and land pollution.',
      
    ],
  },
 
];

const LABORATORIES = [
  {
    image: physicsLabImg,
    alt: 'Physics Laboratory',
    title: 'Physics Laboratory',
    description:
      'Well-equipped Physics lab with precision optics, electronics, mechanics, and measurement apparatus supporting practical higher secondary experiments.',
  },
  {
    image: chemistryLabImg,
    alt: 'Chemistry Laboratory',
    title: 'Chemistry Laboratory',
    description:
      'Modern Chemistry laboratory featuring safe analytical workstations, titration setups, re-agents, and fume ventilation for hands-on chemical analysis.',
  },
  {
    image: bioLabImg,
    alt: 'Biology Laboratory',
    title: 'Biology Laboratory',
    description:
      'Botany and Zoology lab well-equipped with compound microscopes, preserved specimens, anatomical models, and slide preparation stations.',
  },
  {
    image: computerLabImg,
    alt: 'Computer Science Laboratory',
    title: 'Computer Science Laboratory',
    description:
      'High-speed computing lab with network workstations, programming environments, and interactive digital tools for practical IT and coding education.',
  },
];

const LIBRARY = [
  {
    image: libraryShelvesImg,
    alt: 'Students reading beside open library shelves',
    title: 'Open Book Shelves',
    description:
      'Floor-to-ceiling shelves hold textbooks, stories, and general reading. Students can browse a title and read it in the library itself.',
  },
  {
    image: libraryCabinetsImg,
    alt: 'Students reading beside glass-fronted book cabinets',
    title: 'Glass-Fronted Cabinets',
    description:
      'Closed cabinets keep reference sets and older volumes in order, while students consult magazines and books beside the shelves.',
  },
  {
    image: libraryReadingImg,
    alt: 'Students selecting and reading library books',
    title: 'Quiet Reading Corner',
    description:
      'A calm corner with daylight and seating gives students a place to choose a book, sit down, and read without leaving the library.',
  },
  {
    image: libraryReferenceImg,
    alt: 'Students browsing subject books in the library',
    title: 'Subject Collections',
    description:
      'History, science, and class readers are grouped on the shelves so students can find the book they need for study or leisure reading.',
  },
];

const WingSlider = ({ items, ariaLabel }) => {
  const [index, setIndex] = useState(0);
  const pausedRef = useRef(false);
  const touchX = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      if (pausedRef.current) return;
      setIndex((current) => (current + 1) % items.length);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [items.length]);

  const goTo = (nextIndex) => {
    setIndex((nextIndex + items.length) % items.length);
  };

  return (
    <div
      className="wing-carousel reveal-init"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onPointerEnter={() => {
        pausedRef.current = true;
      }}
      onPointerLeave={() => {
        pausedRef.current = false;
      }}
      onTouchStart={(event) => {
        touchX.current = event.changedTouches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchX.current == null) return;
        const delta = event.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (delta > 40) goTo(index - 1);
        if (delta < -40) goTo(index + 1);
      }}
    >
      <button
        type="button"
        className="wing-nav prev"
        onClick={() => goTo(index - 1)}
        aria-label={`Previous ${ariaLabel}`}
      >
        <IconChevronLeft size={22} />
      </button>

      <div className="wing-stage" aria-live="polite">
        {items.map((item, itemIndex) => (
          <article
            key={item.tag}
            className={`wing-slide${itemIndex === index ? ' is-active' : ''}`}
            aria-hidden={itemIndex !== index}
          >
            <div className="wing-slide-media">
              <img
                src={item.image}
                alt={item.alt}
                loading={itemIndex === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </div>
            <div className="wing-slide-copy">
              <span className="wing-slide-tag">{item.tag}</span>
              <h3 className="wing-slide-title">{item.title}</h3>
              <div className="wing-slide-rule" aria-hidden="true" />
              <div className="wing-slide-text">
                {item.paragraphs.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex} className="wing-slide-desc">
                    {paragraph}
                  </p>
                ))}
                {item.points?.length ? (
                  <ul className="wing-slide-list">
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : null}
                {item.closing?.map((paragraph) => (
                  <p key={paragraph} className="wing-slide-desc">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <button
        type="button"
        className="wing-nav next"
        onClick={() => goTo(index + 1)}
        aria-label={`Next ${ariaLabel}`}
      >
        <IconChevronRight size={22} />
      </button>

      <div className="wing-dots" role="tablist" aria-label={ariaLabel}>
        {items.map((item, itemIndex) => (
          <button
            key={item.tag}
            type="button"
            role="tab"
            className={`wing-dot${itemIndex === index ? ' is-active' : ''}`}
            aria-selected={itemIndex === index}
            aria-label={`Show ${item.title}`}
            onClick={() => goTo(itemIndex)}
          />
        ))}
      </div>
    </div>
  );
};

export const FacilitiesPage = () => {
  useScrollReveal();

  return (
    <div className="facilities-page">
      {/* =========================================================================
          HERO BANNER
          ========================================================================= */}
      <PageHero
        icon={<IconBuilding size={16} />}
        badge="Campus & Co-Curricular Excellence"
        title="Infrastructure & Student Clubs"
        subtitle="State-of-the-art educational infrastructure paired with 11+ dynamic student Clubs fostering civic duty, physical stamina, leadership, and moral values."
        backgroundImage={groundImg}
        backgroundPosition="center 45%"
        aside={
          <>
            <div className="facilities-hero-stats" aria-label="School highlights">
              {FACILITY_STATS.map((stat) => (
                <div key={stat.label} className="facilities-hero-stat">
                  <span className="facilities-hero-stat-number">{stat.value}</span>
                  <span className="facilities-hero-stat-label">{stat.label}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="facilities-scroll-down"
              onClick={() => scrollToFacility('facilities-infrastructure')}
            >
              <IconChevronDown size={18} />
              Scroll down
            </button>
          </>
        }
      >
        <nav className="facilities-quick-nav" aria-label="Jump to a facilities section">
          {FACILITY_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              className="facilities-quick-link"
              onClick={() => scrollToFacility(link.id)}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </PageHero>

      {/* =========================================================================
          SECTION 1: SCHOOL INFRASTRUCTURE FACILITIES
          ========================================================================= */}
      <section id="facilities-infrastructure" className="infra-section reveal-init" aria-label="School Infrastructure">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Campus Amenities</span>
            <h2 className="section-heading">School Infrastructure Facilities</h2>
            <p className="facilities-section-lead">
              Expansive play arenas, ventilated digital classrooms, administrative complexes, and tranquil prayer spaces.
            </p>
          </div>

          <div className="infra-grid">
            <article className="infra-card reveal-init stagger-1">
              <div className="infra-img-wrapper">
                <img src={Auditorium} alt="Spacious School Grounds" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Spacious Athletic Grounds</h3>
                <p className="infra-desc">
                  Expansive open grounds equipped for football matches, basketball tournaments, volleyball matches, track and arena for daily morning assembly and other acadamic events.
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-2">
              <div className="infra-img-wrapper">
                <img src={classroomImg} alt="Smart Digital Classrooms" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Smart Digital Classrooms</h3>
                <p className="infra-desc">
                  Interactive smart board installations for Middle, High, and Higher Secondary divisions, cursive handwriting workshops, and multimedia visual pedagogy.
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-3">
              <div className="infra-img-wrapper">
                <img src={sideviewImg} alt="Campus Building Architecture" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Academic Campus Architecture</h3>
                <p className="infra-desc">
                  Well-designed  spacious classrooms, wide corridors, and naturally ventilated spaces that provide a comfortable, safe, and conducive learning environment for students.
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-4">
              <div className="infra-img-wrapper">
                <img src={officeImg} alt="Administrative Office" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Administrative Office</h3>
                <p className="infra-desc">
                  Centralized administrative office coordinating student admissions, institutional records, examination schedules, fee management, and communication to parents .
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-5">
              <div className="infra-img-wrapper">
                <img src={prayerImg} alt="Prayer Hall & Assembly" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Assembly Arena & Stage</h3>
                <p className="infra-desc">
                  Dedicated spiritual sanctuary fostering ethical reflection, moral contemplation, inter-religious harmony, and inner peace for scholars of all faiths.
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-6">
              <div className="infra-img-wrapper">
                <img src={studentsImg} alt="United Student Body" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">United Student Community</h3>
                <p className="infra-desc">
                  A united fraternity of 2,100 young boys growing together in human dignity, mutual respect, teamwork, and lifelong fellowship.
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-1">
              <div className="infra-img-wrapper">
                <img src={footballImg} alt="Football Field and Training" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Football Arena & Training</h3>
                <p className="infra-desc">
                  Spacious and Well-Equipped football ground hosting inter-school tournaments, daily morning and evening tactical drills, team practice, and state-level coaching.
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-2">
              <div className="infra-img-wrapper">
                <img src={basketballImg} alt="Basketball Court" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Basketball Court & Coaching</h3>
                <p className="infra-desc">
                  Basketball court fostering agility, competitive team spirit, regular inter-school league championships, and specialized skills coaching.
                </p>
              </div>
            </article>

            <article className="infra-card reveal-init stagger-3">
              <div className="infra-img-wrapper">
                <img src={hockeyImg} alt="Hockey Ground and Practice" className="infra-img" loading="lazy" />
              </div>
              <div className="infra-body">
                <h3 className="infra-title">Hockey Ground & Practice Field</h3>
                <p className="infra-desc">
                  Spacious hockey practice field providing professional stick handling, endurance training, team coordination, and district tournament preparation.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: PRIMARY CO-CURRICULAR WINGS (NCC, SCOUTS, BAND, SPORTS)
          ========================================================================= */}
      <section id="facilities-clubs" className="clubs-section reveal-init" aria-label="Student Wings and Clubs">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Youth Movements</span>
            <h2 className="section-heading">Clubs & Co-Curricular Student Clubs</h2>
            <p className="facilities-clubs-lead">
              Eleven specialised wings: NCC 4(TN) Engr Coy, Bharat Scouts, Britto Band, Sports, Junior Red Cross, NSS, Red Ribbon Club, YCS &amp; YSM, Anti-Drug Club, Finance Club, and Cultural activities.
            </p>
          </div>

          <WingSlider items={YOUTH_WINGS} ariaLabel="youth movement" />

          <div className="section-header-center facilities-subhead reveal-init">
            <span className="section-tag">Service Wings</span>
            <h2 className="section-heading">JRC, NSS &amp; Red Ribbon Club</h2>
          </div>

          <WingSlider items={SERVICE_WINGS} ariaLabel="service wing" />

          <div className="section-header-center facilities-subhead reveal-init">
            <span className="section-tag">Campus Clubs</span>
            <h2 className="section-heading">Specialised Student Clubs</h2>
          </div>

          <WingSlider items={SPECIALISED_CLUBS} ariaLabel="specialised student club" />
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: ACADEMIC LABORATORIES
          ========================================================================= */}
      <section id="facilities-labs" className="labs-section reveal-init" aria-label="Science and Computer Laboratories">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Practical Learning</span>
            <h2 className="section-heading">Science &amp; Computer Laboratories</h2>
            <p className="facilities-section-lead">
              Dedicated higher secondary laboratories providing hands-on experimentation, scientific inquiry, and practical computing skills.
            </p>
          </div>

          <div className="labs-grid">
            {LABORATORIES.map((lab, idx) => (
              <article key={lab.title} className={`infra-card reveal-init stagger-${idx + 1}`}>
                <div className="infra-img-wrapper">
                  <img src={lab.image} alt={lab.alt} className="infra-img" loading="lazy" decoding="async" />
                </div>
                <div className="infra-body">
                  <h3 className="infra-title">{lab.title}</h3>
                  <p className="infra-desc">{lab.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="facilities-library" className="labs-section library-section reveal-init" aria-label="School Library">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Reading &amp; Reference</span>
            <h2 className="section-heading">School Library</h2>
            <p className="library-book-count">Equipped with <strong>2,000+</strong> books</p>
            <p className="facilities-section-lead">
              The school library gives students a quiet place to borrow books, revise class subjects, and develop a habit of reading.
            </p>
          </div>

          <div className="labs-grid">
            {LIBRARY.map((room, idx) => (
              <article key={room.title} className={`infra-card reveal-init stagger-${idx + 1}`}>
                <div className="infra-img-wrapper">
                  <img src={room.image} alt={room.alt} className="infra-img" loading="lazy" decoding="async" />
                </div>
                <div className="infra-body">
                  <h3 className="infra-title">{room.title}</h3>
                  <p className="infra-desc">{room.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
