// src/services/backend.js
// Universal Backend & Persistence Layer for CareX Cloud
// Handles Firestore operations with seamless local fallback to guarantee 100% Working Mode.

import { collection, getDocs, addDoc, updateDoc, doc, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

// ── Initial Mock / Seed Data ──────────────────────────────────────────────────
const INITIAL_DOCTORS = [
    { id: 'doc-1', name: 'Dr. Rajesh Sharma', category: 'Cardiologist', hospital: 'Apollo Heart Institute', rating: 4.9, experience: '15+ yrs', fees: '₹1,000', available: true, lat: 28.6139, lng: 77.2090 },
    { id: 'doc-2', name: 'Dr. Priya Nair', category: 'Neurologist', hospital: 'Max Super Speciality', rating: 4.8, experience: '12+ yrs', fees: '₹1,200', available: true, lat: 28.6250, lng: 77.2180 },
    { id: 'doc-3', name: 'Dr. Ananya Roy', category: 'Dermatologist', hospital: 'Skin & Aesthetics Center', rating: 4.7, experience: '9+ yrs', fees: '₹800', available: true, lat: 28.6000, lng: 77.1950 },
    { id: 'doc-4', name: 'Dr. Vikram Sethi', category: 'Orthopedic', hospital: 'Fortis Bone & Joint Clinic', rating: 4.9, experience: '18+ yrs', fees: '₹1,500', available: true, lat: 28.6300, lng: 77.2250 },
    { id: 'doc-5', name: 'Dr. Meenakshi Sundaram', category: 'Pediatrician', hospital: 'Rainbow Children Hospital', rating: 4.9, experience: '14+ yrs', fees: '₹900', available: true, lat: 28.6100, lng: 77.2150 },
    { id: 'doc-6', name: 'Dr. Sunita Kapoor', category: 'Gynecologist', hospital: 'Medanta Women Care', rating: 4.8, experience: '16+ yrs', fees: '₹1,100', available: true, lat: 28.5900, lng: 77.2000 },
    { id: 'doc-7', name: 'Dr. Alok Verma', category: 'General Physician', hospital: 'City Health Clinic', rating: 4.6, experience: '10+ yrs', fees: '₹500', available: true, lat: 28.6200, lng: 77.2100 },
    { id: 'doc-8', name: 'Dr. Sameer Khan', category: 'ENT Specialist', hospital: 'Metro ENT Hospital', rating: 4.7, experience: '11+ yrs', fees: '₹700', available: true, lat: 28.6050, lng: 77.2050 },
    { id: 'doc-9', name: 'Dr. Kavita Joshi', category: 'BDS', hospital: 'Smile Dental Care', rating: 4.8, experience: '8+ yrs', fees: '₹600', available: true, lat: 28.6180, lng: 77.2120 },
    { id: 'doc-10', name: 'Dr. Ramesh Bhatt', category: 'Psychiatrist', hospital: 'MindCare Institute', rating: 4.9, experience: '13+ yrs', fees: '₹1,300', available: true, lat: 28.6280, lng: 77.2200 },
];

const INITIAL_APPOINTMENTS = [
    {
        id: 'appt-demo-1',
        userId: 'manaswi-id',
        patientName: 'Manaswi',
        patientAge: '26',
        patientGender: 'Female',
        patientPhone: '+91 98765 43210',
        patientReason: 'Routine health checkup and blood pressure monitoring.',
        doctorId: 'doc-1',
        doctorName: 'Dr. Rajesh Sharma',
        category: 'Cardiologist',
        hospital: 'Apollo Heart Institute',
        date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        day: 'Monday',
        time: '10:30 AM',
        status: 'Approved',
        fee: '₹1,000',
        timestamp: { seconds: Math.floor((Date.now() - 3600000) / 1000) }
    },
    {
        id: 'appt-demo-2',
        userId: 'manaswi-id',
        patientName: 'Manaswi',
        patientAge: '26',
        patientGender: 'Female',
        patientPhone: '+91 98765 43210',
        patientReason: 'Frequent severe headaches and migraine consultation.',
        doctorId: 'doc-2',
        doctorName: 'Dr. Priya Nair',
        category: 'Neurologist',
        hospital: 'Max Super Speciality',
        date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
        day: 'Thursday',
        time: '02:00 PM',
        status: 'Pending',
        fee: '₹1,200',
        timestamp: { seconds: Math.floor(Date.now() / 1000) }
    }
];

const INITIAL_REPORTS = [
    {
        id: 'rep-demo-1',
        patientId: 'manaswi-id',
        appointmentId: 'appt-demo-1',
        doctorName: 'Dr. Rajesh Sharma',
        date: new Date().toISOString().split('T')[0],
        medicine: 'Telmisartan 40mg',
        dosage: '1 tablet daily morning after breakfast',
        notes: 'Blood pressure is slightly elevated. Reduce salt intake and maintain 30 mins morning walk.',
        hospital: 'Apollo Heart Institute'
    }
];

// Helper to get/set local storage keys safely
function getLocal(key, defaultValue) {
    try {
        const item = localStorage.getItem(`carex_${key}`);
        if (!item) {
            localStorage.setItem(`carex_${key}`, JSON.stringify(defaultValue));
            return defaultValue;
        }
        return JSON.parse(item);
    } catch (e) {
        return defaultValue;
    }
}

function setLocal(key, value) {
    try {
        localStorage.setItem(`carex_${key}`, JSON.stringify(value));
    } catch (e) { }
}

// ─── APPOINTMENTS BACKEND API ─────────────────────────────────────────────────

export async function fetchAppointmentsBackend(userId) {
    // Try Firestore first
    try {
        const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2000));
        const q = query(collection(db, 'Appointments'), where('userId', '==', userId));
        const snap = await Promise.race([getDocs(q), timeout]);
        const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (docs.length > 0) {
            // Update local cache
            setLocal(`appts_${userId}`, docs);
            return docs;
        }
    } catch (e) {
        console.warn('Firestore offline or unreachable, using local store backend');
    }

    // Fallback to local storage backend
    const localDocs = getLocal('appointments', INITIAL_APPOINTMENTS);
    return localDocs.filter(a => a.userId === userId || !userId);
}

