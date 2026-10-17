// --- START OF FILE BuyerPersonas.js ---
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../firebase';
import { collection, getDocs, writeBatch, doc, Timestamp } from 'firebase/firestore';
import { 
    FaGem, FaBullseye, FaLeaf, FaCut, FaPaperPlane, 
    FaTimes, FaSpinner, FaUsers, FaSync, FaRobot, FaCopy, FaCheck
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import './BuyerPersonas.css';

// القاموس لترجمة المعرفات إلى نصوص مقروءة للـ Prompt
const LABELS = {
    skin: { oily: 'دهنية', dry: 'جافة', combo: 'مختلطة', normal: 'عادية' },
    scalp: { oily: 'دهنية', dry: 'جافة', normal: 'عادية' },
    goals: {
        acne: 'حب الشباب', anti_aging: 'الشيخوخة', brightening: 'التفتيح',
        hydration: 'الترطيب', texture_pores: 'المسام', hair_growth: 'تكثيف الشعر'
    },
    conditions: {
        sensitive_skin: 'بشرة حساسة', rosacea_prone: 'الوردية', dandruff: 'قشرة',
        pregnancy_nursing: 'حمل/رضاعة', acne_prone: 'معرض للحبوب', sensitive_scalp: 'فروة حساسة'
    },
    allergies: { nuts: 'مكسرات', soy: 'صويا', fragrance: 'عطور', salicylates: 'ساليسيلات', gluten: 'غلوتين' }
};

const CACHE_KEY = 'wathiq_personas_cache';
const CACHE_EXPIRY_MS = 12 * 60 * 60 * 1000; // 12 hours

const BuyerPersonas = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Modal States
    const [activeCampaign, setActiveCampaign] = useState(null);
    const [notifData, setNotifData] = useState({ title: '', body: '' });
    const [sending, setSending] = useState(false);
    
    // AI Prompt Modal States
    const [showPromptModal, setShowPromptModal] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');
    const [copied, setCopied] = useState(false);

    // 1. Fetch Users with Caching (No continuous Firestore reads)
    const fetchUsers = async (forceRefresh = false) => {
        setLoading(true);
        try {
            if (!forceRefresh) {
                const cachedData = localStorage.getItem(CACHE_KEY);
                if (cachedData) {
                    const parsed = JSON.parse(cachedData);
                    const isExpired = (Date.now() - parsed.timestamp) > CACHE_EXPIRY_MS;
                    
                    if (!isExpired) {
                        setUsers(parsed.data);
                        setLoading(false);
                        return; // Exit early, use cache
                    }
                }
            }

            // Fetch from Firestore if cache is expired, missing, or force refresh
            const snapshot = await getDocs(collection(db, "profiles"));
            const list = snapshot.docs.map(doc => {
                const data = doc.data();
                // Strip large unnecessary fields to save local storage space if needed
                return { 
                    id: doc.id, 
                    settings: data.settings || {}, 
                    fcmToken: data.fcmToken || null,
                    email: data.email
                };
            });

            // Save to Cache
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify({
                    timestamp: Date.now(),
                    data: list
                }));
            } catch (e) {
                console.warn("LocalStorage quota exceeded, running without cache.");
            }

            setUsers(list);
        } catch (error) {
            console.error("Error fetching users:", error);
            alert("حدث خطأ أثناء جلب البيانات.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers(false);
    }, []);

    // 2. Compute Personas (App logic)
    const personas = useMemo(() => {
        const segments = {
            sensitivePremium: { users: [], tokens: 0 },
            intersectionSolver: { users: [], tokens: 0 },
            formulationPurist: { users: [], tokens: 0 },
            scalpEnthusiast: { users: [], tokens: 0 }
        };

        users.forEach(user => {
            const s = user.settings || {};
            const conditions = s.conditions || [];
            const goals = s.goals || [];
            const allergies = s.allergies || [];
            const hasToken = user.fcmToken && user.fcmToken.length > 10;

            if (conditions.includes('sensitive_skin') || conditions.includes('rosacea_prone')) {
                if (goals.length > 0 && allergies.length > 0) {
                    segments.sensitivePremium.users.push(user);
                    if (hasToken) segments.sensitivePremium.tokens++;
                }
            }

            if (conditions.includes('acne_prone') && (goals.includes('hydration') || goals.includes('anti_aging'))) {
                segments.intersectionSolver.users.push(user);
                if (hasToken) segments.intersectionSolver.tokens++;
            }

            if (allergies.length >= 2) {
                segments.formulationPurist.users.push(user);
                if (hasToken) segments.formulationPurist.tokens++;
            }

            if ((conditions.includes('dandruff') || conditions.includes('sensitive_scalp')) && goals.includes('hair_growth')) {
                segments.scalpEnthusiast.users.push(user);
                if (hasToken) segments.scalpEnthusiast.tokens++;
            }
        });

        return segments;
    }, [users]);

    // 3. Generate AI Prompt Function
    const generateAiPrompt = () => {
        const stats = {
            total: users.length,
            genders: { female: 0, male: 0 },
            skinTypes: {},
            hairTypes: {},
            goals: {},
            conditions: {},
            allergies: {}
        };

        users.forEach(user => {
            const s = user.settings || {};
            
            if (s.gender === 'أنثى') stats.genders.female++;
            else if (s.gender === 'ذكر') stats.genders.male++;

            if (s.skinType) {
                const label = LABELS.skin[s.skinType] || s.skinType;
                stats.skinTypes[label] = (stats.skinTypes[label] || 0) + 1;
            }
            if (s.scalpType) {
                const label = LABELS.scalp[s.scalpType] || s.scalpType;
                stats.hairTypes[label] = (stats.hairTypes[label] || 0) + 1;
            }

            (s.goals || []).forEach(id => {
                const label = LABELS.goals[id] || id;
                stats.goals[label] = (stats.goals[label] || 0) + 1;
            });
            (s.conditions || []).forEach(id => {
                const label = LABELS.conditions[id] || id;
                stats.conditions[label] = (stats.conditions[label] || 0) + 1;
            });
            (s.allergies || []).forEach(id => {
                const label = LABELS.allergies[id] || id;
                stats.allergies[label] = (stats.allergies[label] || 0) + 1;
            });
        });

        const promptText = `
I own a mobile app that scans cosmetics and helps users build safe skincare routines based on their health profiles. I want to start manufacturing and selling trusted cosmetic products to my user base. 

Here are the precise statistics extracted from my active user database:

1. Demographics:
- Total Users: ${stats.total}
- Females: ${stats.genders.female} | Males: ${stats.genders.male}

2. Skin & Scalp Types:
- Skin Types: ${JSON.stringify(stats.skinTypes)}
- Scalp Types: ${JSON.stringify(stats.hairTypes)}

3. Top Beauty Goals (What they want to achieve):
${JSON.stringify(stats.goals)}

4. Health Conditions & Pain Points (What they suffer from):
${JSON.stringify(stats.conditions)}

5. Avoided Ingredients & Allergies (What they are actively running away from):
${JSON.stringify(stats.allergies)}

Your Task:
Act as an expert cosmetic brand strategist and product developer. Based exclusively on the data above, define 4 highly profitable "Buyer Personas". For each persona, provide:
1. Persona Name & Demographics summary.
2. The Core Pain Point (The intersection of their conditions and allergies).
3. The Goal (What they are desperately trying to achieve).
4. Recommended Product to Manufacture: Suggest a specific cosmetic product (e.g., "Fragrance-Free Niacinamide Serum") I should formulate to sell to them.
5. Marketing Hook: A one-sentence marketing message that will instantly convert them based on their data.
`;

        setAiPrompt(promptText.trim());
        setShowPromptModal(true);
        setCopied(false);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(aiPrompt).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    // 4. Handle Campaign Sending
    const handleSendCampaign = async () => {
        if (!notifData.title || !notifData.body) return alert("يرجى ملء العنوان والرسالة");
        
        const targetUsers = personas[activeCampaign.id].users.filter(u => u.fcmToken);
        if (targetUsers.length === 0) return alert("لا يوجد مستخدمين لديهم رموز إشعارات (FCM) في هذه الفئة");
        if (!window.confirm(`سيتم إرسال هذا الإشعار إلى ${targetUsers.length} مستخدم. هل أنت متأكد؟`)) return;

        setSending(true);
        try {
            const batch = writeBatch(db);
            const queueRef = collection(db, "mail_queue");

            targetUsers.forEach(user => {
                const newDocRef = doc(queueRef);
                batch.set(newDocRef, {
                    notification: { title: notifData.title, body: notifData.body },
                    to: user.fcmToken,
                    toUid: user.id,
                    status: 'pending',
                    type: 'SINGLE',
                    segment: activeCampaign.id,
                    createdAt: Timestamp.now()
                });
            });

            await batch.commit();
            alert(`✅ تم إدراج ${targetUsers.length} إشعار في طابور الإرسال بنجاح!`);
            setActiveCampaign(null);
            setNotifData({ title: '', body: '' });
        } catch (error) {
            alert("❌ حدث خطأ: " + error.message);
        } finally {
            setSending(false);
        }
    };

    // UI Configuration for built-in Personas
    const personaCards = [
        {
            id: 'sensitivePremium',
            title: 'العميل ذو القيمة العالية (Sensitive Premium)',
            icon: <FaGem style={{color: '#f472b6'}} />,
            color: '#f472b6',
            desc: 'يعاني من بشرة حساسة/وردية، لديه أهداف تجميلية، ويعاني من حساسيات. مستعد لدفع مبالغ عالية مقابل منتجات آمنة.',
            pitch: 'سيرومات مكافحة الشيخوخة خالية من العطور، منتجات Clean Beauty.',
            stats: personas.sensitivePremium
        },
        {
            id: 'intersectionSolver',
            title: 'الباحث عن الحل المزدوج (Intersection Solver)',
            icon: <FaBullseye style={{color: '#60a5fa'}} />,
            color: '#60a5fa',
            desc: 'لديه بشرة معرضة للحبوب لكنه يبحث عن الترطيب أو محاربة التجاعيد (منتجات عادة ما تكون دهنية وتسبب بثور).',
            pitch: 'مرطبات مائية (Water-based)، مقشرات لطيفة غير سادة للمسام.',
            stats: personas.intersectionSolver
        },
        {
            id: 'formulationPurist',
            title: 'المتسوق الحذر (Formulation Purist)',
            icon: <FaLeaf style={{color: '#34d399'}} />,
            color: '#34d399',
            desc: 'لديه أكثر من نوعين من الحساسيات للمكونات. يعتمد بالكامل على قراءة المكونات وفحص وثيق.',
            pitch: 'منتجات عضوية 100%، مستحضرات معتمدة خالية من مسببات الحساسية.',
            stats: personas.formulationPurist
        },
        {
            id: 'scalpEnthusiast',
            title: 'مهووس صحة الفروة (Scalp Care Enthusiast)',
            icon: <FaCut style={{color: '#fbbf24'}} />,
            color: '#fbbf24',
            desc: 'يبحث عن تكثيف وإنبات الشعر، لكنه يعاني من قشرة أو فروة حساسة تمنعه من استخدام الزيوت الثقيلة.',
            pitch: 'سيرومات إنبات خالية من السلفات والكحول، مقشرات فروة لطيفة.',
            stats: personas.scalpEnthusiast
        }
    ];

    if (loading && users.length === 0) return (
        <div className="fullscreen-loader">
            <FaSpinner className="spinning" size={40} color="#34d399"/>
            <span>جاري قراءة البيانات...</span>
        </div>
    );

    return (
        <div className="personas-container">
            <div className="personas-header">
                <div className="header-titles">
                    <h1>🎯 شخصيات المشترين المستهدفة</h1>
                    <p>أداة التسويق الذكي المبنية على بيانات "وثيق". (البيانات محفوظة مؤقتاً لتخفيف الاستهلاك)</p>
                </div>
                
                <div className="header-actions">
                    <div className="header-stats">
                        <span><FaUsers/> إجمالي العملاء المحتملين: <strong>{users.length}</strong></span>
                    </div>
                    
                    <button className="action-btn ai-btn" onClick={generateAiPrompt}>
                        <FaRobot size={18} /> توليد أمر الذكاء الاصطناعي
                    </button>
                    
                    <button className="action-btn refresh-btn" onClick={() => fetchUsers(true)}>
                        <FaSync className={loading ? "spinning" : ""} /> تحديث
                    </button>
                </div>
            </div>

            <div className="personas-grid">
                {personaCards.map(card => (
                    <div key={card.id} className="persona-card" style={{borderTop: `4px solid ${card.color}`}}>
                        <div className="persona-card-header">
                            <div className="persona-icon" style={{backgroundColor: `${card.color}20`}}>
                                {card.icon}
                            </div>
                            <h3>{card.title}</h3>
                        </div>
                        
                        <div className="persona-stats">
                            <div className="stat-box">
                                <span className="stat-num" style={{color: card.color}}>{card.stats.users.length}</span>
                                <span className="stat-label">عميل محتمل</span>
                            </div>
                            <div className="stat-box">
                                <span className="stat-num" style={{color: '#34d399'}}>{card.stats.tokens}</span>
                                <span className="stat-label">متاح للإشعارات</span>
                            </div>
                        </div>

                        <div className="persona-desc">
                            <p><strong>المشكلة:</strong> {card.desc}</p>
                            <p className="pitch"><strong>فرصة المبيعات:</strong> {card.pitch}</p>
                        </div>

                        <button 
                            className="target-btn" 
                            style={{backgroundColor: card.color}}
                            onClick={() => {
                                setActiveCampaign(card);
                                setNotifData({
                                    title: card.id === 'sensitivePremium' ? 'اكتشفنا منتجاً آمناً لبشرتك ✨' : '',
                                    body: ''
                                });
                            }}
                            disabled={card.stats.tokens === 0}
                        >
                            <FaPaperPlane /> {card.stats.tokens > 0 ? 'إرسال حملة مستهدفة' : 'لا يوجد مستخدمين'}
                        </button>
                    </div>
                ))}
            </div>

            {/* Campaign Modal */}
            <AnimatePresence>
                {activeCampaign && (
                    <div className="modal-backdrop" onClick={() => !sending && setActiveCampaign(null)}>
                        <motion.div 
                            className="campaign-modal"
                            onClick={e => e.stopPropagation()}
                            initial={{y: 50, opacity: 0}}
                            animate={{y: 0, opacity: 1}}
                            exit={{y: 50, opacity: 0}}
                        >
                            <div className="modal-header">
                                <h3><FaBullseye color={activeCampaign.color}/> استهداف: {activeCampaign.title}</h3>
                                <button className="close-btn" onClick={() => setActiveCampaign(null)}><FaTimes/></button>
                            </div>
                            
                            <div className="modal-body">
                                <div className="target-info" style={{backgroundColor: `${activeCampaign.color}15`, borderColor: `${activeCampaign.color}50`}}>
                                    <p>سيتم إرسال هذا الإشعار فقط إلى <strong>{activeCampaign.stats.tokens}</strong> مستخدم يطابقون هذه المعايير.</p>
                                </div>

                                <div className="form-group">
                                    <label>عنوان الإشعار (Marketing Hook)</label>
                                    <input 
                                        type="text" 
                                        placeholder="مثال: خصم خاص لروتينك الخالي من الحساسية!"
                                        value={notifData.title}
                                        onChange={e => setNotifData({...notifData, title: e.target.value})}
                                    />
                                </div>
                                
                                <div className="form-group">
                                    <label>نص الرسالة (Call to Action)</label>
                                    <textarea 
                                        rows="4" 
                                        placeholder="أضفنا للتو سيروم جديد يحقق هدفك ومضمون 100% لخلوه من المكونات التي تتجنبها..."
                                        value={notifData.body}
                                        onChange={e => setNotifData({...notifData, body: e.target.value})}
                                    ></textarea>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button 
                                    className="send-btn" 
                                    onClick={handleSendCampaign}
                                    disabled={sending || !notifData.title || !notifData.body}
                                >
                                    {sending ? <><FaSpinner className="spinning"/> جاري الإرسال...</> : <><FaPaperPlane/> إرسال الحملة الآن</>}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* AI Prompt Modal */}
            <AnimatePresence>
                {showPromptModal && (
                    <div className="modal-backdrop" onClick={() => setShowPromptModal(false)}>
                        <motion.div 
                            className="campaign-modal ai-modal"
                            onClick={e => e.stopPropagation()}
                            initial={{scale: 0.9, opacity: 0}}
                            animate={{scale: 1, opacity: 1}}
                            exit={{scale: 0.9, opacity: 0}}
                        >
                            <div className="modal-header">
                                <h3><FaRobot color="#8b5cf6"/> أمر الذكاء الاصطناعي (AI Prompt)</h3>
                                <button className="close-btn" onClick={() => setShowPromptModal(false)}><FaTimes/></button>
                            </div>
                            
                            <div className="modal-body">
                                <p style={{color: '#94a3b8', fontSize: '0.9rem', marginBottom: '15px'}}>
                                    انسخ هذا النص بالكامل والصقه في (ChatGPT) أو (Claude). يحتوي هذا النص على ملخص دقيق وإحصائيات كاملة لبيانات مستخدميك، بالإضافة إلى تعليمات للذكاء الاصطناعي لإنشاء منتجات مخصصة لهم.
                                </p>
                                <div className="ai-prompt-box">
                                    <pre>{aiPrompt}</pre>
                                </div>
                            </div>

                            <div className="modal-footer" style={{display: 'flex', gap: '10px'}}>
                                <button 
                                    className="send-btn" 
                                    style={{background: copied ? '#10b981' : '#8b5cf6'}}
                                    onClick={copyToClipboard}
                                >
                                    {copied ? <><FaCheck/> تم النسخ بنجاح</> : <><FaCopy/> نسخ النص</>}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BuyerPersonas;