const bcrypt = require('bcrypt');
const User = require('../models/User');
const Post = require('../models/Post');
const StudyGroup = require('../models/StudyGroup');
const Event = require('../models/Event');

const seedIfEmpty = async () => {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  console.log('Seeding initial student social network data...');
  const passwordHash = await bcrypt.hash('123456', 10);

  const [sv1, sv2, sv3] = await User.create([
    {
      fullName: 'Nguyễn Minh Anh',
      studentId: '22520001',
      email: 'minhanh@sv.edu.vn',
      passwordHash,
      className: 'SE346.O11',
      faculty: 'Công nghệ Phần mềm',
      bio: 'Đam mê React Native, UI/UX và hoạt động CLB.',
      qrCodeToken: 'SV22520001QR',
    },
    {
      fullName: 'Trần Hoàng Nam',
      studentId: '22520002',
      email: 'hoangnam@sv.edu.vn',
      passwordHash,
      className: 'KTPM2022',
      faculty: 'Khoa học Máy tính',
      bio: 'Chuyên tìm tài liệu ôn thi và chia sẻ đồ dùng ký túc xá.',
      qrCodeToken: 'SV22520002QR',
    },
    {
      fullName: 'Lê Thảo Vy',
      studentId: '22520003',
      email: 'thaovy@sv.edu.vn',
      passwordHash,
      className: 'HTTT2022',
      faculty: 'Hệ thống Thông tin',
      bio: 'Ban truyền thông CLB IT & Sự kiện sinh viên.',
      qrCodeToken: 'SV22520003QR',
    },
  ]);

  const [g1, g2, g3] = await StudyGroup.create([
    {
      name: 'Phát triển ứng dụng đa nền tảng',
      subjectCode: 'SE346',
      faculty: 'Công nghệ Phần mềm',
      description: 'Trao đổi kiến thức React Native, Expo, REST API và đồ án cuối kỳ.',
      members: [sv1._id, sv2._id],
      createdBy: sv1._id,
    },
    {
      name: 'Cơ sở dữ liệu & NoSQL',
      subjectCode: 'IS201',
      faculty: 'Hệ thống Thông tin',
      description: 'Ôn tập MongoDB, PostgreSQL, chuẩn hóa dữ liệu và tối ưu truy vấn.',
      members: [sv2._id, sv3._id],
      createdBy: sv3._id,
    },
    {
      name: 'Tiếng Anh chuyên ngành CNTT',
      subjectCode: 'ENG04',
      faculty: 'Ngoại ngữ',
      description: 'Luyện đọc tài liệu kỹ thuật, từ vựng và thuyết trình tiếng Anh.',
      members: [sv1._id, sv3._id],
      createdBy: sv1._id,
    },
  ]);

  await Post.create([
    {
      author: sv1._id,
      content:
        'Mình vừa tổng hợp xong bộ đề cương ôn tập môn Phát triển ứng dụng đa nền tảng (Expo SDK + Node.js). Bạn nào cần mình gửi link Drive ở phần bình luận nhé!',
      category: 'Học tập',
      studyGroup: g1._id,
      likes: [sv2._id, sv3._id],
      comments: [
        { user: sv2._id, text: 'Tuyệt quá, cho mình xin với nha Minh Anh!' },
      ],
    },
    {
      author: sv2._id,
      content:
        'Có ai biết phòng tự học tầng 3 thư viện mở cửa đến mấy giờ cuối tuần không ạ? Mình cần ngồi làm đồ án nhóm.',
      category: 'Hỏi đáp',
      isAnonymous: true,
      likes: [sv1._id],
      comments: [
        { user: sv3._id, text: 'Thứ 7 mở tới 17h00, Chủ nhật đóng cửa nha bạn.' },
      ],
    },
    {
      author: sv3._id,
      content:
        'CLB IT sắp tổ chức Workshop "Xây dựng Mobile App thực chiến từ A-Z" vào cuối tuần này tại Hội trường A. Nhớ bấm Quan tâm sự kiện để nhận thông báo nhắc lịch nha!',
      category: 'Sự kiện',
      likes: [sv1._id, sv2._id],
    },
    {
      author: sv2._id,
      content:
        'Pass lại máy tính Casio FX-580VNX còn mới 95%, ít dùng, giá sinh viên 350k tại khu B KTX. Nhắn mình qua comment nhé!',
      category: 'Pass đồ',
      likes: [sv3._id],
    },
  ]);

  const now = Date.now();
  await Event.create([
    {
      title: 'Workshop Mobile App Thực Chiến (Expo & Node.js)',
      description: 'Chia sẻ kinh nghiệm làm đồ án đa nền tảng, build APK và triển khai API.',
      location: 'Hội trường A - Tòa nhà Trung tâm',
      clubName: 'CLB Kỹ thuật Phần mềm',
      startTime: new Date(now + 2 * 60 * 60 * 1000),
      qrCheckinCode: 'EVT-WORKSHOP-01',
      interestedUsers: [sv1._id],
      createdBy: sv3._id,
    },
    {
      title: 'Ngày hội Kết nối CLB & Sinh viên Khóa mới',
      description: 'Giao lưu các CLB học thuật, nghệ thuật, thể thao và nhận quà check-in.',
      location: 'Sân khấu ngoài trời - Khuôn viên chính',
      clubName: 'Đoàn - Hội Sinh viên',
      startTime: new Date(now + 24 * 60 * 60 * 1000),
      qrCheckinCode: 'EVT-CLUBDAY-02',
      interestedUsers: [sv2._id, sv3._id],
      createdBy: sv3._id,
    },
    {
      title: 'Talkshow: Chuẩn bị CV & Phỏng vấn Thực tập IT',
      description: 'Gặp gỡ cựu sinh viên chia sẻ kinh nghiệm phỏng vấn Backend & Mobile.',
      location: 'Phòng E202',
      clubName: 'CLB Hướng nghiệp',
      startTime: new Date(now + 3 * 24 * 60 * 60 * 1000),
      qrCheckinCode: 'EVT-CAREER-03',
      createdBy: sv1._id,
    },
  ]);

  console.log('Seed completed. Demo account: minhanh@sv.edu.vn / 123456 (MSSV: 22520001)');
};

if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  connectDB()
    .then(seedIfEmpty)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty };
