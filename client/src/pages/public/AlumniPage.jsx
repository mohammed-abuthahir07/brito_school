import React, { useState } from 'react';
import aluminiImg from '../../assets/Alumini/alumini.png';
import alumini1Img from '../../assets/Alumini/alumini1.png';
import alumini2Img from '../../assets/Alumini/alumini2.jpg';
import alumniQrImg from '../../assets/QR/image.png';
import { useScrollReveal } from '../../utils/useScrollReveal';
import { PageHero } from '../../components/public/PageHero';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { IconUsers } from '../../components/common/Icons';
import { publicService } from '../../services/publicService';
import './AlumniPage.css';

const CURRENT_YEAR = new Date().getFullYear();
const SCHOOL_OFFICE_EMAIL = 'stbrittohrsecschool@gmail.com';

const getDayFromIsoDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long' });
};

const getTodayDefaults = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const submissionDate = `${y}-${m}-${d}`;
  return {
    submissionDate,
    submissionDay: getDayFromIsoDate(submissionDate),
  };
};

const createInitialFormData = () => ({
  fullName: '',
  dob: '',
  batchYear: '',
  residentialAddress: '',
  whatsappNumber: '',
  mobileNumber: '',
  email: '',
  profession: '',
  professionPlace: '',
  transactionId: '',
  contributionAmount: '',
  alumniFriends: '',
  ...getTodayDefaults(),
});

