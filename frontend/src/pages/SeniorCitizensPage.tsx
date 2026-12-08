import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTTS } from '../context/TTSContext';
import {
  Volume2,
  Calendar,
  PhoneCall,
  CheckCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SeniorCitizensPage: React.FC = () => {
  const { language } = useLanguage();
  const { speak, voiceNotice } = useTTS();
  const navigate = useNavigate();

  const seniorTopics = [
    {
      id: 'checkup',
      icon: '🩺',
      title: {
        en: 'Regular Senior Health Check-ups',
        mr: 'नियमित ज्येष्ठ नागरिक आरोग्य तपासणी',
        hi: 'नियमित बुजुर्ग स्वास्थ्य जांच',
        gu: 'નિયમિત વરિષ્ઠ નાગરિક આરોગ્ય તપાસ',
      },
      desc: {
        en: 'Check Blood Pressure and Blood Sugar every 3 months to stay active and healthy.',
        mr: 'बीपी आणि शुगरची दर ३ महिन्यांनी मोफत तपासणी करून घ्या.',
        hi: 'हर 3 महीने में बीपी और शुगर की जांच अवश्य कराएं।',
        gu: 'દર ૩ મહિને બીપી અને સુગરની મફત તપાસ કરાવો.',
      },
    },
    {
      id: 'heart',
      icon: '❤️',
      title: {
        en: 'Heart Health & Blood Pressure',
        mr: 'हृदय आरोग्य व रक्तदाब नियंत्रण',
        hi: 'हृदय स्वास्थ्य व ब्लड प्रेशर',
        gu: 'હૃદય આરોગ્ય અને બ્લડ પ્રેશર',
      },
      desc: {
        en: 'Take daily 20-minute morning walk and reduce extra salt in daily food.',
        mr: 'दररोज २० मिनिटे कोवळ्या उन्हात चाला आणि जेवणात मिठाचे प्रमाण कमी ठेवा.',
        hi: 'रोज सुबह 20 मिनट टहलें और भोजन में नमक कम रखें।',
        gu: 'રોજ સવારે ૨૦ મિનિટ ચાલો અને ખોરાકમાં મીઠું ઓછું રાખો.',
      },
    },
    {
      id: 'bones',
      icon: '🦴',
      title: {
        en: 'Bone & Joint Care (Fall Prevention)',
        mr: 'हाडे व सांधे दुखी (पडणे टाळणे)',
        hi: 'हड्डी व जोड़ की देखभाल (गिरने से बचाव)',
        gu: 'હાડકાં અને સાંધાની સંભાળ (પડવા સામે બચાવ)',
      },
      desc: {
        en: 'Use anti-skid rubber mats in bathrooms and keep night lamps lit in bedrooms.',
        mr: 'बाथरूममध्ये न घसरणाऱ्या मॅट वापरा व रात्री खोलीत नाईट लॅम्प चालू ठेवा.',
        hi: 'बाथरूम में रबड़ की मैट रखें और रात में कमरे में रोशनी रखें।',
        gu: 'બાથરૂમમાં રબરની મેટ રાખો અને રાત્રે રૂમમાં નાની લાઈટ ચાલુ રાખો.',
      },
    },
    {
      id: 'eyes',
      icon: '👁️',
      title: {
        en: 'Eye Sight & Cataract Screening',
        mr: 'नेत्र तपासणी व मोफत मोतीबिंदू शस्त्रक्रिया',
        hi: 'नेत्र जांच व मुफ्त मोतियाबिंद ऑपरेशन',
        gu: 'આંખની તપાસ અને મફત મોતિયા ઓપરેશન',
      },
      desc: {
        en: 'Get computerized eye testing every year. Free vision screening available at local camps.',
        mr: 'दरवर्षी संगणकीय डोळ्यांची तपासणी करा. मोफत चष्मे व मोतीबिंदू तपासणी शिबिराचा लाभ घ्या.',
        hi: 'हर साल आंखों की कंप्यूटरीकृत जांच कराएं। मुफ्त चश्मा व मोतियाबिंद शिविर में जाएं।',
        gu: 'દર વર્ષે કમ્પ્યુટરથી આંખો તપાસો. મફત ચશ્મા અને મોતિયા શિબિરમાં ભાગ લો.',
      },
    },
    {
      id: 'vaccine',
      icon: '💉',
      title: {
        en: 'Adult Vaccination (Pneumonia & Flu)',
        mr: 'प्रौढ लसीकरण (न्यूमोनिया व फ्लू लस)',
        hi: 'वयस्क टीकाकरण (निमोनिया व फ्लू टीका)',
        gu: 'વડીલો માટે રસીકરણ (ન્યુમોનિયા અને ફ્લૂ રસી)',
      },
      desc: {
        en: 'Seasonal Flu vaccine and Pneumonia shots protect senior lungs during monsoon and winter.',
        mr: 'पावसाळ्यात व हिवाळ्यात न्यूमोनिया आणि फ्लूची लस फुफ्फुसांचे रक्षण करते.',
        hi: 'मानसून और सर्दियों में निमोनिया व फ्लू का टीका फेफड़ों को सुरक्षित रखता है।',
        gu: 'ચોમાસામાં ન્યુમોનિયા અને ફ્લૂની રસી વડીલોના ફેફસાંનું રક્ષણ કરે છે.',
      },
    },
    {
      id: 'mental',
      icon: '😊',
      title: {
        en: 'Mental Well-being & Social Care',
        mr: 'मानसिक स्वास्थ्य व संवाद',
        hi: 'मानसिक स्वास्थ्य व सामाजिक जुड़ाव',
        gu: 'માનસિક આરોગ્ય અને સંવાદ',
      },
      desc: {
        en: 'Spend time with friends at local parks and participate in senior club meetings.',
        mr: 'स्थानिक बागेत मित्रांशी गप्पा मारा आणि प्रसन्न व सकारात्मक राहा.',
        hi: 'पार्क में दोस्तों के साथ समय बिताएं और सकारात्मक रहें।',
        gu: 'બગીચામાં મિત્રો સાથે સમય વિતાવો અને ખુશ રહો.',
      },
    },
  ];

  const handleListenEverything = () => {
    const textToRead = seniorTopics
      .map((t) => `${t.title[language] || t.title.en}. ${t.desc[language] || t.desc.en}`)
      .join('. ');

    speak(textToRead, 'Senior Citizens Care Guide');
  };

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-8 py-8 senior-mode">
      {/* Voice Warning Banner if active language voice missing */}
      {voiceNotice && (
        <div className="bg-amber-100 border border-amber-300 p-4 rounded-2xl text-amber-950 font-bold text-sm flex items-center justify-between">
          <span>⚠️ {voiceNotice}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 text-white p-8 sm:p-10 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-amber-400 text-teal-950 px-3.5 py-1 rounded-full text-xs font-black uppercase">
            👵 Accessible Senior Care
          </div>
          <h1 className="text-3xl sm:text-5xl font-black">Senior Citizen Care Center</h1>
          <p className="text-base sm:text-lg text-teal-100 font-medium max-w-2xl leading-relaxed">
            Simplified health guides, free check-up camps, and emergency support for seniors in Mira-Bhayandar.
          </p>
        </div>

        <button
          onClick={handleListenEverything}
          className="bg-amber-400 hover:bg-amber-500 text-teal-950 font-black px-6 py-4 rounded-2xl shadow-lg transition-transform hover:scale-105 flex items-center gap-3 shrink-0 text-base sm:text-lg"
        >
          <Volume2 className="w-6 h-6 stroke-[2.5]" />
          <span>🔊 Listen Everything</span>
        </button>
      </div>

      {/* Senior Health Topics Grid */}
      <section className="space-y-6">
        <h2 className="text-2xl font-black text-teal-950 border-b border-teal-100 pb-3">
          Essential Senior Health Topics
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {seniorTopics.map((topic) => (
            <div
              key={topic.id}
              className="bg-white p-6 rounded-3xl border-2 border-teal-200 shadow-soft space-y-3 flex flex-col justify-between hover:border-teal-500 transition-colors"
            >
              <div className="space-y-3">
                <span className="text-4xl block">{topic.icon}</span>
                <h3 className="font-black text-xl text-teal-950">
                  {topic.title[language] || topic.title.en}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed font-semibold">
                  {topic.desc[language] || topic.desc.en}
                </p>
              </div>

              <button
                onClick={() =>
                  speak(
                    `${topic.title[language] || topic.title.en}. ${
                      topic.desc[language] || topic.desc.en
                    }`,
                    topic.title[language] || topic.title.en
                  )
                }
                className="w-full bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors mt-2"
              >
                <Volume2 className="w-4 h-4 text-teal-700" /> Listen Section
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Senior Services Quick Actions */}
      <section className="bg-teal-50/80 p-8 rounded-3xl border border-teal-200 space-y-6">
        <h2 className="text-2xl font-black text-teal-950">Senior Citizen Services & Help</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/camps')}
            className="bg-white p-6 rounded-2xl border-2 border-teal-300 text-teal-950 font-black text-left space-y-2 shadow-xs hover:bg-teal-100 transition-colors"
          >
            <Calendar className="w-8 h-8 text-teal-600" />
            <div className="text-lg">Nearby Senior Camps</div>
            <p className="text-xs text-slate-600 font-normal">
              Find free eye check-up, cataract, & diabetes camps
            </p>
          </button>

          <button
            onClick={() => navigate('/help')}
            className="bg-white p-6 rounded-2xl border-2 border-rose-300 text-rose-950 font-black text-left space-y-2 shadow-xs hover:bg-rose-50 transition-colors"
          >
            <PhoneCall className="w-8 h-8 text-rose-600" />
            <div className="text-lg">Emergency Helplines</div>
            <p className="text-xs text-slate-600 font-normal">
              Instant 108 Ambulance & MBMC helpline numbers
            </p>
          </button>

          <button
            onClick={() => navigate('/my-registrations')}
            className="bg-white p-6 rounded-2xl border-2 border-amber-300 text-amber-950 font-black text-left space-y-2 shadow-xs hover:bg-amber-50 transition-colors"
          >
            <CheckCircle className="w-8 h-8 text-amber-600" />
            <div className="text-lg">My Registrations</div>
            <p className="text-xs text-slate-600 font-normal">
              View your registered camp check-in QR pass
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
