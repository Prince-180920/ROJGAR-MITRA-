import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const flexOptions = { strict: false, timestamps: true };
const UserModel = mongoose.model('User', new mongoose.Schema({ id: Number, phone: String }, flexOptions));
const JobModel = mongoose.model('Job', new mongoose.Schema({ id: Number }, flexOptions));
const ToolModel = mongoose.model('Tool', new mongoose.Schema({ id: Number }, flexOptions));
const ReelModel = mongoose.model('Reel', new mongoose.Schema({ id: Number }, flexOptions));

function clean10(raw) {
  return String(raw || '').replace(/\D/g, '').slice(-10);
}

function getPlainText(val) {
  if (!val) return '';
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'object') {
    return String(val.en || val.bn || val.hi || '').trim();
  }
  return String(val).trim();
}

function buildFlexibleIdFilter(rawId) {
  const strId = String(rawId || '').trim();
  const filters = [];

  if (strId) {
    filters.push({ id: strId });
    if (/^-?\d+$/.test(strId)) {
      const numId = Number(strId);
      if (Number.isSafeInteger(numId)) {
        filters.push({ id: numId });
      }
    }
    if (/^[a-f\d]{24}$/i.test(strId) && mongoose.Types.ObjectId.isValid(strId)) {
      filters.push({ _id: new mongoose.Types.ObjectId(strId) });
    }
  }

  return filters.length > 0 ? { $or: filters } : null;
}

function wrapPcmAsWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

async function googleTranslateText(text, targetLang) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return clean;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      return data[0].map((part) => part?.[0] || '').join('') || clean;
    }
    return clean;
  } catch {
    return clean;
  }
}

