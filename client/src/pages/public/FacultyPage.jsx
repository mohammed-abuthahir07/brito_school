import staffPhoto from '../../assets/Staffs/img1.jpg';
import image0 from '../../assets/Staffs/image0.jpg';
import image1 from '../../assets/Staffs/image1.png';
import image2 from '../../assets/Staffs/image2.png';
import image3 from '../../assets/Staffs/image3.png';
import image4 from '../../assets/Staffs/image4.png';
import image5 from '../../assets/Staffs/image5.png';
import image6 from '../../assets/Staffs/image6.png';
import image7 from '../../assets/Staffs/image7.png';
import image8 from '../../assets/Staffs/image8.png';
import image9 from '../../assets/Staffs/image9.png';
import image10 from '../../assets/Staffs/image10.png';
import image11 from '../../assets/Staffs/image11.png';
import image12 from '../../assets/Staffs/image12.png';
import image13 from '../../assets/Staffs/image13.png';
import image14 from '../../assets/Staffs/image14.png';
import image15 from '../../assets/Staffs/image15.png';
import image16 from '../../assets/Staffs/image16.png';
import image17 from '../../assets/Staffs/image17.png';
import image18 from '../../assets/Staffs/image18.jpg';
import image19 from '../../assets/Staffs/image19.png';
import image20 from '../../assets/Staffs/image20.png';
import image21 from '../../assets/Staffs/image21.png';
import image22 from '../../assets/Staffs/image22.png';
import image23 from '../../assets/Staffs/image23.png';
import image24 from '../../assets/Staffs/image24.png';
import image25 from '../../assets/Staffs/image25.png';
import image26 from '../../assets/Staffs/image26.png';
import image27 from '../../assets/Staffs/image27.png';
import image28 from '../../assets/Staffs/image28.png';
import image29 from '../../assets/Staffs/image29.png';
import image30 from '../../assets/Staffs/image30.png';
import image31 from '../../assets/Staffs/image31.png';
import image32 from '../../assets/Staffs/image32.png';
import image33 from '../../assets/Staffs/image33.png';
import image34 from '../../assets/Staffs/image34.png';
import image35 from '../../assets/Staffs/image35.png';
import image36 from '../../assets/Staffs/image36.jpg';
import image37 from '../../assets/Staffs/image37.png';
import image38 from '../../assets/Staffs/image38.png';
import image39 from '../../assets/Staffs/image39.png';
import image40 from '../../assets/Staffs/image40.png';
import image41 from '../../assets/Staffs/image41.png';
import image42 from '../../assets/Staffs/image42.png';
import image43 from '../../assets/Staffs/image43.png';
import image44 from '../../assets/Staffs/image44.png';
import image45 from '../../assets/Staffs/image45.png';
import image46 from '../../assets/Staffs/image46.png';
import image47 from '../../assets/Staffs/image47.png';
import image48 from '../../assets/Staffs/image48.png';
import image49 from '../../assets/Staffs/image49.png';
import image50 from '../../assets/Staffs/image50.png';
import image51 from '../../assets/Staffs/image51.jpg';
import image52 from '../../assets/Staffs/image52.png';
import image53 from '../../assets/Staffs/image53.jpg';
import image54 from '../../assets/Staffs/image54.png';
import image55 from '../../assets/Staffs/image55.png';
import image56 from '../../assets/Staffs/image56.png';
import image57 from '../../assets/Staffs/image57.png';
import image58 from '../../assets/Staffs/image58.png';
import image59 from '../../assets/Staffs/image59.png';
import image60 from '../../assets/Staffs/image60.jpg';
import image61 from '../../assets/Staffs/image61.png';
import image62 from '../../assets/Staffs/image62.png';
import image63 from '../../assets/Staffs/image63.png';
import image64 from '../../assets/Staffs/image64.jpg';
import image65 from '../../assets/Staffs/image65.png';
import image66 from '../../assets/Staffs/image66.png';
import image67 from '../../assets/Staffs/image67.jpg';
import image68 from '../../assets/Staffs/image68.jpg';
import image69 from '../../assets/Staffs/image69.png';
import image70 from '../../assets/Staffs/image70.jpg';
import image71 from '../../assets/Staffs/image71.png';
import image72 from '../../assets/Staffs/image72.jpg';
import image73 from '../../assets/Staffs/image73.jpg';
import image74 from '../../assets/Staffs/image74.jpg';
import image75 from '../../assets/Staffs/image75.jpg';
import image76 from '../../assets/Staffs/image76.png';

