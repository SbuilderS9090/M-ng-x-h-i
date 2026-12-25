import React, { useState } from 'react';
import { BookOpen, Calendar, GraduationCap, MessageCircle, ShoppingBag, Users, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [className, setClassName] = useState('');
  const [faculty, setFaculty] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      if (mode === 'login') {
        await login(identifier, password);
      } else {
        await register({ fullName, studentId, email, className, faculty, password });
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Có lỗi xảy ra, vui lòng kiểm tra lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setMode('login');
    setIdentifier('minhanh@sv.edu.vn');
    setPassword('123456');
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="auth-logo-row">
          <div className="brand-icon-lg">
            <GraduationCap size={32} />
          </div>
          <div>
            <h1>StudyMate</h1>
            <p style={{ color: '#534ce8', fontWeight: 700, fontSize: 14 }}>
              Kết nối • Học hỏi • Cùng phát triển
            </p>
          </div>
        </div>
        <p className="auth-tagline">
          Nền tảng mạng xã hội dành riêng cho sinh viên: chia sẻ tài liệu học tập, tham gia nhóm môn học,
          cập nhật sự kiện CLB và kết bạn nhanh qua mã QR.
        </p>

        <div className="auth-features">
          <div className="auth-feature-item">
            <span className="auth-feature-icon"><Users size={17} /></span>
            <span>Kết nối bạn học & QR</span>
          </div>
          <div className="auth-feature-item">
            <span className="auth-feature-icon"><BookOpen size={17} /></span>
            <span>Chia sẻ tài liệu học tập</span>
          </div>
          <div className="auth-feature-item">
            <span className="auth-feature-icon"><MessageCircle size={17} /></span>
            <span>Nhắn tin trực tuyến</span>
          </div>
          <div className="auth-feature-item">
            <span className="auth-feature-icon"><Calendar size={17} /></span>
            <span>Sự kiện CLB & Check-in</span>
          </div>
          <div className="auth-feature-item">
            <span className="auth-feature-icon"><ShoppingBag size={17} /></span>
            <span>Chợ sinh viên / Pass đồ</span>
          </div>
          <div className="auth-feature-item">
            <span className="auth-feature-icon"><GraduationCap size={17} /></span>
            <span>Nhóm học tập theo môn</span>
          </div>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setError(''); }}
          >
            Đăng nhập
          </button>
          <button
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setError(''); }}
          >
            Đăng ký sinh viên
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'login' ? (
            <>
              <div className="form-group">
                <label>Email hoặc MSSV</label>
                <input
                  className="form-input"
                  placeholder="VD: 22520001 hoặc minhanh@sv.edu.vn"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Mật khẩu</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Nhập mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label>Họ và tên</label>
                <input
                  className="form-input"
                  placeholder="Nguyễn Văn Minh"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label>MSSV</label>
                  <input
                    className="form-input"
                    placeholder="22520123"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Lớp</label>
                  <input
                    className="form-input"
                    placeholder="K62 - CNTT"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Email sinh viên</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="22520123@sv.edu.vn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Khoa</label>
                <input
                  className="form-input"
                  placeholder="Công nghệ thông tin"
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Mật khẩu</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Tối thiểu 6 ký tự"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <button type="submit" className="btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
          </button>
        </form>

        {mode === 'login' && (
          <button
            type="button"
            className="btn-soft btn-full"
            style={{ marginTop: 10 }}
            onClick={fillDemo}
          >
            <Zap size={15} /> Điền nhanh tài khoản Demo (22520001)
          </button>
        )}
      </div>
    </div>
  );
}