async function translateToTrilingual(fieldsObj) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const prompt = `You are a smart translator for an Indian blue-collar job app (Rojgar Mitra).
The user may type with spelling mistakes or phonetic Hinglish/Benglish (e.g. "helper patnar" = Helper Partner, "murshibadab" = Murshidabad).
Correct obvious spelling/phonetic typos and translate each field into natural, everyday spoken Bengali (bn), Hindi (hi), and clean English (en).
Use natural worker terms (Hammer -> হাতুড়ি / हथौड़ा, Ladder -> মই / सीढ़ी, day -> দিন / दिन). Keep numbers and ₹ symbols accurate.
Return ONLY valid JSON with the exact same keys, where each value is {"bn": "...", "hi": "...", "en": "..."}.

Input JSON:
${JSON.stringify(fieldsObj)}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = rawText.replace(/```json|```/gi, '').trim();
        const parsed = JSON.parse(cleaned);

        const result = { ...fieldsObj };
        let hasValidTranslation = false;

        for (const key of Object.keys(fieldsObj)) {
          if (parsed[key] && typeof parsed[key] === 'object' && parsed[key].bn) {
            result[key] = {
              bn: parsed[key].bn || fieldsObj[key],
              hi: parsed[key].hi || fieldsObj[key],
              en: parsed[key].en || fieldsObj[key]
            };
            hasValidTranslation = true;
          }
        }
        if (hasValidTranslation) return result;
      }
    } catch {}
  }

  const fallbackResult = {};
  for (const key of Object.keys(fieldsObj)) {
    const val = String(fieldsObj[key] || '').trim();
    if (!val) {
      fallbackResult[key] = { bn: '', hi: '', en: '' };
      continue;
    }
    const [bn, hi, en] = await Promise.all([
      googleTranslateText(val, 'bn'),
      googleTranslateText(val, 'hi'),
      googleTranslateText(val, 'en')
    ]);
    fallbackResult[key] = { bn, hi, en };
  }
  return fallbackResult;
}

// ---------------- AUTHENTICATION ----------------
const otpMap = new Map();

app.get('/', (req, res) => res.send('Rojgar Mitra Backend Running'));

app.post('/api/auth/send-otp', (req, res) => {
  const num = clean10(req.body?.phone);
  if (num.length !== 10) {
    return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
  }

  const otp = String(Math.floor(1000 + Math.random() * 9000));
  otpMap.set(num, { otp, expiresAt: Date.now() + 5 * 60 * 1000 });

  return res.json({ success: true, demoOtp: otp });
});

app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const num = clean10(req.body?.phone);
    const enteredOtp = String(req.body?.otp || '').trim();

    if (num.length !== 10 || !/^\d{4}$/.test(enteredOtp)) {
      return res.status(400).json({ error: 'Enter a valid phone number and 4-digit OTP.' });
    }

    const savedOtp = otpMap.get(num);
    if (!savedOtp || savedOtp.expiresAt < Date.now() || savedOtp.otp !== enteredOtp) {
      otpMap.delete(num);
      return res.status(400).json({ error: 'OTP is invalid or expired. Please request a new OTP.' });
    }

    otpMap.delete(num);

    const allUsers = await UserModel.find({}).exec();
    const matchingUsers = allUsers.filter((u) => clean10(u.phone) === num);

    if (matchingUsers.length > 1) {
      return res.status(409).json({
        error: 'Multiple accounts use this mobile number. Please contact support before login.'
      });
    }

    if (matchingUsers.length === 1) {
      const user = matchingUsers[0];
      return res.json({
        isExisting: true,
        requiresPin: true,
        securityQuestion: user.securityQuestion || ''
      });
    }

    return res.json({ isExisting: false });
  } catch (error) {
    console.error('OTP verification failed:', error.message);
    return res.status(500).json({ error: 'Could not verify OTP. Please try again.' });
  }
});

app.post('/api/auth/verify-pin', async (req, res) => {
  try {
    const num = clean10(req.body?.phone);
    const enteredPin = String(req.body?.pin || '').trim();
    const incomingSelfie = String(req.body?.selfie || '').trim();

    if (num.length !== 10 || !/^\d{4}$/.test(enteredPin)) {
      return res.status(400).json({ error: 'Enter a valid 10-digit number and 4-digit PIN.' });
    }

    const allUsers = await UserModel.find({}).exec();
    const matchingUsers = allUsers.filter((u) => clean10(u.phone) === num);

    if (matchingUsers.length === 0) {
      return res.status(404).json({ error: 'No account found for this mobile number. Please register.' });
    }

    if (matchingUsers.length > 1) {
      return res.status(409).json({
        error: 'Multiple accounts use this mobile number. Please contact support.'
      });
    }

    const user = matchingUsers[0];
    const savedPin = String(user.pin ?? '').trim();

    if (!/^\d{4}$/.test(savedPin)) {
      return res.status(409).json({
        error: 'This account has no valid PIN. Use Forgot PIN to reset it.'
      });
    }

    if (savedPin !== enteredPin) {
      return res.status(401).json({ error: 'Incorrect PIN. Please try again.' });
    }

    if (incomingSelfie.startsWith('data:image')) {
      user.selfie = incomingSelfie;
      await user.save();
    }

    const result = user.toObject();
    delete result.pin;
    delete result.securityAnswer;

    return res.json({ success: true, user: result });
  } catch (error) {
    console.error('PIN verification failed:', error.message);
    return res.status(500).json({ error: 'Could not verify PIN. Please try again.' });
  }
});

app.post('/api/auth/reset-pin', async (req, res) => {
  try {
    const num = clean10(req.body?.phone);
    const answer = String(req.body?.answer || '').trim().toLowerCase();
    const newPin = String(req.body?.newPin || '').replace(/\D/g, '').trim();
    const incomingSelfie = String(req.body?.selfie || '').trim();

    if (num.length !== 10) {
      return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
    }
    if (!answer) {
      return res.status(400).json({ error: 'Enter your security answer.' });
    }
    if (!/^\d{4}$/.test(newPin)) {
      return res.status(400).json({ error: 'New PIN must contain exactly 4 digits.' });
    }

    const allUsers = await UserModel.find({}).exec();
    const matchingUsers = allUsers.filter((u) => clean10(u.phone) === num);

    if (matchingUsers.length === 0) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const matchedUser = matchingUsers.find(
      (u) => String(u.securityAnswer || '').trim().toLowerCase() === answer
    );

    if (!matchedUser) {
      return res.status(401).json({ error: 'Security answer does not match.' });
    }

    const idsToUpdate = matchingUsers.map((u) => u._id);
    const updateFields = { pin: newPin };
    if (incomingSelfie.startsWith('data:image')) {
      updateFields.selfie = incomingSelfie;
    }

    await UserModel.updateMany({ _id: { $in: idsToUpdate } }, { $set: updateFields });

    const freshUser = await UserModel.findById(matchedUser._id).lean();
    delete freshUser.pin;
    delete freshUser.securityAnswer;

    return res.json({ success: true, user: freshUser });
  } catch (error) {
    console.error('PIN reset failed:', error.message);
    return res.status(500).json({ error: 'Could not reset PIN. Please try again.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const num = clean10(req.body.phone);
    const pin = String(req.body.pin || '').replace(/\D/g, '').trim();
    const securityQuestion = String(req.body.securityQuestion || '').trim();
    const securityAnswer = String(req.body.securityAnswer || '').trim().toLowerCase();
    const selfie = String(req.body.selfie || '').trim();

    if (num.length !== 10) {
      return res.status(400).json({ error: 'Sothik 10-digit mobile number dao' });
    }
    if (pin.length !== 4) {
      return res.status(400).json({ error: '4-digit Secret PIN set koro' });
    }
    if (!securityAnswer) {
      return res.status(400).json({ error: 'Security question-er uttor set koro' });
    }
    if (!selfie || (!selfie.startsWith('data:image') && !selfie.startsWith('http'))) {
      return res.status(400).json({ error: 'Notun account-er jonno ekbar live selfie tola baddhotamulok!' });
    }

    const allUsers = await UserModel.find({});
    let targetUser = allUsers.find((u) => clean10(u.phone) === num);

    if (targetUser) {
      targetUser.name = String(req.body.name || targetUser.name || 'User').trim();
      targetUser.role = req.body.role || targetUser.role || 'worker';
      targetUser.skill = String(req.body.skill || targetUser.skill || 'General Worker').trim();
      targetUser.location = String(req.body.location || targetUser.location || 'Kolkata').trim();
      targetUser.selfie = selfie;
      targetUser.pin = pin;
      targetUser.securityQuestion = securityQuestion || "What is your mother's first name?";
      targetUser.securityAnswer = securityAnswer;
      await targetUser.save();
    } else {
      targetUser = await UserModel.create({
        id: Date.now(),
        name: String(req.body.name || 'User').trim(),
        phone: `+91 ${num}`,
        role: req.body.role || 'worker',
        skill: String(req.body.skill || 'General Worker').trim(),
        location: String(req.body.location || 'Kolkata').trim(),
        selfie,
        pin,
        securityQuestion: securityQuestion || "What is your mother's first name?",
        securityAnswer
      });
    }

    const obj = targetUser.toObject();
    delete obj.pin;
    delete obj.securityAnswer;
    return res.status(200).json({ success: true, user: obj });
  } catch (err) {
    console.error('[register error]', err.message);
    return res.status(500).json({ error: 'Account create korte somossa hocche' });
  }
});

app.put('/api/users/update', async (req, res) => {
  const num = clean10(req.body.phone);
  const allUsers = await UserModel.find({});
  const user = allUsers.find((u) => clean10(u.phone) === num);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (req.body.name) user.name = String(req.body.name).trim();
  if (req.body.role) user.role = String(req.body.role).trim();
  if (req.body.skill) user.skill = String(req.body.skill).trim();
  if (req.body.location) user.location = String(req.body.location).trim();
  if (req.body.selfie && String(req.body.selfie).startsWith('data:image')) {
    user.selfie = String(req.body.selfie).trim();
  }
  await user.save();

  const obj = user.toObject();
  delete obj.pin;
  delete obj.securityAnswer;
  res.json({ success: true, user: obj });
});

app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await JobModel.find({}).sort({ _id: -1 }).lean();
    res.json(jobs);
  } catch (err) {
    console.error('GET /api/jobs error:', err.message);
    res.status(500).json({ error: 'Failed to load jobs' });
  }
});

app.post('/api/jobs', async (req, res) => {
  try {
    const translated = await translateToTrilingual({
      title: req.body.title || '',
      company: req.body.company || 'Local Verified Employer',
      location: req.body.location || '',
      wage: req.body.wage || '₹600 / day'
    });

    const posterPhone = clean10(req.body.phone || req.body.postedByPhone || '');
    const posterName = getPlainText(req.body.postedBy);

    const job = await JobModel.create({
      id: Number(req.body.id) || Date.now(),
      verified: true,
      appliedUsers: [],
      ...req.body,
      phone: posterPhone,
      postedBy: posterName,
      ...translated
    });
    res.status(201).json(job);
  } catch (err) {
    console.error('POST /api/jobs error:', err.message);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

app.post('/api/jobs/:id/apply', async (req, res) => {
  try {
    const filter = buildFlexibleIdFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: 'Invalid job ID' });

    const job = await JobModel.findOne(filter);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const list = Array.isArray(job.appliedUsers) ? job.appliedUsers : [];
    list.push(req.body);
    job.appliedUsers = list;
    await job.save();
    res.json({ success: true, job });
  } catch (err) {
    console.error('POST /api/jobs/:id/apply error:', err.message);
    res.status(500).json({ error: 'Failed to apply for job' });
  }
});

async function handleJobDeleteRequest(req, res) {
  try {
    const rawId = String(req.params.id || req.body?.id || '').trim();
    if (!rawId) {
      return res.status(400).json({ error: 'Invalid job ID' });
    }

    const reqPhone = clean10(req.body?.phone || req.query?.phone || '');
    const reqPoster = getPlainText(req.body?.postedBy || req.query?.postedBy).toLowerCase();

    const allJobs = await JobModel.find({}).lean();
    const jobDoc = allJobs.find(
      (j) => String(j._id || '') === rawId || String(j.id || '') === rawId
    );

    if (!jobDoc) {
      return res.status(200).json({ success: true, deletedId: rawId });
    }

    const jobPhone = clean10(jobDoc.phone || jobDoc.postedByPhone || '');
    const jobPoster = getPlainText(jobDoc.postedBy).toLowerCase();

    if (jobPhone || jobPoster) {
      const phoneMatch = Boolean(reqPhone && jobPhone && reqPhone === jobPhone);
      const posterMatch = Boolean(reqPoster && jobPoster && reqPoster === jobPoster);

      if (!phoneMatch && !posterMatch) {
        return res.status(403).json({
          error: 'Only the person who posted this job can delete it.'
        });
      }
    }

    await JobModel.deleteOne({ _id: jobDoc._id });
    return res.status(200).json({ success: true, deletedId: rawId });
  } catch (err) {
    console.error('Job delete error:', err);
    return res.status(500).json({ error: err?.message || 'Delete failed' });
  }
}

app.delete('/api/jobs/:id', handleJobDeleteRequest);
app.post('/api/jobs/:id/delete', handleJobDeleteRequest);

app.post('/api/jobs/voice-summary', async (req, res) => {
  const { jobs = [], lang = 'bn' } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  const langInstruction =
    lang === 'bn'
      ? 'natural, warm spoken Bengali (বাংলা) suitable for daily wage workers in West Bengal'
      : lang === 'hi'
      ? 'natural, warm spoken Hindi (हिन्दी) suitable for daily wage workers'
      : 'natural, warm spoken Indian English';

  const buildFallback = () => {
    if (!Array.isArray(jobs) || jobs.length === 0) {
      return lang === 'bn'
        ? 'এই মুহূর্তে কোনো কাজ পাওয়া যাচ্ছে না।'
        : lang === 'hi'
        ? 'अभी कोई काम उपलब्ध नहीं है।'
        : 'No jobs available right now.';
    }
    return jobs
      .slice(0, 6)
      .map((j, idx) => {
        const title = typeof j.title === 'object' ? j.title[lang] || j.title.en : j.title;
        const loc = typeof j.location === 'object' ? j.location[lang] || j.location.en : j.location;
        const wage = typeof j.wage === 'object' ? j.wage[lang] || j.wage.en : j.wage;
        if (lang === 'bn') return `কাজ ${idx + 1}: ${title}, জায়গা ${loc}, মজুরি ${wage}।`;
        if (lang === 'hi') return `काम ${idx + 1}: ${title}, जगह ${loc}, मज़दूरी ${wage}।`;
        return `Job ${idx + 1}: ${title} at ${loc}, wage ${wage}.`;
      })
      .join(' ');
  };

  if (!apiKey || !Array.isArray(jobs) || jobs.length === 0) {
    return res.json({ summary: buildFallback() });
  }

  try {
    const compactJobs = jobs.slice(0, 6).map((j) => ({
      title: typeof j.title === 'object' ? j.title[lang] || j.title.en : j.title,
      location: typeof j.location === 'object' ? j.location[lang] || j.location.en : j.location,
      wage: typeof j.wage === 'object' ? j.wage[lang] || j.wage.en : j.wage
    }));

    const prompt = `You are the friendly Voice AI Assistant of "Rojgar Mitra".
