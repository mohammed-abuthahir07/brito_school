import classroomImg from '../../assets/School/classroom1.jpg';
import staffsImg from '../../assets/Staffs/img1.jpg';
import britoImg from '../../assets/Brito/brito.jpeg';
import britoPortraitImg from '../../assets/Brito/img4.jpg';
import sportDevImg from '../../assets/Achievements/SportDev.png';
import districtLevImg from '../../assets/Achievements/DistrictLevel.jpeg';
import stateLevImg from '../../assets/Achievements/StateLev.png';
import achievementImg from '../../assets/Sports/achivement.jpeg';
import basketballTourneyImg from '../../assets/Sports/basketball.png';
import sideviewImg from '../../assets/Infrastracture/Schoolsideview.jpg';
import { useScrollReveal } from '../../utils/useScrollReveal';
import { PageHero } from '../../components/public/PageHero';
import { IconSparkles, IconCheck, IconAward, IconGraduationCap, IconUsers, IconChevronDown } from '../../components/common/Icons';
import './AboutPage.css';

const scrollToAbout = (id) => {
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

export const AboutPage = () => {
  useScrollReveal();

  return (
    <div className="about-page">
      {/* =========================================================================
          HERO BANNER
          ========================================================================= */}
      <PageHero
        icon={<IconSparkles size={16} />}
        badge="About St. Britto Hr. Sec. School"
        title="Legacy of Discipline, Character & Victory"
        subtitle="Established on June 22, 1968, fostering academic prominence, athletic triumph and civic responsibility under the timeless motto."
        backgroundImage={sideviewImg}
        backgroundPosition="center 40%"
      >
        <p className="about-hero-motto">“ For Justice and Love ”</p>
        <button
          type="button"
          className="about-hero-next"
          onClick={() => scrollToAbout('about-our-school')}
        >
          About Our School
          <IconChevronDown size={18} />
        </button>
      </PageHero>

      {/* =========================================================================
          EDUCATIONAL VISION & CORE PHILOSOPHY
          ========================================================================= */}
      <section id="about-our-school" className="about-overview-section reveal-init">
        <div className="container overview-grid">
          <div className="overview-text-block reveal-init">
            <span className="section-tag">Our Educational Vision</span>
            <h2>Two Eyes of Learning: Education and Discipline</h2>
            <p className="overview-lead">
              At St. Britto Higher Secondary School, education is not merely the acquisition of textbook knowledge; it is the holistic formation of character, moral conscience, and civic virtue.
            </p>
            <p className="overview-paragraph">
              Founded under the great vision of the former Archbishop of Madurai, <strong>Most Rev. Dr. Justin Diraviam</strong>, on <strong>22-06-1968</strong>, this institution was established to enlighten minds and transform hearts. Guided by Christian principles of selfless love and justice, it has nurtured thousands of young scholars over five decades.
            </p>
            <p className="overview-paragraph">
              With <strong>2,100 students</strong> on roll, our campus is a sanctuary of religious unity and human dignity. Students of all religions and communities receive equal care, brotherly love, and encouragement. Humanity and human dignity are celebrated daily through moral reflection, mutual service, and an enduring culture of peaceful resolution: <em>“Silence is the greatest weapon in the world.”</em>
            </p>

            <div className="vision-feature-pills">
              <div className="vision-pill">
                <IconCheck size={18} style={{ color: 'var(--brown-600)' }} />
                <span>Smart Multimedia Classrooms</span>
              </div>
              <div className="vision-pill">
                <IconCheck size={18} style={{ color: 'var(--brown-600)' }} />
                <span>State Championship Sports</span>
              </div>
              <div className="vision-pill">
                <IconCheck size={18} style={{ color: 'var(--brown-600)' }} />
                <span>NCC 4(TN) & Bharat Scouts</span>
              </div>
              <div className="vision-pill">
                <IconCheck size={18} style={{ color: 'var(--brown-600)' }} />
                <span>Character-First Mentorship</span>
              </div>
            </div>
          </div>

          <div className="overview-image-stack reveal-init stagger-2">
            <img
              src={classroomImg}
              alt="Classrooms at St. Britto"
              className="overview-main-img"
              loading="lazy"
            />
            <div className="overview-float-card">
              <div className="float-stat-number">2,100+</div>
              <div className="float-stat-label">Scholars Guided with Love & Justice</div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FACULTY & PEDAGOGICAL STRENGTH
          ========================================================================= */}
      <section className="faculty-section reveal-init">
        <div className="container">
          <div className="faculty-grid">
            <div className="faculty-image-col reveal-init">
              <img
                src={staffsImg}
                alt="Dedicated Teaching Faculty of St. Britto"
                className="faculty-img"
                loading="lazy"
              />
              <div className="faculty-badge">
                <span>Experienced • Compassionate • Dedicated</span>
              </div>
            </div>

            <div className="faculty-content-col reveal-init stagger-2">
              <span className="section-tag">Teaching Excellence</span>
              <h2 className="section-heading">Dedicated Educators & Mentors</h2>
              <p className="overview-paragraph">
                Our faculty consists of highly qualified, government-recognized Post Graduate Teachers, Graduate Teachers, Physical Directors, and non-teaching staff who look upon their vocation as a sacred duty.
              </p>
              <p className="overview-paragraph">
                Under the guidance of Rev. Fr. Correspondent and Rev. Fr. Headmaster, our educators consistently achieve near 100% pass percentages in Class X and Class XII Tamil Nadu State Board Examinations, providing remedial support for slower learners and advanced coaching for top performers.
              </p>
              <div className="congrats-box" style={{ marginTop: '1rem' }}>
                “To educate a child is to kindle a flame, not merely to fill a vessel. At St. Britto, every student is known, respected, and encouraged to realize his full potential.”
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-values-section reveal-init" aria-label="School values">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Living Principles</span>
            <h2 className="section-heading">What Every Britto Scholar Carries</h2>
            <p className="about-values-intro">
              These guiding words already shape campus life — they are not slogans invented for the website, but the school’s own educational creed.
            </p>
          </div>
          <div className="about-values-grid">
            <article className="about-value-card reveal-init stagger-1">
              <h3>For Justice and Love</h3>
              <p>
                Fairness and brotherhood have guided the school since 22 June 1968. Every student is expected to act with justice and genuine care for others.
              </p>
            </article>
            <article className="about-value-card reveal-init stagger-2">
              <h3>Education and Discipline</h3>
              <p>
                Study and conduct are the school’s <br />two eyes. Strong learning is joined to character, conscience, and a duty to the people around us.
              </p>
            </article>
            <article className="about-value-card reveal-init stagger-3">
              <h3>Silence is the Greatest Weapon</h3>
              <p>
                Students of every religion, caste, and creed meet differences with respect. Peace and human dignity are practised, not only taught.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* =========================================================================
          HISTORICAL MILESTONES TIMELINE
          ========================================================================= */}
      <section className="timeline-section reveal-init" aria-label="School Milestones Timeline">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Chronicle of Growth</span>
            <h2 className="section-heading">Five Decades of Institutional Milestones</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              From humble beginnings in 1968 to becoming one of Madurai's foremost higher secondary institutions.
            </p>
          </div>

          <div className="timeline-container">
            <div className="timeline-item reveal-init stagger-1">
              <div className="timeline-dot" />
              <div className="timeline-year">1968</div>
              <h3 className="timeline-title">Foundation of St. Britto School</h3>
              <p className="timeline-desc">
                Inaugurated on <strong>22-06-1968</strong> under the noble motto <em>‘Let Justice and Love Prevail’</em> through the vision of Most Rev. Dr. Justin Diraviam, former Archbishop of Madurai.
              </p>
            </div>

            <div className="timeline-item reveal-init stagger-2">
              <div className="timeline-dot" />
              <div className="timeline-year">1978</div>
              <h3 className="timeline-title">Upgrade to Higher Secondary Status</h3>
              <p className="timeline-desc">
                Upgraded to a Higher Secondary institution with specialized Science, Commerce, and Arts streams, providing a direct gateway to higher professional education for thousands of students.
              </p>
            </div>

            <div className="timeline-item reveal-init stagger-3">
              <div className="timeline-dot" />
              <div className="timeline-year">1994</div>
              <h3 className="timeline-title">Inauguration of the Britto Band Troupe</h3>
              <p className="timeline-desc">
                Founded under teacher Mr. A. Stanislaus Justin, the majestic school band troupe commenced its tradition of inaugurating ceremonial functions and leading march-pasts.
              </p>
            </div>

            <div className="timeline-item reveal-init stagger-4">
              <div className="timeline-dot" />
              <div className="timeline-year">2010 – 2020</div>
              <h3 className="timeline-title">Co-Curricular Expansion & NCC 4(TN)</h3>
              <p className="timeline-desc">
                Strengthening of the NCC 4(TN) Engr Coy unit, Bharat Scouts troop, Junior Red Cross, National Service Scheme, and sports coaching academies.
              </p>
            </div>

            <div className="timeline-item reveal-init stagger-5">
              <div className="timeline-dot" />
              <div className="timeline-year">2023 – 2025</div>
              <h3 className="timeline-title">Smart Digital Pedagogy & State Triumphs</h3>
              <p className="timeline-desc">
                Installation of interactive smart classrooms, cursive handwriting programs, and state-level victory in the Chief Minister&apos;s Trophy Basketball Tournament (₹3,00,000 award).
              </p>
            </div>

            <div className="timeline-item reveal-init stagger-6">
              <div className="timeline-dot" />
              <div className="timeline-year">2026 – Present</div>
              <h3 className="timeline-title">Academic Excellence, State Honors & Digital Era</h3>
              <p className="timeline-desc">
                Achieving a 98% pass rate in HSC +2 (2025–2026), State Youth Festival honors in Villupattu, launching the official school website, and establishing the dedicated Alumni Association Office Room.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-patron-section reveal-init" aria-label="Patron Saint history">
        <div className="container">
          <div className="about-patron-grid">
            <div className="about-patron-photos reveal-init">
              <img src={britoImg} alt="St.Britto (Saint Arulanandar)" loading="lazy" />
              <img src={britoPortraitImg} alt="Portrait of Saint John de Britto" loading="lazy" />
            </div>
            <div className="reveal-init stagger-2">
              <span className="section-tag">Patron Saint</span>
              <h2 className="section-heading">ST.JOHN DE BRITTO <br />
              (Saint Arulanandar)</h2>
              <p className="overview-paragraph">
                He was born on 01-03-1647 in Lisbon, Portugal. From his youth, he was known for his love, discipline, and devotion, and because of this he was appointed as a companion to teach virtues to the prince. He became a Jesuit priest in 1673. In the same year, he came to India for missionary work. From 1679 to 1693, he served in Tamil Nadu, especially in the Ramanathapuram district, giving both spiritual and missionary service. Through his remarkable hard work, he earned a lasting place in the hearts of the people. He was beheaded at Oriyur on 04-02-1693 and attained martyrdom. He became the Saint of Marava Country.
              </p>
             
            </div>
          </div>
        </div>
      </section>

      <section className="achievement-spotlight-section reveal-init" aria-label="Student accomplishments">
        <div className="container">
          <div className="spotlight-card reveal-init">
            <div>
              <div className="spotlight-badge">
                <IconAward size={18} />
                <span>Student accomplishment</span>
              </div>
              <h2 className="spotlight-title">Madurai District Triple Jump — First Place</h2>
              <p className="spotlight-desc">
                Class 12 student <strong>M. Harish</strong> (எம். ஹரிஷ்) of St. Britto Higher Secondary School won <strong>First Place</strong> for Madurai district in the <strong>Triple Jump.</strong> He was honoured with a gold medal and a certificate of merit, and the victory was published on the front page of <em>Dinamalar</em> (Madurai edition) on <strong>16 September 2026</strong>.
              </p>

            </div>
            <div className="spotlight-image-single">
              <img
                src={achievementImg}
                alt="Dinamalar front page honouring M. Harish for First Place in Madurai district Triple Jump"
                className="spotlight-img"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="about-sports-section reveal-init" aria-label="Sports development and championships">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Athletic Distinction</span>
            <h2 className="section-heading">Sports Development & Championships</h2>
            <p className="about-sports-lead">
              St. Britto has consistently dominated inter-school, zonal, district, and state athletic meets across basketball, football, and track and field.
            </p>
          </div>

          <div className="about-sports-grid">
            <article className="about-sports-card reveal-init stagger-1">
              <img
                src={sportDevImg}
                alt="St. Britto SDAT Athlete on Championship Podium"
                className="about-sports-img"
                loading="lazy"
              />
              <div className="about-sports-card-body">
                <span className="about-sports-tag">Comprehensive Training</span>
                <h3>Sports Development &amp; Podiums</h3>
                <p>
                  Structured daily coaching by Physical Directors builds endurance and skill, propelling our SDAT athletes onto state championship podiums with medals and certificates.
                </p>
              </div>
            </article>

            <article className="about-sports-card reveal-init stagger-2">
              <img
                src={districtLevImg}
                alt="District Inter-School Tournament Trophy Presentation"
                className="about-sports-img"
                loading="lazy"
              />
              <div className="about-sports-card-body">
                <span className="about-sports-tag">District Tournaments</span>
                <h3>District Trophies &amp; Medals</h3>
                <p>
                  Consistently securing top ranks and championship trophies in Madurai District inter-school tournaments and athletic meets through disciplined teamwork and spirit.
                </p>
              </div>
            </article>

            <article className="about-sports-card reveal-init stagger-3">
              <img
                src={stateLevImg}
                alt="State Level Villupattu Cultural Performance"
                className="about-sports-img"
                loading="lazy"
              />
              <div className="about-sports-card-body">
                <span className="about-sports-tag">State Prominence</span>
                <h3>State Cultural &amp; Arts Honors</h3>
                <p>
                  Showcasing Tamil heritage through traditional Villupattu performances at state-level youth festivals, earning government merit awards, cash prizes, and state recognition.
                </p>
              </div>
            </article>

            <article className="about-sports-card reveal-init stagger-4">
              <img
                src={basketballTourneyImg}
                alt="Champions on the Court - St. Britto Basketball Team"
                className="about-sports-img"
                loading="lazy"
              />
              <div className="about-sports-card-body">
                <span className="about-sports-tag">Revenue District Winner in basketball</span>
                <h3>Champions on the Court! 🏀🏆</h3>
                <p>
                  Congratulations to our St. Britto Basketball Team on winning the tournament! Hard work, teamwork, and coach guidance brought home victory and certificates.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SSLC RESULT TOPPERS, THEN HSC +2 RESULT ANALYSIS
          ========================================================================= */}
      <section className="about-results-section reveal-init" aria-label="SSLC Result Toppers">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Academic Excellence</span>
            <h2 className="section-heading">SSLC 10th Result Analysis (2025 - 2026)</h2>
            <p className="about-results-lead">
            <strong> St. Britto Higher Secondary School, Madurai </strong> <br /> SSLC school toppers for  the 2026 Goverment Public Examination.
            </p>
          </div>

          <div className="toppers-section-header toppers-section-header-first reveal-init">
            <div className="toppers-header-badge">
              <IconAward size={18} />
              <span>SSLC Merit List</span>
            </div>
            <h3 className="toppers-main-title">School Academic Toppers</h3>
          </div>

          <div className="toppers-cards-grid">
            <div className="topper-card topper-rank-1 reveal-init stagger-1">
              <div className="topper-badge-ribbon ribbon-gold">
                <span className="rank-crown">🥇</span> I RANK
              </div>
              <div className="topper-avatar-wrap">
                <div className="topper-avatar avatar-gold">
                  <IconGraduationCap size={32} />
                </div>
                <span className="topper-position-badge badge-gold">School 1st Mark</span>
              </div>
              <div className="topper-details">
                <h4 className="topper-name">HARISHMAN P</h4>
                <div className="topper-class-pill">SSLC 2026</div>
                <div className="topper-score-box">
                  <span className="score-label">Mark Obtained</span>
                  <div className="score-val">
                    <strong>480</strong> <span>/ 500</span>
                  </div>
                  <span className="score-pct">(96%)</span>
                </div>
              </div>
            </div>

            <div className="topper-card topper-rank-2 reveal-init stagger-2">
              <div className="topper-badge-ribbon ribbon-silver">
                <span className="rank-crown">🥈</span> II RANK
              </div>
              <div className="topper-avatar-wrap">
                <div className="topper-avatar avatar-silver">
                  <IconGraduationCap size={32} />
                </div>
                <span className="topper-position-badge badge-silver">School 2nd Mark</span>
              </div>
              <div className="topper-details">
                <h4 className="topper-name">SANTHOSH T</h4>
                <div className="topper-class-pill">SSLC 2026</div>
                <div className="topper-score-box">
                  <span className="score-label">Mark Obtained</span>
                  <div className="score-val">
                    <strong>477</strong> <span>/ 500</span>
                  </div>
                  <span className="score-pct">(95.4%)</span>
                </div>
              </div>
            </div>

            <div className="topper-card topper-rank-3 reveal-init stagger-3">
              <div className="topper-badge-ribbon ribbon-bronze">
                <span className="rank-crown">🥉</span> III RANK
              </div>
              <div className="topper-avatar-wrap">
                <div className="topper-avatar avatar-bronze">
                  <IconGraduationCap size={32} />
                </div>
                <span className="topper-position-badge badge-bronze">School 3rd Mark</span>
              </div>
              <div className="topper-details">
                <h4 className="topper-name">SANJEEV V.L</h4>
                <div className="topper-class-pill">SSLC 2026</div>
                <div className="topper-score-box">
                  <span className="score-label">Mark Obtained</span>
                  <div className="score-val">
                    <strong>465</strong> <span>/ 500</span>
                  </div>
                  <span className="score-pct">(93%)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="results-table-card reveal-init">
            <div className="results-table-header">
              <div className="results-table-header-left">
                <h4 className="table-card-title">Official Merit Summary Table</h4>
                <p className="table-card-subtitle">
                  St. Britto Higher Secondary School, Madurai – SSLC Examination 2026
                </p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="results-table">
                <thead>
                  <tr>
                    <th scope="col" className="col-sl">SL. NO</th>
                    <th scope="col" className="col-rank">RANK</th>
                    <th scope="col" className="col-name">NAME OF THE STUDENT</th>
                    <th scope="col" className="col-marks">MARK OBTAINED</th>
                    <th scope="col" className="col-class">EXAM</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="row-gold">
                    <td className="cell-center font-bold">1</td>
                    <td>
                      <span className="rank-badge rank-1-badge">I RANK</span>
                    </td>
                    <td className="student-name-cell">
                      <strong>HARISHMAN P</strong>
                      <span className="distinction-tag">School Topper</span>
                    </td>
                    <td className="cell-center mark-highlight">
                      <span className="mark-bold">480</span> / 500
                    </td>
                    <td className="cell-center">
                      <span className="class-pill">SSLC</span>
                    </td>
                  </tr>
                  <tr className="row-silver">
                    <td className="cell-center font-bold">2</td>
                    <td>
                      <span className="rank-badge rank-2-badge">II RANK</span>
                    </td>
                    <td className="student-name-cell">
                      <strong>SANTHOSH T</strong>
                      <span className="distinction-tag">Distinction</span>
                    </td>
                    <td className="cell-center mark-highlight">
                      <span className="mark-bold">477</span> / 500
                    </td>
                    <td className="cell-center">
                      <span className="class-pill">SSLC</span>
                    </td>
                  </tr>
                  <tr className="row-bronze">
                    <td className="cell-center font-bold">3</td>
                    <td>
                      <span className="rank-badge rank-3-badge">III RANK</span>
                    </td>
                    <td className="student-name-cell">
                      <strong>SANJEEV V.L</strong>
                      <span className="distinction-tag">Distinction</span>
                    </td>
                    <td className="cell-center mark-highlight">
                      <span className="mark-bold">465</span> / 500
                    </td>
                    <td className="cell-center">
                      <span className="class-pill">SSLC</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="about-results-section about-results-section-next reveal-init" aria-label="HSC +2 Result Analysis and Toppers">
        <div className="container">
          <div className="section-header-center reveal-init">
            <span className="section-tag">Academic Excellence</span>
            <h2 className="section-heading">HSC +2 Result Analysis (2025–2026)</h2>
            <p className="about-results-lead">
             <strong> St. Britto Higher Secondary School, Madurai </strong> <br /> HSC school toppers for  the 2026 Goverment Public Examination.
            </p>
          </div>

          {/* KPI Metrics Row */}
          <div className="results-metrics-grid">
            <div className="result-metric-card reveal-init stagger-1">
              <div className="metric-icon-wrap">
                <IconUsers size={24} />
              </div>
              <div className="metric-info">
                <div className="metric-number">260</div>
                <div className="metric-label">Students Appeared</div>
              </div>
            </div>

            <div className="result-metric-card reveal-init stagger-2">
              <div className="metric-icon-wrap">
                <IconGraduationCap size={24} />
              </div>
              <div className="metric-info">
                <div className="metric-number">255</div>
                <div className="metric-label">Students Passed</div>
              </div>
            </div>

            <div className="result-metric-card result-metric-highlight reveal-init stagger-3">
              <div className="metric-icon-wrap highlight-icon">
                <IconAward size={24} />
              </div>
              <div className="metric-info">
                <div className="metric-number">98%</div>
                <div className="metric-label">Overall Pass Percentage</div>
              </div>
            </div>
          </div>

          {/* School Toppers Cards */}
          <div className="toppers-section-header reveal-init">
            <div className="toppers-header-badge">
              <IconAward size={18} />
              <span>Higher Secondary (+2) Merit List</span>
            </div>
            <h3 className="toppers-main-title">School Academic Toppers</h3>
          </div>

          <div className="toppers-cards-grid">
            {/* Rank 1 */}
            <div className="topper-card topper-rank-1 reveal-init stagger-1">
              <div className="topper-badge-ribbon ribbon-gold">
                <span className="rank-crown">🥇</span> I RANK
              </div>
              <div className="topper-avatar-wrap">
                <div className="topper-avatar avatar-gold">
                  <IconGraduationCap size={32} />
                </div>
                <span className="topper-position-badge badge-gold">School 1st Mark</span>
              </div>
              <div className="topper-details">
                <h4 className="topper-name">AKILESHWAR R</h4>
                <div className="topper-class-pill">Class &amp; Sec: 12C3</div>
                <div className="topper-score-box">
                  <span className="score-label">Mark Obtained</span>
                  <div className="score-val">
                    <strong>541</strong> <span>/ 600</span>
                  </div>
                  <span className="score-pct">(90.17%)</span>
                </div>
              </div>
            </div>

            {/* Rank 2 */}
            <div className="topper-card topper-rank-2 reveal-init stagger-2">
              <div className="topper-badge-ribbon ribbon-silver">
                <span className="rank-crown">🥈</span> II RANK
              </div>
              <div className="topper-avatar-wrap">
                <div className="topper-avatar avatar-silver">
                  <IconGraduationCap size={32} />
                </div>
                <span className="topper-position-badge badge-silver">School 2nd Mark</span>
              </div>
              <div className="topper-details">
                <h4 className="topper-name">PRAVEEN KUMAR M</h4>
                <div className="topper-class-pill">Class &amp; Sec: 12C1</div>
                <div className="topper-score-box">
                  <span className="score-label">Mark Obtained</span>
                  <div className="score-val">
                    <strong>536</strong> <span>/ 600</span>
                  </div>
                  <span className="score-pct">(89.33%)</span>
                </div>
              </div>
            </div>

            {/* Rank 3 */}
            <div className="topper-card topper-rank-3 reveal-init stagger-3">
              <div className="topper-badge-ribbon ribbon-bronze">
                <span className="rank-crown">🥉</span> III RANK
              </div>
              <div className="topper-avatar-wrap">
                <div className="topper-avatar avatar-bronze">
                  <IconGraduationCap size={32} />
                </div>
                <span className="topper-position-badge badge-bronze">School 3rd Mark</span>
              </div>
              <div className="topper-details">
                <h4 className="topper-name">KISHORE RAJ S</h4>
                <div className="topper-class-pill">Class &amp; Sec: 12A1</div>
                <div className="topper-score-box">
                  <span className="score-label">Mark Obtained</span>
                  <div className="score-val">
                    <strong>535</strong> <span>/ 600</span>
                  </div>
                  <span className="score-pct">(89.17%)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="results-table-card reveal-init">
            <div className="results-table-header">
              <div className="results-table-header-left">
                <h4 className="table-card-title">Official Merit Summary Table</h4>
                <p className="table-card-subtitle">
                  St. Britto Higher Secondary School, Madurai – HSC +2 Examination
                </p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="results-table">
                <thead>
                  <tr>
                    <th scope="col" className="col-sl">SL. NO</th>
                    <th scope="col" className="col-rank">RANK</th>
                    <th scope="col" className="col-name">NAME OF THE STUDENT</th>
                    <th scope="col" className="col-marks">MARK OBTAINED</th>
                    <th scope="col" className="col-class">CLASS &amp; SEC</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="row-gold">
                    <td className="cell-center font-bold">1</td>
                    <td>
                      <span className="rank-badge rank-1-badge">I RANK</span>
                    </td>
                    <td className="student-name-cell">
                      <strong>AKILESHWAR R</strong>
                      <span className="distinction-tag">School Topper</span>
                    </td>
                    <td className="cell-center mark-highlight">
                      <span className="mark-bold">541</span> / 600
                    </td>
                    <td className="cell-center">
                      <span className="class-pill">12C3</span>
                    </td>
                  </tr>
                  <tr className="row-silver">
                    <td className="cell-center font-bold">2</td>
                    <td>
                      <span className="rank-badge rank-2-badge">II RANK</span>
                    </td>
                    <td className="student-name-cell">
                      <strong>PRAVEEN KUMAR M</strong>
                      <span className="distinction-tag">Distinction</span>
                    </td>
                    <td className="cell-center mark-highlight">
                      <span className="mark-bold">536</span> / 600
                    </td>
                    <td className="cell-center">
                      <span className="class-pill">12C1</span>
                    </td>
                  </tr>
                  <tr className="row-bronze">
                    <td className="cell-center font-bold">3</td>
                    <td>
                      <span className="rank-badge rank-3-badge">III RANK</span>
                    </td>
                    <td className="student-name-cell">
                      <strong>KISHORE RAJ S</strong>
                      <span className="distinction-tag">Distinction</span>
                    </td>
                    <td className="cell-center mark-highlight">
                      <span className="mark-bold">535</span> / 600
                    </td>
                    <td className="cell-center">
                      <span className="class-pill">12A1</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
