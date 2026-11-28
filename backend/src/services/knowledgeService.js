/**
 * OFFLINE HEALTH - Approved Healthcare Knowledge Base
 * 17 Authoritative Healthcare Categories (National Health Mission / MoHFW / WHO / IMNCI / NPCDCS)
 * Full Multilingual Text: English, Kannada (ಕನ್ನಡ), Hindi (हिंदी)
 */

export const APPROVED_KNOWLEDGE_DOCUMENTS = [
  // 1. Maternal Healthcare
  {
    documentId: 'doc-maternal-001',
    title: 'Maternal Healthcare & High-Risk Pregnancy Identification',
    category: 'maternal',
    authority: 'Ministry of Health & Family Welfare (MoHFW) / NHM',
    source: 'National Health Mission Guidelines for Antenatal Care and Skilled Attendance at Birth',
    publicationDate: '2023-08-10',
    reviewDate: '2026-12-31',
    version: '4.2',
    approvalStatus: 'approved',
    emergency: true,
    keywords: [
      'maternal', 'pregnancy', 'pregnant', 'danger signs', 'preeclampsia', 'bleeding', 'swelling', 'high risk',
      'ಗರ್ಭಾವಸ್ಥೆ', 'ಗರ್ಭಿಣಿ', 'ಅಪಾಯಕಾರಿ ಲಕ್ಷಣ', 'ರಕ್ತಸ್ರಾವ', 'ಊತ', 'ಹೆರಿಗೆ',
      'गर्भावस्था', 'गर्भवती', 'खतरे के लक्षण', 'रक्तस्राव', 'सूजन', 'उच्च जोखिम'
    ],
    summary: 'Protocol for identifying maternal danger signs, severe hypertension, preeclampsia, and organizing emergency obstetric triage.',
    content: {
      en: `### Maternal Healthcare & High-Risk Pregnancy Protocol

1. **Four Key Antenatal Visits (ANC):**
   - ANC 1: Within 12 weeks of conception (Early registration).
   - ANC 2: 14 to 26 weeks (Screening, anomaly check, quickening).
   - ANC 3: 28 to 34 weeks (Pre-eclampsia & gestational diabetes monitoring).
   - ANC 4: 36 weeks to term (Fetal presentation & birth preparedness plan).

2. **Critical Danger Signs (Immediate Emergency Triage):**
   - **Severe headache with blurred vision / spots** (Imminent eclampsia).
   - **Blood pressure >= 140/90 mmHg** on two readings 4 hours apart.
   - **Vaginal bleeding** at any stage of pregnancy (Antepartum hemorrhage / placenta previa).
   - **Reduced or absent fetal movements** in the 3rd trimester (< 10 movements in 12 hours).
   - **Convulsions or loss of consciousness**.
   - **High fever with chills and foul-smelling vaginal discharge** (Severe puerperal/antenatal sepsis).

3. **Field Action for ASHA / ANM:**
   - Place patient in left lateral tilt position.
   - Do NOT administer oral liquids if convulsing or unconscious.
   - Arrange immediate transport via 108 Emergency Ambulance to the nearest First Referral Unit (FRU / CHC).`,
      kn: `### ತಾಯಂದಿರ ಆರೋಗ್ಯ ಮತ್ತು ಅಧಿಕ ಅಪಾಯದ ಗರ್ಭಾವಸ್ಥೆ ನಿರ್ವಹಣೆ

1. **ನಾಲ್ಕು ಮುಖ್ಯ ಪ್ರಸವಪೂರ್ವ ತಪಾಸಣೆಗಳು (ANC):**
   - ANC 1: ಗರ್ಭ ಧರಿಸಿದ 12 ವಾರಗಳ ಒಳಗೆ (ಆರಂಭಿಕ ನೋಂದಣಿ).
   - ANC 2: 14 ರಿಂದ 26 ವಾರಗಳಲ್ಲಿ.
   - ANC 3: 28 ರಿಂದ 34 ವಾರಗಳಲ್ಲಿ (ರಕ್ತದೊತ್ತಡ ಮತ್ತು ಮಧುಮೇಹ ತಪಾಸಣೆ).
   - ANC 4: 36 ವಾರಗಳಿಂದ ಹೆರಿಗೆಯವರೆಗೆ (ಮಗುವಿನ ಸ್ಥಾನ ಮತ್ತು ಹೆರಿಗೆ ಯೋಜನೆ).

2. **ಅಪಾಯಕಾರಿ ತುರ್ತು ಲಕ್ಷಣಗಳು:**
   - **ತೀವ್ರ ತಲೆನೋವು ಮತ್ತು ಕಣ್ಣು ಮಂಜಾಗುವುದು** (ಎಕ್ಲಾಂಪ್ಸಿಯಾ ಲಕ್ಷಣ).
   - **ರಕ್ತದೊತ್ತಡ >= 140/90 mmHg**.
   - **ಯೋನಿಯಿಂದ ರಕ್ತಸ್ರಾವ** (ಅತ್ಯಂತ ಅಪಾಯಕಾರಿ).
   - **ಮಗುವಿನ ಒದೆಯುವಿಕೆ / ಚಲನೆ ಕಡಿಮೆಯಾಗುವುದು**.
   - **ಫಿಟ್ಸ್ ಅಥವಾ ಪ್ರಜ್ಞೆ ತಪ್ಪುವುದು**.
   - **ತೀವ್ರ ಜ್ವರ ಮತ್ತು ದುರ್ವಾಸನೆಯ ಸ್ರಾವ**.

3. **ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯ ತುರ್ತು ಕರ್ತವ್ಯ:** ತಕ್ಷಣ ರೋಗಿಯನ್ನು ಎಡ ಮಗ್ಗುಲಿಗೆ ಮಲಗಿಸಿ, 108 ತುರ್ತು ಆಂಬ್ಯುಲೆನ್ಸ್ ಮೂಲಕ ಸಮುದಾಯ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ (CHC/FRU) ಕರೆದೊಯ್ಯಿರಿ.`,
      hi: `### मातृ स्वास्थ्य एवं उच्च जोखिम गर्भावस्था प्रोटोकॉल

1. **चार आवश्यक प्रसव पूर्व जांचें (ANC):**
   - ANC 1: 12 सप्ताह के भीतर (शीघ्र पंजीकरण).
   - ANC 2: 14 से 26 सप्ताह में.
   - ANC 3: 28 से 34 सप्ताह में (बीपी व शुगर जांच).
   - ANC 4: 36 सप्ताह से प्रसव तक.

2. **आपातकालीन खतरे के लक्षण:**
   - **तेज सिरदर्द और आंखों के आगे धुंधलापन** (एक्लेम्पसिया का खतरा).
   - **रक्तचाप >= 140/90 mmHg**.
   - **योनि से रक्तस्राव (ब्लीडिंग)**.
   - **गर्भ में शिशु की हलचल कम होना या बंद होना**.
   - **दौरे पड़ना (फिट्स) या बेहोशी**.
   - **तेज बुखार और बदबूदार स्राव**.

3. **आशा कार्यकर्ता का कर्तव्य:** तुरंत 108 एम्बुलेंस बुलाकर गर्भवती को निकटतम सामुदायिक स्वास्थ्य केंद्र (FRU/CHC) ले जाएं।`
    }
  },

  // 2. Antenatal Care (ANC)
  {
    documentId: 'doc-anc-002',
    title: 'Essential Antenatal Care & Micronutrient Supplementation',
    category: 'anc',
    authority: 'National Health Mission (NHM) / Ministry of Health & Family Welfare',
    source: 'Operational Guidelines for Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA)',
    publicationDate: '2023-09-01',
    reviewDate: '2026-12-31',
    version: '3.1',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'anc', 'antenatal', 'iron', 'ifa', 'folic acid', 'calcium', 'tetanus', 'td', 'nutrition', 'weight gain',
      'ಪ್ರಸವಪೂರ್ವ', 'ಕಬ್ಬಿಣದ ಮಾತ್ರೆ', 'ಫೋಲಿಕ್ ಆಸಿಡ್', 'ಕ್ಯಾಲ್ಸಿಯಂ', 'ಟಿಡಿ ಲಸಿಕೆ',
      'प्रसव पूर्व देखभाल', 'आयरन', 'आईएफए', 'फोलिक एसिड', 'कैल्शियम', 'टीडी टीका'
    ],
    summary: 'Guidelines on mandatory ANC screening, IFA and Calcium supplementation, Td vaccination, and optimal maternal weight gain.',
    content: {
      en: `### Essential Antenatal Care (ANC) Guidelines

1. **Micronutrient Supplementation Protocol:**
   - **Folic Acid (400 mcg daily):** Start immediately in the 1st trimester to prevent neural tube defects.
   - **Iron & Folic Acid (IFA - 100 mg elemental iron + 500 mcg folic acid):** 1 tablet daily starting from the 14th week (2nd trimester) for at least 180 days during pregnancy and 180 days postpartum.
   - **Calcium (500 mg elemental calcium + 250 IU Vit D3):** 2 tablets daily (1000 mg/day) starting from 14 weeks onwards.
   - *Caution:* Never take Calcium and IFA tablets together; take Calcium after morning breakfast and IFA after dinner to avoid absorption interference.

2. **Td Vaccination Schedule:**
   - Td 1: Early in pregnancy as soon as detected.
   - Td 2: 4 weeks after Td 1.
   - Td Booster: If pregnancy occurs within 3 years of receiving 2 Td doses in a previous pregnancy.

3. **Standard Weight Gain:**
   - Normal BMI women should gain 10 to 12 kg during a full-term singleton pregnancy. Minimum 1 kg per month in the 2nd and 3rd trimesters.`,
      kn: `### ಪ್ರಸವಪೂರ್ವ ಆರೈಕೆ (ANC) ಮತ್ತು ಪೋಷಕಾಂಶಗಳ ಮಾರ್ಗಸೂಚಿ

1. **ಪೋಷಕಾಂಶಗಳ ಪೂರೈಕೆ:**
   - **ಫೋಲಿಕ್ ಆಸಿಡ್:** ಮೊದಲ 3 ತಿಂಗಳುಗಳಲ್ಲಿ ದಿನಕ್ಕೆ 1 ಮಾತ್ರೆ (ನರವ್ಯೂಹದ ನ್ಯೂನತೆ ತಡೆಯಲು).
   - **ಕಬ್ಬಿಣದ ಅಂಶದ ಮಾತ್ರೆ (IFA):** 14ನೇ ವಾರದಿಂದ ದಿನಕ್ಕೆ 1 ಮಾತ್ರೆ (ಕನಿಷ್ಠ 180 ದಿನಗಳು ಗರ್ಭಾವಸ್ಥೆಯಲ್ಲಿ ಮತ್ತು 180 ದಿನಗಳು ಹೆರಿಗೆ ನಂತರ).
   - **ಕ್ಯಾಲ್ಸಿಯಂ:** 14ನೇ ವಾರದಿಂದ ದಿನಕ್ಕೆ 2 ಮಾತ್ರೆಗಳು (ಬೆಳಿಗ್ಗೆ ಉಪಹಾರದ ನಂತರ 1 ಮತ್ತು ಮಧ್ಯಾಹ್ನ 1).
   - *ಎಚ್ಚರಿಕೆ:* ಕ್ಯಾಲ್ಸಿಯಂ ಮತ್ತು ಕಬ್ಬಿಣದ ಮಾತ್ರೆಗಳನ್ನು ಒಟ್ಟಿಗೆ ಸೇವಿಸಬಾರದು!

2. **ಟಿಡಿ (Td) ಲಸಿಕೆ ವೇಳಾಪಟ್ಟಿ:**
   - Td 1: ಗರ್ಭಾವಸ್ಥೆಯ ಆರಂಭದಲ್ಲಿ.
   - Td 2: Td 1 ಪಡೆದ 4 ವಾರಗಳ ನಂತರ.
   - ಬೂಸ್ಟರ್ ಡೋಸ್: ಹಿಂದಿನ 3 ವರ್ಷಗಳಲ್ಲಿ 2 ಡೋಸ್ ಪಡೆದಿದ್ದರೆ ಕೇವಲ 1 ಬೂಸ್ಟರ್ ಡೋಸ್ ಸಾಕು.`,
      hi: `### प्रसव पूर्व देखभाल (ANC) एवं सूक्ष्म पोषक तत्व पूरकता

1. **पोषक तत्व सप्लीमेंट:**
   - **फोलिक एसिड:** पहले 3 महीनों में प्रतिदिन 1 गोली.
   - **आईएफए (आयरन की लाल गोली):** 14वें सप्ताह से रोजाना 1 गोली (कम से कम 180 दिन गर्भावस्था और 180 दिन प्रसव पश्चात).
   - **कैल्शियम:** 14वें सप्ताह से रोजाना 2 गोलियां (सुबह और दोपहर के भोजन के बाद).
   - *सावधानी:* आयरन और कैल्शियम की गोली कभी भी एक साथ न लें!

2. **टीडी (Td) टीकाकरण:**
   - Td 1: गर्भावस्था का पता चलते ही.
   - Td 2: Td 1 के 4 सप्ताह बाद.
   - Td बूस्टर: यदि पिछले 3 वर्षों में दो टीके लगे हों तो केवल एक बूस्टर टीका.`
    }
  },

  // 3. Postnatal Care (PNC)
  {
    documentId: 'doc-pnc-003',
    title: 'Postnatal Care (PNC) Protocol for Mother & Newborn',
    category: 'pnc',
    authority: 'National Health Mission (NHM) / WHO',
    source: 'Home Based Newborn Care (HBNC) Operational Guidelines - MoHFW',
    publicationDate: '2023-11-15',
    reviewDate: '2026-12-31',
    version: '3.0',
    approvalStatus: 'approved',
    emergency: true,
    keywords: [
      'pnc', 'postnatal', 'newborn', 'hbnc', 'lochia', 'cord care', 'breastfeeding', 'postpartum hemorrhage', 'pph',
      'ಹೆರಿಗೆ ನಂತರದ ಆರೈಕೆ', 'ನವಜಾತ ಶಿಶು', 'ರಕ್ತಸ್ರಾವ', 'ಹೊಕ್ಕಳು ಬಳ್ಳಿ',
      'प्रसवोत्तर देखभाल', 'नवजात शिशु', 'पीएनसी', 'एचबीएनसी', 'रक्तस्राव', 'नाल की देखभाल'
    ],
    summary: 'Schedule of Home-Based Newborn Care (HBNC) visits, post-partum hemorrhage identification, and newborn cord care.',
    content: {
      en: `### Postnatal Care (PNC) & Home Based Newborn Care Protocol

1. **Mandatory PNC Home Visits Schedule (ASHA):**
   - **Institutional Deliveries (6 visits):** Days 3, 7, 14, 21, 28, and 42.
   - **Home Deliveries (7 visits):** Day 1 (within 24 hours), Days 3, 7, 14, 21, 28, and 42.

2. **Maternal Postnatal Danger Signs:**
   - **Severe postpartum bleeding (PPH):** Soaking more than 2 pads per hour or passing large blood clots.
   - **High fever with foul-smelling lochia / vaginal discharge.**
   - **Severe pain in calves or unilateral leg swelling** (Deep vein thrombosis).
   - **Extreme sadness, rejection of infant, or hallucinations** (Postpartum psychosis).

3. **Newborn Cord & Skin Care:**
   - Keep the umbilical stump **clean and dry**. Do NOT apply cow dung, ash, oil, or turmeric.
   - Delay first bath until **48 hours** after birth to prevent hypothermia; wrap newborn in skin-to-skin contact (Kangaroo Mother Care) if low birth weight (< 2500 g).`,
      kn: `### ಹೆರಿಗೆ ನಂತರದ ತಾಯಿ ಮತ್ತು ನವಜಾತ ಶಿಶುವಿನ ಆರೈಕೆ (PNC/HBNC)

1. **ಆಶಾ ಗೃಹ ಭೇಟಿಗಳ ವೇಳಾಪಟ್ಟಿ:**
   - **ಆಸ್ಪತ್ರೆ ಹೆರಿಗೆ (6 ಭೇಟಿಗಳು):** 3, 7, 14, 21, 28 ಮತ್ತು 42ನೇ ದಿನ.
   - **ಮನೆ ಹೆರಿಗೆ (7 ಭೇಟಿಗಳು):** 1ನೇ ದಿನ (24 ಗಂಟೆಯೊಳಗೆ), 3, 7, 14, 21, 28 ಮತ್ತು 42ನೇ ದಿನ.

2. **ತಾಯಿಯ ಅಪಾಯಕಾರಿ ಲಕ್ಷಣಗಳು:**
   - **ತೀವ್ರ ರಕ್ತಸ್ರಾವ (PPH):** ಗಂಟೆಗೆ 2 ಕ್ಕೂ ಹೆಚ್ಚು ಪ್ಯಾಡ್‌ಗಳು ನೆನೆಯುವುದು.
   - **ದುರ್ವಾಸನೆಯ ಯೋನಿ ಸ್ರಾವ ಮತ್ತು ಅಧಿಕ ಜ್ವರ.**
   - **ಮಗುವನ್ನು ಉಪೇಕ್ಷಿಸುವುದು ಅಥವಾ ಅತಿಯಾದ ಖಿನ್ನತೆ.**

3. **ನವಜಾತ ಶಿಶುವಿನ ಹೊಕ್ಕಳು ಬಳ್ಳಿಯ ಆರೈಕೆ:**
   - ಹೊಕ್ಕಳು ಬಳ್ಳಿಯನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಒಣಗಿಸಿ ಮತ್ತು ಸ್ವಚ್ಛವಾಗಿಡಿ. ಯಾವುದೇ ಎಣ್ಣೆ, ಬೂದಿ ಅಥವಾ ಅರಿಶಿನ ಹಚ್ಚಬೇಡಿ.
   - ಮಗುವಿಗೆ ಜನನದ 48 ಗಂಟೆಗಳವರೆಗೆ ಸ್ನಾನ ಮಾಡಿಸಬೇಡಿ (ತಂಪು ತಡೆಯಲು).`,
      hi: `### प्रसवोत्तर देखभाल (PNC) एवं नवजात शिशु की गृह आधारित देखभाल (HBNC)

1. **आशा कार्यकर्ता की गृह भेंट अनुसूची:**
   - **संस्थागत प्रसव (6 विजिट):** 3, 7, 14, 21, 28 और 42वें दिन.
   - **गृह प्रसव (7 विजिट):** पहला दिन (24 घंटे में), 3, 7, 14, 21, 28 और 42वें दिन.

2. **माता में खतरे के लक्षण:**
   - **अत्यधिक रक्तस्राव (PPH):** एक घंटे में दो से अधिक पैड भीगना.
   - **बदबूदार स्राव और तेज बुखार.**
   - **स्तन में तेज दर्द, गांठ या लालिमा.**

3. **नवजात शिशु की नाल की देखभाल:**
   - गर्भनाल को सूखा और साफ रखें। उस पर तेल, भभूत, गोबर या हल्दी बिल्कुल न लगाएं.
   - जन्म के 48 घंटे तक शिशु को नहलाएं नहीं ताकि हाइपोथर्मिया से बचाव हो सके.`
    }
  },

  // 4. Child Healthcare (IMNCI)
  {
    documentId: 'doc-child-004',
    title: 'Integrated Management of Neonatal & Childhood Illness (IMNCI)',
    category: 'child',
    authority: 'Integrated Management of Neonatal & Childhood Illness (IMNCI) / WHO / UNICEF',
    source: 'National IMNCI Clinical Guidelines - Ministry of Health and Family Welfare',
    publicationDate: '2023-10-05',
    reviewDate: '2026-12-31',
    version: '4.0',
    approvalStatus: 'approved',
    emergency: true,
    keywords: [
      'child', 'infant', 'imnci', 'danger signs', 'pneumonia', 'fast breathing', 'chest indrawing', 'lethargy', 'vomiting',
      'ಮಕ್ಕಳ ಆರೈಕೆ', 'ಶಿಶು', 'ನ್ಯುಮೋನಿಯಾ', 'ಉಸಿರಾಟದ ತೊಂದರೆ', 'ಎದೆ ಒಳಸೆಳೆಯುವುದು',
      'बाल स्वास्थ्य', 'शिशु रोग', 'निमोनिया', 'तेज सांस', 'छाती धंसना', 'आईएमएनसीआई'
    ],
    summary: 'Clinical triage for children under 5 years: General danger signs, fast breathing thresholds for pneumonia, and emergency referral.',
    content: {
      en: `### Child Healthcare & IMNCI Clinical Protocol

1. **General Danger Signs in Children (0-59 months) - EMERGENCY REFERRAL:**
   - **Inability to drink or breastfeed.**
   - **Vomiting everything.**
   - **Convulsions / seizures** during current illness.
   - **Abnormally sleepy, lethargic, or unconscious.**

2. **Pneumonia Assessment - Fast Breathing Cut-offs:**
   - Count breaths for a **full 60 seconds** when child is calm.
   - **Age < 2 months:** >= 60 breaths/minute = Fast breathing.
   - **Age 2 to 11 months:** >= 50 breaths/minute = Fast breathing.
   - **Age 12 to 59 months:** >= 40 breaths/minute = Fast breathing.
   - **Severe Pneumonia Alert:** Fast breathing accompanied by **lower chest wall indrawing** or **stridor while calm** requires immediate hospitalization.

3. **Dehydration in Diarrhea:**
   - *Some Dehydration:* Restless, irritable, sunken eyes, drinks eagerly. Give ORS (75 ml/kg over 4 hours).
   - *Severe Dehydration:* Lethargic/unconscious, skin pinch goes back very slowly (> 2 seconds). Urgent IV Ringer Lactate referral.`,
      kn: `### ಮಕ್ಕಳ ಆರೋಗ್ಯ ಮತ್ತು IMNCI ಮಾರ್ಗಸೂಚಿಗಳು

1. **ಮಕ್ಕಳಲ್ಲಿ 4 ಪ್ರಮುಖ ಅಪಾಯಕಾರಿ ಲಕ್ಷಣಗಳು (ತಕ್ಷಣ ತುರ್ತು ಆಸ್ಪತ್ರೆಗೆ ಕಳುಹಿಸಿ):**
   - **ಹಾಲು ಕುಡಿಯಲು ಅಥವಾ ಆಹಾರ ತಿನ್ನಲು ಸಾಧ್ಯವಾಗದಿರುವುದು.**
   - **ಸೇವಿಸಿದ ಎಲ್ಲವನ್ನೂ ವಾಂತಿ ಮಾಡುವುದು.**
   - **ಫಿಟ್ಸ್ ಅಥವಾ ಮೂರ್ಛೆ ರೋಗ ಬರುವುದು.**
   - **ಅತಿಯಾದ ಜಡತೆ, ಅರೆಪ್ರಜ್ಞಾವಸ್ಥೆ ಅಥವಾ ಪ್ರಜ್ಞಾಹೀನತೆ.**

2. **ನ್ಯುಮೋನಿಯಾ ತಪಾಸಣೆ - ವೇಗದ ಉಸಿರಾಟದ ಮಾನದಂಡ:**
   - ಮಗು ಶಾಂತವಾಗಿರುವಾಗ ಪೂರ್ಣ 1 ನಿಮಿಷ ಉಸಿರಾಟದ ಸಂಖ್ಯೆಯನ್ನು ಎಣಿಸಿ.
   - **2 ತಿಂಗಳಿಗಿಂತ ಕಡಿಮೆ:** ನಿಮಿಷಕ್ಕೆ 60 ಅಥವಾ ಹೆಚ್ಚು ಬಾರಿ.
   - **2 ರಿಂದ 11 ತಿಂಗಳು:** ನಿಮಿಷಕ್ಕೆ 50 ಅಥವಾ ಹೆಚ್ಚು ಬಾರಿ.
   - **1 ರಿಂದ 5 ವರ್ಷ:** ನಿಮಿಷಕ್ಕೆ 40 ಅಥವಾ ಹೆಚ್ಚು ಬಾರಿ.
   - **ಎದೆ ಒಳಸೆಳೆಯುವುದು (Chest Indrawing):** ತಕ್ಷಣ ತುರ್ತು ಆಸ್ಪತ್ರೆಗೆ ದಾಖಲಿಸಿ.`,
      hi: `### बाल स्वास्थ्य एवं आईएमएनसीआई (IMNCI) प्रोटोकॉल

1. **बच्चों में 4 गंभीर खतरे के लक्षण (तत्काल अस्पताल रेफरल):**
   - **स्तनपान या कुछ भी पीने में असमर्थ होना.**
   - **जो कुछ भी खाता/पीता है, सब उल्टी कर देना.**
   - **दौरे पड़ना (झटके आना).**
   - **अत्यधिक सुस्ती, बेहोशी या जगाने पर न जागना.**

2. **निमोनिया की पहचान - तेज सांस की दर (प्रति मिनट):**
   - शांत स्थिति में पूरे 60 सेकंड सांस गिनें।
   - **2 महीने से कम:** 60 या अधिक सांस/मिनट.
   - **2 से 11 महीने:** 50 या अधिक सांस/मिनट.
   - **12 से 59 महीने:** 40 या अधिक सांस/मिनट.
   - **गंभीर निमोनिया:** तेज सांस के साथ **छाती का अंदर धंसना** होने पर तुरंत रेफर करें.`
    }
  },

  // 5. Child Nutrition (IYCF & SAM/MAM)
  {
    documentId: 'doc-nutrition-child-005',
    title: 'Infant and Young Child Feeding (IYCF) & Malnutrition Management',
    category: 'child_nutrition',
    authority: 'POSHAN Abhiyaan / MoHFW / National Health Mission',
    source: 'National Guidelines on Infant and Young Child Feeding - Government of India',
    publicationDate: '2023-07-20',
    reviewDate: '2026-12-31',
    version: '3.3',
    approvalStatus: 'approved',
    emergency: true,
    keywords: [
      'child nutrition', 'iycf', 'sam', 'mam', 'muac', 'wasting', 'stunting', 'poshan', 'complementary feeding',
      'ಮಕ್ಕಳ ಪೋಷಣೆ', 'ಅಪೌಷ್ಟಿಕತೆ', 'ತೂಕ', 'ಪೂರಕ ಆಹಾರ',
      'बाल पोषण', 'कुपोषण', 'सैम', 'मैम', 'पूरक आहार', 'पोषण अभियान'
    ],
    summary: 'Infant complementary feeding schedule, Mid-Upper Arm Circumference (MUAC) thresholds, and Severe Acute Malnutrition (SAM) management.',
    content: {
      en: `### Infant & Young Child Feeding (IYCF) & Severe Malnutrition Guidelines

1. **Feeding Stages:**
   - **0 to 6 months:** Exclusive breastfeeding ONLY. No water, ghutti, honey, or animal milk.
   - **At 6 months:** Initiate hygienic, nutrient-dense complementary feeding alongside continued breastfeeding up to 2 years.
   - **6 to 8 months:** 2 to 3 meals daily (mashed khichdi, dalia, boiled mashed potato, banana).
   - **9 to 11 months:** 3 to 4 meals daily plus 1 nutritious snack.
   - **12 to 23 months:** 3 to 4 family meals plus 2 healthy snacks.

2. **Malnutrition Screening (MUAC Tape for 6-59 months):**
   - **Green (>= 12.5 cm):** Normal nutritional status.
   - **Yellow (11.5 cm to 12.4 cm):** Moderate Acute Malnutrition (MAM). Community-based dietary counseling.
   - **Red (< 11.5 cm) OR Bilateral Pitting Edema:** Severe Acute Malnutrition (SAM).
   - *Action for SAM:* If SAM with medical complications (loss of appetite, fever, hypothermia), immediately refer to Nutritional Rehabilitation Centre (NRC).`,
      kn: `### ಶಿಶು ಪೋಷಣೆ (IYCF) ಮತ್ತು ತೀವ್ರ ಅಪೌಷ್ಟಿಕತೆ (SAM/MAM) ನಿರ್ವಹಣೆ

1. **ಆಹಾರ ಹಂತಗಳು:**
   - **0 ರಿಂದ 6 ತಿಂಗಳು:** ಕೇವಲ ಎದೆಹಾಲು ಮಾತ್ರ! ನೀರು, ಜೇನುತುಪ್ಪ ಅಥವಾ ಪ್ರಾಣಿಗಳ ಹಾಲು ನೀಡಬಾರದು.
   - **6 ತಿಂಗಳು ತುಂಬಿದಾಗ:** ಎದೆಹಾಲಿನ ಜೊತೆಗೆ ಪೌಷ್ಟಿಕ ಪೂರಕ ಆಹಾರ (ಮೃದುವಾದ ಕಿಚಡಿ, ಬೇಯಿಸಿದ ಆಲೂಗಡ್ಡೆ, ಹಿಸುಕಿದ ಬಾಳೆಹಣ್ಣು) ಆರಂಭಿಸಿ.

2. **ತೋಳಿನ ಸುತ್ತಳತೆ ತಪಾಸಣೆ (MUAC ಟೇಪ್):**
   - **ಹಸಿರು (>= 12.5 cm):** ಸಾಮಾನ್ಯ ಪೋಷಣೆ.
   - **ಹಳದಿ (11.5 ರಿಂದ 12.4 cm):** ಸಾಧಾರಣ ಅಪೌಷ್ಟಿಕತೆ (MAM).
   - **ಕೆಂಪು (< 11.5 cm) ಅಥವಾ ಎರಡೂ ಕಾಲುಗಳಲ್ಲಿ ಊತ:** ತೀವ್ರ ಅಪೌಷ್ಟಿಕತೆ (SAM).
   - *ಕ್ರಮ:* ಮಗುವಿಗೆ ತಕ್ಷಣ ಪೌಷ್ಟಿಕಾಂಶ ಪುನರ್ವಸತಿ ಕೇಂದ್ರಕ್ಕೆ (NRC) ಶಿಫಾರಸು ಮಾಡಿ.`,
      hi: `### शिशु एवं बाल पोषण (IYCF) और गंभीर कुपोषण (SAM) प्रबंधन

1. **आहार के चरण:**
   - **0 से 6 माह:** केवल और केवल मां का दूध! पानी, घुट्टी या शहद बिल्कुल न दें.
   - **6 माह पूरे होने पर:** मां के दूध के साथ गाढ़ा, पौष्टिक ऊपरी आहार (मसली हुई खिचड़ी, दलिया, केला) शुरू करें.

2. **कुपोषण की जांच (MUAC टेप 6 से 59 माह):**
   - **हरा (>= 12.5 सेमी):** सामान्य पोषण स्तर.
   - **पीला (11.5 से 12.4 सेमी):** मध्यम तीव्र कुपोषण (MAM).
   - **लाल (< 11.5 सेमी) अथवा दोनों पैरों में सूजन:** अति तीव्र कुपोषण (SAM).
   - *उपचार:* गंभीर कुपोषित बच्चे को तत्काल पोषण पुनर्वास केंद्र (NRC) रेफर करें.`
    }
  },

  // 6. Immunization Awareness (NIS)
  {
    documentId: 'doc-immunization-006',
    title: 'National Immunization Schedule (NIS) & Vaccine Cold Chain',
    category: 'immunization',
    authority: 'Universal Immunization Programme (UIP) / MoHFW',
    source: 'National Immunization Schedule of India - MoHFW',
    publicationDate: '2023-06-01',
    reviewDate: '2026-12-31',
    version: '5.0',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'immunization', 'vaccine', 'nis', 'uip', 'bcg', 'opv', 'pentavalent', 'rotavirus', 'mr', 'dpt', 'pcv',
      'ಲಸಿಕೆ', 'ರೋಗನಿರೋಧಕ', 'ಬಿಸಿಜಿ', 'ಪೆಂಟಾವಲೆಂಟ್', 'ಎಂಆರ್',
      'टीकाकरण', 'वैक्सीन', 'बीसीजी', 'पोलियो', 'पेंटावेलेंट', 'खसरा', 'एमआर टीका'
    ],
    summary: 'Complete Universal Immunization Programme schedule from birth to 16 years, including Pentavalent, Rotavirus, and MR vaccines.',
    content: {
      en: `### National Immunization Schedule (NIS) Guidelines

1. **At Birth (Within 24 hours):**
   - BCG (0.1 ml intradermal in left arm).
   - Hepatitis B Birth Dose (0.5 ml IM in anterolateral thigh within 24 hours).
   - Oral Polio Vaccine (OPV 0 - 2 drops).

2. **At 6, 10, and 14 Weeks:**
   - OPV 1, 2, 3 (2 drops oral).
   - Pentavalent 1, 2, 3 (Diphtheria, Pertussis, Tetanus, Hep B, Hib - 0.5 ml IM).
   - Rotavirus Vaccine (RVV 1, 2, 3 - 5 drops or 2.5 ml oral).
   - Fractional Inactivated Polio Vaccine (fIPV 1 at 6 wks, fIPV 2 at 14 wks - 0.1 ml ID right upper arm).
   - Pneumococcal Conjugate Vaccine (PCV 1 at 6 wks, PCV 2 at 14 wks - 0.5 ml IM).

3. **At 9 to 12 Months:**
   - Measles-Rubella 1 (MR 1 - 0.5 ml subcutaneous right upper arm).
   - PCV Booster (0.5 ml IM).
   - Japanese Encephalitis 1 (JE 1 - in endemic districts).
   - Vitamin A 1st Dose (100,000 IU oral).

4. **At 16 to 24 Months:**
   - MR 2, DPT Booster 1, OPV Booster, JE 2.
   - Vitamin A 2nd Dose (200,000 IU). Subsequent doses every 6 months until age 5.

5. **At 5 to 6 Years & Beyond:**
   - DPT Booster 2 (5-6 yrs).
   - Td at 10 years and 16 years.`,
      kn: `### ರಾಷ್ಟ್ರೀಯ ಲಸಿಕಾ ವೇಳಾಪಟ್ಟಿ (NIS)

1. **ಜನನದ ಸಮಯದಲ್ಲಿ:**
   - ಬಿಸಿಜಿ (BCG - ಎಡ ಭುಜಕ್ಕೆ).
   - ಹೆಪಟೈಟಿಸ್ ಬಿ (ಜನನದ 24 ಗಂಟೆಯೊಳಗೆ).
   - ಪೋಲಿಯೋ ಹನಿ (OPV 0 ಡೋಸ್).

2. **6, 10 ಮತ್ತು 14 ವಾರಗಳಲ್ಲಿ:**
   - ಪೆಂಟಾವಲೆಂಟ್ 1, 2, 3 (5 ಮಾರಣಾಂತಿಕ ರೋಗಗಳ ತಡೆಗೆ).
   - ರೋಟಾವೈರಸ್ ಹನಿಗಳು (ತೀವ್ರ ಭೇದಿ ತಡೆಗೆ).
   - ಪೋಲಿಯೋ ಹನಿಗಳು ಮತ್ತು fIPV.
   - ಪಿಸಿವಿ (PCV - ನ್ಯುಮೋನಿಯಾ ತಡೆಗೆ).

3. **9 ರಿಂದ 12 ತಿಂಗಳಲ್ಲಿ:**
   - ಎಂಆರ್ 1 (ದಡಾರ ಮತ್ತು ರುಬೆಲ್ಲಾ ಲಸಿಕೆ).
   - ಪಿಸಿವಿ ಬೂಸ್ಟರ್.
   - ವಿಟಮಿನ್ ಎ (1 ಲಕ್ಷ ಐಯು).

4. **16 ರಿಂದ 24 ತಿಂಗಳಲ್ಲಿ:**
   - ಎಂಆರ್ 2, ಡಿಪಿಟಿ ಬೂಸ್ಟರ್ 1, ಪೋಲಿಯೋ ಬೂಸ್ಟರ್.`,
      hi: `### राष्ट्रीय टीकाकरण सारणी (NIS)

1. **जन्म के समय:**
   - बीसीजी (BCG - बाएं हाथ में).
   - हेपेटाइटिस बी जन्म खुराक (24 घंटे के भीतर).
   - ओपीवी शून्य खुराक (OPV 0 - 2 बूंद).

2. **6, 10 और 14 सप्ताह में:**
   - पेंटावेलेंट 1, 2, 3 (5 बीमारियों से सुरक्षा).
   - रोटावायरस वैक्सीन (दस्त से बचाव).
   - ओपीवी एवं एफआईपीवी (fIPV).
   - पीसीवी (निमोनिया से बचाव).

3. **9 से 12 माह में:**
   - एमआर 1 (खसरा-रूबेला पहला टीका).
   - पीसीवी बूस्टर.
   - विटामिन ए की पहली खुराक (1 लाख आईयू).

4. **16 से 24 माह में:**
   - एमआर 2, डीपीटी बूस्टर 1, ओपीवी बूस्टर.`
    }
  },

  // 7. Breastfeeding
  {
    documentId: 'doc-breastfeeding-007',
    title: 'Early Initiation & Exclusive Breastfeeding (EBF) Protocols',
    category: 'breastfeeding',
    authority: 'WHO / UNICEF / Ministry of Women and Child Development',
    source: 'National Guidelines for Infant Feeding - Government of India',
    publicationDate: '2023-08-15',
    reviewDate: '2026-12-31',
    version: '2.5',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'breastfeeding', 'colostrum', 'exclusive', 'latch', 'nipple', 'mastitis', 'milk supply',
      'ಎದೆಹಾಲು', 'ಕೊಲೊಸ್ಟ್ರಮ್', 'ಗಿಣ್ಣದ ಹಾಲು', 'ಸ್ತನ್ಯಪಾನ',
      'स्तनपान', 'खीस', 'कोलोस्ट्रम', 'दूध पिलाना', 'स्तनपान तकनीक'
    ],
    summary: 'Colostrum feeding benefits, effective latching techniques, mastitis identification, and exclusive breastfeeding support.',
    content: {
      en: `### Breastfeeding Promotion and Clinical Support

1. **Golden First Hour:**
   - Initiate breastfeeding within **1 hour of normal delivery** and within **4 hours of caesarean delivery**.
   - **Colostrum:** The thick yellowish early milk is rich in secretory IgA antibodies and maternal leukocytes. Never discard colostrum!

2. **Exclusive Breastfeeding (EBF) for 6 Months:**
   - Provide breast milk exclusively for the first 180 days. Even in hot summer months, breast milk is > 88% water and fully quenches infant thirst.

3. **Effective Latching Signs (The 4 Key Principles):**
   - Chin touches the breast.
   - Mouth is wide open.
   - Lower lip is curled outwards.
   - More of the dark areola is visible above the upper lip than below.

4. **Managing Engorgement and Mastitis:**
   - Engorgement: Warm compress before feeds, frequent feeding, and hand expression.
   - Mastitis: Localized heat, redness, severe breast pain with fever. Needs oral antibiotics; continue breastfeeding from the unaffected side and express from affected side.`,
      kn: `### ಸ್ತನ್ಯಪಾನ ಪ್ರೋತ್ಸಾಹ ಮತ್ತು ವೈದ್ಯಕೀಯ ಮಾರ್ಗದರ್ಶನ

1. **ಮೊದಲ ಸುವರ್ಣ ಗಂಟೆ:**
   - ಹೆರಿಗೆಯಾದ 1 ಗಂಟೆಯೊಳಗೆ ಮಗುವಿಗೆ ಮೊಲೆಹಾಲು ಕುಡಿಸಬೇಕು.
   - **ಗಿಣ್ಣದ ಹಾಲು (Colostrum):** ಮೊದಲ ದಿನದ ಹಳದಿ ಬಣ್ಣದ ಗಿಣ್ಣದ ಹಾಲಿನಲ್ಲಿ ಅಪಾರ ರೋಗನಿರೋಧಕ ಶಕ್ತಿ ಇರುತ್ತದೆ. ಇದನ್ನು ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ಚೆಲ್ಲಬಾರದು!

2. **6 ತಿಂಗಳವರೆಗೆ ಕೇವಲ ಎದೆಹಾಲು:**
   - ಮೊದಲ 6 ತಿಂಗಳು ನೀರು ಸಹ ನೀಡದೆ ಕೇವಲ ತಾಯಿಯ ಹಾಲನ್ನು ಮಾತ್ರ ನೀಡಬೇಕು.

3. **ಹಾಲುಣಿಸುವ ಸರಿಯಾದ ವಿಧಾನ:**
   - ಮಗುವಿನ ಗಲ್ಲವು ತಾಯಿಯ ಸ್ತನಕ್ಕೆ ತಾಗುತ್ತಿರಬೇಕು.
   - ಮಗುವಿನ ಬಾಯಿ ಅಗಲವಾಗಿ ತೆರೆದಿರಬೇಕು.
   - ಕೆಳತುಟಿ ಹೊರಮುಖವಾಗಿ ತಿರುಗಿರಬೇಕು.`,
      hi: `### स्तनपान संवर्धन एवं तकनीकी मार्गदर्शन

1. **पहला सुनहरा घंटा:**
   - सामान्य प्रसव के 1 घंटे के भीतर और सिजेरियन में 4 घंटे के भीतर स्तनपान अवश्य शुरू कराएं.
   - **कोलोस्ट्रम (पहला गाढ़ा पीला दूध):** यह बच्चे का पहला प्राकृतिक टीका है। इसे कभी न फेंकें!

2. **6 माह तक केवल स्तनपान:**
   - पहले 6 माह तक बच्चे को पानी की एक बूंद भी न दें, केवल मां का दूध ही दें.

3. **स्तनपान का सही तरीका (सही पकड़):**
   - बच्चे की ठुड्डी स्तन को छू रही हो.
   - बच्चे का मुंह पूरा खुला हो.
   - निचला होंठ बाहर की तरफ मुड़ा हो.`
    }
  },

  // 8. Diabetes Awareness
  {
    documentId: 'doc-diabetes-008',
    title: 'Diabetes Mellitus Screening, Symptoms & Community Management',
    category: 'diabetes',
    authority: 'NPCDCS / Ministry of Health and Family Welfare',
    source: 'National Programme for Prevention & Control of Cancer, Diabetes, Cardiovascular Diseases and Stroke',
    publicationDate: '2023-09-12',
    reviewDate: '2026-12-31',
    version: '3.1',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'diabetes', 'blood glucose', 'sugar', 'hba1c', 'hypoglycemia', 'hyperglycemia', 'metformin', 'insulin',
      'ಮಧುಮೇಹ', 'ಸಕ್ಕರೆ ಕಾಯಿಲೆ', 'ಬ್ಲಡ್ ಶುಗರ್',
      'मधुमेह', 'डायबिटीज', 'शुगर', 'रक्त शर्करा', 'हाइपोग्लाइसीमिया'
    ],
    summary: 'Clinical thresholds for Fasting and Random Blood Glucose, IDRS risk scoring, hypoglycemia triage, and lifestyle interventions.',
    content: {
      en: `### Diabetes Mellitus Screening & Surveillance Protocol

1. **Diagnostic Thresholds (Capillary Blood Glucose):**
   - **Normal Fasting:** 70 to 99 mg/dL.
   - **Pre-diabetes Fasting:** 100 to 125 mg/dL.
   - **Diabetes Fasting (FPG):** >= 126 mg/dL.
   - **Random Blood Glucose (RBG):** >= 200 mg/dL with classic symptoms (polyuria, polydipsia, unexplained weight loss).

2. **Hypoglycemia Emergency (Blood Sugar < 70 mg/dL):**
   - Symptoms: Sweating, tremors, palpitations, confusion, drowsiness.
   - **Rule of 15:** Give 15 grams of fast-acting glucose (3 teaspoons of sugar, jaggery, or half a cup of fruit juice). Re-check in 15 minutes. If unconscious, do NOT force liquids; refer to PHC immediately.

3. **Indian Diabetes Risk Score (IDRS):**
   - Age, abdominal obesity (waist circumference), physical activity, and family history.
   - Score >= 60 indicates high risk; mandate confirmatory laboratory testing.`,
      kn: `### ಮಧುಮೇಹ (ಸಕ್ಕರೆ ಕಾಯಿಲೆ) ತಪಾಸಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ

1. **ರಕ್ತದ ಸಕ್ಕರೆ ಅಂಶದ ಮಾನದಂಡ:**
   - **ಖಾಲಿ ಹೊಟ್ಟೆಯಲ್ಲಿ ಸಾಮಾನ್ಯ ಮಟ್ಟ:** 70 ರಿಂದ 99 mg/dL.
   - **ಮಧುಮೇಹ (ಖಾಲಿ ಹೊಟ್ಟೆ):** >= 126 mg/dL.
   - **ಯಾವುದೇ ಸಮಯದಲ್ಲಿ (Random):** >= 200 mg/dL (ಅತಿಯಾದ ಬಾಯಾರಿಕೆ, ಪದೇ ಪದೇ ಮೂತ್ರ ವಿಸರ್ಜನೆ).

2. **ಲೋ ಶುಗರ್ (ಹೈಪೊಗ್ಲೈಸೀಮಿಯಾ - ಸಕ್ಕರೆ ಮಟ್ಟ < 70 mg/dL):**
   - ಲಕ್ಷಣಗಳು: ಅತಿಯಾದ ಬೆವರು, ನಡುಕ, ತಲೆಸುತ್ತು, ದೌರ್ಬಲ್ಯ.
   - ತುರ್ತು ಚಿಕಿತ್ಸೆ: ತಕ್ಷಣ 3 ಚಮಚ ಸಕ್ಕರೆ ಅಥವಾ ಬೆಲ್ಲವನ್ನು ನೀರಿನಲ್ಲಿ ಕಲಸಿ ಕುಡಿಸಿ. ಪ್ರಜ್ಞೆ ತಪ್ಪಿದ್ದರೆ ಬಾಯಿಗೆ ನೀರು ಹಾಕಬೇಡಿ.`,
      hi: `### मधुमेह (डायबिटीज) जांच एवं रोकथाम प्रोटोकॉल

1. **रक्त शर्करा (ब्लड शुगर) के स्तर:**
   - **सामान्य खाली पेट:** 70 से 99 mg/dL.
   - **मधुमेह खाली पेट:** 126 mg/dL या अधिक.
   - **रैंडम ब्लड शुगर:** 200 mg/dL या अधिक (लक्षणों के साथ).

2. **लो शुगर (हाइपोग्लाइसीमिया < 70 mg/dL):**
   - लक्षण: अचानक पसीना आना, कंपकंपी, घबराहट, चक्कर आना.
   - तुरंत 3 चम्मच चीनी, गुड़ या मीठा शर्बत पिलाएं.`
    }
  },

  // 9. Hypertension Awareness
  {
    documentId: 'doc-hypertension-009',
    title: 'Hypertension Screening, Measurement Technique & Staging',
    category: 'hypertension',
    authority: 'India Hypertension Control Initiative (IHCI) / NPCDCS / WHO',
    source: 'National Guidelines for the Management of Hypertension - MoHFW',
    publicationDate: '2023-10-18',
    reviewDate: '2026-12-31',
    version: '4.0',
    approvalStatus: 'approved',
    emergency: true,
    keywords: [
      'hypertension', 'blood pressure', 'bp', 'systolic', 'diastolic', 'ihci', 'stroke', 'heart attack',
      'ರಕ್ತದೊತ್ತಡ', 'ಬಿಪಿ', 'ಅಧಿಕ ರಕ್ತದೊತ್ತಡ', 'ಹೃದಯಾಘಾತ',
      'उच्च रक्तचाप', 'ब्लड प्रेशर', 'बीपी', 'सिस्टोलिक', 'डायस्टोलिक', 'दिल का दौरा'
    ],
    summary: 'Blood pressure measurement protocols, classification stages, medication adherence, and hypertensive crisis emergency signs.',
    content: {
      en: `### Hypertension Screening & IHCI Clinical Guidelines

1. **Correct Measurement Protocol:**
   - Patient should rest quietly for at least 5 minutes before measurement.
   - No caffeine, smoking, or exercise in the preceding 30 minutes.
   - Arm supported at heart level; back supported, feet flat on the floor without crossing legs.
   - Take 2 readings spaced 1-2 minutes apart; record the average.

2. **Classification (JNC / IHCI):**
   - **Normal:** Systolic < 120 and Diastolic < 80 mmHg.
   - **Pre-hypertension:** Systolic 120-139 or Diastolic 80-89 mmHg.
   - **Stage 1 Hypertension:** Systolic 140-159 or Diastolic 90-99 mmHg.
   - **Stage 2 Hypertension:** Systolic >= 160 or Diastolic >= 100 mmHg.
   - **Hypertensive Crisis:** Systolic >= 180 or Diastolic >= 120 mmHg. If accompanied by chest pain, neurological deficit, or severe breathlessness, transport to hospital immediately.`,
      kn: `### ಅಧಿಕ ರಕ್ತದೊತ್ತಡ (BP) ತಪಾಸಣೆ ಮತ್ತು ಮಾರ್ಗಸೂಚಿ

1. **ಬಿಪಿ ಅಳೆಯುವ ಸರಿಯಾದ ವಿಧಾನ:**
   - ಪರೀಕ್ಷೆಗೆ ಮುನ್ನ ವ್ಯಕ್ತಿಯು ಕನಿಷ್ಠ 5 ನಿಮಿಷ ವಿಶ್ರಾಂತಿ ಪಡೆಯಬೇಕು.
   - 30 ನಿಮಿಷಗಳ ಮೊದಲು ಚಹಾ, ಕಾಫಿ ಅಥವಾ ಧೂಮಪಾನ ಮಾಡಿರಬಾರದು.
   - ಕೈಯನ್ನು ಹೃದಯದ ಮಟ್ಟದಲ್ಲಿರಿಸಿ ಕುಳಿತುಕೊಳ್ಳಬೇಕು.

2. **ಬಿಪಿ ವರ್ಗೀಕರಣ:**
   - **ಸಾಮಾನ್ಯ ಮಟ್ಟ:** 120/80 mmHg ಗಿಂತ ಕಡಿಮೆ.
   - **ಹಂತ 1 ಅಧಿಕ ರಕ್ತದೊತ್ತಡ:** 140-159 / 90-99 mmHg.
   - **ಹಂತ 2 ಅಧಿಕ ರಕ್ತದೊತ್ತಡ:** >= 160/100 mmHg.
   - **ತುರ್ತು ಅಪಾಯದ ಸ್ಥಿತಿ:** ಬಿಪಿ 180/120 ಗಿಂತ ಹೆಚ್ಚಾದರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ದಾಖಲಿಸಿ.`,
      hi: `### उच्च रक्तचाप (हाइपरटेंशन) नियंत्रण दिशानिर्देश

1. **बीपी नापने का सही तरीका:**
   - मरीज को नापने से पहले 5 मिनट शांत बैठने दें.
   - हाथ को दिल की सीध में रखें.
   - लगातार 2 रीडिंग लें और औसत नोट करें.

2. **रक्तचाप श्रेणियां:**
   - **सामान्य:** 120/80 mmHg से कम.
   - **स्टेज 1 हाई बीपी:** 140-159 / 90-99 mmHg.
   - **स्टेज 2 हाई बीपी:** 160/100 mmHg या अधिक.
   - **गंभीर आपातकाल:** बीपी 180/120 से अधिक होने पर तुरंत आपातकालीन रेफरल दें.`
    }
  },

  // 10. General Health Screening
  {
    documentId: 'doc-screening-010',
    title: 'Community Non-Communicable Disease (NCD) Population Screening',
    category: 'screening',
    authority: 'Ayushman Bharat / Comprehensive Primary Health Care (CPHC)',
    source: 'Operational Guidelines for Prevention, Screening and Control of Common NCDs',
    publicationDate: '2023-05-10',
    reviewDate: '2026-12-31',
    version: '2.8',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'screening', 'cphc', 'ncd', 'cbar', 'bmi', 'waist', 'oral cancer', 'breast cancer', 'cervical cancer',
      'ಆರೋಗ್ಯ ತಪಾಸಣೆ', 'ಸ್ಕ್ರೀನಿಂಗ್', 'ಕ್ಯಾನ್ಸರ್ ತಪಾಸಣೆ',
      'स्वास्थ्य स्क्रीनिंग', 'सीबीएआर', 'एनसीडी', 'कैंसर स्क्रीनिंग', 'आयुष्मान भारत'
    ],
    summary: 'Population-based screening using the Community-Based Assessment Checklist (CBAC) for individuals aged 30 and older.',
    content: {
      en: `### Population-Based Screening (CBAC) for Adults 30+ Years

1. **Screening Target:** Every individual aged 30 years and above must be screened annually using the Community-Based Assessment Checklist (CBAC).

2. **Core Screening Parameters:**
   - **Hypertension:** Digital BP measurement.
   - **Diabetes:** Capillary blood glucose test.
   - **Oral Cancer:** Inspection of oral cavity for non-healing ulcers, white/red patches (leukoplakia), or difficulty opening mouth.
   - **Breast Cancer:** Clinical breast examination for palpable painless lumps, nipple discharge, or peau d'orange skin changes.
   - **Cervical Cancer:** Visual Inspection with Acetic Acid (VIA) at Primary Health Centre for women aged 30-65 years.`,
      kn: `### ಸಮುದಾಯ ಆರೋಗ್ಯ ತಪಾಸಣೆ (CBAC) ಮಾರ್ಗಸೂಚಿ (30 ವರ್ಷ ಮೇಲ್ಪಟ್ಟವರಿಗೆ)

1. **ವಾರ್ಷಿಕ ತಪಾಸಣೆ:** 30 ವರ್ಷ ದಾಟಿದ ಪ್ರತಿಯೊಬ್ಬ ವ್ಯಕ್ತಿಗೆ ರಕ್ತದೊತ್ತಡ, ಸಕ್ಕರೆ ಕಾಯಿಲೆ ಮತ್ತು ಕ್ಯಾನ್ಸರ್ ತಪಾಸಣೆ ಮಾಡುವುದು ಕಡ್ಡಾಯ.

2. **ಪ್ರಮುಖ ತಪಾಸಣೆಗಳು:**
   - ರಕ್ತದೊತ್ತಡ (BP) ಮತ್ತು ರಕ್ತದ ಸಕ್ಕರೆ (Diabetes) ತಪಾಸಣೆ.
   - ಬಾಯಿ ಕ್ಯಾನ್ಸರ್: ಬಾಯಿಯಲ್ಲಿ ಮಾಯದ ಹುಣ್ಣು, ಬಿಳಿ ಅಥವಾ ಕೆಂಪು ಮಚ್ಚೆಗಳ ಪರಿಶೀಲನೆ.
   - ಸ್ತನ ಕ್ಯಾನ್ಸರ್: ನೋವಿಲ್ಲದ ಗಂಟುಗಳು ಅಥವಾ ದ್ರವ ಸ್ರಾವದ ಪರೀಕ್ಷೆ.`,
      hi: `### जनसंख्या आधारित सीबीएसी (CBAC) स्क्रीनिंग (30 वर्ष से अधिक)

1. **स्क्रीनिंग लक्ष्य:** 30 वर्ष या अधिक उम्र के सभी नागरिकों की हर साल जांच की जाए.

2. **मुख्य जांचें:**
   - बीपी एवं ब्लड शुगर की जांच.
   - मुख कैंसर की जांच (मुंह में न भरने वाले छाले, सफेद या लाल धब्बे).
   - स्तन कैंसर जांच (स्तन में गांठ या बदलाव).
   - गर्भाशय ग्रीवा (सर्वाइकल) कैंसर की जांच.`
    }
  },

  // 11. Nutrition
  {
    documentId: 'doc-nutrition-011',
    title: 'Maternal, Adolescent & Child Dietary Nutrition Standards',
    category: 'nutrition',
    authority: 'POSHAN Abhiyaan / National Institute of Nutrition (ICMR-NIN)',
    source: 'Dietary Guidelines for Indians - ICMR-NIN',
    publicationDate: '2024-02-14',
    reviewDate: '2026-12-31',
    version: '4.1',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'nutrition', 'diet', 'anemia', 'protein', 'poshan', 'vegetables', 'millets', 'fortified food',
      'ಪೋಷಕಾಂಶ', 'ಆಹಾರ', 'ರಕ್ತಹೀನತೆ', 'ಸಿರಿಧಾನ್ಯ',
      'पोषण', 'आहार', 'एनीमिया', 'मोटा अनाज', 'संतुलित आहार'
    ],
    summary: 'Dietary guidelines recommending diverse rainbow food plates, millets, dark green leafy vegetables, and iron-rich foods.',
    content: {
      en: `### Nutritional Guidelines for Mothers and Adolescents

1. **Anemia Mukt Bharat - Iron-Rich Dietary Sources:**
   - Dark green leafy vegetables (spinach, methi, drumstick leaves).
   - Legumes, sprouts, jaggery, sesame seeds, and animal protein (eggs, meat).
   - Consume Vitamin C rich foods (amla, lemon, guava) alongside meals to enhance plant-based non-heme iron absorption. Avoid tea/coffee within 1 hour of meals.

2. **Nutritional Diversity (The Rainbow Plate):**
   - Incorporate traditional millets (Ragi, Jowar, Bajra) for high calcium, fiber, and micronutrients.
   - Ensure pregnant women consume an extra 350 kcal/day and 15-20g additional protein in the 2nd and 3rd trimesters.`,
      kn: `### ಪೌಷ್ಟಿಕ ಆಹಾರ ಮತ್ತು ರಕ್ತಹೀನತೆ ತಡೆಗಟ್ಟುವಿಕೆ

1. **ರಕ್ತಹೀನತೆ (ಅನೀಮಿಯಾ) ತಡೆಗೆ ಕಬ್ಬಿಣಾಂಶದ ಆಹಾರ:**
   - ನುಗ್ಗೆಸೊಪ್ಪು, ಪಾಲಕ್, ಮೆಂತ್ಯ ಮತ್ತು ಹಸಿರು ತರಕಾರಿಗಳು.
   - ಮೊಳಕೆ ಕಾಳುಗಳು, ಬೆಲ್ಲ, ಎಳ್ಳು ಮತ್ತು ಮೊಟ್ಟೆ.
   - ಊಟದ ಜೊತೆಗೆ ನೆಲ್ಲಿಕಾಯಿ ಅಥವಾ ನಿಂಬೆಹಣ್ಣು ಬಳಸುವುದರಿಂದ ಕಬ್ಬಿಣಾಂಶ ದೇಹಕ್ಕೆ ಬೇಗ ಹೀರಲ್ಪಡುತ್ತದೆ.

2. **ಸಿರಿಧಾನ್ಯಗಳ ಬಳಕೆ:** ರಾಗಿ ಮತ್ತು ಜೋಳದ ಬಳಕೆ ತಾಯಿ ಮತ್ತು ಮಗುವಿನ ಮೂಳೆಗಳಿಗೆ ಉತ್ತಮ ಶಕ್ತಿ ನೀಡುತ್ತದೆ.`,
      hi: `### पोषण एवं एनीमिया मुक्त भारत दिशानिर्देश

1. **आयरन युक्त खाद्य पदार्थ:**
   - सहजन (सहजन के पत्ते), पालक, मेथी और हरी पत्तेदार सब्जियां.
   - अंकुरित अनाज, गुड़, चना, तिल और अंडा.
   - भोजन के साथ आंवला, नींबू या अमरूद का सेवन करें (विटामिन सी आयरन को सोखने में मदद करता है).

2. **मोटे अनाज (मिलेट्स):** रागी, बाजरा और ज्वार का सेवन कैल्शियम और पोषण को बढ़ाता है.`
    }
  },

  // 12. Hygiene & Sanitation
  {
    documentId: 'doc-hygiene-012',
    title: 'Water, Sanitation & Hygiene (WASH) Infection Control',
    category: 'hygiene',
    authority: 'Swachh Bharat Mission / Ministry of Jal Shakti / WHO',
    source: 'WASH in Healthcare Facilities Guidelines - WHO & UNICEF',
    publicationDate: '2023-04-10',
    reviewDate: '2026-12-31',
    version: '2.0',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'hygiene', 'wash', 'handwashing', 'sanitation', 'drinking water', 'chlorination', 'diarrhea',
      'ನೈರ್ಮಲ್ಯ', 'ಕೈ ತೊಳೆಯುವುದು', 'ಕುಡಿಯುವ ನೀರು', 'ಸ್ವಚ್ಛತೆ',
      'स्वच्छता', 'हाथ धोना', 'पेयजल', 'क्लोरीनेशन', 'वाश'
    ],
    summary: 'The 6 critical moments for handwashing with soap, water purification protocols, and diarrheal prevention.',
    content: {
      en: `### Community Water, Sanitation & Hygiene (WASH) Protocol

1. **6 Critical Moments for Handwashing (Minimum 20 Seconds with Soap):**
   - After defecation or cleaning child feces.
   - Before preparing food or cooking.
   - Before feeding an infant or child.
   - Before eating.
   - After attending to a sick family member.
   - After handling livestock or garbage.

2. **Drinking Water Safety:**
   - Boil water vigorously for at least 1 minute before cooling and storing in narrow-necked covered containers.
   - Chlorination: Use 0.5g chlorine tablet per 20 liters of clear water; wait 30 minutes before drinking.`,
      kn: `### ಸಮುದಾಯ ನೈರ್ಮಲ್ಯ ಮತ್ತು ಕುಡಿಯುವ ನೀರಿನ ಶುದ್ಧೀಕರಣ

1. **ಸೋಪು ಹಾಕಿ ಕೈ ತೊಳೆಯಬೇಕಾದ 6 ಮುಖ್ಯ ಸಂದರ್ಭಗಳು (ಕನಿಷ್ಠ 20 ಸೆಕೆಂಡು):**
   - ಶೌಚಾಲಯ ಬಳಕೆಯ ನಂತರ.
   - ಮಗುವಿನ ಮಲ ಸ್ವಚ್ಛಗೊಳಿಸಿದ ನಂತರ.
   - ಅಡುಗೆ ಮಾಡುವ ಮೊದಲು.
   - ಮಗುವಿಗೆ ಊಟ ಅಥವಾ ಹಾಲುಣಿಸುವ ಮೊದಲು.
   - ಊಟ ಮಾಡುವ ಮೊದಲು.

2. **ಕುಡಿಯುವ ನೀರಿನ ಸುರಕ್ಷತೆ:** ನೀರನ್ನು ಚೆನ್ನಾಗಿ ಕುದಿಸಿ, ತಣ್ಣಗಾಗಿಸಿ ಮುಚ್ಚಿದ ಪಾತ್ರೆಯಲ್ಲಿಟ್ಟು ಬಳಸಬೇಕು.`,
      hi: `### सामुदायिक स्वच्छता एवं सुरक्षित पेयजल दिशानिर्देश

1. **साबुन से हाथ धोने के मुख्य 6 अवसर (कम से कम 20 सेकंड):**
   - शौच के बाद एवं बच्चे का शौच साफ करने के बाद.
   - खाना बनाने और परोसने से पहले.
   - बच्चे को स्तनपान कराने या खिलाने से पहले.
   - स्वयं भोजन करने से पहले.

2. **सुरक्षित पेयजल:** पानी को कम से कम 1 मिनट तक अच्छी तरह उबालकर साफ बर्तन में ढककर रखें.`
    }
  },

  // 13. Communicable Disease Prevention
  {
    documentId: 'doc-communicable-013',
    title: 'Communicable Disease Surveillance: Tuberculosis, Malaria & Dengue',
    category: 'communicable',
    authority: 'National Tuberculosis Elimination Program (NTEP) / NVBDCP',
    source: 'Guidelines for Programmatic Management of Tuberculosis in India',
    publicationDate: '2023-11-20',
    reviewDate: '2026-12-31',
    version: '3.5',
    approvalStatus: 'approved',
    emergency: true,
    keywords: [
      'tuberculosis', 'tb', 'malaria', 'dengue', 'fever', 'cough', 'nikshay', 'dot', 'vector',
      'ಕ್ಷಯರೋಗ', 'ಟಿಬಿ', 'ಮಲೇರಿಯಾ', 'ಡೆಂಗ್ಯೂ', 'ಜ್ವರ',
      'टीबी', 'क्षय रोग', 'मलेरिया', 'डेंगू', 'बुखार', 'निक्षय'
    ],
    summary: 'Presumptive TB screening criteria, sputum testing referral, dengue warning signs, and rapid diagnostic tests for malaria.',
    content: {
      en: `### Communicable Disease Surveillance & Triage

1. **Presumptive Tuberculosis (TB) Referral Criteria:**
   - Cough persisting for **2 weeks or more**.
   - Fever for >= 2 weeks without obvious cause.
   - Significant unexplained weight loss (> 5% in 3 months) or night sweats.
   - Hemoptysis (blood in sputum) - IMMEDIATE referral.
   - *Action:* Collect 2 sputum samples and refer for NAAT/CBNAAT testing via Ni-kshay portal.

2. **Dengue Fever Danger Signs:**
   - Sudden high fever with severe retro-orbital headache, joint and muscle pain ("breakbone fever").
   - Warning signs of severe dengue: Persistent vomiting, severe abdominal pain, mucosal bleeding (nose/gums), lethargy. Immediate hospitalization to prevent Dengue Shock Syndrome.`,
      kn: `### ಸಾಂಕ್ರಾಮಿಕ ರೋಗಗಳ ತಪಾಸಣೆ (ಕ್ಷಯರೋಗ, ಮಲೇರಿಯಾ, ಡೆಂಗ್ಯೂ)

1. **ಕ್ಷಯರೋಗದ (TB) ಲಕ್ಷಣಗಳು:**
   - **2 ವಾರ ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚು ದಿನಗಳ ನಿರಂತರ ಕೆಮ್ಮು.**
   - ಸಂಜೆ ಜ್ವರ ಮತ್ತು ರಾತ್ರಿ ಬೆವರುವುದು.
   - ತೂಕ ಗಣನೀಯವಾಗಿ ಇಳಿಯುವುದು.
   - ಕಫದಲ್ಲಿ ರಕ್ತ ಬೀಳುವುದು.
   - *ಕ್ರಮ:* ತಕ್ಷಣ ರೋಗಿಯ ಕಫ ಪರೀಕ್ಷೆ ಮಾಡಿಸಲು ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ (PHC) ಕಳುಹಿಸಿ.

2. **ಡೆಂಗ್ಯೂ ಎಚ್ಚರಿಕೆ ಲಕ್ಷಣಗಳು:** ಕಣ್ಣುಗಳ ಹಿಂಭಾಗದಲ್ಲಿ ತೀವ್ರ ನೋವು, ಕೀಲು ನೋವು, ತೀವ್ರ ಜ್ವರ ಮತ್ತು ಮೂಗಿನಿಂದ ರಕ್ತಸ್ರಾವವಾದರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಸೇರಿಸಿ.`,
      hi: `### संचारी रोग निगरानी (टीबी, मलेरिया और डेंगू)

1. **टीबी (क्षय रोग) के मुख्य लक्षण:**
   - **2 सप्ताह या उससे अधिक समय से लगातार खांसी.**
   - लगातार शाम को बुखार और रात में पसीना आना.
   - अचानक वजन कम होना और भूख न लगना.
   - बलगम में खून आना.
   - *कार्रवाई:* मरीज को तुरंत सीबीनाट (CBNAAT) बलगम जांच के लिए पीएचसी भेजें.

2. **डेंगू के खतरे के लक्षण:** तेज बुखार, आंखों के पीछे तेज दर्द, मसूड़ों या नाक से खून आना, अत्यधिक पेट दर्द होने पर तुरंत भर्ती कराएं.`
    }
  },

  // 14. Non-Communicable Disease Prevention (NCD)
  {
    documentId: 'doc-ncd-014',
    title: 'Non-Communicable Disease Prevention, Diet & Exercise Guidelines',
    category: 'non_communicable',
    authority: 'NPCDCS / ICMR / World Health Organization',
    source: 'Package of Essential Noncommunicable (PEN) Disease Interventions',
    publicationDate: '2023-09-25',
    reviewDate: '2026-12-31',
    version: '3.0',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'ncd', 'lifestyle', 'exercise', 'salt', 'tobacco', 'alcohol', 'diet', 'cardiovascular',
      'ಅಸಾಂಕ್ರಾಮಿಕ ರೋಗಗಳು', 'ಜೀವನಶೈಲಿ', 'ವ್ಯಾಯಾಮ', 'ಉಪ್ಪು', 'ತಂಬಾಕು',
      'गैर संचारी रोग', 'एनसीडी', 'जीवनशैली', 'व्यायाम', 'नमक', 'तंबाकू निषेध'
    ],
    summary: 'Lifestyle interventions: Reducing dietary sodium (< 5g/day), 150 minutes of weekly aerobic exercise, and tobacco cessation counseling.',
    content: {
      en: `### Non-Communicable Disease (NCD) Prevention Guidelines

1. **Salt (Sodium) Reduction:**
   - Limit total dietary salt intake to **less than 5 grams daily** (one level teaspoon) to lower blood pressure and stroke risk. Avoid pickles, papads, and processed snacks.

2. **Physical Activity:**
   - At least **150 minutes of moderate-intensity aerobic physical activity** per week (e.g. 30 minutes of brisk walking 5 days a week).

3. **Tobacco & Alcohol Cessation:**
   - Tobacco in any form (bidi, cigarette, gutka, khaini) damages arterial endothelium and dramatically escalates cardiac mortality. Recommend National Quitline (1800-11-2356).`,
      kn: `### ಅಸಾಂಕ್ರಾಮಿಕ ರೋಗಗಳ ತಡೆಗಟ್ಟುವಿಕೆ ಮತ್ತು ಜೀವನಶೈಲಿ

1. **ಉಪ್ಪಿನ ಬಳಕೆ ಮಿತಿಗೊಳಿಸಿ:** ದಿನಕ್ಕೆ 5 ಗ್ರಾಂ (ಒಂದು ಸಣ್ಣ ಚಮಚ) ಗಿಂತ ಕಡಿಮೆ ಉಪ್ಪು ಸೇವಿಸಿ. ಉಪ್ಪಿನಕಾಯಿ, ಹಪ್ಪಳ ಕಡಿಮೆ ಮಾಡಿ.
2. **ದೈಹಿಕ ವ್ಯಾಯಾಮ:** ವಾರಕ್ಕೆ ಕನಿಷ್ಠ 150 ನಿಮಿಷಗಳು (ದಿನಕ್ಕೆ 30 ನಿಮಿಷ ವೇಗದ ನಡಿಗೆ).
3. **ತಂಬಾಕು ಮತ್ತು ಮದ್ಯಪಾನ ತ್ಯಜಿಸಿ:** ಬೀಡಿ, ಸಿಗರೇಟ್, ಗುಟ್ಕಾ ಸೇವನೆ ಹೃದಯಾಘಾತ ಮತ್ತು ಪಾರ್ಶ್ವವಾಯುವಿಗೆ ಪ್ರಮುಖ ಕಾರಣ.`,
      hi: `### गैर संचारी रोग (NCD) रोकथाम एवं जीवनशैली दिशानिर्देश

1. **नमक का कम सेवन:** प्रतिदिन 5 ग्राम (एक चम्मच) से कम नमक खाएं। पापड़, अचार और डिब्बाबंद नमकीन कम करें.
2. **नियमित व्यायाम:** सप्ताह में कम से कम 150 मिनट (प्रतिदिन 30 मिनट तेज पैदल चलना).
3. **तंबाकू और शराब का त्याग:** बीड़ी, सिगरेट या गुटखा छोड़ने हेतु प्रेरित करें (तंबाकू क्विटलाइन 1800-11-2356).`
    }
  },

  // 15. Emergency Warning Signs (Triage / 108 Ambulance)
  {
    documentId: 'doc-emergency-015',
    title: 'Emergency Red-Flag Clinical Triage & 108 Ambulance Escalation',
    category: 'emergency',
    authority: 'EMRI Green Health Services / National Health Mission',
    source: 'National Triage Protocol for Community and Primary Care - MoHFW',
    publicationDate: '2024-01-02',
    reviewDate: '2026-12-31',
    version: '5.1',
    approvalStatus: 'approved',
    emergency: true,
    keywords: [
      'emergency', 'triage', '108', 'ambulance', 'chest pain', 'unconscious', 'snakebite', 'stroke', 'bleeding', 'burns',
      'ತುರ್ತು ಪರಿಸ್ಥಿತಿ', 'ಆಂಬ್ಯುಲೆನ್ಸ್', 'ಎದೆ ನೋವು', 'ಹಾವು ಕಡಿತ', 'ಪ್ರಜ್ಞಾಹೀನತೆ',
      'आपातकाल', 'एंबुलेंस', 'सीने में दर्द', 'सर्पदंश', 'सांप', 'बेहोशी'
    ],
    summary: 'Rapid identification of life-threatening emergencies requiring immediate 108 ambulance dispatch and zero delay.',
    content: {
      en: `### Emergency Red-Flag Triage Protocol (CALL 108 IMMEDIATELY)

1. **Life-Threatening Red-Flag Conditions:**
   - **Severe Chest Pain:** Crushing substernal pain radiating to left arm, neck, or jaw with cold sweats (Suspected Acute Myocardial Infarction).
   - **FAST Stroke Warning:** Face drooping, Arm weakness, Speech difficulty, Time to call 108 (Window period < 4.5 hours for thrombolysis).
   - **Snakebite Emergency:** Keep patient calm, immobilize bitten limb with a broad splint at heart level. Do NOT cut, suck venom, or tie tight tourniquets. Transport immediately to hospital with Anti-Snake Venom (ASV).
   - **Severe Hemorrhage:** Apply firm, continuous direct pressure with a clean cloth. Elevate limb.
   - **Severe Anaphylaxis or Respiratory Distress:** Stridor, wheezing, blue lips/fingers (cyanosis).`,
      kn: `### ತುರ್ತು ಕೆಂಪು ಬಾವುಟ (Red-Flag) ಲಕ್ಷಣಗಳು - ತಕ್ಷಣ 108 ಕರೆ ಮಾಡಿ!

1. **ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ರವಾನಿಸಬೇಕಾದ ಪ್ರಮುಖ ಲಕ್ಷಣಗಳು:**
   - **ತೀವ್ರ ಎದೆ ನೋವು:** ಎದೆಯ ಮಧ್ಯಭಾಗದಲ್ಲಿ ತೀವ್ರ ಒತ್ತಡ, ಎಡಗೈ ಅಥವಾ ದವಡೆಗೆ ನೋವು ಹರಡುವುದು ಮತ್ತು ತಣ್ಣನೆಯ ಬೆವರು (ಹೃದಯಾಘಾತದ ಲಕ್ಷಣ).
   - **ಪಾರ್ಶ್ವವಾಯು (Stroke - FAST):** ಮುಖ ಸೊಟ್ಟಗಾಗುವುದು, ಕೈ ದೌರ್ಬಲ್ಯ, ಮಾತು ತೊದಲಿಸುವುದು.
   - **ಹಾವು ಕಡಿತ:** ರೋಗಿಯನ್ನು ಹೆದರಿಸಬೇಡಿ, ಕಚ್ಚಿದ ಜಾಗವನ್ನು ಅಲುಗಾಡಿಸದಂತೆ ಕಟ್ಟಿಡಿ. ಬ್ಲೇಡ್‌ನಿಂದ ಕತ್ತರಿಸುವುದು ಅಥವಾ ಬಾಯಿಯಿಂದ ವಿಷ ಹೀರುವುದು ಮಾಡಬಾರದು!
   - **ಪ್ರಜ್ಞಾಹೀನತೆ ಅಥವಾ ತೀವ್ರ ರಕ್ತಸ್ರಾವ.**`,
      hi: `### आपातकालीन रेड-फ्लैग प्रोटोकॉल - तुरंत 108 एंबुलेंस बुलाएं!

1. **प्राथमिक जीवन रक्षक आपात स्थितियां:**
   - **सीने में तेज दर्द:** सीने में भारीपन, दर्द बाएं हाथ या जबड़े तक जाना और ठंडा पसीना आना (हार्ट अटैक का लक्षण).
   - **लकवा / स्ट्रोक (FAST):** चेहरे का टेढ़ा होना, हाथ की कमजोरी, बोलने में कठिनाई.
   - **सर्पदंश (सांप काटना):** मरीज को शांत रखें, डंक वाले अंग को बिना हिलाए सीधा सहारा दें. चीरा लगाना या मुंह से जहर चूसना जानलेवा है!
   - **अत्यधिक रक्तस्राव या गंभीर सांस की तकलीफ.**`
    }
  },

  // 16. Referral Procedures
  {
    documentId: 'doc-referral-016',
    title: 'Standard Community-to-Facility Referral & Transport Procedures',
    category: 'referrals',
    authority: 'National Health Mission (NHM) / MoHFW',
    source: 'Operational Guidelines for Referral Transport and Continuity of Care',
    publicationDate: '2023-08-30',
    reviewDate: '2026-12-31',
    version: '2.4',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'referral', 'transport', 'phc', 'chc', 'fru', 'referral slip', 'escort', 'asha',
      'ರೆಫರಲ್', 'ಶಿಫಾರಸು', 'ಆಸ್ಪತ್ರೆಗೆ ಕಳುಹಿಸುವುದು', 'ಆಶಾ ಕರ್ತವ್ಯ',
      'रेफरल', 'अस्पताल रेफर', 'पीएचसी', 'सीएचसी', 'रेफरल पर्ची'
    ],
    summary: 'Standard operating procedures for issuing referral slips, coordinating emergency transport, and post-referral follow-up.',
    content: {
      en: `### Standard Referral and Continuity of Care Protocol

1. **Referral Documentation (The Referral Slip):**
   - Patient Name, Age, Gender, ABHA ID / Patient ID.
   - Detailed reason for referral with vital signs (BP, Pulse, SpO2, Temperature).
   - Any preliminary first-aid or stabilization provided (e.g. ORS, Misoprostol, Paracetamol).
   - Preferred receiving facility (PHC, CHC, or District Hospital).

2. **ASHA Escort Guidelines:**
   - ASHA must accompany high-risk pregnant women, severe pediatric emergencies, or complicated deliveries.
   - Ensure the receiving medical officer acknowledges the referral slip.
   - Follow up within 48 hours of discharge to record outcome and resume community home visits.`,
      kn: `### ರೆಫರಲ್ (ಆಸ್ಪತ್ರೆ ಶಿಫಾರಸು) ಮತ್ತು ರೋಗಿ ಸಾಗಾಣಿಕೆ ಮಾರ್ಗಸೂಚಿ

1. **ರೆಫರಲ್ ಚೀಟಿ ವಿವರಗಳು:**
   - ರೋಗಿಯ ಹೆಸರು, ವಯಸ್ಸು, ರೋಗಿ ಐಡಿ (Patient ID) ಮತ್ತು ABHA ಐಡಿ.
   - ಕಳುಹಿಸುತ್ತಿರುವ ಕಾರಣ ಹಾಗೂ ಅಳೆದ ರಕ್ತದೊತ್ತಡ, ನಾಡಿಬಡಿತ ಮತ್ತು ಜ್ವರದ ವಿವರಗಳು.
   - ನೀಡಲಾದ ಪ್ರಾಥಮಿಕ ಚಿಕಿತ್ಸೆಯ ಮಾಹಿತಿ.

2. **ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯ ಜವಾಬ್ದಾರಿ:** ಗರ್ಭಿಣಿಯರು ಮತ್ತು ಗಂಭೀರ ಸ್ಥಿತಿಯಲ್ಲಿರುವ ಮಕ್ಕಳ ಜೊತೆಗೆ ಆಸ್ಪತ್ರೆಗೆ ತೆರಳಿ ದಾಖಲಿಸುವುದು ಮತ್ತು ಡಿಸ್ಚಾರ್ಜ್ ನಂತರ 48 ಗಂಟೆಯೊಳಗೆ ಗೃಹ ಭೇಟಿ ನೀಡುವುದು.`,
      hi: `### मानक रेफरल एवं मरीज परिवहन दिशानिर्देश

1. **रेफरल पर्ची के अनिवार्य बिंदु:**
   - मरीज का नाम, उम्र, मरीज आईडी एवं आभा (ABHA) आईडी.
   - रेफरल का कारण एवं नोट किए गए वाइटल्स (बीपी, नब्ज, तापमान).
   - दी गई प्राथमिक चिकित्सा का विवरण.

2. **आशा कार्यकर्ता का कर्तव्य:** गंभीर गर्भवती एवं बच्चों के साथ अस्पताल तक जाएं और छुट्टी के 48 घंटे के भीतर फॉलो-अप सुनिश्चित करें.`
    }
  },

  // 17. Community Health Worker Responsibilities
  {
    documentId: 'doc-chw-017',
    title: 'Community Health Worker (ASHA / ANM) Roles & Community Mobilization',
    category: 'chw_responsibilities',
    authority: 'National Health Mission (NHM) / Ministry of Health and Family Welfare',
    source: 'Induction Module for Accredited Social Health Activists (ASHA) - MoHFW',
    publicationDate: '2023-07-01',
    reviewDate: '2026-12-31',
    version: '4.0',
    approvalStatus: 'approved',
    emergency: false,
    keywords: [
      'asha', 'anm', 'chw', 'vhsnc', 'village health', 'mobilization', 'vhnd', 'responsibilities',
      'ಆಶಾ ಕರ್ತವ್ಯ', 'ಗ್ರಾಮ ಆರೋಗ್ಯ', 'ಎಎನ್ಎಂ', 'ಸಮುದಾಯ ಸೇವೆ',
      'आशा कार्यकर्ता', 'एएनएम', 'वीएचएसएनसी', 'गांव स्वास्थ्य', 'जिम्मेदारियां'
    ],
    summary: 'Comprehensive duties of ASHA and ANM in mobilizing Village Health, Sanitation and Nutrition Days (VHSND), maintaining registers, and field surveillance.',
    content: {
      en: `### Roles and Responsibilities of Community Health Workers (ASHA & ANM)

1. **Core Village Surveillance:**
   - Maintain up-to-date eligible couple registers, pregnancy tracking registers, and immunization registers.
   - Conduct Village Health, Sanitation and Nutrition Days (VHSND) on a monthly schedule.
   - Track adolescent health, iron supplementation, and Menstrual Hygiene Scheme (MHS).

2. **Healthcare Interface & Bridge:**
   - Act as the vital bridge connecting remote rural families to the Sub-Centre and Primary Health Centre.
   - Conduct Home-Based Newborn Care (HBNC) and Home-Based Care for Young Children (HBYC).
   - Assist in NPCDCS screening and distribution of essential chronic disease medications under medical officer supervision.`,
      kn: `### ಆಶಾ ಮತ್ತು ಎಎನ್‌ಎಂ ಕಾರ್ಯಕರ್ತೆಯರ ಪ್ರಮುಖ ಕರ್ತವ್ಯಗಳು

1. **ಗ್ರಾಮ ಮಟ್ಟದ ಸಮೀಕ್ಷೆ:**
   - ಗ್ರಾಮದ ಗರ್ಭಿಣಿಯರು, ನವಜಾತ ಶಿಶುಗಳು ಮತ್ತು ಲಸಿಕೆ ಪಡೆಯಬೇಕಾದ ಮಕ್ಕಳ ನೋಂದಣಿ ದಾಖಲೆಯನ್ನು ನಿರ್ವಹಿಸುವುದು.
   - ತಿಂಗಳಿಗೊಮ್ಮೆ ಗ್ರಾಮ ಆರೋಗ್ಯ, ನೈರ್ಮಲ್ಯ ಮತ್ತು ಪೋಷಣೆ ದಿನ (VHSND) ಆಯೋಜಿಸುವುದು.

2. **ಆರೋಗ್ಯ ಸೇತು ಕರ್ತವ್ಯ:** ಸಮುದಾಯದ ಜನರನ್ನು ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರದ (PHC) ಜೊತೆಗೆ ಬೆಸೆಯುವುದು ಮತ್ತು ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ 108 ನೆರವು ಒದಗಿಸುವುದು.`,
      hi: `### आशा एवं एएनएम कार्यकर्ताओं की मुख्य जिम्मेदारियां

1. **ग्राम स्तरीय स्वास्थ्य निगरानी:**
   - योग्य दंपत्ति, गर्भवती महिला और बाल टीकाकरण रजिस्टर को अद्यतन रखना.
   - प्रतिमाह ग्राम स्वास्थ्य, स्वच्छता एवं पोषण दिवस (VHSND) का आयोजन कराना.

2. **स्वास्थ्य सेतु की भूमिका:** ग्रामीण नागरिकों को प्राथमिक स्वास्थ्य केंद्र से जोड़ना और सरकारी स्वास्थ्य योजनाओं का लाभ घर-घर पहुंचाना.`
    }
  }
];

