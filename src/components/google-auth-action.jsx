import { cloneElement } from 'react';
import { useGoogleLogin } from '@react-oauth/google';

export function GoogleAuthAction(props) {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null;
  return <ConfiguredGoogleAuthAction {...props} />;
}

function ConfiguredGoogleAuthAction({ children, onSuccess, onError }) {
  const login = useGoogleLogin({ onSuccess, onError });
  return cloneElement(children, { onClick: () => login() });
}