Read out these available local jobs in ${langInstruction} so an illiterate worker can easily understand every job's role, location, and daily wage.
Rules:
- Greet warmly in 2-3 words, then summarize each job clearly in short, natural sentences.
- Do NOT use bullet points, markdown, asterisks (*), emojis, or symbols like ₹ (write টাকা / रुपये / rupees in words so voice readout sounds natural).
- Keep the total summary under 90 words.

Jobs data:
${JSON.stringify(compactJobs)}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    if (!response.ok) return res.json({ summary: buildFallback() });
    const data = await response.json();
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return res.json({ summary: aiText || buildFallback() });
  } catch {
    return res.json({ summary: buildFallback() });
  }
});

app.get('/api/tools', async (req, res) => {
  const tools = await ToolModel.find({}).sort({ _id: -1 }).lean();
  res.json(tools);
});

app.post('/api/tools', async (req, res) => {
  const translated = await translateToTrilingual({
    name: req.body.name || '',
    owner: req.body.owner || req.body.ownerName || '',
    location: req.body.location || '',
    rate: req.body.rate || req.body.rent || '₹150 / day'
  });

  const tool = await ToolModel.create({
    id: Number(req.body.id) || Date.now(),
    ...req.body,
    ...translated
  });
  res.status(201).json(tool);
});