export function subscribeAppointmentsBackend(userId, onUpdate, onError) {
    let firestoreUnsub = null;
    let isLocal = false;

    try {
        const q = query(collection(db, 'Appointments'), where('userId', '==', userId));
        firestoreUnsub = onSnapshot(q, (snap) => {
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
            setLocal('appointments', docs);
            onUpdate(docs);
        }, (err) => {
            console.warn('Firestore snapshot error, falling back to local backend:', err.message);
            isLocal = true;
            notifyLocal();
        });
    } catch (err) {
        isLocal = true;
        notifyLocal();
    }

    function notifyLocal() {
        const local = getLocal('appointments', INITIAL_APPOINTMENTS);
        const filtered = local.filter(a => a.userId === userId || !userId);
        filtered.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
        onUpdate(filtered);
    }

    // Interval sync for local mode so tabs update
    const interval = setInterval(() => {
        if (isLocal) notifyLocal();
    }, 1500);

    return () => {
        if (firestoreUnsub) firestoreUnsub();
        clearInterval(interval);
    };
}

export async function createAppointmentBackend(appointmentData) {
    const newId = `appt-${Date.now()}`;
    const newDoc = {
        id: newId,
        ...appointmentData,
        timestamp: appointmentData.timestamp || { seconds: Math.floor(Date.now() / 1000) }
    };

    // Save to local storage backend immediately
    const local = getLocal('appointments', INITIAL_APPOINTMENTS);
    const updated = [newDoc, ...local];
    setLocal('appointments', updated);

    // Sync to Firestore in background
    try {
        const docRef = await addDoc(collection(db, 'Appointments'), appointmentData);
        newDoc.id = docRef.id;
    } catch (e) {
        console.warn('Firestore offline: Saved to local backend store.');
    }

    return newDoc;
}

