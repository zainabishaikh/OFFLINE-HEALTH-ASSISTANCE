/**
 * OFFLINE HEALTH - Client-Side Approved Healthcare Knowledge Library
 * 17 Approved Categories (NHM, MoHFW, WHO, IMNCI, NPCDCS)
 * Full Offline Execution with zero internet dependency
 */

import { APPROVED_KNOWLEDGE_DOCUMENTS } from '../../backend/src/services/knowledgeService';

export const CLIENT_KNOWLEDGE_LIBRARY = APPROVED_KNOWLEDGE_DOCUMENTS;

export class KnowledgeBaseService {
  /**
   * Search approved documents locally
   */
  static search(query, category = 'all', language = 'en') {
    const qLower = (query || '').toLowerCase().trim();
    return CLIENT_KNOWLEDGE_LIBRARY.filter(doc => {
      if (category && category !== 'all' && doc.category !== category) {
        return false;
      }
      if (!qLower) return true;

      const matchesTitle = doc.title.toLowerCase().includes(qLower);
      const matchesKeywords = doc.keywords.some(k => k.toLowerCase().includes(qLower) || qLower.includes(k.toLowerCase()));
      const langContent = typeof doc.content === 'object'
        ? (doc.content[language] || doc.content.en || '')
        : String(doc.content || '');
      const matchesContent = langContent.toLowerCase().includes(qLower);

      return matchesTitle || matchesKeywords || matchesContent;
    });
  }

  /**
   * Get all categories list with user-facing labels
   */
  static getCategories() {
    return [
      { id: 'all', name: 'All Categories' },
      { id: 'maternal', name: 'Maternal Healthcare & High-Risk' },
      { id: 'anc', name: 'Antenatal Care (ANC)' },
      { id: 'pnc', name: 'Postnatal Care (PNC)' },
      { id: 'child', name: 'Child Healthcare & IMNCI' },
      { id: 'child_nutrition', name: 'Child Nutrition & SAM/MAM' },
      { id: 'immunization', name: 'Immunization (NIS)' },
      { id: 'breastfeeding', name: 'Breastfeeding & Lactation' },
      { id: 'diabetes', name: 'Diabetes Awareness' },
      { id: 'hypertension', name: 'Hypertension Awareness' },
      { id: 'screening', name: 'NCD Population Screening' },
      { id: 'nutrition', name: 'Maternal & Adolescent Nutrition' },
      { id: 'hygiene', name: 'Hygiene & Sanitation (WASH)' },
      { id: 'communicable', name: 'Communicable Diseases (TB/Malaria/Dengue)' },
      { id: 'non_communicable', name: 'Non-Communicable Diseases (NPCDCS)' },
      { id: 'emergency', name: 'Emergency Red Flags (108 Triage)' },
      { id: 'referrals', name: 'Referral Procedures' },
      { id: 'chw_responsibilities', name: 'CHW Responsibilities (ASHA/ANM)' }
    ];
  }
}
