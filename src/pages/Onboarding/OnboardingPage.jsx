import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AuthShell from '../../components/AuthShell';
import OnboardingFlow from '../../features/onboarding/OnboardingFlow';
import useDocumentTitle from '../../hooks/useDocumentTitle';

function OnboardingPage() {
  useDocumentTitle('Officer Onboarding');
  const { userId } = useParams();
  const [searchParams] = useSearchParams();
  const mobileNo = searchParams.get('mobile') ?? '';
  const navigate = useNavigate();

  if (!userId || !mobileNo) {
    return (
      <AuthShell
        ariaLabel="Officer onboarding"
        heading="Verification Link Invalid"
        subtitle="This onboarding link is missing required details."
      >
        <p className="login-card__form-error" role="alert">
          This link is missing the officer ID or mobile number. Please ask your
          administrator for a fresh verification link.
        </p>
        <p className="login-card__switch">
          <Link to="/officer/login">Back to login</Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      ariaLabel="Officer onboarding"
      heading="Verify Your Details"
      subtitle="Complete mobile verification to activate your account"
    >
      <div className="login-card__form">
        <OnboardingFlow
          userId={userId}
          mobileNo={mobileNo}
          onComplete={() => navigate('/officer/login', { replace: true })}
        />
      </div>
    </AuthShell>
  );
}

export default OnboardingPage;
