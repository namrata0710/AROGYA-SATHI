import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTTS } from '../context/TTSContext';
import {
  Award,
  Volume2,
  CheckCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const WomensHealthPage: React.FC = () => {
  const { language } = useLanguage();
  const { speak } = useTTS();
  const navigate = useNavigate();

  const womensTopics = [
    {
      id: 'anemia',
      icon: '🩸',
      title: {
        en: 'Anemia & Hemoglobin Awareness',
        mr: 'ॲनिमिया (रक्तक्षय) व हिमोग्लोबिन जनजागृती',
        hi: 'एनीमिया (खून की कमी) व हीमोग्लोबिन जानकारी',
        gu: 'એનેમિયા (લોહીની અછત) અને હિમોગ્લોબિન માહિતી',
      },
      desc: {
        en: 'Low hemoglobin causes tiredness. Eat green leafy vegetables, jaggery, dates, and iron supplements.',
        mr: 'हिमोग्लोबिन कमी असल्यास थकवा येतो. पालक, मेथी, गूळ व आयर्नच्या गोळ्यांचे सेवन करा.',
        hi: 'हीमोग्लोबिन कम होने से थकान आती है। पालक, गुड़, खजूर और आयरन की गोलियां लें।',
        gu: 'હિમોગ્લોબિન ઓછું થવાથી થાક આવે છે. પાલક, ગોળ અને આયર્નની ગોળીઓ લો.',
      },
    },
    {
      id: 'maternal',
      icon: '🤱',
      title: {
        en: 'Maternal Care & Pregnancy Support',
        mr: 'माता आरोग्य व गरोदरपणातील काळजी',
        hi: 'मातृ स्वास्थ्य व गर्भावस्था देखभाल',
        gu: 'માતા આરોગ્ય અને સગર્ભા કાળજી',
      },
      desc: {
        en: 'Regular ANC check-ups at local PHC and free tetanus vaccination for pregnant mothers.',
        mr: 'प्राथमिक आरोग्य केंद्रात नियमित तपासणी करा व धनुर्वात लस नक्की घ्या.',
        hi: 'स्वास्थ्य केंद्र में नियमित जांच कराएं व टेटनस का टीका लगवाएं।',
        gu: 'સરકારી સેન્ટર પર નિયમિત તપાસ કરાવો અને રસી મુકાવો.',
      },
    },
    {
      id: 'vaccine',
      icon: '💉',
      title: {
        en: 'Preventive Cervical & Breast Cancer Awareness',
        mr: 'कर्करोग प्रतिबंध व तपासणी जनजागृती',
        hi: 'कैंसर बचाव व जांच जागरूकता',
        gu: 'કેન્સર બચાવ અને નિદાન જાગૃતિ',
      },
      desc: {
        en: 'HPV vaccination for young girls and routine annual health screening for adult women.',
        mr: 'किशोरींसाठी एचपीव्ही लस आणि महिलांसाठी वार्षिक आरोग्य तपासणी अत्यंत महत्त्वाची आहे.',
        hi: 'बालिकाओं के लिए एचपीवी टीका और महिलाओं के लिए वार्षिक स्वास्थ्य जांच जरूरी है।',
        gu: 'બાળકીઓ માટે રસી અને મહિલાઓ માટે વાર્ષિક તપાસ જરૂરી છે.',
      },
    },
    {
      id: 'nutrition',
      icon: '🥗',
      title: {
        en: 'Calcium & Bone Health in Women',
        mr: 'महिलांचे हाडांचे आरोग्य व कॅल्शियम',
        hi: 'महिलाओं की हड्डियों का स्वास्थ्य व कैल्शियम',
        gu: 'મહિલાઓના હાડકાંનું આરોગ્ય અને કેલ્શિયમ',
      },
      desc: {
        en: 'After age 30, calcium intake is key to prevent osteoporosis and joint pain.',
        mr: 'वयाच्या ३० नंतर हाडे मजबूत ठेवण्यासाठी दुग्धजन्य पदार्थ व कॅल्शियमयुक्त आहार घ्या.',
        hi: '30 की उम्र के बाद हड्डियों की मजबूती के लिए कैल्शियम और दूध का सेवन करें।',
        gu: '૩૦ વર્ષ પછી હાડકાં મજબૂત રાખવા કેલ્શિયમ ખોરાક લો.',
      },
    },
  ];

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-8 py-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-700 via-rose-800 to-teal-900 text-white p-8 sm:p-10 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 text-center md:text-left">
          <span className="bg-amber-300 text-rose-950 px-3.5 py-1 rounded-full text-xs font-black uppercase">
            👩 Women's Healthcare Initiative
          </span>
          <h1 className="text-3xl sm:text-5xl font-black">Women's Health & Wellness</h1>
          <p className="text-base sm:text-lg text-rose-100 font-medium max-w-2xl leading-relaxed">
            Verified guidance on maternal care, anemia screening, adult vaccination, and free health check-up camps in Mira-Bhayandar.
          </p>
        </div>

        <button
          onClick={() =>
            speak(
              womensTopics
                .map((t) => `${t.title[language] || t.title.en}. ${t.desc[language] || t.desc.en}`)
                .join('. '),
              "Women's Health Guide"
            )
          }
          className="bg-white hover:bg-rose-50 text-rose-900 font-black px-6 py-3.5 rounded-2xl shadow-lg transition-transform hover:scale-105 flex items-center gap-2 shrink-0 text-base"
        >
          <Volume2 className="w-5 h-5 text-rose-700" /> Listen Full Guide
        </button>
      </div>

      {/* Topics Grid */}
      <section className="space-y-6">
        <h2 className="text-2xl font-black text-rose-950 border-b border-rose-100 pb-3">
          Key Health Guides for Women
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {womensTopics.map((topic) => (
            <div
              key={topic.id}
              className="bg-white p-6 rounded-3xl border-2 border-rose-100 shadow-soft space-y-4 flex flex-col justify-between hover:border-rose-300 transition-colors"
            >
              <div className="space-y-3">
                <span className="text-4xl block">{topic.icon}</span>
                <h3 className="font-black text-xl text-rose-950">
                  {topic.title[language] || topic.title.en}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {topic.desc[language] || topic.desc.en}
                </p>
              </div>

              <div className="pt-3 border-t border-rose-50 flex items-center justify-between">
                <button
                  onClick={() =>
                    speak(
                      `${topic.title[language] || topic.title.en}. ${
                        topic.desc[language] || topic.desc.en
                      }`,
                      topic.title[language] || topic.title.en
                    )
                  }
                  className="text-rose-700 font-bold text-xs flex items-center gap-1 hover:underline"
                >
                  <Volume2 className="w-4 h-4" /> Listen Audio
                </button>

                <button
                  onClick={() => navigate('/camps')}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-colors shadow-xs"
                >
                  Find Women's Camps
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Government Support Banner */}
      <section className="bg-rose-50 p-6 rounded-3xl border border-rose-200 space-y-3">
        <h3 className="font-black text-lg text-rose-950 flex items-center gap-2">
          <Award className="w-5 h-5 text-rose-600" /> Government Schemes for Women
        </h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-rose-900 font-medium">
          <li className="bg-white p-3.5 rounded-xl border border-rose-100 flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>
              <strong>Pradhan Mantri Matru Vandana Yojana:</strong> Financial assistance for first pregnancy nutrition.
            </span>
          </li>
          <li className="bg-white p-3.5 rounded-xl border border-rose-100 flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>
              <strong>Free Iron & Folic Tablets:</strong> Distributed free at all Mira-Bhayandar municipal health posts.
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
};
