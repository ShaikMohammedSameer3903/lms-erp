import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { FiBookOpen, FiDollarSign, FiClock, FiBell, FiFileText, FiUsers, FiArrowRight } from 'react-icons/fi';
import '../styles/landing.css';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const onGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
      return;
    }
    navigate('/login');
  };

  const features = [
    { 
      icon: <FiBookOpen size={24} />, 
      title: 'LMS Core', 
      description: 'Courses, enrollments, study materials, assignments, attendance.' 
    },
    { 
      icon: <FiDollarSign size={24} />, 
      title: 'Finance', 
      description: 'Fee structures, fee assignment, payments, refunds, summaries.' 
    },
    { 
      icon: <FiClock size={24} />, 
      title: 'Timetable', 
      description: 'Semester timetable and faculty-specific views.' 
    },
    { 
      icon: <FiBell size={24} />, 
      title: 'Notifications', 
      description: 'Triggered by assignments, materials, and payments.' 
    },
    { 
      icon: <FiFileText size={24} />, 
      title: 'Documents', 
      description: 'Admin upload + secure download with access checks.' 
    },
    { 
      icon: <FiUsers size={24} />, 
      title: 'Admin', 
      description: 'User + role management, semesters, faculty assignment.' 
    },
  ];

  const roles = [
    { 
      title: 'Student', 
      description: 'Access courses, submit assignments, view grades, and track attendance.',
      features: ['Course Materials', 'Assignments', 'Grades', 'Attendance']
    },
    { 
      title: 'Faculty', 
      description: 'Manage courses, take attendance, grade assignments, and upload materials.',
      features: ['Course Management', 'Grading', 'Attendance', 'Materials']
    },
    { 
      title: 'Finance', 
      description: 'Handle fee structures, process payments, and generate financial reports.',
      features: ['Fee Management', 'Payments', 'Receipts', 'Reports']
    },
    { 
      title: 'Admin', 
      description: 'Manage users, semesters, courses, and system configurations.',
      features: ['User Management', 'Semester Setup', 'Course Management', 'System Config']
    },
  ];

  return (
    <div className="landing">
      {/* Navigation */}
      <header className="landingHeader">
        <div className="landingBrand">
          <span className="gradient-text">LMS</span>+ERP
        </div>
        <nav className="landingNav">
          <Link to="/login" className="login-btn">Login</Link>
          <button onClick={onGetStarted} className="cta-btn">
            Get Started <FiArrowRight className="ml-2" />
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Transform Your Educational Institution with <span className="gradient-text">LMS+ERP</span></h1>
              <p className="lead">
                An all-in-one platform that seamlessly integrates learning management with enterprise resource planning 
                to streamline your institution's operations.
              </p>
              <div className="cta-buttons">
                <button onClick={onGetStarted} className="primary-btn">
                  Get Started <FiArrowRight className="ml-2" />
                </button>
                <a href="#features" className="secondary-btn">
                  Explore Features
                </a>
              </div>
              <div className="trusted-by">
                <div className="stats">
                  <div className="stat-item">
                    <span className="stat-number">1000+</span>
                    <span className="stat-label">Active Users</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-number">24/7</span>
                    <span className="stat-label">Support</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-number">99.9%</span>
                    <span className="stat-label">Uptime</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-image">
              <div className="hero-card">
                <div className="card-header">
                  <h3>Role-Based Access</h3>
                  <p>Login with your role to access the dashboard</p>
                </div>
                <div className="card-body">
                  {roles.map((role, index) => (
                    <div key={index} className="role-item">
                      <div className="role-info">
                        <h4>{role.title}</h4>
                        <p>{role.description}</p>
                      </div>
                      <button 
                        onClick={onGetStarted}
                        className="role-btn"
                      >
                        <FiArrowRight />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Comprehensive Features for Every Need</h2>
            <p>Everything you need to manage your educational institution efficiently</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to transform your institution?</h2>
            <p>Join hundreds of educational institutions already using our platform</p>
            <button onClick={onGetStarted} className="cta-btn">
              Get Started Now <FiArrowRight className="ml-2" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <h3>LMS+ERP</h3>
              <p>Empowering educational institutions with technology</p>
            </div>
            <div className="footer-links">
              <div className="footer-column">
                <h4>Product</h4>
                <a href="#features">Features</a>
                <a href="#">Pricing</a>
                <a href="#">Updates</a>
              </div>
              <div className="footer-column">
                <h4>Company</h4>
                <a href="#">About Us</a>
                <a href="#">Careers</a>
                <a href="#">Contact</a>
              </div>
              <div className="footer-column">
                <h4>Resources</h4>
                <a href="#">Documentation</a>
                <a href="#">Help Center</a>
                <a href="#">Community</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} LMS+ERP. All rights reserved.</p>
            <div className="footer-social">
              <a href="#" aria-label="Twitter">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" aria-label="Facebook">
                <i className="fab fa-facebook"></i>
              </a>
              <a href="#" aria-label="LinkedIn">
                <i className="fab fa-linkedin"></i>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
