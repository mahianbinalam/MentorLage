import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDB } from '../config/db.js';
import { verifyToken, allowRoles } from '../middleware/auth.js';
const router = Router();
const safeId = (id) => ObjectId.isValid(id) ? new ObjectId(id) : null;
router.get('/', async (req, res) => {
  try {
    const { search = '', subject = '', classLevel = '', mode = '', page = '1', limit = '9' } = req.query;
    const filter = { approvalStatus: 'approved', isActive: true };
    if (subject) filter.subject = subject;
    if (classLevel) filter.classLevel = classLevel;
    if (mode) filter.mode = mode;
    if (search) filter.$or = [{ title: { $regex: search, $options: 'i' } }, { subject: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    const p = Math.max(1, Number(page) || 1), l = Math.min(30, Math.max(1, Number(limit) || 9));
    const collection = getDB().collection('tuitions');
    const [items, total] = await Promise.all([collection.find(filter).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).toArray(), collection.countDocuments(filter)]);
    res.json({ items, pagination: { page: p, limit: l, total, pages: Math.ceil(total / l) } });
  } catch (e) { res.status(500).json({ message: 'Could not load tuitions', error: e.message }); }
});
router.get('/:id', async (req, res) => {
  const id = safeId(req.params.id); if (!id) return res.status(400).json({ message: 'Invalid tuition ID' });
  const item = await getDB().collection('tuitions').findOne({ _id: id, approvalStatus: 'approved', isActive: true });
  if (!item) return res.status(404).json({ message: 'Tuition not found' });
  res.json(item);
});
router.post('/', verifyToken, allowRoles('tutor'), async (req, res) => {
  const { title, subject, classLevel, mode, location, monthlyFee, daysPerWeek, description, bannerImage } = req.body;
  if (![title, subject, classLevel, mode, monthlyFee, description].every(v => String(v ?? '').trim())) return res.status(400).json({ message: 'Please complete all required fields' });
  const doc = { title: String(title).trim(), subject, classLevel, mode, location: location || '', monthlyFee: Number(monthlyFee), daysPerWeek: Number(daysPerWeek) || 3, description, bannerImage: bannerImage || '', tutorId: req.user.id, tutorName: req.user.name || 'Tutor', tutorEmail: req.user.email, approvalStatus: 'pending', isActive: true, createdAt: new Date(), updatedAt: new Date() };
  if (!Number.isFinite(doc.monthlyFee) || doc.monthlyFee < 1) return res.status(400).json({ message: 'Enter a valid monthly fee' });
  const result = await getDB().collection('tuitions').insertOne(doc); res.status(201).json({ ...doc, _id: result.insertedId });
});
router.get('/manage/mine', verifyToken, allowRoles('tutor'), async (req, res) => {
  const items = await getDB().collection('tuitions').find({ tutorId: req.user.id }).sort({ createdAt: -1 }).toArray(); res.json(items);
});
router.patch('/:id', verifyToken, allowRoles('tutor'), async (req, res) => {
  const id = safeId(req.params.id); if (!id) return res.status(400).json({ message: 'Invalid ID' });
  const allowed = ['title','subject','classLevel','mode','location','monthlyFee','daysPerWeek','description','bannerImage','isActive'];
  const update = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k))); update.updatedAt = new Date();
  const result = await getDB().collection('tuitions').updateOne({ _id: id, tutorId: req.user.id }, { $set: update });
  if (!result.matchedCount) return res.status(404).json({ message: 'Tuition not found' }); res.json({ message: 'Tuition updated' });
});
router.delete('/:id', verifyToken, allowRoles('tutor'), async (req, res) => {
  const id = safeId(req.params.id); if (!id) return res.status(400).json({ message: 'Invalid ID' });
  const result = await getDB().collection('tuitions').deleteOne({ _id: id, tutorId: req.user.id }); if (!result.deletedCount) return res.status(404).json({ message: 'Tuition not found' }); res.json({ message: 'Tuition deleted' });
});
export default router;