app.delete('/api/tools/:id', async (req, res) => {
  try {
    const rawId = String(req.params.id || req.body?.id || '').trim();
    if (!rawId) {
      return res.status(400).json({ error: 'Invalid tool ID' });
    }

    const reqPhone = clean10(req.body?.phone || req.query?.phone || '');
    const reqOwner = getPlainText(
      req.body?.ownerName || req.body?.owner || req.query?.ownerName
    ).toLowerCase();

    const allTools = await ToolModel.find({}).lean();
    const toolDoc = allTools.find(
      (item) => String(item._id || '') === rawId || String(item.id || '') === rawId
    );

    if (!toolDoc) {
      return res.status(404).json({ error: 'Tool not found' });
    }

    const toolPhone = clean10(toolDoc.phone || toolDoc.ownerPhone || '');
    const toolOwner = getPlainText(toolDoc.ownerName || toolDoc.owner).toLowerCase();

    if (toolPhone || toolOwner) {
      const phoneMatch = Boolean(reqPhone && toolPhone && reqPhone === toolPhone);
      const ownerMatch = Boolean(reqOwner && toolOwner && reqOwner === toolOwner);

      if (!phoneMatch && !ownerMatch) {
        return res.status(403).json({
          error: 'Only the person who shared this tool can delete it.'
        });
      }
    }

    await ToolModel.deleteOne({ _id: toolDoc._id });
    return res.status(200).json({ success: true, deletedId: rawId });
  } catch (err) {
    console.error('DELETE /api/tools/:id error:', err.message);
    return res.status(500).json({ error: 'Failed to delete tool' });
  }
});

