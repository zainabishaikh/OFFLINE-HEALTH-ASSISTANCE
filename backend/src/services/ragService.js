/**
 * OFFLINE HEALTH - HealthMate AI Retrieval-Augmented Generation (RAG) Service
 * Strictly Grounded on Approved National Health Mission (NHM) & MoHFW Guidelines
 * Features: Multi-lingual Query Detection, Emergency Triage, Safety Filters, Semantic Passage Extraction
 */

import { APPROVED_KNOWLEDGE_DOCUMENTS } from './knowledgeService.js';
import { Models } from '../models/schemas.js';

export class RAGService {
  /**
   * 1. Detect query language (Kannada, Hindi, or English)
   */
  static detectLanguage(query, preferredLang = null) {
    if (preferredLang && ['en', 'kn', 'hi'].includes(preferredLang)) {
      // If user explicitly picked Kannada/Hindi/English, honor it unless text has strong other script
      const hasKannada = /[\u0C80-\u0CFF]/.test(query);
      const hasHindi = /[\u0900-\u097F]/.test(query);
      if (hasKannada) return 'kn';
      if (hasHindi) return 'hi';
      return preferredLang;
    }

    if (/[\u0C80-\u0CFF]/.test(query)) return 'kn';
    if (/[\u0900-\u097F]/.test(query)) return 'hi';
    return 'en';
  }

  /**
   * 2. Emergency Red-Flag Triage Detection
   */
  static detectEmergency(query) {
    const qLower = (query || '').toLowerCase();

    // Critical Emergency Keywords
    const emergencyPatterns = [
      /chest pain|heart attack|angina|crushing pain|radiating pain/i,
      /unconscious|not waking up|coma|fainted|loss of consciousness/i,
      /snake|snakebite|venom|poisonous bite/i,
      /convulsion|fit|fits|seizure|shaking violently/i,
      /severe bleeding|hemorrhage|soaked with blood|pph|vaginal bleeding/i,
      /cannot breathe|stopped breathing|blue lips|severe stridor|choking/i,
      /infant not feeding|vomiting everything|lethargic baby/i,
      // Kannada terms
      /ಎದೆ ನೋವು|ಹೃದಯಾಘಾತ|ಪ್ರಜ್ಞಾಹೀನತೆ|ಪ್ರಜ್ಞೆ ತಪ್ಪಿದೆ|ಹಾವು|ಹಾವು ಕಡಿತ|ಫಿಟ್ಸ್|ಮೂರ್ಛೆ|ತೀವ್ರ ರಕ್ತಸ್ರಾವ|ಉಸಿರಾಟ ನಿಂತಿದೆ|ನೀಲಿ ಬಣ್ಣ/i,
      // Hindi terms
      /सीने में दर्द|हार्ट अटैक|बेहोश|बेहोशी|दौरे|फिट्स|सांप|सर्पदंश|अत्यधिक खून|रक्तस्राव|सांस नहीं आ रही|नीले होंठ/i
    ];

    for (const pattern of emergencyPatterns) {
      if (pattern.test(qLower)) {
        return true;
      }
    }
    return false;
  }

  /**
   * 3. Clinical Safety & Scope Filter
   * Refuses to prescribe medication dosages or generate arbitrary diagnoses
   */
  static checkClinicalSafety(query, lang = 'en') {
    const qLower = (query || '').toLowerCase();

    // Dosage / Prescription queries
    const dosagePatterns = [
      /how much paracetamol|paracetamol dose|prescribe antibiotic|give which medicine|tablet dosage|how many mg|medication dose|give me medicine/i,
      /ಮಾತ್ರೆ ಡೋಸ್|ಔಷಧಿ ಕೊಡಿ|ಎಷ್ಟು ಎಂಜಿ|ಆ್ಯಂಟಿಬಯೋಟಿಕ್ ಡೋಸ್/i,
      /दवा की खुराक|कितनी गोली दें|कौन सी दवा दें|एंटीबायोटिक का डोज/i
    ];

    for (const pattern of dosagePatterns) {
      if (pattern.test(qLower)) {
        const warnings = {
          en: `⚠️ **Clinical Safety Alert:** HealthMate AI is an authorized educational assistant for Community Health Workers and cannot prescribe medications or determine individual drug dosages.

Please refer the patient to the **Primary Health Centre (PHC) Medical Officer** for clinical prescription and medication dosage.`,
          kn: `⚠️ **ವೈದ್ಯಕೀಯ ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ:** ಹೆಲ್ತ್‌ಮೇಟ್ ಎಐ ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯರ ಶೈಕ್ಷಣಿಕ ಸಹಾಯಕವಾಗಿದ್ದು, ಯಾವುದೇ ರೋಗಿಗೆ ಔಷಧಿಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡಲು ಅಥವಾ ಡೋಸ್‌ಗಳನ್ನು ನಿಗದಿಪಡಿಸಲು ಅನುಮತಿಯಿಲ್ಲ.

ದಯವಿಟ್ಟು ರೋಗಿಯನ್ನು ನಿಖರ ಔಷಧೋಪಚಾರಕ್ಕಾಗಿ ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರದ (PHC) ವೈದ್ಯಾಧಿಕಾರಿಗಳ ಬಳಿಗೆ ಕಳುಹಿಸಿ.`,
          hi: `⚠️ **चिकित्सीय सुरक्षा चेतावनी:** हेल्थमेट एआई स्वास्थ्य कार्यकर्ताओं के लिए एक शैक्षिक सहायक है। यह किसी भी मरीज को दवा या खुराक (डोज) निर्धारित नहीं कर सकता।

कृपया दवा के निर्धारण के लिए मरीज को **प्राथमिक स्वास्थ्य केंद्र (PHC)** के डॉक्टर के पास भेजें।`
        };
        return { isRefusal: true, text: warnings[lang] || warnings.en };
      }
    }

    return { isRefusal: false };
  }

