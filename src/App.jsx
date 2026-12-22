import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Compass,
  Eye,
  QrCode,
  MapPin,
  AlertTriangle,
  Upload,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  BatteryCharging,
  CloudRain,
  Sun,
  Moon,
  FileText,
  Plus,
  Download,
  RefreshCw,
  ChevronRight,
  Sparkles,
  School,
  Navigation,
  Info,
} from 'lucide-react';

const INTERSECTIONS = [
  {
    id: 'gate-bus',
    title: 'Ngã tư Cổng trường & Xe buýt rẽ phải',
    location: 'Cổng trường THPT — Giờ tan tầm 17h15',
    riskLevel: 'Rất cao',
    summary:
      'Học sinh đi xe đạp điện thường có thói quen lách bên phải xe buýt/xe tải để vượt lên trước ngay góc cua.',
    tips: [
      'Dừng xe điện lùi lại phía sau đuôi xe buýt tối thiểu 2,5m để tài xế nhìn thấy qua gương.',
      'Tuyệt đối không đi vào vùng tam giác đỏ bên hông phải xe lớn đang bật xi-nhan.',
      'Nhường xe buýt hoàn tất cú rẽ rồi mới kéo ga nhẹ di chuyển thẳng.',
    ],
  },
  {
    id: 'roundabout',
    title: 'Vòng xuyến không đèn tín hiệu',
    location: 'Giao lộ trục chính dẫn vào cụm trường THCS/THPT',
    riskLevel: 'Cao',
    summary:
      'Xe máy điện tăng tốc nhanh nhưng không có tiếng động cơ khiến phương tiện đang ở trong vòng xuyến khó phát hiện.',
    tips: [
      'Giảm tốc dưới 20 km/h trước vạch nhường đường, ưu tiên xe đến từ bên trái trong vòng xuyến.',
      'Bám làn ngoài cùng bên phải nếu rẽ ở lối thoát đầu tiên.',
      'Bật xi-nhan sớm 15-20m và quan sát gương chiếu hậu trước khi tách khỏi vòng xuyến.',
    ],
  },
  {
    id: 'rain-car-door',
    title: 'Đường mưa & Ô tô đỗ ven cổng trường mở cửa',
    location: 'Tuyến phố hai chiều trước cổng phụ — Trời mưa mặt đường ướt',
    riskLevel: 'Cao',
    summary:
      'Phụ huynh đỗ ô tô sát lề mở cửa bất ngờ; học sinh giật mình bóp cứng phanh trước xe điện dễ trượt bánh ngã ra làn giữa.',
    tips: [
      'Giữ khoảng cách ngang tối thiểu 1,0 - 1,2m với dãy ô tô đang đỗ (ngoài tầm mở cánh cửa).',
      'Quan sát đèn phanh hoặc bóng người ngồi ghế lái qua kính hậu ô tô.',
      'Khi đường ướt: nhả ga, rà phanh sau trước - phanh trước sau (tỷ lệ 60/40), không đánh lái gấp.',
    ],
  },
];

const POV_SCENARIOS = [
  {
    id: 1,
    title: 'Xe buýt bật xi-nhan phải tạt vào trạm đón khách',
    speed: 26,
    battery: 78,
    mirrorLeft: 'Xe máy phía sau cách 12m',
    mirrorRight: 'Vỉa hè & vạch trạm buýt',
    context: 'Bạn đang chạy xe máy điện sát lề phải với tốc độ 26 km/h. Xe buýt phía trước cách 8m bật đèn xi-nhan phải và bắt đầu ép sát vào trạm.',
    options: [
      {
        id: 'a',
        text: 'Vặn ga vọt nhanh vào khe hẹp bên phải xe buýt để vượt qua trước khi xe khép góc.',
        correct: false,
        feedback: 'NGUY HIỂM! Khe hẹp bên phải là vùng điểm mù chết người của xe buýt; xe điện không có tiếng động cơ nên tài xế hoàn toàn không biết bạn đang lách lên.',
      },
      {
        id: 'b',
        text: 'Nhả ga ngay, rà đều hai phanh giảm tốc và giữ vị trí an toàn phía sau đuôi xe buýt.',
        correct: true,
        feedback: 'CHÍNH XÁC! Nhả ga sớm và dừng/chờ phía sau đuôi xe buýt giúp bạn thoát hoàn toàn khỏi vùng quét thân xe và tránh bị tạt đầu.',
      },
      {
        id: 'c',
        text: 'Đánh lái gấp sang làn trái ngay lập tức mà không nhìn gương chiếu hậu.',
        correct: false,
        feedback: 'RỦI RO VA CHẠM SAU! Gương trái đang có xe máy cách 12m lao tới; chuyển hướng đột ngột không xi-nhan rất dễ gây tai nạn liên hoàn.',
      },
    ],
  },
  {
    id: 2,
    title: 'Ô tô đỗ sát lề bất ngờ hé mở cửa bên trái',
    speed: 24,
    battery: 65,
    mirrorLeft: 'Làn trái thông thoáng',
    mirrorRight: 'Ô tô con vừa sáng đèn nội thất',
    context: 'Cách mũi xe điện của bạn 6m, cánh cửa ghế lái của chiếc ô tô đỗ ven đường bất ngờ hé mở 15cm.',
    options: [
      {
        id: 'a',
        text: 'Nhả ga, rà phanh giảm tốc kết hợp bấm còi cảnh báo, liếc nhanh gương trái và lách nhẹ giữ khoảng cách trên 1m.',
        correct: true,
        feedback: 'CHÍNH XÁC! Bấm còi giúp người trong ô tô dừng tay mở cửa kịp thời, đồng thời giảm tốc và kiểm tra gương trái đảm bảo an toàn cả hai phía.',
      },
      {
        id: 'b',
        text: 'Giữ nguyên tốc độ chạy sát sạt qua vì cửa mới hé nhỏ.',
        correct: false,
        feedback: 'NGUY HIỂM! Chỉ cần 0,5 giây để người trong xe đẩy bung hết cánh cửa rộng gần 1m trúng thẳng vào tay lái xe điện.',
      },
      {
        id: 'c',
        text: 'Bóp cứng phanh trước (tay phải) hết cỡ để xe khựng lại ngay.',
        correct: false,
        feedback: 'DỄ TRƯỢT NGÃ! Bóp chết phanh trước làm bánh trước xe điện bị khóa cứng, gây trượt bánh và văng người xuống mặt đường.',
      },
    ],
  },
  {
    id: 3,
    title: 'Mặt đường ướt mưa, xe phía trước phanh đỏ đèn',
    speed: 28,
    battery: 82,
    mirrorLeft: 'Đường ướt trơn',
    mirrorRight: 'Nắp cống kim loại sát lề',
    context: 'Trời vừa mưa xong, mặt đường bóng nước. Xe phía trước cách 9m đỏ đèn phanh dừng đột ngột trước vạch sang đường.',
    options: [
      {
        id: 'a',
        text: 'Bóp mạnh phanh trước và đánh lái đè qua nắp cống kim loại sát vỉa hè để né.',
        correct: false,
        feedback: 'TRƯỢT BÁNH NGAY LẬP TỨC! Bề mặt kim loại ướt có độ bám gần bằng 0 khi nghiêng xe kết hợp phanh trước.',
      },
      {
        id: 'b',
        text: 'Nhả hết tay ga, giữ thẳng ghi-đông, rà phanh sau (tay trái) trước rồi ép đều phanh trước theo tỷ lệ 60/40.',
        correct: true,
        feedback: 'CHUẨN KỸ THUẬT XE ĐIỆN! Giữ thẳng tay lái và phối hợp phanh sau 60% - phanh trước 40% giúp lốp bám đường tối đa khi không có phanh ABS.',
      },
      {
        id: 'c',
        text: 'Thả hai chân xuống đất cà dép xuống đường để hãm xe.',
        correct: false,
        feedback: 'SAI KỸ NĂNG! Thả chân khỏi sàn để chân làm mất trọng tâm xe và có thể gây chấn thương cổ chân nghiêm trọng.',
      },
    ],
  },
  {
    id: 4,
    title: 'Rẽ trái qua ngã ba cổng trường bị xe tải đỗ che tầm nhìn',
    speed: 18,
    battery: 54,
    mirrorLeft: 'Có học sinh khác nối đuôi',
    mirrorRight: 'Xe tải thùng kín che góc phải',
    context: 'Bạn cần rẽ trái từ đường nhánh trường học ra trục đường chính không có đèn tín hiệu, nhưng một xe tải đỗ gần góc giao che khuất hướng bên phải.',
    options: [
      {
        id: 'a',
        text: 'Bật xi-nhan trái và vặn ga phóng nhanh qua giao lộ theo đoàn bạn phía trước.',
        correct: false,
        feedback: 'BẪY TÂM LÝ ĐÁM ĐÔNG! Xe điện vọt ga nhanh nhưng khi tầm nhìn bị che khuất, xe đi thẳng trên đường ưu tiên sẽ không kịp phanh.',
      },
      {
        id: 'b',
        text: 'Bật xi-nhan trái từ sớm, dừng/bò chậm ở mép tầm nhìn, quan sát Trái - Phải - Trái thật rõ rồi mới qua đường.',
        correct: true,
        feedback: 'CHÍNH XÁC! Nguyên tắc "Thấy rõ mới đi — Để người khác thấy mình" giúp xóa bỏ điểm mù góc giao lộ.',
      },
      {
        id: 'c',
        text: 'Đi ngược chiều một đoạn trên vỉa hè bên trái để khỏi phải chờ.',
        correct: false,
        feedback: 'VI PHẠM PHÁP LUẬT! Đi ngược chiều và leo vỉa hè vừa vi phạm Luật Trật tự, an toàn giao thông đường bộ vừa gây nguy hiểm cho người đi bộ.',
      },
    ],
  },
];