app.get('/api/reels', async (req, res) => {
  const reels = await ReelModel.find({}).sort({ _id: -1 }).lean();
  res.json(reels);
});

app.post('/api/reels', async (req, res) => {
  const translated = await translateToTrilingual({
    worker: req.body.worker || req.body.uploadedBy || '',
    skill: req.body.skill || req.body.caption || ''
  });

  const reel = await ReelModel.create({
    id: Number(req.body.id) || Date.now(),
    likes: [],
    comments: [],
    ...req.body,
    ...translated
  });
  res.status(201).json(reel);
});

app.post(
  '/api/reels/upload-file',
  express.raw({ type: '*/*', limit: '100mb' }),
  async (req, res) => {
    try {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).send('Empty video file received');
      }

      const workerRaw = String(req.query.worker || 'Worker').trim();
      const skillRaw = String(req.query.skill || 'General Skill').trim();
      const ownerPhone = clean10(req.query.ownerPhone || '');

      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'video',
            folder: 'rojgar_mitra_reels'
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.body);
      });

      const translated = await translateToTrilingual({
        worker: workerRaw,
        skill: skillRaw
      });

      const newReel = await ReelModel.create({
        id: Date.now(),
        worker: translated.worker,
        skill: translated.skill,
        uploadedBy: workerRaw,
        caption: skillRaw,
        phone: ownerPhone,
        duration: '15 sec',
        ownerPhone,
        likes: [],
        comments: [],
        videoUrl: uploadResult.secure_url
      });

      res.status(201).json(newReel);
    } catch (err) {
      res.status(500).send(err.message);
    }
  }
);