import { useState } from 'react';
import { PageHero } from '../../components/public/PageHero';
import { IconUsers, IconChevronDown, IconChevronLeft, IconChevronRight } from '../../components/common/Icons';
import { useScrollReveal } from '../../utils/useScrollReveal';
import './FacultyPage.css';

const FACULTY_PAGE_SIZE = 40;

const scrollToFaculty = (id) => {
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

// Copy one line to add another teacher.
// name: the teacher's name
// studies: the degree, such as M.A., B.ED.
// role: the post, such as HEADMASTER
const FACULTY_MEMBERS = [
  { image: image0, name: 'REV.FR.A.LOUIS', studies: ' M.A., B.ED.', role: 'CORRESPONDENT',},
  { image: image1, name: 'REV.FR.D.MARIA ARUL SELVAM', studies: 'M.A., B.ED.', role: 'HEADMASTER',},
  { image: image2, name: 'MR.A.CHARLES JUSTIN', studies: 'M.SC., B.ED. P.G.ASST.', role: 'PHYSICS' },
  { image: image3, name: 'M.JEYARAJ', studies: 'M.A,M. Ed, D. CP P.G.ASST', role: 'TAMIL' },
  { image: image4, name: 'MR.G.ARUL', studies: 'M.SC., B.ED.,AHM P.G.ASST', role: 'CHEMISTRY' },
  { image: image5, name: 'MR.NAVEENAN M', studies: 'MA,B.ED,M.PHIL', role: ' PG.ASST-TAMIL' },
  { image: image6, name: 'MR. J.PAUL MATHEW', studies: 'M.A.,B.Ed.,M.Phil.,', role: 'P.G.ASST.IN ECONOMICS' },
  { image: image7, name: 'MR.J.PRADEEP RAJESH.', studies: ' MSc., M.A., B.Ed., M. Phil', role: 'P. G. ASST. ZOOLOGY.' },
  { image: image8, name: 'MR.I.JOSEPH RATHINA SAMY', studies: 'M.Sc.,B.Ed.,M.Phil', role: 'PG ASSISTANT IN BOTANY' },
  { image: image9, name: 'MR. J. JOHN STEPHAN', studies: 'Msc., M. Ed., M. Phil., PGDCA.', role: 'PG Asst. Maths' },
  { image: image10, name: 'MR. S.JOSEPH', studies: 'Msc., M. Ed., M. Phil., PGDCA.', role: 'PG Asst. Maths' },
  { image: image11, name: 'MR.A.JEYAKUMAR', studies: 'M.A., B.ED', role: 'P.G.ASST., HISTORY' },
  { image: image12, name: 'MR.J ANTONY ANDREWS', studies: ' B Ed. MPhil', role: 'PG Asst. In Commerce' },
  { image: image13, name: 'MR.S.AROCKIA RAJ', studies: 'MA., B.Ed', role: 'PG Asst.,  English' },
  { image: image14, name: 'MR.A.ALPHONSE JEGANATHAN', studies: 'B. Sc, BPEd, MPEd, M. Phil', role: 'Physical Director' },
  { image: image15, name: 'MR.A.RADHAKRISHNAN', studies: 'M.com.. B.Ed.. B.P.ed', role: 'Vocational instructor grade 1' },
  { image: image16, name: 'MR.S.JUSTIN AMALA DIRAVIAM AAHM.', studies: 'M.Sc.M.Ed.M.phil.PGDCA', role: ' B.T .Asst. science' },
  { image: image17, name: 'MR.S.MANICKARAJ', studies: ' MA.MED', role: 'B.T. Asst-TAMIL' },
  { image: image18, name: 'MR. K. Britto Inigo', studies: 'M.sc, M.Ed, PGDCA,AAHM', role: 'B.T.ASST., MATHS' },
  { image: image19, name: 'MR.S.A.PRABAKARAN', studies: 'M.A, B .Sc., B.Ed', role: 'B.T.ASST-MATHS' },
  { image: image20, name: 'MR.I.A.VIJAYARAJAN,', studies: 'M.SC., B.ED.', role: 'B.T.ASST.,SCIENCE' },
  { image: image21, name: 'MR.M.JUSTIN IGNATIUS', studies: 'M.A.,M.ED', role: 'BT Asst- Social Science' },
  { image: image22, name: 'MR. S. SAGAYA KUMAR', studies: ' M.Sc., MPhil , M.Sc, B.Ed.', role: 'B.T.Asst.,-SCIENCE' },
  { image: image23, name: 'Dr. A. MICHAEL MARAN', studies: 'M.A.,B ED.,M.Phil.,Ph.d.', role: 'B.T.ASST., TAMIL' },
  { image: image24, name: 'MR.J.LOUIS AUGUSTUS', studies: 'M.sc, B.Ed.(Maths)', role: 'B.T.ASST.,MATHS' },
  { image: image25, name: 'MR.A.FRANCIS MANUEL', studies: 'M. Sc., M. Ed', role: 'B T. Asst., science' },
  { image: image26, name: 'MR.S.M.THOMAS ANTONY', studies: 'M.SC., B.ED., PGDCA', role: 'B.T.ASST.,SCIENCE' },
  { image: image27, name: 'MR.A.AROCKIA SURESH RAYAPPAN', studies: ' M.Sc., B.Ed', role: 'B T. Asst., Maths' },
  { image: image28, name: 'MR.J.GABRIEL SAHAYARAJ', studies: 'M.A., M.A .,B.ED.', role: 'BT. ASST., SOCIAL SCIENCE' },
  { image: image29, name: 'L.AROCKIA RAJ', studies: 'D.T.E.M.A,B.LIT.', role: 'B.T.ASST., TAMIL' },
  { image: image30, name: 'MR.J.BRITTO AMALA VEDARAJ', studies: 'B.sc., B. Ed.', role: 'B T Asst- MATHS' },
  { image: image31, name: 'MR.P.VIJAY', studies: ' M.Sc., B.Ed.', role: 'BT ASST - SCIENCE' },
  { image: image32, name: 'MR.V.ROBERT KENNEDY,', studies: 'D.T.Ed, MA.,  B.Ed', role: 'B.T.ASST- TAMIL' },
  { image: image33, name: 'Dr. J. STANLEY VICTOR,', studies: 'M.A., M.Phil., B.Ed., Ph.d., SET., NET. ', role: 'B.T. ASST - TAMIL' },
  { image: image34, name: 'MR. I.S.JOSEPH RAJAN,', studies: 'M.Sc, B.Ed.,', role: 'B.T.Assit., SCIENCE' },
  { image: image35, name: 'S.PONRAJ,', studies: 'MA. B. Ed.,', role: 'B.T.ASST-ENGLISH' },
  { image: image36, name: 'P. PAUL PETER ARULANANTH,', studies: 'M.A., B.ED.,', role: 'B.T.ASST., HISTORY' },
  { image: image37, name: 'M. S. AGNEL CLETUS,', studies: ' MA, B.Ed,', role: 'BT. Asst - SOCIAL SCIENCE' },
  { image: image38, name: 'Mr. S ARUL SIMION,', studies: 'MA,BE.d,', role: 'B.T. Asst ., English' },
  { image: image39, name: 'MR. J. ARUL THANGARAJ,', studies: 'M.Sc., B.Ed.,D.T.Ed,', role: 'BT ASST., MATHS' },
  { image: image40, name: 'MR. R.SAGAYA LOURDU AROCKIASAMY,', studies: 'B.Sc., B.P.Ed.,.P.G.D.Y,', role: 'P E T' },
  { image: image41, name: 'MR.F. XAVIER NEPOLEAN,', studies: 'T.T.C,', role: 'DRAWING MASTER' },
  { image: image42, name: ' D.JOSEPH RAMESH,', studies: 'B A , H.P.Ed.,', role: 'PET' },
  { image: image43, name: 'MR. A. JEBAMALAI RAJ,', studies: ' T. T. C. B. A. B. ED.,', role:'DRAWING MASTER' },
  { image: image44, name: 'MR. K. PERUMAL,', studies: 'BA. B. Ed', role:'BT ASST- ENGLISH' },
  { image: image45, name: 'MR. S.CHARLES', studies: 'M.A., B.Ed', role:'BT Asst - English' },
  { image: image46, name: 'MR.A.YESURAJA', studies: 'M.A.B.ED ', role:'BT ASST.HISTORY' },

  { image: image47, name: 'MR. A JOSEPH VISUVASA RAJA,', studies: 'Msc.,Bed.,Mphil.', role:'Bt Asst., MATHS' },
  { image: image48, name: 'MR. ABRITTO RAMESH,', studies: 'MSc., BEd', role:'BT Asst., Science' },
  { image: image49, name: 'MRS. M.JOSEPHINE MARY,', studies: 'M.A M.COM. BED', role:'PG ASST., COMMERCE' },
  { image: image50, name: 'MRS.S.HELEN DEENA,', studies: 'M.SC., B.ED.', role:'PG .ASST- PHYSICS' },
  { image: image51, name: 'MR.K.ALAGIRI,', studies: 'B.A.,B.ED', role:'B.T.ASST., TAMIL' },
  { image: image52, name: 'MR .K. JEYASEELAN,', studies: 'B.A., D.TEd, B.A.', role:'B.T.ASST., TAMIL' },
  { image: image53, name: 'MR.G.SIVA,', studies: 'M.A., B.Ed.', role:'B.T.ASST., TAMIL' },
  { image: image54, name: 'MR. M.AROCKIA ARUL RAJ', studies: 'M.SC., B.ED', role:'B.T.ASST.,- MATHS' },
  { image: image55, name: 'MRS.J.SANTHANA BERGMANS', studies: 'B.A,B.ED,ITI', role:'BT ASSIT., ENGLISH' },
  { image: image56, name: 'MRS.S.GNANA JEYASEELI ', studies: ' B.A.,B.ED.', role:'B.T. ASST.,  HISTORY' },
  { image: image57, name: 'MRS.S.PUNITHA,', studies: 'M.COM,B.Ed', role:' PG Asst., COMMERCE' },
  { image: image58, name: 'MRS. V.ROSALI KAROLI PRIYA,,', studies: 'M.SC.,B.ED', role:' P.G.ASST.,  MATHS' },
  { image: image59, name: 'MRS. M.SARAL ANITHA MARY,', studies: 'M.sc.  M.Ed.', role:'P.G.ASST., MATHS' },
  { image: image60, name: 'MR. C.PRADEP,', studies: 'M.Sc.,M.Phil.,B.Ed.', role:'P.G. ASST., Computer Science' },
  { image: image61, name: 'MRS. A.JEFFRI,', studies: 'M.A,B.Ed.,D.T.Ed.,', role:'BT.ASST., ENGLISH' },
  { image: image62, name: 'MRS. J. JULIET JENIFER,', studies: 'MA, B. Ed', role:'B.T .Asst- ENGLISH' },
  { image: image63, name: 'MR.N.SURESH KUMAR,', studies: 'M.Sc., B.Ed', role:'P.G - Asst., Chemistry' },
  { image: image64, name: 'MRS.R. NIRMALA JEYARANI,', studies: 'B A; B.Ed', role:'P.G. ASST., Computer Science' },
  { image: image65, name: 'MR.D. MANIKANDAN,', studies: 'M.sc.,M.phil', role:'P.G. ASST., Computer Science' },
  { image: image66, name: 'MR.P.VIJAYA PRABHAKARAN,,', studies: 'BSc, B.P.Ed,', role:'PET' },
  { image: image67, name: 'MRS. P.BACKIALAKSHMI,', studies: 'M.A .B.ED, M.PHIL,', role:'B.T ASST., HISTORY' },
  { image: image68, name: 'MR. N.RAJA,', studies: ' M.A B.Ed (Spl. HI),', role:'RESOURSE SPECIAL EDUCATOR' },
  { image: image69, name: 'MR J.ARUL DELLUS,', studies: 'B.A.,M.com.,', role:'Junior Asst.' },
  { image: image70, name: 'MR MR.J.AROCKIA IRUDAYARAJ,', studies: 'B. Com., PGDCA,', role:'Junior Assistant' },
  { image: image71, name: 'MR.K.JOHN BOSCO,', studies: 'DCA', role:'LAB ASST  ' },
  { image: image72, name: 'MR. A. JOSEPH SATHIS,', studies: 'B.LIT.,', role:'RECORD CLERK' },
  { image: image73, name: 'MR. P. RAVI,', studies: 'B.Com.,', role:'OFFICE ASSISTANT' },
  { image: image74, name: 'MR. A.VINCENT,', studies: '', role:'OFFICE ASSISTANT' },
  { image: image75, name: 'MR. P. RAVI ,', studies: 'B. Com', role:'OFFICE ASSISTANT' },
  { image: image76, name: 'MR M.KARUPPAN ,', studies: '', role:' SWEEPER' },
  
];

export const FacultyPage = () => {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(FACULTY_MEMBERS.length / FACULTY_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * FACULTY_PAGE_SIZE;
  const visibleMembers = FACULTY_MEMBERS.slice(start, start + FACULTY_PAGE_SIZE);

  useScrollReveal(`${FACULTY_MEMBERS.length}-${safePage}`);

  const goToPage = (nextPage) => {
    const bounded = Math.min(totalPages, Math.max(1, nextPage));
    setPage(bounded);
    window.requestAnimationFrame(() => scrollToFaculty('faculty-members'));
  };

  return (
    <div className="faculty-page">
      <PageHero
        icon={<IconUsers size={16} />}
        badge="Teaching Staff & Non-Teaching Staff"
        title="Our Faculty"
        subtitle={
          <>
            Teachers and staff who guide every student with care and dedication.
            <br />
            St. Britto Higher Secondary School, Madurai · <span className="faculty-year">625016</span>
          </>
        }
        backgroundImage={staffPhoto}
        backgroundPosition="center 42%"
      >
        <button
          type="button"
          className="faculty-see-btn"
          onClick={() => scrollToFaculty('faculty-members')}
        >
          <span>See Faculty</span>
          <IconChevronDown size={18} />
        </button>
      </PageHero>

      <section id="faculty-members" className="faculty-staff-section reveal-init" aria-label="Faculty members">
        <div className="container">
          <div className="faculty-staff-grid">
            {visibleMembers.map((member, index) => {
              const hasDetails = member.name || member.studies || member.role;
              const memberIndex = start + index;

              return (
                <article
                  key={`${member.name || 'faculty'}-${memberIndex}`}
                  className={`faculty-staff-card reveal-init stagger-${(index % 5) + 1}`}
                >
                  <div className="faculty-staff-photo">
                    <img
                      src={member.image}
                      alt={member.name || 'Faculty member'}
                      loading={index < 5 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  </div>
                  {hasDetails ? (
                    <div className="faculty-staff-body">
                      {member.name ? (
                        <h3 className="faculty-staff-name">{member.name}</h3>
                      ) : null}
                      {member.studies ? (
                        <p className="faculty-staff-studies">{member.studies}</p>
                      ) : null}
                      {member.role ? (
                        <p className="faculty-staff-role">{member.role}</p>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          {totalPages > 1 ? (
            <nav className="faculty-pagination" aria-label="Faculty pages">
              <button
                type="button"
                className="faculty-page-btn"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage === 1}
              >
                <IconChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <div className="faculty-page-numbers">
                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      className={`faculty-page-btn faculty-page-number ${pageNumber === safePage ? 'active' : ''}`}
                      onClick={() => goToPage(pageNumber)}
                      aria-current={pageNumber === safePage ? 'page' : undefined}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="faculty-page-btn"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage === totalPages}
              >
                <span>Next</span>
                <IconChevronRight size={16} />
              </button>
            </nav>
          ) : null}
        </div>
      </section>
    </div>
  );
};
