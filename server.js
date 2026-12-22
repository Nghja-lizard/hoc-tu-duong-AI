import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

const SYSTEM_INSTRUCTION = `Bạn là trợ lý sư phạm của hệ thống "Học Từ Đường AI (SafeSchool Go)" hỗ trợ học sinh THCS/THPT đi xe đạp điện, xe máy điện và xe gắn máy dưới 50cc tại Việt Nam.
Nguyên tắc bắt buộc:
1. Nhắc học sinh chỉ xem điện thoại khi đã dừng xe an toàn trên vỉa hè.
2. Phân tích ngắn gọn, trực quan trong 3 ý: (a) Làn đường & vị trí dừng đúng quy định Luật Trật tự, an toàn giao thông đường bộ; (b) Nguy cơ điểm mù xe tải/xe buýt hoặc rủi ro trượt bánh xe điện; (c) Hành động thực hành an toàn ngay tại nút giao.`;

function buildDemoFallback(prompt = '', hasImage = false) {
  const q = prompt.toLowerCase();
  if (q.includes('mưa') || q.includes('phanh') || q.includes('trơn')) {
    return `[Chế độ Mô phỏng AI] Phân tích kỹ năng xe điện đường mưa:
1. Đặc thù xe điện: Mô-men xoắn tức thời lớn, lốp nhỏ và đa số không có ABS nên bóp cứng phanh trước sẽ gây khóa bánh, trượt ngã ngay.
2. Quy tắc phanh 6-4: Nhả hết tay ga trước -> rà phanh sau (tay trái) khoảng 60% lực để giảm tốc -> kết hợp phanh trước (tay phải) 40% lực êm ái, giữ thẳng tay lái.
3. Vị trí an toàn: Giữ khoảng cách gấp đôi ngày nắng, tránh đi đè lên vạch sơn kẻ đường ướt hoặc nắp cống kim loại.`;
  }
  if (q.includes('vòng xuyến') || q.includes('bùng binh')) {
    return `[Chế độ Mô phỏng AI] Hướng dẫn qua vòng xuyến cho xe đạp điện / xe 50cc:
1. Quy tắc nhường đường: Khi có báo hiệu đi theo vòng xuyến, phải nhường đường cho phương tiện đến từ bên trái (đang lưu thông trong vòng xuyến).
2. Chọn làn & Tốc độ: Giữ tốc độ dưới 20 km/h, bám vòng ngoài nếu sắp rẽ ở lối ra đầu tiên, bật đèn báo rẽ sớm trước 15-20m.
3. Tránh điểm mù: Tuyệt đối không chạy song song bên hông phải của xe tải hoặc xe buýt đang ôm cua trong vòng xuyến.`;
  }
  return `[Chế độ Mô phỏng AI${hasImage ? ' - Đã nhận ảnh nút giao' : ''}] Phân tích an toàn cho học sinh đi xe điện / xe 50cc:
1. Làn đường đúng: Đi sát phần đường/làn đường bên phải theo chiều đi của mình; dừng trước vạch dừng (Stop line), không lấn sang vạch cho người đi bộ.
2. Cảnh báo điểm mù (Vùng Đỏ): Giữ khoảng cách tối thiểu 2-3m phía sau đuôi xe buýt/xe tải; tuyệt đối không lách vào khoảng hẹp bên phải khi xe lớn đang bật xi-nhan rẽ phải.
3. Quy tắc 3 giây trước khi qua giao lộ: Nhả ga - Quan sát Trái -> Phải -> Trái - Chỉ di chuyển khi thấy rõ mắt tài xế xe lớn hoặc đường thoáng an toàn.`;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'hoc-tu-duong-ai',
    aiMode: process.env.GEMINI_API_KEY ? 'live-gemini' : 'demo-fallback',
  });
});

app.post('/api/gemini', async (req, res) => {
  const { prompt = '', imageBase64 = null, mimeType = 'image/jpeg' } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({
      ok: true,
      mode: 'demo',
      reply: buildDemoFallback(prompt, Boolean(imageBase64)),
    });
  }

  try {
    const parts = [];
    if (prompt && prompt.trim()) {
      parts.push({ text: prompt.trim() });
    } else {
      parts.push({ text: 'Hãy phân tích nút giao thông trong ảnh cho học sinh đi xe máy điện, chỉ rõ làn đi đúng, điểm mù cần tránh và cách xử lý an toàn.' });
    }

    if (imageBase64) {
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      parts.push({
        inlineData: {
          mimeType,
          data: cleanBase64,
        },
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 700,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API Error:', response.status, errText);
      return res.json({
        ok: true,
        mode: 'demo-fallback',
        reply: buildDemoFallback(prompt, Boolean(imageBase64)),
      });
    }

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n') ||
      buildDemoFallback(prompt, Boolean(imageBase64));

    return res.json({ ok: true, mode: 'live', reply });
  } catch (error) {
    console.error('Server /api/gemini exception:', error);
    return res.json({
      ok: true,
      mode: 'demo-fallback',
      reply: buildDemoFallback(prompt, Boolean(imageBase64)),
    });
  }
});

const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SafeSchool Go server running on port ${PORT}`);
});