app.post('/api/reels/:id/like', async (req, res) => {
  const filter = buildFlexibleIdFilter(req.params.id);
  if (!filter) return res.status(400).json({ error: 'Invalid reel ID' });

  const reel = await ReelModel.findOne(filter);
  if (!reel) return res.status(404).json({ error: 'Reel not found' });

  const phone10 = clean10(req.body.userPhone);
  const userKey = phone10 || String(req.body.userName || 'guest').trim();
  let likes = Array.isArray(reel.likes) ? reel.likes : [];

  if (likes.includes(userKey)) {
    likes = likes.filter((u) => u !== userKey);
  } else {
    likes.push(userKey);
  }
  reel.likes = likes;
  await reel.save();
  res.json({ success: true, likes });
});

app.post('/api/reels/:id/comment', async (req, res) => {
  const filter = buildFlexibleIdFilter(req.params.id);
  if (!filter) return res.status(400).json({ error: 'Invalid reel ID' });

  const reel = await ReelModel.findOne(filter);
  if (!reel) return res.status(404).json({ error: 'Reel not found' });

  const text = String(req.body.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Empty comment' });

  const comments = Array.isArray(reel.comments) ? reel.comments : [];
  comments.push({
    id: Date.now(),
    userName: String(req.body.userName || 'Worker').trim(),
    userPhone: clean10(req.body.userPhone),
    text,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  reel.comments = comments;
  await reel.save();
  res.status(201).json({ success: true, comments });
});

app.delete('/api/reels/:id', async (req, res) => {
  try {
    const rawId = String(req.params.id || req.body?.id || '').trim();
    if (!rawId) {
      return res.status(400).json({ error: 'Invalid reel ID' });
    }

    const reqPhone = clean10(req.body?.phone || req.body?.ownerPhone || req.query?.phone || '');
    const reqUploader = getPlainText(
      req.body?.uploadedBy || req.body?.worker || req.query?.uploadedBy
    ).toLowerCase();

    const allReels = await ReelModel.find({}).lean();
    const reelDoc = allReels.find(
      (item) => String(item._id || '') === rawId || String(item.id || '') === rawId
    );

    if (!reelDoc) {
      return res.status(404).json({ error: 'Reel not found' });
    }

    const reelPhone = clean10(reelDoc.phone || reelDoc.ownerPhone || '');
    const reelUploader = getPlainText(reelDoc.uploadedBy || reelDoc.worker).toLowerCase();

    if (reelPhone || reelUploader) {
      const phoneMatch = Boolean(reqPhone && reelPhone && reqPhone === reelPhone);
      const uploaderMatch = Boolean(reqUploader && reelUploader && reqUploader === reelUploader);

      if (!phoneMatch && !uploaderMatch) {
        return res.status(403).json({
          error: 'Only the person who uploaded this reel can delete it.'
        });
      }
    }

    await ReelModel.deleteOne({ _id: reelDoc._id });
    return res.status(200).json({ success: true, deletedId: rawId });
  } catch (err) {
    console.error('DELETE /api/reels/:id error:', err.message);
    return res.status(500).json({ error: 'Failed to delete reel' });
  }
});

app.get('/api/gemini-tts', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const tl = ['bn', 'hi', 'en'].includes(req.query.tl) ? req.query.tl : 'bn';
    if (!q) return res.status(400).send('Missing text');

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).send('GEMINI_API_KEY missing');
    }

    const langLabel =
      tl === 'bn'
        ? 'clear, natural, slow-paced spoken Bengali (West Bengal)'
        : tl === 'hi'
        ? 'clear, natural, slow-paced spoken Hindi'
        : 'clear, natural, slow-paced spoken Indian English';

    const prompt = `Read the following text aloud in ${langLabel} so a worker can understand every word clearly. Speak naturally and distinctly without rushing:\n\n${q}`;

    const ttsModels = ['gemini-2.5-flash-preview-tts', 'gemini-2.5-flash'];

    for (const modelName of ttsModels) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: 'Kore'
                  }
                }
              }
            }
          })
        }
      );

      if (!response.ok) continue;

      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);

      if (audioPart?.inlineData?.data) {
        const rawBuffer = Buffer.from(audioPart.inlineData.data, 'base64');
        const mimeType = String(audioPart.inlineData.mimeType || '').toLowerCase();

        if (mimeType.includes('wav')) {
          res.setHeader('Content-Type', 'audio/wav');
          return res.send(rawBuffer);
        }

        const wavBuffer = wrapPcmAsWav(rawBuffer, 24000, 1, 16);
        res.setHeader('Content-Type', 'audio/wav');
        return res.send(wavBuffer);
      }
    }

    return res.status(502).send('Gemini audio generation unavailable');
  } catch (err) {
    console.error('GET /api/gemini-tts error:', err.message);
    return res.status(500).send(err.message);
  }
});

app.get('/api/tts', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const tl = ['bn', 'hi', 'en'].includes(req.query.tl) ? req.query.tl : 'bn';
    if (!q) return res.status(400).send('Missing text');

    const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(q)}`;
    const response = await fetch(ttsUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!response.ok) return res.status(502).send('TTS upstream error');
    const arrayBuffer = await response.arrayBuffer();
    res.setHeader('Content-Type', 'audio/mpeg');
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    res.status(500).send(err.message);
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from backend/.env');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB successfully');

    app.listen(PORT, () => {
      console.log(`Rojgar Mitra backend running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Backend startup failed:', error.message);
    process.exit(1);
  }
}

startServer();