const WEATHER_CARDS = {
  sunny: {
    label: 'Nắng ráo • Tan học cao điểm (17h15)',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
    reminders: [
      'Cài quai mũ bảo hiểm chuẩn 2 ngón tay trước khi dắt xe khỏi bãi trường.',
      'Cổng trường đang đông: tuyệt đối không dàn hàng ngang 2-3 xe vừa đi vừa trò chuyện.',
      'Chú ý điểm mù bên phải xe buýt số 08 và xe tải tại ngã tư cách cổng 120m.',
    ],
  },
  rain: {
    label: 'Trời mưa • Mặt đường trơn trượt',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
    reminders: [
      'Mặc áo mưa gọn gàng, không phủ tà áo mưa trước che đèn chiếu sáng và gương chiếu hậu.',
      'Giảm tốc độ dưới 20-25 km/h; áp dụng phanh 6-4 (nhả ga -> phanh sau -> phanh trước).',
      'Tránh phanh hoặc nghiêng xe trên vạch sơn kẻ đường ướt và nắp hố ga kim loại.',
    ],
  },
  dusk: {
    label: 'Chạng vạng tối / Sương mù (18h15)',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    reminders: [
      'Bật đèn chiếu gần (cos) ngay khi rời bãi xe — xe điện chạy êm rất khó được nhận diện trong bóng tối.',
      'Tem QR phản quang 3M phía đuôi/yếm xe giúp phương tiện phía sau phát hiện từ khoảng cách 80m.',
      'Quan sát kỹ ánh đèn pha tại các ngõ giao cắt không có đèn tín hiệu trước khi sang đường.',
    ],
  },
};

