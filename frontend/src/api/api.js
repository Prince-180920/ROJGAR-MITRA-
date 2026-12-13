export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://rojgar-mitra-1.onrender.com'
).replace(/\/+$/, '');

const API_BASE = `${API_BASE_URL}/api`;

// ১. Auth API সেকশন
export const authAPI = {
  sendOtp: (phone) =>
    fetch(`${API_BASE}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    }).then((r) => r.json()),
    
  verifyOtp: (phone, otp) =>
    fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, otp })
    }).then((r) => r.json())
};

// ২. Jobs API সেকশন
export const jobsAPI = {
  getAll: () => fetch(`${API_BASE}/jobs`).then((r) => r.json()),
  create: (job) =>
    fetch(`${API_BASE}/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(job)
    }).then((r) => r.json()),
  delete: (id) =>
    fetch(`${API_BASE}/jobs/${id}`, { method: 'DELETE' }).then((r) => r.json()),
  apply: (id, applicant) =>
    fetch(`${API_BASE}/jobs/${id}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(applicant)
    }).then((r) => r.json())
};

// ৩. Gemini AI Voice সেকশন
export const aiAPI = {
  askVoice: (query, lang) =>
    fetch(`${API_BASE}/ai/voice-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, lang })
    }).then((r) => r.json())
};

// ৪. Tool Sharing API সেকশন
export const toolsAPI = {
  getAll: () => fetch(`${API_BASE}/tools`).then((r) => r.json()),
  create: (tool) =>
    fetch(`${API_BASE}/tools`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tool)
    }).then((r) => r.json()),
  delete: (id) =>
    fetch(`${API_BASE}/tools/${id}`, { method: 'DELETE' }).then((r) => r.json())
};

// ৫. Emergency SOS API সেকশন
export const sosAPI = {
  trigger: (payload) =>
    fetch(`${API_BASE}/sos/trigger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then((r) => r.json())
};

// ৬. Voice Recording & Backend Transcription Helpers (HiddenSkillFinder / VoiceBox-এর জন্য)
export async function recordAudioClip(durationMs = 4000) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mediaRecorder = new MediaRecorder(stream);
  const chunks = [];

  return new Promise((resolve, reject) => {
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const audioBlob = new Blob(chunks, { type: 'audio/webm' });
      resolve(audioBlob);
    };

    mediaRecorder.onerror = (err) => {
      stream.getTracks().forEach((track) => track.stop());
      reject(err);
    };

    mediaRecorder.start();
    setTimeout(() => {
      if (mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    }, durationMs);
  });
}

export async function transcribeVoiceViaBackend(audioBlob, lang = 'bn') {
  try {
    const reader = new FileReader();
    const base64Audio = await new Promise((resolve) => {
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(audioBlob);
    });

    const res = await fetch(`${API_BASE}/ai/voice-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'Voice audio clip submitted',
        audio: base64Audio,
        lang
      })
    });
    const data = await res.json();
    return {
      text: data.text || data.reply || '',
      reply: data.reply || ''
    };
  } catch {
    return { text: '', reply: '' };
  }
}