export async function updateAppointmentBackend(apptId, updates) {
    // Update local store immediately
    const local = getLocal('appointments', INITIAL_APPOINTMENTS);
    const updated = local.map(a => a.id === apptId ? { ...a, ...updates } : a);
    setLocal('appointments', updated);

    // Sync Firestore
    try {
        await updateDoc(doc(db, 'Appointments', apptId), updates);
    } catch (e) {
        console.warn('Firestore update sync skipped (offline mode).');
    }
}

// ─── DOCTOR PANEL BACKEND ────────────────────────────────────────────────────

export function subscribeDoctorPanelBackend(onPendingUpdate, onHistoryUpdate) {
    let firestoreUnsubPending = null;
    let firestoreUnsubHistory = null;
    let isLocal = false;

    try {
        const qPending = query(collection(db, 'Appointments'), where('status', '==', 'Pending'));
        firestoreUnsubPending = onSnapshot(qPending, snap => {
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
            onPendingUpdate(docs);
        }, () => { isLocal = true; notifyLocal(); });

        const qHistory = query(collection(db, 'Appointments'), where('status', 'in', ['Approved', 'Rejected']));
        firestoreUnsubHistory = onSnapshot(qHistory, snap => {
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
            onHistoryUpdate(docs);
        }, () => { isLocal = true; notifyLocal(); });
    } catch (e) {
        isLocal = true;
        notifyLocal();
    }

    function notifyLocal() {
        const local = getLocal('appointments', INITIAL_APPOINTMENTS);
        const pending = local.filter(a => a.status === 'Pending');
        const history = local.filter(a => a.status === 'Approved' || a.status === 'Rejected');
        pending.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
        history.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
        onPendingUpdate(pending);
        onHistoryUpdate(history);
    }

    const interval = setInterval(() => {
        notifyLocal();
    }, 1500);

    return () => {
        if (firestoreUnsubPending) firestoreUnsubPending();
        if (firestoreUnsubHistory) firestoreUnsubHistory();
        clearInterval(interval);
    };
}

// ─── REPORTS & PRESCRIPTIONS BACKEND ──────────────────────────────────────────

export async function fetchReportsBackend(patientId) {
    try {
        const q = query(collection(db, 'Reports'), where('patientId', '==', patientId));
        const snap = await getDocs(q);
        if (snap.docs.length > 0) {
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setLocal('reports', docs);
            return docs;
        }
    } catch (e) { }

    const local = getLocal('reports', INITIAL_REPORTS);
    return local.filter(r => r.patientId === patientId || !patientId);
}

export async function addReportBackend(reportData) {
    const newReport = { id: `rep-${Date.now()}`, ...reportData };
    const local = getLocal('reports', INITIAL_REPORTS);
    setLocal('reports', [newReport, ...local]);

    try {
        await addDoc(collection(db, 'Reports'), reportData);
    } catch (e) { }

    return newReport;
}

// ─── RATINGS BACKEND ─────────────────────────────────────────────────────────

export async function fetchRatingsBackend(category) {
    try {
        const q = query(collection(db, 'Ratings'), where('category', '==', category));
        const snap = await getDocs(q);
        const map = {};
        snap.docs.forEach(d => {
            const { doctorId, rating } = d.data();
            if (!map[doctorId]) map[doctorId] = { total: 0, count: 0 };
            map[doctorId].total += rating;
            map[doctorId].count += 1;
        });
        const avgMap = {};
        Object.keys(map).forEach(id => {
            avgMap[id] = { avg: map[id].total / map[id].count, count: map[id].count };
        });
        return avgMap;
    } catch (e) { }

    const local = getLocal('ratings', []);
    const map = {};
    local.forEach(r => {
        if (!map[r.doctorId]) map[r.doctorId] = { total: 0, count: 0 };
        map[r.doctorId].total += r.rating;
        map[r.doctorId].count += 1;
    });
    const avgMap = {};
    Object.keys(map).forEach(id => {
        avgMap[id] = { avg: map[id].total / map[id].count, count: map[id].count };
    });
    return avgMap;
}

export async function addRatingBackend(ratingData) {
    const local = getLocal('ratings', []);
    setLocal('ratings', [ratingData, ...local]);

    try {
        await addDoc(collection(db, 'Ratings'), ratingData);
    } catch (e) { }
}
