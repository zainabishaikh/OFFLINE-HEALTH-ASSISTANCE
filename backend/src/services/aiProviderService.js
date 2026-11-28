/**
 * OFFLINE HEALTH - HealthMate Online AI Provider Integration Service
 * Secure Server-Side Integration (Google Gemini / OpenAI / Ollama)
 * ZERO API Key Exposure to Browser or Frontend
 * Enforces Strict Healthcare System Prompt & Automatic Fallback to RAG
 */

import { ENV } from '../config/environment.js';

export class AIProviderService {
  /**
   * Check if online AI provider is configured and available
   */
  static isProviderConfigured() {
    if (ENV.AI_PROVIDER === 'gemini' && ENV.GEMINI_API_KEY) return true;
    if (ENV.AI_PROVIDER === 'openai' && ENV.OPENAI_API_KEY) return true;
    if (ENV.AI_PROVIDER === 'ollama') return true;
    return false;
  }

  /**
   * Generate Grounded Online Response
   */
  static async generateOnlineResponse({ query, contextPassages, language = 'en', activeModule = 'general', patientContext = null }) {
    if (!this.isProviderConfigured()) {
      return null; // Signals caller to use local extractive RAG
    }

    const systemPrompt = `You are "HealthMate AI", an authorized multilingual healthcare clinical assistant designed for Community Health Workers (ASHA, ANM), Medical Officers, and rural healthcare staff in India under the National Health Mission (NHM).

MANDATORY CLINICAL SAFETY RULES:
1. Ground your answers strictly on the approved healthcare guidelines provided in the context below. Do not hallucinate or invent clinical guidelines.
2. NEVER prescribe prescription medicines, antibiotics, or recommend specific drug dosages.
3. NEVER make definitive clinical diagnoses. Always clarify that physical examination by a Medical Officer at the Primary Health Centre (PHC) is required.
4. If symptoms indicate an acute emergency (chest pain, unconsciousness, severe postpartum bleeding, convulsions, snakebite, cyanosis), emphasize IMMEDIATE 108 emergency ambulance transport without delay.
5. Answer fluently, clearly, and empathetically in the requested language: ${language === 'kn' ? 'ಕನ್ನಡ (Kannada)' : language === 'hi' ? 'हिन्दी (Hindi)' : 'English'}.
6. Keep formatting neat and actionable using Markdown bullet points, clear headings, and bold highlights for critical danger signs.`;

    const contextText = contextPassages && contextPassages.length > 0
      ? contextPassages.map((p, idx) => `[Source ${idx + 1}: ${p.doc?.title || p.title} (${p.doc?.authority || p.authority})]\n${p.extractedText || p.content || ''}`).join('\n\n')
      : 'No specific local passages retrieved.';

    const patientContextText = patientContext
      ? `\n[SELECTED PATIENT SUMMARY (Authorized Fact Sheet)]:\nName: ${patientContext.name}, Age: ${patientContext.age}, Gender: ${patientContext.gender}\nVitals: BP ${patientContext.recentBp || 'N/A'}, Pulse ${patientContext.recentPulse || 'N/A'}\nActive Conditions: ${patientContext.conditions || 'None'}\n`
      : '';

    const userPrompt = `APPROVED HEALTHCARE GUIDELINE CONTEXT:\n${contextText}\n${patientContextText}\nACTIVE APPLICATION MODULE: ${activeModule}\nREQUESTED LANGUAGE: ${language}\n\nUSER QUESTION: "${query}"\n\nPlease provide a clear, supportive, and strictly grounded response following the clinical safety rules:`;

    try {
      if (ENV.AI_PROVIDER === 'gemini' && ENV.GEMINI_API_KEY) {
        return await this.callGemini(systemPrompt, userPrompt);
      } else if (ENV.AI_PROVIDER === 'openai' && ENV.OPENAI_API_KEY) {
        return await this.callOpenAI(systemPrompt, userPrompt);
      } else if (ENV.AI_PROVIDER === 'ollama') {
        return await this.callOllama(systemPrompt, userPrompt);
      }
    } catch (err) {
      console.warn('[AIProviderService] Online AI provider call failed, falling back to local RAG:', err.message);
      return null;
    }

    return null;
  }

  /**
   * Google Gemini API Call
   */
  static async callGemini(systemPrompt, userPrompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${ENV.GEMINI_API_KEY}`;
    const payload = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.2, // Low temperature for high factual fidelity
        maxOutputTokens: 1024
      }
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(ENV.AI_REQUEST_TIMEOUT_MS)
    });

    if (!res.ok) {
      throw new Error(`Gemini API error: HTTP ${res.status}`);
    }

    const data = await res.json();
    const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (candidate) return candidate;
    throw new Error('Empty response from Gemini API');
  }

  /**
   * OpenAI API Call
   */
  static async callOpenAI(systemPrompt, userPrompt) {
    const url = 'https://api.openai.com/v1/chat/completions';
    const payload = {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2,
      max_tokens: 1024
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ENV.OPENAI_API_KEY}`
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(ENV.AI_REQUEST_TIMEOUT_MS)
    });

    if (!res.ok) {
      throw new Error(`OpenAI API error: HTTP ${res.status}`);
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content;
    if (text) return text;
    throw new Error('Empty response from OpenAI API');
  }

  /**
   * Local Ollama Call
   */
  static async callOllama(systemPrompt, userPrompt) {
    const url = `${ENV.OLLAMA_BASE_URL}/api/generate`;
    const payload = {
      model: 'llama3:8b',
      prompt: `${systemPrompt}\n\n${userPrompt}`,
      stream: false
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(ENV.AI_REQUEST_TIMEOUT_MS)
    });

    if (!res.ok) {
      throw new Error(`Ollama API error: HTTP ${res.status}`);
    }

    const data = await res.json();
    return data.response;
  }
}