  /**
   * 4. Retrieve Approved Knowledge Documents (Vector / Keyword Hybrid Ranking)
   */
  static async retrievePassages(query, contextModule = null, language = 'en') {
    const qLower = (query || '').toLowerCase();
    const queryTokens = qLower.split(/[\s,?.!]+/).filter(t => t.length > 2);

    // 1. Get all documents from database and fallback memory
    let dbDocs = [];
    try {
      dbDocs = await Models.KnowledgeDocument.find({ approvalStatus: 'approved' });
    } catch {
      // Fallback
    }

    const candidatePool = [...APPROVED_KNOWLEDGE_DOCUMENTS];
    if (dbDocs && dbDocs.length > 0) {
      for (const d of dbDocs) {
        if (!candidatePool.some(c => c.documentId === d.documentId)) {
          candidatePool.push(d);
        }
      }
    }

    // 2. Score relevance for each candidate
    const scoredDocs = candidatePool.map(doc => {
      let score = 0;

      // Module context match boost (+5 points)
      if (contextModule && doc.category === contextModule) {
        score += 5;
      }

      // Exact phrase match in title (+8 points)
      if (doc.title.toLowerCase().includes(qLower)) {
        score += 8;
      }

      // Keyword matches (+3 points each)
      if (doc.keywords && Array.isArray(doc.keywords)) {
        for (const kw of doc.keywords) {
          const kwLower = kw.toLowerCase();
          if (qLower.includes(kwLower) || kwLower.includes(qLower)) {
            score += 4;
          }
          for (const token of queryTokens) {
            if (kwLower.includes(token)) {
              score += 1.5;
            }
          }
        }
      }

      // Summary / Content token match (+1 point each)
      const langContent = typeof doc.content === 'object'
        ? (doc.content[language] || doc.content.en || '')
        : String(doc.content || '');

      for (const token of queryTokens) {
        if (langContent.toLowerCase().includes(token)) {
          score += 0.8;
        }
      }

      return {
        doc,
        score,
        extractedText: langContent
      };
    });

    // Sort descending by score
    scoredDocs.sort((a, b) => b.score - a.score);

    // Return documents with positive score (top 3)
    const matches = scoredDocs.filter(m => m.score > 1.5).slice(0, 3);
    return matches;
  }

