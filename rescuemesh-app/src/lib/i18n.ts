import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {}
  },
  hi: {
    translation: {
      "app_name": "रेस्क्यू-मेश",
      "nav_home": "होम",
      "nav_network": "नेटवर्क",
      "nav_profile": "मेरा नोड",
      "mesh_active": "मेश सक्रिय है",
      "internet_unavailable": "इंटरनेट उपलब्ध नहीं है",
      "thats_okay": "कोई बात नहीं।",
      "gateway": "गेटवे",
      "searching": "खोज रहा है...",
      "offline": "ऑफ़लाइन",
      "press_and_hold": "भेजने के लिए दबाकर रखें",
      "your_connection": "आपका कनेक्शन",
      "recent_sos": "हाल का SOS",
      "no_active_emergency": "कोई सक्रिय आपातकाल नहीं",
      "mesh": "मेश",
      "connected": "जुड़ा हुआ",
      "internet": "इंटरनेट",
      "unavailable": "अनुपलब्ध",
      "gps": "जीपीएस (GPS)",
      "strong": "मजबूत",
      "battery": "बैटरी",
      "reading": "पढ़ रहा है...",
      "command_live": "कमांड लाइव",
      "command_offline": "कमांड ऑफ़लाइन",
      "critical": "अत्यंत गंभीर",
      "urgent": "जरूरी",
      "normal": "सामान्य",
      "gateways": "गेटवे",
      "teams": "टीमें",
      "active_sos": "सक्रिय SOS",
      "live_incident_map": "लाइव घटना मानचित्र",
      "recent_incidents": "हाल की घटनाएं",
      "ai_insights": "AI अंतर्दृष्टि",
      "system_health": "सिस्टम स्वास्थ्य",
      "dispatch_team": "बचाव दल भेजें",
      "view_all_incidents": "सभी घटनाएं देखें",
      "view_analysis": "विश्लेषण देखें",
      "network_health": "नेटवर्क स्वास्थ्य",
      "message_queue": "संदेश कतार",
      "uptime": "अपटाइम",
      "critical_label": "गंभीर",
      "urgent_label": "जरूरी",
      "normal_label": "सामान्य",
      "gateway_label": "गेटवे",
      "team_label": "टीम",
      "mesh_node_active": "मेश नोड सक्रिय है",
      "node_health": "नोड स्वास्थ्य",
      "emergency_readiness": "आपातकालीन तैयारी",
      "gateway_status": "गेटवे स्थिति",
      "local_network": "स्थानीय नेटवर्क",
      "your_contribution": "आपका योगदान",
      "relay_activity": "रिले गतिविधि",
      "device_resources": "डिवाइस संसाधन",
      "relay_queue": "रिले कतार",
      "security": "सुरक्षा",
      "location_privacy": "स्थान गोपनीयता",
      "current_role": "वर्तमान भूमिका",
      "app_settings": "ऐप सेटिंग्स",
      "advanced_diagnostics": "उन्नत निदान",
      "network_history": "नेटवर्क इतिहास",

    }
  },
  bn: {
    translation: {
      "app_name": "রেস্কিউমেশ",
      "nav_home": "হোম",
      "nav_network": "নেটওয়ার্ক",
      "nav_profile": "আমার নোড",
      "mesh_active": "মেশ সক্রিয়",
      "internet_unavailable": "ইন্টারনেট নেই",
      "thats_okay": "ঠিক আছে।",
      "press_and_hold": "পাঠাতে চেপে ধরুন",
      "command_live": "কমান্ড লাইভ",
      "critical": "মারাত্মক",
      "urgent": "জরুরী",
      "normal": "সাধারণ",
      "live_incident_map": "লাইভ ম্যাপ",
      "system_health": "সিস্টেম স্বাস্থ্য"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: { escapeValue: false }
  });

export default i18n;
export const supportedLanguages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'ur', name: 'اردو (Urdu)' },
  { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'or', name: 'ଓଡ଼ିଆ (Odia)' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' }
];