const INITIAL_HOTSPOTS = [
  {
    id: 1,
    x: 28,
    y: 42,
    title: 'Góc khuất tường rào cổng phụ & Hẻm dân sinh',
    category: 'Khuất tầm nhìn',
    severity: 'Cao',
    votes: 47,
    timeWindow: '06h45 - 07h15 & 17h00 - 17h30',
    proposal: 'Kiến nghị lắp gương cầu lồi D600 và kẻ vạch gờ giảm tốc trước nút giao 15m.',
  },
  {
    id: 2,
    x: 62,
    y: 55,
    title: 'Ngã tư Trục chính — Điểm xe buýt/xe tải rẽ phải',
    category: 'Xung đột làn xe lớn',
    severity: 'Rất cao',
    votes: 83,
    timeWindow: '11h30 - 12h00 & 17h10 - 17h45',
    proposal: 'Sơn lại vạch dừng xe đạp điện/xe máy tách nhịp và bố trí biển cảnh báo điểm mù xe tải.',
  },
  {
    id: 3,
    x: 48,
    y: 26,
    title: 'Đoạn ô tô phụ huynh dừng đỗ đón con lấn làn xe điện',
    category: 'Lấn làn / Mở cửa xe',
    severity: 'Trung bình',
    votes: 35,
    timeWindow: '16h55 - 17h25',
    proposal: 'Phân luồng khu vực đón trả học sinh cách cổng chính 50m phối hợp Đội thanh niên xung kích.',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  // Module 1: Street-Lens AI state
  const [selectedIntersectionId, setSelectedIntersectionId] = useState('gate-bus');
  const [layers, setLayers] = useState({
    safeLane: true,
    blindSpot: true,
    stopPoint: true,
  });
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedMime, setUploadedMime] = useState('image/jpeg');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReply, setAiReply] = useState('');
  const [aiModeBadge, setAiModeBadge] = useState('');
  const fileInputRef = useRef(null);

  // Module 2: POV Sim state
  const [povIndex, setPovIndex] = useState(0);
  const [povMode, setPovMode] = useState('practice'); // practice | challenge
  const [timeLeft, setTimeLeft] = useState(3.0);
  const [timerActive, setTimerActive] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);

  // Module 3: QR Sticker state
  const [studentName, setStudentName] = useState('Nguyễn Minh Anh');
  const [studentClass, setStudentClass] = useState('11A2 - THPT Chu Văn An');
  const [vehicleType, setVehicleType] = useState('Xe máy điện (VinFast Evo Lite)');
  const [vehicleCode, setVehicleCode] = useState('XD-2026-118');
  const [weatherKey, setWeatherKey] = useState('sunny');
  const [scanDone, setScanDone] = useState(false);
  const [points, setPoints] = useState(120);

  // Module 4: Crowd Hotspot Map state
  const [hotspots, setHotspots] = useState(INITIAL_HOTSPOTS);
  const [selectedHotspotId, setSelectedHotspotId] = useState(2);
  const [addingPinMode, setAddingPinMode] = useState(false);
  const [draftCoords, setDraftCoords] = useState(null);
  const [newPinTitle, setNewPinTitle] = useState('');
  const [newPinCategory, setNewPinCategory] = useState('Khuất tầm nhìn');
  const [newPinProposal, setNewPinProposal] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);

  const currentIntersection =
    INTERSECTIONS.find((i) => i.id === selectedIntersectionId) || INTERSECTIONS[0];
  const currentScenario = POV_SCENARIOS[povIndex];
  const selectedHotspot =
    hotspots.find((h) => h.id === selectedHotspotId) || hotspots[0];

  // Countdown effect for POV Challenge Mode
  useEffect(() => {
    if (!timerActive || selectedOption) return;
    if (timeLeft <= 0) {
      setTimerActive(false);
      setSelectedOption({
        id: 'timeout',
        correct: false,
        feedback:
          'HẾT 3 GIÂY PHẢN XẠ! Trên đường thực tế, với vận tốc 25-28 km/h, 3 giây chần chừ khiến xe điện trôi thêm hơn 20m vào vùng va chạm.',
      });
      return;
    }
    const id = setTimeout(() => {
      setTimeLeft((prev) => Math.max(0, Number((prev - 0.1).toFixed(1))));
    }, 100);
    return () => clearTimeout(id);
  }, [timerActive, timeLeft, selectedOption]);

  const startScenario = (index, mode = povMode) => {
    setPovIndex(index);
    setSelectedOption(null);
    setTimeLeft(3.0);
    setTimerActive(mode === 'challenge');
  };

  const handleChooseOption = (opt) => {
    if (selectedOption) return;
    setTimerActive(false);
    setSelectedOption(opt);
    if (opt.correct) {
      setScore((s) => s + (povMode === 'challenge' ? 30 : 20));
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const askGeminiAI = async (presetPrompt) => {
    const finalPrompt = (presetPrompt ?? aiQuestion).trim();
    if (!finalPrompt && !uploadedImage) return;

    setAiLoading(true);
    setAiReply('');

    try {
      // 1. Try secure backend endpoint (/api/gemini on Render Web Service)
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          imageBase64: uploadedImage,
          mimeType: uploadedMime,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiModeBadge(data.mode === 'live' ? 'Gemini AI Trực tuyến' : 'Mô phỏng Sư phạm AI');
        setAiReply(data.reply);
        setAiLoading(false);
        return;
      }
      throw new Error('Backend endpoint unavailable');
    } catch {
      // 2. Optional client-side fallback if deployed as Static Site with VITE_GEMINI_API_KEY
      const clientKey = import.meta.env?.VITE_GEMINI_API_KEY;
      if (clientKey) {
        try {
          const parts = [
            {
              text:
                finalPrompt ||
                'Phân tích nút giao này cho học sinh đi xe máy điện: chỉ rõ làn đi đúng, vùng điểm mù cần tránh và cách dừng/quan sát an toàn.',
            },
          ];
          if (uploadedImage) {
            parts.push({
              inlineData: {
                mimeType: uploadedMime,
                data: uploadedImage.split(',')[1],
              },
            });
          }
          const gRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${clientKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ role: 'user', parts }] }),
            }
          );
          const gData = await gRes.json();
          const text = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            setAiModeBadge('Gemini AI (Static Client)');
            setAiReply(text);
            setAiLoading(false);
            return;
          }
        } catch {
          // continue to safe offline simulation
        }
      }

      // 3. Guaranteed offline/static demo response
      setAiModeBadge('Mô phỏng Sư phạm AI');
      setAiReply(
        `Phân tích nhanh cho học sinh đi xe điện / xe 50cc:
` +
          `1. Làn đường & Vị trí dừng: Đi sát làn bên phải theo chiều đi, dừng trước vạch Stop line, không đè vạch người đi bộ.
` +
          `2. Cảnh báo Điểm mù: Giữ khoảng cách lùi tối thiểu 2,5m sau đuôi xe tải/xe buýt; tuyệt đối không lách vào sườn phải khi xe lớn bật xi-nhan rẽ.
` +
          `3. Kỹ năng tay ga & phanh: Nhả hết ga trước khi qua giao lộ, rà phanh sau 60% + phanh trước 40%, quan sát Trái - Phải - Trái rõ ràng mới di chuyển.`
      );
      setAiLoading(false);
    }
  };

  const handleMapClick = (e) => {
    if (!addingPinMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setDraftCoords({ x: Math.min(92, Math.max(8, x)), y: Math.min(90, Math.max(10, y)) });
  };

  const saveNewHotspot = (e) => {
    e.preventDefault();
    if (!draftCoords || !newPinTitle.trim()) return;
    const created = {
      id: Date.now(),
      x: draftCoords.x,
      y: draftCoords.y,
      title: newPinTitle.trim(),
      category: newPinCategory,
      severity: 'Cao',
      votes: 1,
      timeWindow: 'Giờ cao điểm đi học / tan trường',
      proposal:
        newPinProposal.trim() ||
        'Đề xuất Đoàn trường & Đội CSGT khảo sát bổ sung biển cảnh báo và phân luồng giờ cao điểm.',
    };
    setHotspots((prev) => [...prev, created]);
    setSelectedHotspotId(created.id);
    setAddingPinMode(false);
    setDraftCoords(null);
    setNewPinTitle('');
    setNewPinProposal('');
  };

  const downloadReportTxt = () => {
    const lines = [
      'BÁO CÁO TỔNG HỢP ĐIỂM NÓNG ATGT KHU VỰC CỔNG TRƯỜNG',
      'Hệ thống: Học Từ Đường AI (SafeSchool Go) - Chủ đề 3 Sáng kiến ATGT Việt Nam 2026',
      'Kính gửi: Ban Giám hiệu Nhà trường & Đội Cảnh sát giao thông phụ trách địa bàn',
      '-------------------------------------------------------------------------',
      ...hotspots.map(
        (h, idx) =>
          `${idx + 1}. [${h.severity}] ${h.title}
   - Nhóm nguy cơ: ${h.category} | Lượt xác nhận: ${h.votes}
   - Khung giờ: ${h.timeWindow}
   - Kiến nghị xử lý: ${h.proposal}
`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Bao-cao-diem-nong-ATGT-SafeSchoolGo.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const appOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://hoc-tu-duong-ai.onrender.com';
  const qrPayload = `${appOrigin}/?xe=${encodeURIComponent(vehicleCode)}`;

  const navItems = [
    { id: 'overview', label: 'Tổng quan', icon: Compass },
    { id: 'street-lens', label: 'AI Soi Đường', icon: Eye },
    { id: 'pov-sim', label: 'Sa Hình POV 60s', icon: Navigation },
    { id: 'qr-passport', label: 'Tem QR Xe Điện', icon: QrCode },
    { id: 'hotspot-map', label: 'Bản Đồ Điểm Nóng', icon: MapPin },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Legal & Pedagogical Safety Bar */}
      <div className="bg-amber-400 text-slate-950 px-4 py-2 text-xs sm:text-sm font-semibold border-b border-amber-500">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            NGUYÊN TẮC AN TOÀN PHÁP LÝ: 0% thao tác màn hình khi xe lăn bánh — Quét mã 15 giây tại bãi xe trường &amp; Soi đường khi đã dừng xe an toàn trên vỉa hè.
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-extrabold shadow">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
                    Học Từ Đường AI
                  </h1>
                  <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    SafeSchool Go
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Chủ đề 3: Học đường - Học từ đường • Sáng kiến ATGT Việt Nam 2026
                </p>
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 shadow-lg">
              <div className="max-w-3xl space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  Giải pháp cho học sinh đi xe đạp điện, xe máy điện &amp; xe gắn máy dưới 50cc
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                  Biến cung đường đến trường mỗi ngày thành giáo trình thực hành sống
                </h2>
                <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                  Thay vì tuyên truyền một chiều trên giấy hay gắn thiết bị gây xao nhãng lúc đang lái xe,{' '}
                  <strong>Học Từ Đường AI</strong> kết nối quản lý phương tiện tại bãi xe nhà trường với công nghệ phân tích ảnh nút giao thực tế và sa hình góc nhìn tay lái 60 giây.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab('street-lens')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-2 transition"
                  >
                    <Eye className="w-4 h-4" />
                    Trải nghiệm AI Soi Đường
                  </button>
                  <button
                    onClick={() => setActiveTab('pov-sim')}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm flex items-center gap-2 border border-white/20 transition"
                  >
                    <Navigation className="w-4 h-4" />
                    Thử phản xạ POV 60 giây
                  </button>
                </div>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  value: '0 VNĐ',
                  label: 'Chi phí lắp phần cứng lên xe',
                  desc: 'Chạy ngay trên trình duyệt Web/Zalo, phù hợp học sinh mọi vùng miền.',
                },
                {
                  value: '15 Giây',
                  label: 'Quét thẻ nhắc tại bãi giữ xe',
                  desc: 'Nhắc kỹ năng theo thời tiết thực tế trước khi học sinh dắt xe ra về.',
                },
                {
                  value: '0%',
                  label: 'Thao tác màn hình khi xe chạy',
                  desc: 'Tuân thủ chặt chẽ Luật Trật tự, an toàn giao thông đường bộ.',
                },
                {
                  value: '4 Phân hệ',
                  label: 'Khép kín Học đường ↔ Mặt đường',
                  desc: 'Kết nối Học sinh — Phụ huynh — Nhà trường — Đội CSGT địa bàn.',
                },
              ].map((kpi, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm"
                >
                  <div className="text-2xl font-extrabold text-emerald-600">{kpi.value}</div>
                  <div className="font-bold text-slate-900 mt-1 text-sm">{kpi.label}</div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{kpi.desc}</p>
                </div>
              ))}
            </div>

            {/* Two-way Loop Diagram */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                <School className="w-5 h-5 text-emerald-600" />
                Vòng lặp khép kín: &ldquo;Học đường&rdquo; kết nối &ldquo;Học từ đường&rdquo;
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                <div className="rounded-xl p-4 bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-extrabold uppercase text-emerald-700">
                    Vế 1 • Tại Học Đường
                  </div>
                  <h4 className="font-bold text-slate-900 mt-1">
                    Bãi giữ xe thông minh &amp; Sa hình 60s
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    <li>• Dán Tem QR phản quang 3M định danh xe đủ điều kiện tại bãi xe trường.</li>
                    <li>• Quét 15 giây trước giờ về nhận lưu ý an toàn theo nắng/mưa/tối.</li>
                    <li>• Rèn phản xạ phanh xe điện &amp; né điểm mù trên phòng máy/điện thoại.</li>
                  </ul>
                </div>

                <div className="rounded-xl p-4 bg-slate-900 text-white flex flex-col justify-center items-center text-center">
                  <div className="text-xs uppercase tracking-wider text-emerald-400 font-bold">
                    Cầu nối dữ liệu AI
                  </div>
                  <div className="text-base font-extrabold mt-1">
                    Hiểu đúng ngay trên lộ trình đi học thật
                  </div>
                  <p className="text-xs text-slate-300 mt-2">
                    Mọi nút giao khó và điểm khuất tầm nhìn học sinh gặp trên đường đều trở thành học liệu trực quan cho cả trường.
                  </p>
                </div>

                <div className="rounded-xl p-4 bg-sky-50 border border-sky-200">
                  <div className="text-xs font-extrabold uppercase text-sky-700">
                    Vế 2 • Học Từ Đường
                  </div>
                  <h4 className="font-bold text-slate-900 mt-1">
                    AI Soi Đường &amp; Bản đồ Điểm nóng CSGT
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    <li>• Dừng xe trên vỉa hè chụp nút giao lạ để AI vẽ làn đúng &amp; vùng điểm mù.</li>
                    <li>• Học sinh/phụ huynh ghim điểm bất cập quanh trường học.</li>
                    <li>• Xuất báo cáo số gửi Ban Giám hiệu &amp; Đội CSGT phân luồng thực tế.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AI SOI ĐƯỜNG */}
        {activeTab === 'street-lens' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Mô phỏng Đồ họa Lớp phủ AI Soi Đường (Street-Lens)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Chọn kịch bản nút giao cổng trường và bật/tắt các lớp phân tích không gian của AI
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                    Mức rủi ro: {currentIntersection.riskLevel}
                  </span>
                </div>

                {/* Scenario Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
                  {INTERSECTIONS.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedIntersectionId(item.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition ${
                        selectedIntersectionId === item.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>

                {/* Layer Toggles */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <button
                    onClick={() => setLayers((l) => ({ ...l, safeLane: !l.safeLane }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      layers.safeLane
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    {layers.safeLane ? '✓ ' : '+ '}Làn đúng xe điện
                  </button>
                  <button
                    onClick={() => setLayers((l) => ({ ...l, blindSpot: !l.blindSpot }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      layers.blindSpot
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    {layers.blindSpot ? '✓ ' : '+ '}Vùng đỏ điểm mù
                  </button>
                  <button
                    onClick={() => setLayers((l) => ({ ...l, stopPoint: !l.stopPoint }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      layers.stopPoint
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    {layers.stopPoint ? '✓ ' : '+ '}Vị trí dừng &amp; Quan sát
                  </button>
                </div>

                {/* Interactive SVG Canvas */}
                <div className="rounded-xl overflow-hidden border border-slate-300 bg-slate-800">
                  <svg viewBox="0 0 600 360" className="w-full h-auto block">
                    {/* Sidewalks / Grass */}
                    <rect x="0" y="0" width="600" height="360" fill="#334155" />

                    {selectedIntersectionId === 'gate-bus' && (
                      <>
                        {/* Four corners sidewalks */}
                        <rect x="0" y="0" width="170" height="110" fill="#cbd5e1" rx="8" />
                        <rect x="430" y="0" width="170" height="110" fill="#cbd5e1" rx="8" />
                        <rect x="0" y="250" width="170" height="110" fill="#cbd5e1" rx="8" />
                        <rect x="430" y="250" width="170" height="110" fill="#cbd5e1" rx="8" />
                        <text x="20" y="45" fill="#1e293b" fontSize="13" fontWeight="bold">
                          CỔNG TRƯỜNG THPT
                        </text>
                        {/* Lane dividers */}
                        <line x1="300" y1="0" x2="300" y2="110" stroke="#facc15" strokeWidth="3" />
                        <line x1="300" y1="250" x2="300" y2="360" stroke="#facc15" strokeWidth="3" />
                        <line x1="0" y1="180" x2="170" y2="180" stroke="#facc15" strokeWidth="3" />
                        <line x1="430" y1="180" x2="600" y2="180" stroke="#facc15" strokeWidth="3" />
                        {/* Stop line bottom right lane */}
                        <line x1="302" y1="255" x2="428" y2="255" stroke="#ffffff" strokeWidth="6" />
                        {/* Turning Bus */}
                        <g>
                          <rect x="315" y="155" width="52" height="105" rx="8" fill="#2563eb" stroke="#eff6ff" strokeWidth="2" />
                          <text x="341" y="212" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                            XE BUÝT
                          </text>
                          <circle cx="367" cy="165" r="5" fill="#f97316" />
                        </g>
                        {/* Blind spot overlay */}
                        {layers.blindSpot && (
                          <g>
                            <polygon
                              points="367,155 470,185 430,275 367,260"
                              fill="rgba(239, 68, 68, 0.48)"
                              stroke="#ef4444"
                              strokeWidth="2"
                              strokeDasharray="6 4"
                            />
                            <text x="415" y="220" textAnchor="middle" fill="#fecaca" fontSize="11" fontWeight="bold">
                              ĐIỂM MÙ RẼ PHẢI
                            </text>
                          </g>
                        )}
                        {/* Safe Lane overlay */}
                        {layers.safeLane && (
                          <g>
                            <path
                              d="M 395 350 L 395 280"
                              stroke="#22c55e"
                              strokeWidth="16"
                              strokeLinecap="round"
                              opacity="0.45"
                            />
                            <path
                              d="M 395 350 L 395 115"
                              stroke="#4ade80"
                              strokeWidth="3"
                              strokeDasharray="8 5"
                            />
                          </g>
                        )}
                        {/* Stop & Wait Point */}
                        {layers.stopPoint && (
                          <g>
                            <circle cx="395" cy="295" r="14" fill="#facc15" stroke="#1e293b" strokeWidth="2" />
                            <text x="395" y="299" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="bold">
                              XE ĐIỆN
                            </text>
                            <rect x="250" y="315" width="215" height="26" rx="6" fill="#fef08a" />
                            <text x="357" y="332" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold">
                              Dừng lùi sau đuôi xe buýt ≥ 2,5m
                            </text>
                          </g>
                        )}
                      </>
                    )}

                    {selectedIntersectionId === 'roundabout' && (
                      <>
                        <circle cx="300" cy="180" r="135" fill="#334155" stroke="#94a3b8" strokeWidth="3" />
                        <circle cx="300" cy="180" r="52" fill="#166534" stroke="#dcfce7" strokeWidth="4" />
                        <text x="300" y="184" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                          VÒNG XUYẾN
                        </text>
                        {/* Truck inside roundabout */}
                        <rect x="215" y="115" width="64" height="32" rx="5" fill="#ea580c" stroke="#fff" strokeWidth="1.5" />
                        <text x="247" y="135" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">
                          XE TẢI
                        </text>
                        {layers.blindSpot && (
                          <path
                            d="M 190 100 A 110 110 0 0 1 310 85 L 285 130 A 60 60 0 0 0 215 145 Z"
                            fill="rgba(239, 68, 68, 0.48)"
                            stroke="#f87171"
                            strokeWidth="2"
                          />
                        )}
                        {layers.safeLane && (
                          <path
                            d="M 345 345 L 345 275 A 115 115 0 0 0 415 195 L 575 195"
                            fill="none"
                            stroke="#4ade80"
                            strokeWidth="10"
                            strokeLinecap="round"
                            opacity="0.6"
                          />
                        )}
                        {layers.stopPoint && (
                          <g>
                            <circle cx="345" cy="295" r="13" fill="#facc15" />
                            <rect x="215" y="318" width="265" height="26" rx="6" fill="#fef08a" />
                            <text x="347" y="335" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold">
                              Nhường xe bên trái đang ở trong vòng xuyến
                            </text>
                          </g>
                        )}
                      </>
                    )}

                    {selectedIntersectionId === 'rain-car-door' && (
                      <>
                        <rect x="0" y="0" width="600" height="58" fill="#cbd5e1" />
                        <rect x="0" y="302" width="600" height="58" fill="#cbd5e1" />
                        <line x1="0" y1="180" x2="600" y2="180" stroke="#facc15" strokeWidth="3" strokeDasharray="14 8" />
                        {/* Parked car bottom curb */}
                        <rect x="270" y="252" width="110" height="44" rx="8" fill="#64748b" stroke="#f8fafc" strokeWidth="2" />
                        <text x="325" y="278" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                          Ô TÔ ĐỖ VEN LỀ
                        </text>
                        {/* Opening left door */}
                        <line x1="355" y1="252" x2="325" y2="218" stroke="#f8fafc" strokeWidth="4" />
                        {layers.blindSpot && (
                          <g>
                            <polygon
                              points="270,252 390,210 390,252"
                              fill="rgba(239, 68, 68, 0.52)"
                              stroke="#ef4444"
                              strokeWidth="2"
                            />
                            <text x="345" y="203" textAnchor="middle" fill="#fecaca" fontSize="11" fontWeight="bold">
                              VÙNG BUNG CỬA XE (1,2m)
                            </text>
                          </g>
                        )}
                        {layers.safeLane && (
                          <path
                            d="M 50 232 C 160 232, 210 198, 330 198 L 560 198"
                            fill="none"
                            stroke="#4ade80"
                            strokeWidth="9"
                            strokeLinecap="round"
                            opacity="0.65"
                          />
                        )}
                        {layers.stopPoint && (
                          <g>
                            <circle cx="170" cy="222" r="13" fill="#facc15" />
                            <rect x="55" y="74" width="355" height="28" rx="6" fill="#fef08a" />
                            <text x="232" y="92" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="bold">
                              Rà phanh 6-4 • Bấm còi &amp; Cách cửa ô tô tối thiểu 1,2m
                            </text>
                          </g>
                        )}
                      </>
                    )}
                  </svg>
                </div>

                <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 uppercase">
                    {currentIntersection.location}
                  </div>
                  <p className="text-sm font-semibold text-slate-800 mt-1">
                    {currentIntersection.summary}
                  </p>
                  <ul className="mt-2.5 space-y-1.5">
                    {currentIntersection.tips.map((tip, idx) => (
                      <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Column: Real Image Upload + Gemini AI Analysis */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                    Tải ảnh nút giao thật &amp; Hỏi Gemini AI
                  </h3>
                  {aiModeBadge && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {aiModeBadge}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Khi gặp nút giao khó hoặc biển báo lạ trên đường đi học, học sinh <strong>dừng xe trên vỉa hè</strong>, chụp ảnh tải lên để AI chỉ dẫn cách đi đúng cho xe đạp điện / xe 50cc.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-4 text-center cursor-pointer transition bg-slate-50"
                >
                  {uploadedImage ? (
                    <div className="space-y-2">
                      <img
                        src={uploadedImage}
                        alt="Ảnh nút giao tải lên"
                        className="max-h-44 mx-auto rounded-lg object-cover border border-slate-200"
                      />
                      <span className="text-xs text-emerald-700 font-semibold block">
                        Nhấn để đổi ảnh nút giao khác
                      </span>
                    </div>
                  ) : (
                    <div className="py-4 space-y-1.5">
                      <Upload className="w-7 h-7 text-slate-400 mx-auto" />
                      <div className="text-xs font-bold text-slate-700">
                        Nhấn để tải ảnh chụp ngã tư / biển báo thực tế
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Hỗ trợ JPG, PNG từ điện thoại hoặc máy tính
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Preset Questions */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">
                    Câu hỏi tình huống nhanh:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Cách phanh xe máy điện khi đường mưa trơn?',
                      'Xe đạp điện qua vòng xuyến nhường bên nào?',
                      'Điểm mù xe tải rẽ phải ở cổng trường?',
                    ].map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setAiQuestion(q);
                          askGeminiAI(q);
                        }}
                        className="text-xs bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 transition text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && askGeminiAI()}
                    placeholder="Nhập tình huống trên đường bạn muốn hỏi AI..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    onClick={() => askGeminiAI()}
                    disabled={aiLoading}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-1.5 transition"
                  >
                    <Send className="w-4 h-4" />
                    <span>{aiLoading ? 'Đang soi...' : 'Phân tích'}</span>
                  </button>
                </div>

                {aiReply && (
                  <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                    {aiReply}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SA HÌNH POV 60s */}
        {activeTab === 'pov-sim' && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Buồng lái Sa Hình Góc Nhìn Tay Lái Xe Điện (POV Micro-Sim 60s)
                </h2>
                <p className="text-xs text-slate-500">
                  Rèn phản xạ 2-3 giây sinh tử trước các tình huống sát sườn cổng trường
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                  <button
                    onClick={() => {
                      setPovMode('practice');
                      startScenario(povIndex, 'practice');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      povMode === 'practice'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    Thực hành
                  </button>
                  <button
                    onClick={() => {
                      setPovMode('challenge');
                      startScenario(povIndex, 'challenge');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      povMode === 'challenge'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    Thử thách 3 giây
                  </button>
                </div>

                <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                  Điểm phản xạ: {score}
                </div>
              </div>
            </div>

            {/* Scenario Step Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {POV_SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.id}
                  onClick={() => startScenario(idx, povMode)}
                  className={`p-2.5 rounded-xl border text-left text-xs font-bold transition ${
                    povIndex === idx
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Tình huống {idx + 1}/4
                </button>
              ))}
            </div>

            {/* First-person E-Bike Cockpit */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-lg border border-slate-800 space-y-5">
              {/* Top Mirrors & Timer */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div className="rounded-2xl bg-slate-800/90 border-2 border-slate-600 px-3.5 py-2.5">
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Gương chiếu hậu Trái
                  </div>
                  <div className="text-xs font-semibold text-sky-300 mt-0.5">
                    {currentScenario.mirrorLeft}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center">
                  {povMode === 'challenge' ? (
                    <div
                      className={`px-4 py-1.5 rounded-full text-sm font-extrabold flex items-center gap-1.5 border ${
                        timeLeft <= 1.2
                          ? 'bg-rose-600/30 text-rose-300 border-rose-500 animate-pulse'
                          : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      <span>Phản xạ: {timeLeft.toFixed(1)}s</span>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                      Chế độ Thực hành không giới hạn giờ
                    </span>
                  )}
                </div>

                <div className="rounded-2xl bg-slate-800/90 border-2 border-slate-600 px-3.5 py-2.5 sm:text-right">
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Gương chiếu hậu Phải
                  </div>
                  <div className="text-xs font-semibold text-amber-300 mt-0.5">
                    {currentScenario.mirrorRight}
                  </div>
                </div>
              </div>

              {/* Road Windshield & Handlebar HUD */}
              <div className="rounded-2xl bg-gradient-to-b from-sky-900/50 to-slate-800 border border-slate-700 p-5 text-center space-y-3">
                <div className="inline-block px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
                  Tình huống {povIndex + 1}: {currentScenario.title}
                </div>
                <p className="text-sm sm:text-base text-slate-100 max-w-2xl mx-auto leading-relaxed font-medium">
                  {currentScenario.context}
                </p>

                {/* Digital Speedometer HUD */}
                <div className="max-w-xs mx-auto mt-3 rounded-2xl bg-slate-950 border-2 border-slate-700 px-4 py-2.5 flex items-center justify-between">
                  <div className="text-left">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Vận tốc</div>
                    <div className="text-xl font-extrabold text-emerald-400">
                      {currentScenario.speed} <span className="text-xs font-normal">km/h</span>
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                    ECO MODE
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Pin xe điện</div>
                    <div className="text-sm font-bold text-sky-300 flex items-center justify-end gap-1">
                      <BatteryCharging className="w-4 h-4" />
                      {currentScenario.battery}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Choices */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase text-slate-400">
                  Chọn thao tác xử lý tay lái ngay lập tức:
                </div>
                {currentScenario.options.map((opt) => {
                  const chosen = selectedOption?.id === opt.id;
                  let btnStyle =
                    'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100';
                  if (selectedOption) {
                    if (opt.correct) {
                      btnStyle = 'bg-emerald-600/30 border-emerald-400 text-emerald-100';
                    } else if (chosen && !opt.correct) {
                      btnStyle = 'bg-rose-600/30 border-rose-400 text-rose-100';
                    } else {
                      btnStyle = 'bg-slate-800/50 border-slate-800 text-slate-400';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleChooseOption(opt)}
                      disabled={Boolean(selectedOption)}
                      className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition flex items-start gap-3 ${btnStyle}`}
                    >
                      <span className="uppercase font-extrabold px-2 py-0.5 rounded bg-white/10 text-xs">
                        {opt.id}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Immediate Feedback */}
              {selectedOption && (
                <div
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    selectedOption.correct
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-100'
                      : 'bg-rose-950/80 border-rose-500 text-rose-100'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                    {selectedOption.correct ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <span>{selectedOption.feedback}</span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => startScenario(povIndex, povMode)}
                      className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Thử lại
                    </button>
                    <button
                      onClick={() =>
                        startScenario((povIndex + 1) % POV_SCENARIOS.length, povMode)
                      }
                      className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
                    >
                      Tình huống tiếp
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: TEM QR HỘ CHIẾU XE ĐIỆN */}
        {activeTab === 'qr-passport' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form & Reflective Sticker Preview */}
            <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Khởi tạo Tem QR Phản Quang 3M &ldquo;Hộ Chiếu Xe Điện&rdquo;
                </h2>
                <p className="text-xs text-slate-500">
                  Dán tại yếm trước/đuôi xe gửi ở bãi giữ xe nhà trường: vừa định danh phương tiện đủ điều kiện, vừa tăng phản quang ban đêm.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">
                    Họ và tên học sinh
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">
                    Lớp / Trường
                  </label>
                  <input
                    type="text"
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">
                    Loại phương tiện
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option>Xe máy điện (VinFast Evo Lite)</option>
                    <option>Xe đạp điện học sinh</option>
                    <option>Xe gắn máy dưới 50cm³ ( đủ 16 tuổi )</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">
                    Mã bãi giữ xe trường
                  </label>
                  <input
                    type="text"
                    value={vehicleCode}
                    onChange={(e) => setVehicleCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* 3M Reflective Sticker Card */}
              <div className="p-1.5 rounded-2xl bg-gradient-to-r from-amber-300 via-lime-300 to-emerald-400 shadow-md">
                <div className="rounded-xl bg-slate-950 text-white p-5 flex flex-col sm:flex-row items-center gap-5 border border-white/20">
                  <div className="bg-white p-2.5 rounded-xl shrink-0">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
                        qrPayload
                      )}`}
                      alt="QR Hộ chiếu xe điện"
                      className="w-28 h-28 block"
                    />
                  </div>
                  <div className="space-y-1.5 text-center sm:text-left flex-1">
                    <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wide">
                      TEM PHẢN QUANG 3M • SAFESCHOOL GO
                    </div>
                    <div className="text-base font-extrabold text-white">{studentName}</div>
                    <div className="text-xs text-slate-300">{studentClass}</div>
                    <div className="text-xs text-emerald-300 font-semibold">{vehicleType}</div>
                    <div className="text-[11px] font-mono text-amber-300 pt-1">
                      MÃ ĐỊNH DANH: {vehicleCode}
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                * Mã QR tự động trỏ tới tên miền hiện tại (<code>{appOrigin}</code>) để giám khảo có thể dùng camera điện thoại quét trực tiếp khi demo.
              </p>
            </div>

            {/* 15-Second Weather Scan Simulation */}
            <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Mô phỏng Quét 15 Giây Trước Khi Rời Bãi Xe
                  </h3>
                  <p className="text-xs text-slate-500">
                    Thẻ nhắc tự động thay đổi theo thời tiết và khung giờ tan học thực tế
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                  Điểm Đoàn trường: {points}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    setWeatherKey('sunny');
                    setScanDone(false);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    weatherKey === 'sunny'
                      ? 'bg-amber-50 border-amber-400 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <Sun className="w-5 h-5 text-amber-500" />
                  <span>Nắng cao điểm</span>
                </button>
                <button
                  onClick={() => {
                    setWeatherKey('rain');
                    setScanDone(false);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    weatherKey === 'rain'
                      ? 'bg-sky-50 border-sky-400 text-sky-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <CloudRain className="w-5 h-5 text-sky-500" />
                  <span>Trời mưa trơn</span>
                </button>
                <button
                  onClick={() => {
                    setWeatherKey('dusk');
                    setScanDone(false);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    weatherKey === 'dusk'
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <Moon className="w-5 h-5 text-indigo-500" />
                  <span>Chạng vạng tối</span>
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${WEATHER_CARDS[weatherKey].badgeColor}`}
                >
                  {WEATHER_CARDS[weatherKey].label}
                </span>

                <ul className="space-y-2">
                  {WEATHER_CARDS[weatherKey].reminders.map((r, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-800 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => {
                    if (!scanDone) {
                      setScanDone(true);
                      setPoints((p) => p + 5);
                    }
                  }}
                  className={`w-full py-2.5 rounded-xl font-bold text-sm transition ${
                    scanDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {scanDone
                    ? '✓ Đã xác nhận cài mũ bảo hiểm & cất điện thoại (+5 điểm rèn luyện)'
                    : 'Bấm xác nhận 15s trước khi dắt xe ra cổng'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: BẢN ĐỒ ĐIỂM NÓNG CỔNG TRƯỜNG */}
        {activeTab === 'hotspot-map' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Bản Đồ Số Điểm Nóng ATGT Quanh Trường (Crowd-Data)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Nhấp vào từng ghim để xem chi tiết hoặc bấm &ldquo;Thêm ghim mới&rdquo; rồi chấm lên bản đồ
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setAddingPinMode((m) => !m);
                      setDraftCoords(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
                      addingPinMode
                        ? 'bg-amber-400 text-slate-950 border-amber-500'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    {addingPinMode ? 'Đang chọn vị trí trên bản đồ...' : 'Thêm ghim mới'}
                  </button>
                  <button
                    onClick={() => setShowReportModal(true)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <FileText className="w-4 h-4" />
                    Xuất Báo cáo BGH &amp; CSGT
                  </button>
                </div>
              </div>

              {/* Interactive Neighborhood Map */}
              <div
                onClick={handleMapClick}
                className={`relative rounded-2xl overflow-hidden border-2 select-none ${
                  addingPinMode
                    ? 'border-amber-500 cursor-crosshair'
                    : 'border-slate-200 cursor-default'
                }`}
              >
                <svg viewBox="0 0 600 360" className="w-full h-auto block bg-slate-100">
                  {/* Blocks & School Campus */}
                  <rect x="0" y="0" width="600" height="360" fill="#e2e8f0" />
                  <rect x="170" y="30" width="210" height="105" rx="12" fill="#bbf7d0" stroke="#16a34a" strokeWidth="2" />
                  <text x="275" y="78" textAnchor="middle" fill="#14532d" fontSize="14" fontWeight="bold">
                    KHUÔN VIÊN TRƯỜNG HỌC
                  </text>
                  <text x="275" y="98" textAnchor="middle" fill="#166534" fontSize="11">
                    Cổng chính &amp; Bãi xe QR
                  </text>

                  {/* Roads */}
                  <rect x="0" y="155" width="600" height="52" fill="#475569" />
                  <line x1="0" y1="181" x2="600" y2="181" stroke="#facc15" strokeWidth="2" strokeDasharray="10 8" />
                  <rect x="345" y="0" width="56" height="360" fill="#475569" />
                  <line x1="373" y1="0" x2="373" y2="360" stroke="#facc15" strokeWidth="2" strokeDasharray="10 8" />
                  {/* Narrow Alley */}
                  <rect x="135" y="95" width="28" height="265" fill="#64748b" />

                  <text x="24" y="175" fill="#f8fafc" fontSize="11" fontWeight="bold">
                    ĐƯỜNG TRỤC CHÍNH QUA TRƯỜNG
                  </text>
                  <text x="412" y="335" fill="#334155" fontSize="11" fontWeight="bold">
                    NGÃ TƯ ĐÈN TÍN HIỆU / TRẠM BUÝT
                  </text>
                </svg>

                {/* Hotspot Pins */}
                {hotspots.map((pin) => {
                  const isSelected = pin.id === selectedHotspotId;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedHotspotId(pin.id);
                      }}
                      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-xs font-extrabold shadow-md flex items-center gap-1 transition ${
                        isSelected
                          ? 'bg-rose-600 text-white scale-110 ring-4 ring-rose-300'
                          : 'bg-white text-rose-700 border-2 border-rose-500 hover:scale-105'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{pin.votes}</span>
                    </button>
                  );
                })}

                {draftCoords && (
                  <div
                    style={{ left: `${draftCoords.x}%`, top: `${draftCoords.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-amber-400 border-2 border-slate-900 animate-bounce"
                  />
                )}
              </div>
            </div>

            {/* Right Panel: Selected Pin Detail or New Pin Form */}
            <div className="lg:col-span-5 space-y-4">
              {draftCoords ? (
                <form
                  onSubmit={saveNewHotspot}
                  className="bg-amber-50 rounded-2xl p-5 border border-amber-300 shadow-sm space-y-3"
                >
                  <h3 className="text-base font-extrabold text-slate-900">
                    Ghim điểm bất cập mới trên lộ trình tới trường
                  </h3>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Tên vị trí / Mô tả điểm nóng
                    </label>
                    <input
                      type="text"
                      required
                      value={newPinTitle}
                      onChange={(e) => setNewPinTitle(e.target.value)}
                      placeholder="VD: Vạch kẻ sang đường mờ trước cổng phụ..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Nhóm nguy cơ
                    </label>
                    <select
                      value={newPinCategory}
                      onChange={(e) => setNewPinCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option>Khuất tầm nhìn</option>
                      <option>Xung đột làn xe lớn</option>
                      <option>Vạch kẻ mờ / Thiếu biển báo</option>
                      <option>Lấn làn / Mở cửa xe</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Đề xuất điều chỉnh
                    </label>
                    <textarea
                      rows={2}
                      value={newPinProposal}
                      onChange={(e) => setNewPinProposal(e.target.value)}
                      placeholder="VD: Bổ sung gờ giảm tốc hoặc phân luồng giờ tan học..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                    >
                      Lưu điểm ghim
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftCoords(null);
                        setAddingPinMode(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : (
                selectedHotspot && (
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                        Mức độ: {selectedHotspot.severity}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {selectedHotspot.category}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {selectedHotspot.title}
                    </h3>
                    <div className="text-xs text-slate-600">
                      <strong>Khung giờ rủi ro cao:</strong> {selectedHotspot.timeWindow}
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                      <strong>Kiến nghị gửi Nhà trường &amp; CSGT:</strong>{' '}
                      {selectedHotspot.proposal}
                    </div>
                    <button
                      onClick={() =>
                        setHotspots((prev) =>
                          prev.map((h) =>
                            h.id === selectedHotspot.id ? { ...h, votes: h.votes + 1 } : h
                          )
                        )
                      }
                      className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold transition"
                    >
                      + Đồng tình xác nhận điểm nóng ({selectedHotspot.votes} lượt học sinh/phụ huynh)
                    </button>
                  </div>
                )
              )}

              <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <Info className="w-4 h-4" />
                  <span>Giá trị kết nối thực tiễn</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Dữ liệu đám đông từ học sinh giúp Đội CSGT địa phương và Ban Giám hiệu nhận diện sớm các điểm xung đột giao thông quanh cổng trường để tổ chức phân luồng và đưa chính các điểm nóng này vào tiết sinh hoạt dưới cờ.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Report Export Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Phiếu Tổng Hợp Kiến Nghị Gửi Ban Giám Hiệu &amp; Đội CSGT
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Đóng ✕
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2.5 text-xs text-slate-700">
              {hotspots.map((h, i) => (
                <div key={h.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="font-bold text-slate-900">
                    {i + 1}. {h.title} ({h.votes} xác nhận)
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    Nhóm: {h.category} • Khung giờ: {h.timeWindow}
                  </div>
                  <div className="mt-1 text-emerald-800 font-medium">
                    Kiến nghị: {h.proposal}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={downloadReportTxt}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                Tải file Báo cáo (.txt)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 text-center text-xs text-slate-500">
        Dự án <strong>Học Từ Đường AI (SafeSchool Go)</strong> • Sản phẩm Prototype phục vụ Chủ đề 3: &ldquo;Học đường - Học từ đường&rdquo;
      </footer>
    </div>
  );
}
