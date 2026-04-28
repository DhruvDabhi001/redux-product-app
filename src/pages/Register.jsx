import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', username: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name required';
    if (!form.lastName.trim()) e.lastName = 'Last name required';
    if (!form.email.includes('@')) e.email = 'Valid email required';
    if (!form.username.trim() || form.username.length < 4) e.username = 'Min 4 characters';
    if (!form.password || form.password.length < 6) e.password = 'Min 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    // Simulate registration (DummyJSON doesn't support real registration)
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);
    setSuccess(true);
    setTimeout(() => navigate('/login'), 2000);
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-bg"><div className="bg-orb orb1" /><div className="bg-orb orb2" /></div>
        <div className="auth-card success-card">
          <div className="success-icon">✓</div>
          <h2>Account Created!</h2>
          <p>Redirecting you to login...</p>
        </div>
      </div>
    );
  }

  const fields = [
    { name: 'firstName', label: 'First Name', placeholder: 'John', half: true },
    { name: 'lastName', label: 'Last Name', placeholder: 'Doe', half: true },
    { name: 'email', label: 'Email', placeholder: 'john@example.com', type: 'email' },
    { name: 'username', label: 'Username', placeholder: 'johndoe' },
    { name: 'password', label: 'Password', placeholder: '••••••••', type: 'password' },
    { name: 'confirm', label: 'Confirm Password', placeholder: '••••••••', type: 'password' },
  ];

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="bg-orb orb1" /><div className="bg-orb orb2" /><div className="bg-orb orb3" />
      </div>
      <div className="auth-card register-card">
        <div className="auth-logo">
          <span className="logo-icon">⬡</span>
          <h1>Create Account</h1>
          <p>Join ProductHub today</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grid two-col">
            {fields.map(f => (
              <div key={f.name} className={`form-group ${errors[f.name] ? 'has-error' : ''} ${f.half ? 'half' : 'full-width'}`}>
                <label>{f.label}</label>
                <input
                  name={f.name}
                  type={f.type || 'text'}
                  value={form[f.name]}
                  onChange={handleChange}
                  placeholder={f.placeholder}
                />
                {errors[f.name] && <span className="field-error">{errors[f.name]}</span>}
              </div>
            ))}
          </div>

          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
