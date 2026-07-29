import { useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';

export default function AuthPage() {
  const navigate = useNavigate();

  return (
    <AuthModal
      onClose={() => navigate('/')}
      onSuccess={() => navigate('/')}
    />
  );
}
