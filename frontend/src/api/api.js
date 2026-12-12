const API_BASE = 'http://localhost:5000/api';

// ১. Auth ও OTP ফাংশনসমূহ
export async function loginOrRegisterUser(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function sendOtpViaBackend(phone) {
  const res = await fetch(`${API_BASE}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  });
  return res.json();
}

export async function verifyOtpViaBackend(phone, otp) {
  const res = await fetch(`${API_BASE}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, otp }),
  });
  return res.json();
}

// ২. Jobs ফাংশনসমূহ
export async function fetchJobs() {
  const res = await fetch(`${API_BASE}/jobs`);
  return res.json();
}
export const fetchJobsFromServer = fetchJobs;

export async function createJob(jobData) {
  const res = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(jobData),
  });
  return res.json();
}
export const postJobToServer = createJob;

// ৩. Tools ফাংশনসমূহ
export async function fetchTools() {
  const res = await fetch(`${API_BASE}/tools`);
  return res.json();
}
export const fetchToolsFromServer = fetchTools;

export async function rentTool(toolId) {
  const res = await fetch(`${API_BASE}/tools/rent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ toolId }),
  });
  return res.json();
}
export const rentToolOnServer = rentTool;

// ৪. Apply ও SOS ফাংশনসমূহ (সব সম্ভাব্য নামসহ)
export async function applyForJob(applicationData) {
  const res = await fetch(`${API_BASE}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(applicationData),
  });
  return res.json();
}
export const applyForJobOnServer = applyForJob;
export const submitJobApplication = applyForJob;

export async function triggerSosAlert(sosData) {
  const res = await fetch(`${API_BASE}/sos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sosData),
  });
  return res.json();
}
export const triggerSosOnServer = triggerSosAlert;
export const sendSosAlert = triggerSosAlert;

// ৫. মাইক্রোফোন অডিও রেকর্ডার হেল্পার
export function recordAudioClip(durationMs = 4500) {
  return new Promise(async (resolve, reject) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result.split(',')[1];
          resolve({ audioBase64: base64, mimeType: blob.type || 'audio/webm' });
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorder.start();
      setTimeout(() => {
        if (mediaRecorder.state !== 'inactive') {
          mediaRecorder.stop();
        }
      }, durationMs);
    } catch (err) {
      reject(err);
    }
  });
}

// ৬. Gemini Voice AI ফাংশনসমূহ
export async function transcribeVoiceViaBackend(audioBase64, mimeType, field, lang) {
  const res = await fetch(`${API_BASE}/ai/transcribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64, mimeType, field, lang }),
  });
  return res.json();
}

export async function voiceSearchViaBackend(audioBase64, mimeType, lang) {
  const res = await fetch(`${API_BASE}/ai/voice-search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64, mimeType, lang }),
  });
  return res.json();
}

export async function detectYesNoViaBackend(audioBase64, mimeType) {
  const res = await fetch(`${API_BASE}/ai/yes-no`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64, mimeType }),
  });
  return res.json();
}