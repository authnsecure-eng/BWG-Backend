import pcmcLogo from '../assets/pcmc-logo.webp';
import heroBuilding from '../assets/hero-building.webp';
import cityline from '../assets/cityline-illustration.webp';
import {
  ComplianceIcon,
  SustainableIcon,
  RealtimeIcon,
  TransparentIcon,
} from './Icons';
import '../pages/Login/Login.css';

const FEATURES = [
  {
    icon: ComplianceIcon,
    title: 'Better Compliance',
    description: 'Ensure regulatory compliance',
  },
  {
    icon: SustainableIcon,
    title: 'Sustainable PCMC',
    description: 'Towards a cleaner & greener environment',
  },
  {
    icon: RealtimeIcon,
    title: 'Real-time Tracking',
    description: 'Monitor collection & disposal in real-time',
  },
  {
    icon: TransparentIcon,
    title: 'Transparent System',
    description: 'Accountable & transparent process',
  },
];

/**
 * Shared PCMC/BWG branding shell (hero panel + login card chrome + feature
 * bar) used by both the Admin and Survey Officer login pages, so the two
 * flows stay visually identical apart from their form fields.
 */
function AuthShell({ ariaLabel, heading, subtitle, children }) {
  return (
    <div className="login-page">
      <div className="login-page__content">
        <section className="hero" aria-label="PCMC Bulk Waste Generator System">
          <div className="hero__header">
            <img className="hero__logo" src={pcmcLogo} alt="PCMC emblem" />
            <div className="hero__brand-text">
              <p className="hero__org-name">
                PIMPRI-CHINCHWAD
                <br />
                MUNICIPAL CORPORATION (PCMC)
              </p>
              <p className="hero__org-name-mr">पिंपरी चिंचवड महानगरपालिका</p>
              <p className="hero__tagline-mr">
                स्वच्छ पिंपरी &bull; हरित पिंपरी &bull; स्मार्ट पिंपरी &bull; सक्षम
                पिंपरी
              </p>
            </div>
          </div>

          <div className="hero__title-block">
            <h1 className="hero__title">
              <span className="hero__title-bwg">BWG</span>
              <span className="hero__title-divider" aria-hidden="true" />
              <span className="hero__title-full">BULK WASTE GENERATOR SYSTEM</span>
            </h1>
            <p className="hero__subtitle">
              Integrated Management of All Bulk Waste Generators
            </p>
          </div>

          <div className="hero__image-wrap">
            <img
              className="hero__image"
              src={heroBuilding}
              alt="PCMC headquarters with a BWG collection truck and segregated waste bins for dry, wet, sanitary and other waste"
            />
          </div>
        </section>

        <section className="login-panel" aria-label={ariaLabel}>
          <div className="login-card">
            <img className="login-card__illustration" src={cityline} alt="" />

            <h2 className="login-card__heading">{heading}</h2>
            <p className="login-card__subtitle">{subtitle}</p>

            {children}

            <div className="login-card__divider">
              <span>or continue with</span>
            </div>

            <div className="login-card__org">
              <img className="login-card__org-logo" src={pcmcLogo} alt="" />
              <div>
                <p className="login-card__org-name">
                  Pimpri-Chinchwad
                  <br />
                  Municipal Corporation (PCMC)
                </p>
                <p className="login-card__org-sub">Bulk Waste Generator System</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer className="feature-bar">
        <svg
          className="feature-bar__wave"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,90 L0,50 C240,0 480,90 760,45 C1040,4 1260,70 1440,30 L1440,90 Z" />
        </svg>
        <div className="feature-bar__items">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div className="feature-bar__item" key={title}>
              <span className="feature-bar__icon-wrap">
                <Icon className="feature-bar__icon" />
              </span>
              <div>
                <p className="feature-bar__title">{title}</p>
                <p className="feature-bar__description">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}

export default AuthShell;