export class KnowledgeService {
  /**
   * Search knowledge documents using keyword and category filters
   */
  static searchDocuments(query, category = null, language = 'en') {
    const qLower = (query || '').toLowerCase().trim();
    if (!qLower && (!category || category === 'all')) {
      return APPROVED_KNOWLEDGE_DOCUMENTS;
    }

    return APPROVED_KNOWLEDGE_DOCUMENTS.filter(doc => {
      // Category filter
      if (category && category !== 'all' && doc.category !== category) {
        return false;
      }

      if (!qLower) return true;

      // Keyword & Content matching
      const matchesKeyword = doc.keywords.some(k => k.toLowerCase().includes(qLower) || qLower.includes(k.toLowerCase()));
      const matchesTitle = doc.title.toLowerCase().includes(qLower);
      const matchesSummary = doc.summary.toLowerCase().includes(qLower);
      const langContent = doc.content[language] || doc.content.en;
      const matchesContent = langContent.toLowerCase().includes(qLower);

      return matchesKeyword || matchesTitle || matchesSummary || matchesContent;
    });
  }

  /**
   * Get single document by ID
   */
  static getDocumentById(documentId) {
    return APPROVED_KNOWLEDGE_DOCUMENTS.find(d => d.documentId === documentId) || null;
  }
}