export const AlumniPage = () => {
  const currentYear = CURRENT_YEAR;
  useScrollReveal();

  const [formData, setFormData] = useState(createInitialFormData);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) errs.fullName = 'Name is required';
    if (!formData.dob) errs.dob = 'Date of Birth is required';
    if (!formData.batchYear.trim()) {
      errs.batchYear = 'Year of Students is required';
    }
    if (!formData.residentialAddress.trim()) {
      errs.residentialAddress = 'Residential Address is required';
    }
    if (!formData.whatsappNumber.trim()) {
      errs.whatsappNumber = 'WhatsApp number is required';
    } else if (!/^\+?[0-9]{10,14}$/.test(formData.whatsappNumber.replace(/[\s-]/g, ''))) {
      errs.whatsappNumber = 'Please enter a valid 10-digit WhatsApp number';
    }
    if (!formData.mobileNumber.trim()) {
      errs.mobileNumber = 'Mobile number is required';
    } else if (!/^\+?[0-9]{10,14}$/.test(formData.mobileNumber.replace(/[\s-]/g, ''))) {
      errs.mobileNumber = 'Please enter a valid 10-digit mobile number';
    }
    if (!formData.email.trim()) {
      errs.email = 'Email ID is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === 'submissionDate') {
        return {
          ...prev,
          submissionDate: value,
          submissionDay: getDayFromIsoDate(value) || prev.submissionDay,
        };
      }
      return { ...prev, [name]: value };
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await publicService.registerAlumni(formData);
      setSubmittedData({ ...formData });
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit registration right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(createInitialFormData());
    setErrors({});
    setSubmitError('');
    setSubmittedData(null);
  };

  return (
    <div className="alumni-page page-enter">
      {/* =========================================================================
          HERO BANNER
          ========================================================================= */}
      <PageHero
        icon={<IconUsers size={16} />}
        badge="Britto Alumni Association • Estd. 1968"
        title="Connecting Generations of Brittoites"
        subtitle="Celebrating the enduring legacy of thousands of distinguished alumni making noble contributions across Tamil Nadu, India, and around the world."
        backgroundImage={alumini1Img}
        backgroundPosition="center 22%"
      >
        <div className="alumni-hero-proverbs">
          <blockquote className="alumni-proverb-card">
           
            <p className="proverb-main-text">
             " We do not remember days, But we remember moments."
            </p>
            <div className="proverb-divider" aria-hidden="true" />
            <p className="proverb-sub-text">
              “Once a Brittoite, always a Brittoite — united by timeless memories and guided by <em>Let Justice and Love Prevail</em>.”
            </p>
          </blockquote>

          <a href="#alumni-register-form" className="alumni-hero-cta">
            Register in Alumni Directory ↓
          </a>
        </div>
      </PageHero>

      {/* =========================================================================
          ALUMNI INTRODUCTION & PHOTO ARCHIVE
          ========================================================================= */}
      <section className="alumni-intro-section reveal-init">
        <div className="container alumni-intro-grid">
          <div className="alumni-text-block">
            <span className="section-tag">Alumni Executive Committee Meeting • 25-04-2026</span>
            <h2>Greetings to All Alumni Friends,</h2>
            <p className="alumni-lead">
              Yesterday evening (25-04-2026), the Alumni Association Executive Committee Meeting was held at our school.
            </p>
            <p className="alumni-desc">
              The meeting commenced with an opening prayer led by our Headmaster, Rev. Fr. Maria Arul Selvam. Following this, as Secretary, I read out the minutes of the previous meeting, after which the key matters below were discussed.
            </p>

            <div className="alumni-signoff-box">
              <div className="signoff-title">Yours sincerely,</div>
              <div className="signoff-members">
                <div><strong>R. Edwin David</strong> — Secretary</div>
                <div><strong>S. Satheesh</strong> — Vice President</div>
              </div>
              <div className="signoff-org">
                Alumni Association, St. Britto Higher Secondary School, Madurai - 16.
              </div>
            </div>

            <div className="alumni-stats-grid">
              <div className="alumni-stat-box">
                <span className="alumni-stat-val">15-08-2026</span>
                <span className="alumni-stat-lbl">Next General Body Meeting</span>
              </div>
              <div className="alumni-stat-box">
                <span className="alumni-stat-val">₹100</span>
                <span className="alumni-stat-lbl">Alumni Membership Fee</span>
              </div>
              <div className="alumni-stat-box">
                <span className="alumni-stat-val">₹15,000</span>
                <span className="alumni-stat-lbl">Class XII Student File Plan</span>
              </div>
            </div>
          </div>

          <div className="alumni-photos-grid">
            <div className="alumni-photo-frame">
              <img src={aluminiImg} alt="Britto Alumni Annual Reunion" className="alumni-card-img" loading="lazy" />
            </div>
            <div className="alumni-photo-frame">
              <img src={alumini1Img} alt="Alumni Reconnecting with Teachers" className="alumni-card-img" loading="lazy" />
            </div>
            <div className="alumni-photo-frame">
              <img src={alumini2Img} alt="Alumni Reconnecting with Teachers" className="alumni-card-img" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ALUMNI EXECUTIVE COMMITTEE RESOLUTIONS
          ========================================================================= */}
      <section className="alumni-pillars-section reveal-init">
        <div className="container">
          <div className="section-header-center">
            <span className="section-tag">Meeting Discussions &amp; Resolutions</span>
            <h2 className="section-heading">Key Agenda &amp; Decisions</h2>
            <p className="alumni-connect-lead">
              Alumni Association • St. Britto Higher Secondary School, Madurai - 16
            </p>
          </div>

          <div className="alumni-resolutions-grid">
            <article className="resolution-card reveal-init stagger-1">
              <span className="resolution-num">1</span>
              <p>
                Discussion regarding the school&apos;s existing website and the necessary arrangements required to maintain and continue operating it smoothly.
              </p>
            </article>

            <article className="resolution-card reveal-init stagger-2">
              <span className="resolution-num">2</span>
              <p>
                Discussion on enrolling new alumni members and effectively coordinating them.
              </p>
            </article>

            <article className="resolution-card reveal-init stagger-3">
              <span className="resolution-num">3</span>
              <p>
                It was decided to conduct the next Alumni Gathering (General Body Meeting) on Saturday, August 15, 2026 (15-08-2026).
              </p>
            </article>

            <article className="resolution-card reveal-init stagger-4">
              <span className="resolution-num">4</span>
              <p>
                It was resolved to fix the Alumni Membership Subscription Fee at ₹100 and ways to implement it were discussed.
              </p>
            </article>

            <article className="resolution-card reveal-init stagger-1">
              <span className="resolution-num">5</span>
              <p>
                At the end of every academic year, graduating Class XII students are presented with a file. Accordingly, it was decided to provide files this year as well, with an estimated cost of ₹15,000 to be raised through sponsorships.
              </p>
            </article>

            <article className="resolution-card reveal-init stagger-2">
              <span className="resolution-num">6</span>
              <p>
                With the kind support of our School Correspondent, Rev. Fr. Louis, and Headmaster, Rev. Fr. Maria Arul Selvam, a dedicated office room in a section of the school has been allotted for the Alumni Association, and plans were discussed to hold a formal inauguration ceremony.
              </p>
            </article>

            <article className="resolution-card resolution-card-wide reveal-init stagger-3">
              <span className="resolution-num">7</span>
              <div className="resolution-body">
                <p>
                  Our alumnus <strong>Prof. Dr. J. Vijaya Rajakumar</strong> (Principal, Pranav College of Nursing Academy, Sivagangai) contacted our Correspondent Father over the phone, and discussions were held regarding providing educational scholarships for underprivileged students studying at our school.
                </p>
              </div>
            </article>
          </div>

          <div className="resolutions-closing-note">
            The meeting concluded pleasantly with a vote of thanks.
          </div>
        </div>
      </section>

      {/* =========================================================================
          ALUMNI REGISTRATION FORM SECTION
          ========================================================================= */}
      <section id="alumni-register-form" className="alumni-form-section reveal-init" aria-label="Alumni Registration Form">
        <div className="container">
          <div className="alumni-registration-grid">
            <div className="alumni-form-wrapper">
              <div className="form-header">
                <span className="section-tag">Directory Enrolment</span>
                <h2 className="form-title">Alumni Registration Form</h2>
                <p className="form-subtitle">
                  Complete the required fields marked with * and share details of your profession and fellow alumni friends. Batch years are accepted from 1968 to {currentYear}.
                </p>
              </div>

              {submittedData ? (
                <div className="form-success-container">
                  <Alert
                    type="success"
                    title="Registration sent to the school alumni office"
                    message={`Thank you, ${submittedData.fullName}. Your form has been emailed to St. Britto Higher Secondary School (${SCHOOL_OFFICE_EMAIL}). A confirmation will also be sent to ${submittedData.email}.`}
                  />

                  <div className="submitted-summary-card">
                    <h4>Submitted Profile Summary:</h4>
                    <ul className="submitted-summary-list">
                      <li><strong>Date:</strong> {submittedData.submissionDate}</li>
                      <li><strong>Day:</strong> {submittedData.submissionDay}</li>
                      <li><strong>Name:</strong> {submittedData.fullName}</li>
                      <li><strong>DOB:</strong> {submittedData.dob}</li>
                      <li><strong>Year of Students:</strong> {submittedData.batchYear}</li>
                      <li><strong>Email ID:</strong> {submittedData.email}</li>
                      <li><strong>WhatsApp Number:</strong> {submittedData.whatsappNumber}</li>
                      <li><strong>Mobile Number:</strong> {submittedData.mobileNumber}</li>
                      <li className="summary-full-row"><strong>Residential Address:</strong> {submittedData.residentialAddress}</li>
                      {submittedData.profession && <li><strong>Profession:</strong> {submittedData.profession}</li>}
                      {submittedData.professionPlace && <li><strong>Place of Profession:</strong> {submittedData.professionPlace}</li>}
                      {submittedData.transactionId && <li><strong>Transaction ID:</strong> {submittedData.transactionId}</li>}
                      {submittedData.contributionAmount && <li><strong>Contribution Amount:</strong> {submittedData.contributionAmount}</li>}
                      {submittedData.alumniFriends && (
                        <li className="summary-full-row"><strong>Alumni Friends Introduced:</strong> {submittedData.alumniFriends}</li>
                      )}
                    </ul>
                  </div>

                  <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                    <Button variant="outline" onClick={handleReset}>
                      Submit Another Response
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="alumni-form" noValidate>
                  {submitError && (
                    <Alert
                      type="danger"
                      title="Submission Failed"
                      message={submitError}
                      onClose={() => setSubmitError('')}
                    />
                  )}

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="submissionDate" className="form-label">
                        Today&apos;s Date
                      </label>
                      <input
                        id="submissionDate"
                        name="submissionDate"
                        type="date"
                        className="form-input"
                        value={formData.submissionDate}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="submissionDay" className="form-label">
                        Day
                      </label>
                      <input
                        id="submissionDay"
                        name="submissionDay"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Tuesday"
                        value={formData.submissionDay}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="fullName" className="form-label">
                        Name <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        className={`form-input ${errors.fullName ? 'error' : ''}`}
                        placeholder="e.g. R. Dilip Akash"
                        value={formData.fullName}
                        onChange={handleChange}
                      />
                      {errors.fullName && <span className="field-error-msg">{errors.fullName}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="dob" className="form-label">
                        DOB (Date of Birth) <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="dob"
                        name="dob"
                        type="date"
                        className={`form-input ${errors.dob ? 'error' : ''}`}
                        value={formData.dob}
                        onChange={handleChange}
                      />
                      {errors.dob && <span className="field-error-msg">{errors.dob}</span>}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="batchYear" className="form-label">
                        Year of Students <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="batchYear"
                        name="batchYear"
                        type="text"
                        className={`form-input ${errors.batchYear ? 'error' : ''}`}
                        placeholder={`e.g. 2012 - 2017 (1968 - ${currentYear})`}
                        value={formData.batchYear}
                        onChange={handleChange}
                      />
                      {errors.batchYear && <span className="field-error-msg">{errors.batchYear}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="email" className="form-label">
                        Email ID <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        className={`form-input ${errors.email ? 'error' : ''}`}
                        placeholder="your.name@example.com"
                        value={formData.email}
                        onChange={handleChange}
                      />
                      {errors.email && <span className="field-error-msg">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="whatsappNumber" className="form-label">
                        WhatsApp Number <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="whatsappNumber"
                        name="whatsappNumber"
                        type="tel"
                        className={`form-input ${errors.whatsappNumber ? 'error' : ''}`}
                        placeholder="e.g. 9876543210"
                        value={formData.whatsappNumber}
                        onChange={handleChange}
                      />
                      {errors.whatsappNumber && <span className="field-error-msg">{errors.whatsappNumber}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="mobileNumber" className="form-label">
                        Mobile Number <span style={{ color: 'var(--danger)' }}>*</span>
                      </label>
                      <input
                        id="mobileNumber"
                        name="mobileNumber"
                        type="tel"
                        className={`form-input ${errors.mobileNumber ? 'error' : ''}`}
                        placeholder="e.g. 9876543210"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                      />
                      {errors.mobileNumber && <span className="field-error-msg">{errors.mobileNumber}</span>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="residentialAddress" className="form-label">
                      Residential Address <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <textarea
                      id="residentialAddress"
                      name="residentialAddress"
                      rows="2"
                      className={`form-textarea ${errors.residentialAddress ? 'error' : ''}`}
                      placeholder="Enter your complete residential address with city and pincode..."
                      value={formData.residentialAddress}
                      onChange={handleChange}
                    />
                    {errors.residentialAddress && <span className="field-error-msg">{errors.residentialAddress}</span>}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="profession" className="form-label">
                        Profession <span style={{ color: 'var(--text-muted)' }}>(Optional)</span>
                      </label>
                      <input
                        id="profession"
                        name="profession"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Software Engineer, Doctor, Advocate"
                        value={formData.profession}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="professionPlace" className="form-label">
                        Place of Your Profession <span style={{ color: 'var(--text-muted)' }}>(Optional)</span>
                      </label>
                      <input
                        id="professionPlace"
                        name="professionPlace"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Madurai, Chennai, Bengaluru"
                        value={formData.professionPlace}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="transactionId" className="form-label">
                        Transaction ID <span style={{ color: 'var(--text-muted)' }}>(Optional)</span>
                      </label>
                      <input
                        id="transactionId"
                        name="transactionId"
                        type="text"
                        className="form-input"
                        placeholder="e.g. UPI / Bank Transaction Reference ID"
                        value={formData.transactionId}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="contributionAmount" className="form-label">
                        Amount Contributed (₹) <span style={{ color: 'var(--text-muted)' }}>(Optional)</span>
                      </label>
                      <input
                        id="contributionAmount"
                        name="contributionAmount"
                        type="text"
                        className="form-input"
                        placeholder="e.g. ₹500, ₹1,000"
                        value={formData.contributionAmount}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="alumniFriends" className="form-label">
                      Please introduce your alumni friends to us
                    </label>
                    <textarea
                      id="alumniFriends"
                      name="alumniFriends"
                      rows="4"
                      className="form-textarea"
                      placeholder="Share the names, batches, or contact details of your fellow St. Britto alumni friends you would like to introduce to us..."
                      value={formData.alumniFriends}
                      onChange={handleChange}
                    />
                  </div>

                  <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'center' }}>
                    <Button type="submit" variant="primary" size="lg" loading={isSubmitting} disabled={isSubmitting}>
                      Register with Alumni Association
                    </Button>
                  </div>
                </form>
              )}
            </div>

            <aside className="alumni-qr-card reveal-init stagger-2" aria-label="Alumni GPay UPI Payment QR Code">
              <span className="section-tag">Scan &amp; Pay • GPay / UPI</span>
              <h3 className="alumni-qr-title">Alumni Contribution QR Code</h3>
              <p className="alumni-qr-desc">
                Scan this official South Indian Bank UPI QR code using GPay, PhonePe, Paytm, or any UPI app to pay your Alumni Membership Fee (₹100) or contribute toward alumni initiatives, then enter your Transaction ID and Amount in the form.
              </p>
              <div className="alumni-qr-frame">
                <img
                  src={alumniQrImg}
                  alt="St. Britto Alumni Association SBAAN GPay UPI QR Code"
                  className="alumni-qr-img"
                  loading="lazy"
                />
              </div>
              <div className="alumni-qr-badge">
                UPI ID: qr.sbaan@sib • St. Britto Alumni Association (SBAAN)
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