  /**
   * 5. Generate Grounded Extractive Response
   */
  static async generateGroundedAnswer({ query, contextModule = 'general', language = null, user = null }) {
    const lang = this.detectLanguage(query, language);
    const isEmergency = this.detectEmergency(query);

    // Check Safety Layer
    const safetyCheck = this.checkClinicalSafety(query, lang);
    if (safetyCheck.isRefusal) {
      return {
        content: safetyCheck.text,
        responseMode: 'safety_policy',
        sourceReferences: [],
        emergencyFlag: false,
        language: lang
      };
    }

    // Retrieve Passages
    const matches = await this.retrievePassages(query, contextModule, lang);

    // Emergency Notification Block
    let emergencyHeader = '';
    if (isEmergency) {
      const emergencyAlerts = {
        en: `🚨 **EMERGENCY CLINICAL TRIAGE ALERT (CALL 108 IMMEDIATELY)**
The symptoms described appear potentially life-threatening. Do NOT delay patient transport. Arrange an emergency ambulance to the nearest First Referral Unit (FRU) or District Hospital immediately.\n\n`,
        kn: `🚨 **ತುರ್ತು ವೈದ್ಯಕೀಯ ಎಚ್ಚರಿಕೆ (ತಕ್ಷಣ 108 ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ಕರೆ ಮಾಡಿ!)**
ತಿಳಿಸಲಾದ ಲಕ್ಷಣಗಳು ಜೀವಕ್ಕೆ ಅಪಾಯಕಾರಿಯಾಗಿದೆ. ಯಾವುದೇ ವಿಳಂಬ ಮಾಡದೆ ತಕ್ಷಣ ರೋಗಿಯನ್ನು ಸಮುದಾಯ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ (CHC/FRU) ಕರೆದೊಯ್ಯಿರಿ.\n\n`,
        hi: `🚨 **आपातकालीन रेड-फ्लैग अलर्ट (तुरंत 108 एंबुलेंस बुलाएं!)**
वर्णित लक्षण अत्यंत गंभीर और जानलेवा हो सकते हैं। कृपया समय न गंवाएं और तुरंत मरीज को नजदीकी अस्पताल (FRU) रेफर करें।\n\n`
      };
      emergencyHeader = emergencyAlerts[lang] || emergencyAlerts.en;
    }

    if (matches.length === 0) {
      // Fallback message when no authoritative content matches
      const noMatchMessages = {
        en: `I could not find an approved National Health Mission clinical guideline specifically answering your query in the verified knowledge base.

To ensure patient safety, HealthMate AI only provides verified clinical protocols. Please consult your Primary Health Centre (PHC) Medical Officer or refer to the official NHM / MoHFW guidelines.`,
        kn: `ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ನಿಖರವಾದ ರಾಷ್ಟ್ರೀಯ ಆರೋಗ್ಯ ಅಭಿಯಾನದ (NHM) ಅನುಮೋದಿತ ಮಾರ್ಗಸೂಚಿ ನನ್ನ ಬಳಿ ಲಭ್ಯವಿಲ್ಲ.

ರೋಗಿಯ ಸುರಕ್ಷತೆಗಾಗಿ ಹೆಲ್ತ್‌ಮೇಟ್ ಕೇವಲ ಪರಿಶೀಲಿಸಿದ ವೈದ್ಯಕೀಯ ಮಾಹಿತಿಯನ್ನು ಮಾತ್ರ ನೀಡುತ್ತದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಮೀಪದ ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರದ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.`,
        hi: `इस प्रश्न से संबंधित कोई भी अनुमोदित स्वास्थ्य दिशानिर्देश आधिकारिक ज्ञानकोष में नहीं मिला।

मरीज की सुरक्षा के लिए, मैं केवल प्रमाणित जानकारी ही प्रदान कर सकता हूँ। कृपया अपने प्राथमिक स्वास्थ्य केंद्र (PHC) के चिकित्सा अधिकारी से परामर्श लें।`
      };

      return {
        content: emergencyHeader + (noMatchMessages[lang] || noMatchMessages.en),
        responseMode: 'offline_rag',
        sourceReferences: [],
        emergencyFlag: isEmergency,
        language: lang
      };
    }

    // Format Extractive Answer from top matches
    const primaryMatch = matches[0];
    const topDoc = primaryMatch.doc;

    let responseText = emergencyHeader + primaryMatch.extractedText;

    // Disclaimer
    const disclaimer = {
      en: `\n\n---\n*Disclaimer: HealthMate AI provides guidance from verified National Health Mission guidelines. It does not replace professional clinical judgment by a qualified Medical Officer.*`,
      kn: `\n\n---\n*ಸೂಚನೆ: ಈ ಮಾಹಿತಿಯು ರಾಷ್ಟ್ರೀಯ ಆರೋಗ್ಯ ಅಭಿಯಾನದ ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಆಧರಿಸಿದೆ. ಇದು ಅರ್ಹ ವೈದ್ಯರ ವೈಯಕ್ತಿಕ ತಪಾಸಣೆಗೆ ಪರ್ಯಾಯವಲ್ಲ.*`,
      hi: `\n\n---\n*अस्वीकरण: यह जानकारी राष्ट्रीय स्वास्थ्य मिशन के प्रमाणित दिशानिर्देशों पर आधारित है। यह किसी डॉक्टर की व्यक्तिगत जांच का विकल्प नहीं है।*`
    };

    responseText += (disclaimer[lang] || disclaimer.en);

    const sourceReferences = matches.map(m => ({
      documentId: m.doc.documentId,
      title: m.doc.title,
      category: m.doc.category,
      authority: m.doc.authority,
      source: m.doc.source,
      version: m.doc.version,
      reviewDate: m.doc.reviewDate
    }));

    return {
      content: responseText,
      responseMode: 'offline_rag',
      sourceReferences,
      emergencyFlag: isEmergency,
      language: lang,
      primaryCategory: topDoc.category
    };
  }
}
