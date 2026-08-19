import type { ButtonHTMLAttributes } from 'react';
import './Button.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline';
  loading?: boolean;
};

export const Button: React.FC<Props> = ({ variant = 'primary', loading = false, children, ...rest }) => {
  const className = `btn btn-${variant}`;
  return (
    <button className={className} disabled={loading} {...rest}>
      {loading ? <span className="spinner" /> : children}
    </button>
  );
};
