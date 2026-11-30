/**
 * Meanly – Offline Phrasebook & Ambiguity Resolution Engine
 * 
 * Provides fallback travel translations and ambiguity detection across:
 * - Telugu (te)
 * - Hindi (hi)
 * - Bengali (bn)
 * - English (en)
 * 
 * Supports both native scripts and Latin-script / Romanized speech recognition outputs.
 */

// Normalizes text by lowercasing, stripping punctuation, and trimming extra spaces
export function normalizeText(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'?!।॥]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Ambiguity rules list
 * Each rule identifies ambiguous words and provides localized clarification questions and options.
 */
export const AMBIGUITY_RULES = [
  {
    id: 'kal',
    patterns: [
      /\bkal\b/i,
      /\bkaal\b/i,
      /कल/,
      /काल्/
    ],
    triggerLanguages: ['hi', 'en', 'bn'],
    questions: {
      hi: 'क्या आपका मतलब बीते हुए कल से है या आने वाले कल से?',
      en: 'Did you mean yesterday or tomorrow?',
      te: 'మీ ఉద్దేశం నిన్నటి గురించా లేదా రేపటి గురించా?',
      bn: 'আপনার কি গতকালের কথা বলছেন নাকি আগামীকালের?'
    },
    options: {
      yesterday: {
        id: 'yesterday',
        meaning: 'past / yesterday',
        labels: {
          hi: 'बीता हुआ कल (Yesterday)',
          en: 'Yesterday',
          te: 'నిన్న (Yesterday)',
          bn: 'গতকাল (Yesterday)'
        }
      },
      tomorrow: {
        id: 'tomorrow',
        meaning: 'future / tomorrow',
        labels: {
          hi: 'आने वाला कल (Tomorrow)',
          en: 'Tomorrow',
          te: 'రేపు (Tomorrow)',
          bn: 'আগামীকাল (Tomorrow)'
        }
      }
    }
  },
  {
    id: 'bank',
    patterns: [
      /\bbank\b/i,
      /\bbaank\b/i,
      /बैंक/,
      /ব্যাংক/,
      /బ్యాంకు/,
      /తీరం/
    ],
    triggerLanguages: ['en', 'hi', 'te', 'bn'],
    questions: {
      hi: 'क्या आपका मतलब पैसों के बैंक से है या नदी के किनारे से?',
      en: 'Did you mean a money bank or a river bank?',
      te: 'మీ ఉద్దేశం డబ్బుల బ్యాంకా లేదా నదీ తీరమా?',
      bn: 'আপনার কি টাকার ব্যাংক নাকি নদীর তীরের কথা বলছেন?'
    },
    options: {
      money_bank: {
        id: 'money_bank',
        meaning: 'financial institution / money bank',
        labels: {
          hi: 'पैसों का बैंक (Money Bank)',
          en: 'Money Bank',
          te: 'డబ్బుల బ్యాంకు (Money Bank)',
          bn: 'টাকার ব্যাংক (Money Bank)'
        }
      },
      river_bank: {
        id: 'river_bank',
        meaning: 'river edge / ghat / river bank',
        labels: {
          hi: 'नदी का किनारा (River Bank)',
          en: 'River Bank',
          te: 'నదీ తీరం (River Bank)',
          bn: 'নদীর তীর (River Bank)'
        }
      }
    }
  },
  {
    id: 'right',
    patterns: [
      /\bright\b/i,
      /राइट/,
      /రైట్/
    ],
    triggerLanguages: ['en', 'hi', 'te', 'bn'],
    questions: {
      hi: 'क्या आपका मतलब सही (ठीक) है या दाईं दिशा (Right turn)?',
      en: 'Did you mean correct/okay, or the right-hand turn?',
      te: 'మీ ఉద్దేశం సరైనదా లేదా కుడి వైపు మలుపా?',
      bn: 'আপনার কি সঠিক বোঝাচ্ছেন নাকি ডানদিকের দিক?'
    },
    options: {
      correct: {
        id: 'correct',
        meaning: 'correct / accurate',
        labels: {
          hi: 'सही / ठीक (Correct)',
          en: 'Correct / Okay',
          te: 'సరైనది (Correct)',
          bn: 'সঠিক (Correct)'
        }
      },
      direction: {
        id: 'direction',
        meaning: 'right-hand side / direction',
        labels: {
          hi: 'दाहिना / दाईं तरफ (Right side)',
          en: 'Right Turn / Side',
          te: 'కుడి వైపు (Right side)',
          bn: 'ডান দিক (Right side)'
        }
      }
    }
  },
  {
    id: 'change',
    patterns: [
      /\bchange\b/i,
      /चेंज/,
      /చేంజ్/,
      /চেঞ্জ/
    ],
    triggerLanguages: ['en', 'hi', 'te', 'bn'],
    questions: {
      hi: 'क्या आपका मतलब खुल्ले पैसे (छुट्टा) हैं या गाड़ी बदलना?',
      en: 'Did you mean coins/cash change, or switching vehicle/train?',
      te: 'మీ ఉద్దేశం చిల్లర డబ్బా లేదా బస్సు/రైలు మారడమా?',
      bn: 'আপনার কি খুচরো পয়সা বোঝাচ্ছেন নাকি গাড়ি পরিবর্তন?'
    },
    options: {
      currency: {
        id: 'currency',
        meaning: 'coins / small cash',
        labels: {
          hi: 'खुल्ले पैसे / छुट्टा (Coins)',
          en: 'Coins / Cash change',
          te: 'చిల్లర డబ్బులు (Coins)',
          bn: 'খুচরো পয়সা (Coins)'
        }
      },
      transfer: {
        id: 'transfer',
        meaning: 'switch bus/train/vehicle',
        labels: {
          hi: 'गाड़ी बदलना (Switch Vehicle)',
          en: 'Switch Bus/Train',
          te: 'బస్సు/రైలు మార్పిడి (Switch)',
          bn: 'গাড়ি পরিবর্তন (Switch Vehicle)'
        }
      }
    }
  }
];

/**
 * 25+ Common Travel Phrases in Telugu (te), Hindi (hi), Bengali (bn), English (en)
 * Includes keyword triggers, native script, and Romanized spellings.
 */
export const PHRASEBOOK = [
  // 1. Bus location tomorrow / yesterday (special Kal resolution)
  {
    id: 'bus_location_kal_tomorrow',
    context: 'kal_tomorrow',
    variants: {
      hi: ['kal bus kahan milegi', 'kal bus kahan se milegi', 'kal bus kahan aayegi', 'कल बस कहाँ मिलेगी', 'कल बस कहां मिलेगी'],
      te: ['repu bus ekkada dorukuthundi', 'repu bus ekkada vasthundi', 'రేపు బస్సు ఎక్కడ దొరుకుతుంది', 'రేపు బస్సు ఎక్కడి నుండి వస్తుంది'],
      bn: ['kal bus kothay pawa jabe', 'agamikal bus kothay pabo', 'কাল বাস কোথায় পাওয়া যাবে', 'আগামীকাল বাস কোথায় পাওয়া যাবে'],
      en: ['where will i get the bus tomorrow', 'where will the bus arrive tomorrow', 'tomorrow where is the bus']
    },
    translations: {
      te: 'రేపు బస్సు ఎక్కడ దొరుకుతుంది?',
      hi: 'कल बस कहाँ मिलेगी?',
      bn: 'আগামীকাল বাস কোথায় পাওয়া যাবে?',
      en: 'Where will I get the bus tomorrow?'
    },
    englishMeaning: 'Inquiring where to board the bus tomorrow'
  },
  {
    id: 'bus_location_kal_yesterday',
    context: 'kal_yesterday',
    variants: {
      hi: ['kal bus kahan gayi thi', 'kal bus kahan mili thi', 'कल बस कहाँ गई थी', 'कल बस कहां मिली थी'],
      te: ['ninna bus ekkada dorikindi', 'నిన్న బస్సు ఎక్కడ దొరికింది', 'నిన్న బస్సు ఎక్కడికి వెళ్లింది'],
      bn: ['gotokal bus kothay chhilo', 'গতকাল বাস কোথায় ছিল', 'গতকাল বাস কোথায় গিয়েছিল'],
      en: ['where was the bus yesterday', 'where did the bus depart yesterday']
    },
    translations: {
      te: 'నిన్న బస్సు ఎక్కడ దొరికింది?',
      hi: 'कल बस कहाँ मिली थी?',
      bn: 'গতকাল বাস কোথায় পাওয়া গিয়েছিল?',
      en: 'Where was the bus yesterday?'
    },
    englishMeaning: 'Inquiring about bus location from yesterday'
  },

  // 2. Asking price / How much is this
  {
    id: 'asking_price',
    variants: {
      hi: ['yeh kitne ka hai', 'iska daam kya hai', 'kitna paisa hua', 'kitna hua', 'yeh kitna hai', 'यह कितने का है', 'इसका दाम क्या है', 'कितना पैसा हुआ', 'कितना हुआ'],
      te: ['idi entha', 'dini vela entha', 'entha aindi', 'entha dabbulu', 'idi entha paduthundi', 'ఇది ఎంత', 'దీని వెల ఎంత', 'ఎంత అయింది', 'ఎంత డబ్బులు', 'ఈ ధర ఎంత', 'ఈ వెల ఎంత'],
      bn: ['etar daam koto', 'koto holo', 'koto taka', 'eta koto', 'এটার দাম কত', 'কত টাকা', 'কত হলো'],
      en: ['how much is this', 'what is the price', 'how much does it cost', 'how much for this', 'how much']
    },
    translations: {
      te: 'ఇది ఎంత? దీని ధర ఎంత?',
      hi: 'यह कितने का है? इसका दाम क्या है?',
      bn: 'এটার দাম কত? কত টাকা?',
      en: 'How much is this? What is the price?'
    },
    englishMeaning: 'Asking for the price of an item'
  },

  // 3. Asking directions / Where is the bus stand or station
  {
    id: 'directions_station',
    variants: {
      hi: ['bus stand kahan hai', 'railway station kahan hai', 'station kis taraf hai', 'rasta kahan hai', 'बस स्टैंड कहाँ है', 'रेलवे स्टेशन कहाँ है', 'स्टेशन किस तरफ है'],
      te: ['bus stand ekkada undi', 'railway station ekkada', 'station e vaipu', 'బస్సు స్టాండ్ ఎక్కడ ఉంది', 'రైల్వే స్టేషన్ ఎక్కడ', 'స్టేషన్ ఏ వైపు'],
      bn: ['bus stand kothay', 'railway station kothay', 'station kon dike', 'বাস স্ট্যান্ড কোথায়', 'রেল স্টেশন কোথায়', 'স্টেশন কোন দিকে'],
      en: ['where is the bus stand', 'where is the railway station', 'which way is the station', 'where is the bus station']
    },
    translations: {
      te: 'బస్సు స్టాండ్ ఎక్కడ ఉంది? స్టేషన్ ఏ వైపు?',
      hi: 'बस स्टैंड कहाँ है? स्टेशन किस तरफ है?',
      bn: 'বাস স্ট্যান্ড কোথায়? স্টেশন কোন দিকে?',
      en: 'Where is the bus stand? Which way to the station?'
    },
    englishMeaning: 'Asking for directions to the station or bus stand'
  },

  // 4. Train platform question
  {
    id: 'train_platform',
    variants: {
      hi: ['train kaun se platform par aayegi', 'platform number kya hai', 'train kahan aayegi', 'ट्रेन कौन से प्लेटफार्म पर आएगी', 'प्लेटफार्म नंबर क्या है'],
      te: ['train e platform mida vasthundi', 'platform number entha', 'ట్రైన్ ఏ ప్లాట్‌ఫారమ్ మీద వస్తుంది', 'ప్లాట్‌ఫారం నంబర్ ఎంత'],
      bn: ['train kon platforme ashbe', 'platform number koto', 'ট্রেন কোন প্ল্যাটফর্মে আসবে', 'প্ল্যাটফর্ম নম্বর কত'],
      en: ['which platform will the train arrive on', 'what is the platform number', 'which platform train']
    },
    translations: {
      te: 'రైలు ఏ ప్లాట్‌ఫారమ్‌పై వస్తుంది?',
      hi: 'ट्रेन कौन से प्लेटफार्म पर आएगी?',
      bn: 'ট্রেন কোন প্ল্যাটফর্মে আসবে?',
      en: 'Which platform will the train arrive on?'
    },
    englishMeaning: 'Inquiring which platform a train will stop at'
  },

  // 5. Auto / Taxi fare & meter
  {
    id: 'auto_fare_meter',
    variants: {
      hi: ['auto kitna loge', 'meter se chaloge kya', 'taxi ka kiraya kitna hai', 'ऑटो कितना लोगे', 'मीटर से चलोगे क्या', 'किराया कितना है'],
      te: ['auto ki entha teeskuntaru', 'meter tho vasthara', 'auto fare entha', 'ఆటోకి ఎంత తీసుకుంటారు', 'మీటర్ వేస్తారా', 'ఆటో ఛార్జ్ ఎంత'],
      bn: ['auto bhara koto', 'meter e jaben', 'taxi bhara koto', 'অটো ভাড়া কত', 'মিটারে যাবেন কি', 'ট্যাক্সি ভাড়া কত'],
      en: ['how much for the auto', 'will you go by meter', 'what is the taxi fare', 'how much for cab']
    },
    translations: {
      te: 'ఆటోకి ఎంత తీసుకుంటారు? మీటర్‌తో వస్తారా?',
      hi: 'ऑटो का कितना लोगे? मीटर से चलोगे क्या?',
      bn: 'অটোর ভাড়া কত? মিটারে যাবেন কি?',
      en: 'How much for the auto? Will you go by meter?'
    },
    englishMeaning: 'Negotiating auto or taxi ride fare and meter'
  },

  // 6. Where is the temple
  {
    id: 'temple_location',
    variants: {
      hi: ['mandir kahan hai', 'mandir kis taraf hai', 'temple kahan hai', 'मंदिर कहाँ है', 'मंदिर किस तरफ है', 'मंदिर का रास्ता'],
      te: ['gudi ekkada undi', 'mandiram e vaipu', 'devalayam ekkada', 'గుడి ఎక్కడ ఉంది', 'మందిరం ఏ వైపు ఉంది', 'దేవాలయం ఎక్కడ'],
      bn: ['mandir kothay', 'thakur ghor kothay', 'mandir kon dike', 'মন্দির কোথায়', 'মন্দির কোন দিকে'],
      en: ['where is the temple', 'which way is the temple', 'how to reach the temple']
    },
    translations: {
      te: 'గుడి ఎక్కడ ఉంది? ఏ మార్గంలో వెళ్ళాలి?',
      hi: 'मंदिर कहाँ है? किस रास्ते से जाना है?',
      bn: 'মন্দির কোথায়? কোন রাস্তা দিয়ে যেতে হবে?',
      en: 'Where is the temple? Which way should I go?'
    },
    englishMeaning: 'Asking for directions to the temple or holy place'
  },

  // 7. Where is the toilet / washroom
  {
    id: 'washroom_location',
    variants: {
      hi: ['toilet kahan hai', 'shauchalay kahan hai', 'bathroom kidhar hai', 'टॉयलेट कहाँ है', 'शौचालय कहाँ है', 'बाथरूम किधर है'],
      te: ['toilet ekkada undi', 'bathroom ekkada', 'shauchalayam ekkada undi', 'టాయిలెట్ ఎక్కడ ఉంది', 'బాత్‌రూమ్ ఎక్కడ', 'శౌచాలయం ఎక్కడ'],
      bn: ['toilet kothay', 'bathroom kothay', 'shouchagar kothay', 'টয়লেট কোথায়', 'বাথরুম কোথায়', 'শৌচাগার কোথায়'],
      en: ['where is the toilet', 'where is the restroom', 'where is the washroom', 'where is the bathroom']
    },
    translations: {
      te: 'టాయిలెట్ / వాష్‌రూమ్ ఎక్కడ ఉంది?',
      hi: 'शौचालय / बाथरूम कहाँ है?',
      bn: 'টয়লেট / বাথরুম কোথায়?',
      en: 'Where is the restroom / toilet?'
    },
    englishMeaning: 'Asking for the nearest restroom or washroom'
  },

  // 8. Drinking water
  {
    id: 'drinking_water',
    variants: {
      hi: ['peene ka paani kahan milega', 'paani chahiye', 'paani milega kya', 'पीने का पानी कहाँ मिलेगा', 'पानी चाहिए', 'पानी मिलेगा क्या'],
      te: ['thage neellu ekkada dorukuthayi', 'neellu kavali', 'mంచినీళ్ళు ఎక్కడ దొరుకుతాయి', 'తాగే నీళ్ళు కావాలి'],
      bn: ['khawar jol kothay pabo', 'jol pawa jabe', 'jol chai', 'খাওয়ার জল কোথায় পাব', 'জল পাওয়া যাবে কি', 'একটু জল দিন', 'জল কোথায় পাওয়া যাবে', 'জল কোথায় পাওয়া যাবে'],
      en: ['where can i get drinking water', 'i need water', 'is drinking water available', 'can i get water']
    },
    translations: {
      te: 'తాగే మంచినీళ్ళు ఎక్కడ దొరుకుతాయి?',
      hi: 'पीने का पानी कहाँ मिलेगा?',
      bn: 'খাওয়ার জল কোথায় পাওয়া যাবে?',
      en: 'Where can I get drinking water?'
    },
    englishMeaning: 'Asking for clean drinking water'
  },

  // 9. Food / Vegetarian restaurant
  {
    id: 'food_restaurant',
    variants: {
      hi: ['khana kahan milega', 'shuddh shakahari hotel kahan hai', 'khana khane ki jagah', 'खाना कहाँ मिलेगा', 'शुद्ध शाकाहारी होटल कहाँ है', 'भोजन कहाँ मिलेगा'],
      te: ['bhojanam ekkada dorukuthundi', 'tiffin hotel ekkada', 'shuddha shakahara hotel', 'భోజనం ఎక్కడ దొరుకుతుంది', 'టిఫిన్ హోటల్ ఎక్కడ', 'శాఖాహార హోటల్ ఎక్కడ'],
      bn: ['khabar kothay pawa jabe', 'bhalo hotel kothay', 'niramish khabar', 'খাবার কোথায় পাওয়া যাবে', 'ভালো খাবারের হোটেল কোথায়', 'নিরামিষ খাবার কোথায় পাব'],
      en: ['where can i get food', 'where is a vegetarian restaurant', 'where can i eat', 'good food hotel']
    },
    translations: {
      te: 'భోజనం ఎక్కడ దొరుకుతుంది? శాకాహార హోటల్ ఎక్కడ ఉంది?',
      hi: 'खाना कहाँ मिलेगा? शाकाहारी भोजनालय कहाँ है?',
      bn: 'খাবার কোথায় পাওয়া যাবে? নিরামিষ হোটেল কোথায় আছে?',
      en: 'Where can I get food? Where is a good restaurant?'
    },
    englishMeaning: 'Inquiring about food or restaurants nearby'
  },

  // 10. Hospital / Doctor / Medical help
  {
    id: 'hospital_medical',
    variants: {
      hi: ['hospital kahan hai', 'doctor kahan milenge', 'davakhana kahan hai', 'अस्पताल कहाँ है', 'डॉक्टर कहाँ मिलेंगे', 'दवाखाना कहाँ है', 'दवा की दुकान'],
      te: ['hospital ekkada undi', 'doctor ekkada untaru', 'mandula shop ekkada', 'హాస్పిటల్ ఎక్కడ ఉంది', 'డాక్టర్ ఎక్కడ దొరుకుతారు', 'మందుల షాప్ ఎక్కడ'],
      bn: ['hospital kothay', 'doctor kothay pabo', 'oushodher dokan', 'হাসপাতাল কোথায়', 'ডাক্তার কোথায় পাব', 'ওষুধের দোকান কোথায়'],
      en: ['where is the hospital', 'where can i find a doctor', 'where is the medical pharmacy', 'where is hospital']
    },
    translations: {
      te: 'దగ్గరలో హాస్పిటల్ ఎక్కడ ఉంది? డాక్టర్ ఎక్కడ దొరుకుతారు?',
      hi: 'नजदीकी अस्पताल कहाँ है? डॉक्टर कहाँ मिलेंगे?',
      bn: 'কাছের হাসপাতাল কোথায়? ডাক্তার কোথায় পাব?',
      en: 'Where is the nearest hospital or doctor?'
    },
    englishMeaning: 'Seeking medical assistance or a nearby hospital'
  },

  // 11. Please help me
  {
    id: 'please_help',
    variants: {
      hi: ['meri madad kijiye', 'kripya meri sahayata karein', 'help chahiye', 'मेरी मदद कीजिए', 'कृपया सहायता करें', 'मेरी मदद करो'],
      te: ['naku sahayamu cheyandi', 'dayachesi help cheyandi', 'naku sahayam kavali', 'నాకు సహాయం చేయండి', 'దయచేసి కాస్త సహాయం చేయండి'],
      bn: ['amake sahajjo korun', 'ektu help korun', 'daya kore amake sahajjo korun', 'আমাকে সাহায্য করুন', 'দয়া করে সাহায্য করুন'],
      en: ['please help me', 'can you help me', 'i need help', 'please assist me']
    },
    translations: {
      te: 'దయచేసి నాకు కాస్త సహాయం చేయండి.',
      hi: 'कृपया मेरी मदद कीजिए।',
      bn: 'দয়া করে আমাকে একটু সাহায্য করুন।',
      en: 'Please help me. Can you assist me?'
    },
    englishMeaning: 'Requesting urgent or polite assistance'
  },

  // 12. I don't understand
  {
    id: 'dont_understand',
    variants: {
      hi: ['mujhe samajh nahi aaya', 'main nahi samjha', 'samajh me nahi aa raha', 'मुझे समझ नहीं आया', 'मैं नहीं समझा', 'समझ नहीं आ रहा'],
      te: ['naku ardham kaledu', 'naku teliyadu', 'ardham kavadam ledu', 'నాకు అర్థం కాలేదు', 'నాకు అర్థం కావడం లేదు'],
      bn: ['ami bujhte parchhi na', 'bujhlam na', 'ami bujhi nai', 'আমি বুঝতে পারছি না', 'আমি বুঝলাম না'],
      en: ['i do not understand', 'i did not understand', 'i cannot understand', 'dont understand']
    },
    translations: {
      te: 'నాకు అర్థం కాలేదు.',
      hi: 'मुझे समझ नहीं आया।',
      bn: 'আমি বুঝতে পারছি না।',
      en: 'I do not understand.'
    },
    englishMeaning: 'Indicating lack of comprehension'
  },

  // 13. Please speak slowly
  {
    id: 'speak_slowly',
    variants: {
      hi: ['dheere boliye', 'kripya dheere baat karein', 'thoda aaram se boliye', 'धीरे बोलिए', 'कृपया धीरे बात करें', 'आराम से बोलिए'],
      te: ['dayachesi mellaga matladandi', 'mellaga cheppandi', 'దయచేసి మెల్లగా మాట్లాడండి', 'కాస్త నెమ్మదిగా చెప్పండి'],
      bn: ['dhire bolun', 'daya kore aste bolun', 'aste aste kotha bolun', 'আস্তে বলুন', 'দয়া করে ধীরে কথা বলুন'],
      en: ['please speak slowly', 'could you speak slower', 'speak slow please']
    },
    translations: {
      te: 'దయచేసి కాస్త నెమ్మదిగా మాట్లాడండి.',
      hi: 'कृपया थोड़ा धीरे बोलिए।',
      bn: 'দয়া করে একটু ধীরে কথা বলুন।',
      en: 'Please speak a little slowly.'
    },
    englishMeaning: 'Asking speaker to reduce their speaking pace'
  },

  // 14. How much to go to... (Fare inquiry)
  {
    id: 'how_much_to_go',
    variants: {
      hi: ['vahan jane ka kitna loge', 'jane ka kitna rupaye', 'kitna paisa loge jane ka', 'वहाँ जाने का कितना लोगे', 'जाने का कितना पैसा लगेगा'],
      te: ['akkadiki velladaniki entha', 'velladaniki entha avthundi', 'అక్కడికి వెళ్ళడానికి ఎంత తీసుకుంటారు?', 'వెళ్ళడానికి ఎంత అవుతుంది?'],
      bn: ['sekhane jete koto taka', 'jetey koto lagbe', 'সেখানে যেতে কত টাকা লাগবে?', 'যাবার ভাড়া কত?'],
      en: ['how much to go there', 'how much to go to that place', 'what is the fare to go']
    },
    translations: {
      te: 'అక్కడికి వెళ్ళడానికి ఎంత ఛార్జ్ అవుతుంది?',
      hi: 'वहाँ जाने का कितना किराया लगेगा?',
      bn: 'সেখানে যেতে কত ভাড়া লাগবে?',
      en: 'How much will it cost to go there?'
    },
    englishMeaning: 'Asking for fare to reach a destination'
  },

  // 15. Thank you
  {
    id: 'thank_you',
    variants: {
      hi: ['dhanyawad', 'shukriya', 'bahut dhanyawad', 'धन्यवाद', 'शुक्रिया', 'बहुत बहुत धन्यवाद'],
      te: ['dhanyavadamulu', 'chala thanks', 'chala kruthagnathalu', 'ధన్యవాదాలు', 'చాలా థాంక్స్'],
      bn: ['dhonnobad', 'onek dhonnobad', 'ধন্যবাদ', 'অনেক ধন্যবাদ'],
      en: ['thank you', 'thanks a lot', 'thank you very much']
    },
    translations: {
      te: 'చాలా ధన్యవాదాలు!',
      hi: 'बहुत-बहुत धन्यवाद!',
      bn: 'অনেক ধন্যবাদ!',
      en: 'Thank you very much!'
    },
    englishMeaning: 'Expressing gratitude'
  },

  // 16. Yes
  {
    id: 'yes_affirmative',
    variants: {
      hi: ['haan', 'ji haan', 'theek hai', 'sahi hai', 'हाँ', 'जी हाँ', 'ठीक है', 'सही है'],
      te: ['avunu', 'sare', 'alage', 'nijame', 'అవును', 'సరే', 'అలాగే'],
      bn: ['haan', 'hya', 'thik achhe', 'shotti', 'হ্যাঁ', 'ঠিক আছে', 'বেশ'],
      en: ['yes', 'yes that is correct', 'okay', 'sure', 'alright']
    },
    translations: {
      te: 'అవును, సరే.',
      hi: 'हाँ, ठीक है।',
      bn: 'হ্যাঁ, ঠিক আছে।',
      en: 'Yes, that is correct.'
    },
    englishMeaning: 'Affirmative response'
  },

  // 17. No
  {
    id: 'no_negative',
    variants: {
      hi: ['nahi', 'ji nahi', 'nahi chahiye', 'mat karo', 'नहीं', 'जी नहीं', 'नहीं चाहिए'],
      te: ['ledu', 'vaddu', 'kadu', 'లేదు', 'వద్దు', 'కాదు'],
      bn: ['na', 'dorkar nei', 'lagbe na', 'না', 'না লাগবে না'],
      en: ['no', 'no i do not want this', 'no thanks', 'nope']
    },
    translations: {
      te: 'లేదు, వద్దు.',
      hi: 'नहीं, मुझे नहीं चाहिए।',
      bn: 'না, লাগবে না।',
      en: 'No, I do not want this.'
    },
    englishMeaning: 'Negative response'
  },

  // 18. Please repeat
  {
    id: 'please_repeat',
    variants: {
      hi: ['phir se boliye', 'ek baar phir kehna', 'dobara boliye', 'फिर से बोलिए', 'एक बार फिर कहिए', 'दोबारा बोलिए'],
      te: ['malli cheppandi', 'inkosari cheppandi', 'మళ్ళీ చెప్పండి', 'ఇంకోసారి దయచేసి చెప్పండి'],
      bn: ['aar ekbar bolun', 'abar bolun', 'আরেকবার বলুন', 'আবার বলুন দয়া করে'],
      en: ['please repeat', 'could you repeat that', 'say that again please', 'repeat']
    },
    translations: {
      te: 'దయచేసి ఇంకోసారి మళ్ళీ చెప్పండి.',
      hi: 'कृपया एक बार फिर से बोलिए।',
      bn: 'দয়া করে আরেকবার বলুন।',
      en: 'Could you please repeat that?'
    },
    englishMeaning: 'Asking to repeat what was just said'
  },

  // 19. Bus timing / departure
  {
    id: 'bus_departure_time',
    variants: {
      hi: ['bus kab chalegi', 'bus kab niklegi', 'kitne baje bus hai', 'बस कब चलेगी', 'बस कब निकलेगी', 'कितने बजे बस है'],
      te: ['bus eppudu bayaluderuthundi', 'bus eppudu vasthundi', 'బస్సు ఎప్పుడు బయలుదేరుతుంది', 'బస్సు టైం ఎంత'],
      bn: ['bus kokhon chharbe', 'bus kototay ashbe', 'বাস কখন ছাড়বে', 'বাস কখন আসবে'],
      en: ['when will the bus leave', 'what time is the bus', 'when is departure']
    },
    translations: {
      te: 'బస్సు ఎప్పుడు బయలుదేరుతుంది?',
      hi: 'बस कब निकलेगी / चलेगी?',
      bn: 'বাস কখন ছাড়বে?',
      en: 'When will the bus leave?'
    },
    englishMeaning: 'Asking when the bus will leave or depart'
  },

  // 20. Ticket counter
  {
    id: 'ticket_counter',
    variants: {
      hi: ['ticket counter kahan hai', 'ticket kahan milega', 'टूरिस्ट टिकट कहाँ मिलेगा', 'टिकट काउंटर कहाँ है', 'टिकट कहाँ मिलेगा'],
      te: ['ticket counter ekkada undi', 'ticket ekkada dorukuthundi', 'టికెట్ కౌంటర్ ఎక్కడ ఉంది', 'టికెట్ ఎక్కడ తీసుకోవాలి'],
      bn: ['ticket counter kothay', 'ticket kothay pabo', 'টিকিট কাউন্টার কোথায়', 'টিকিট কোথায় পাব'],
      en: ['where is the ticket counter', 'where can i get a ticket', 'ticket booking window']
    },
    translations: {
      te: 'టికెట్ కౌంటర్ ఎక్కడ ఉంది? టికెట్ ఎక్కడ తీసుకోవాలి?',
      hi: 'टिकट काउंटर कहाँ है? टिकट कहाँ मिलेगा?',
      bn: 'টিকিট কাউন্টার কোথায়? টিকিট কোথা থেকে পাব?',
      en: 'Where is the ticket counter? Where can I buy tickets?'
    },
    englishMeaning: 'Inquiring about ticket counter location'
  },

  // 21. Hotel / Room to stay
  {
    id: 'hotel_room_stay',
    variants: {
      hi: ['rukne ke liye room kahan milega', 'hotel kahan hai', 'dharamshala kahan hai', 'रुकने के लिए कमरा कहाँ मिलेगा', 'होटल कहाँ है', 'धर्मशाला कहाँ है'],
      te: ['undadaniki room ekkada dorukuthundi', 'lodge ekkada undi', 'dharamashala ekkada', 'ఉండటానికి గది ఎక్కడ దొరుకుతుంది', 'లాడ్జి ఎక్కడ ఉంది'],
      bn: ['thakar jaiga kothay', 'room kothay pabo', 'hotel kothay', 'থাকার ঘর কোথায় পাব', 'হোটেল কোথায় আছে'],
      en: ['where can i find a room to stay', 'where is a hotel', 'where is lodge or dharamshala']
    },
    translations: {
      te: 'ఉండటానికి గది లేదా లాడ్జి ఎక్కడ దొరుకుతుంది?',
      hi: 'ठहरने के लिए कमरा या होटल कहाँ मिलेगा?',
      bn: 'থাকার জন্য হোটেল বা রুম কোথায় পাব?',
      en: 'Where can I find a room to stay or hotel?'
    },
    englishMeaning: 'Looking for a lodge, hotel or shelter for accommodation'
  },

  // 22. Luggage / Bag keeping
  {
    id: 'luggage_storage',
    variants: {
      hi: ['bag kahan rakh sakte hain', 'cloak room kahan hai', 'saaman kahan rakhein', 'सामान कहाँ रख सकते हैं', 'क्लोक रूम कहाँ है'],
      te: ['luggage ekkada pettavachu', 'cloak room ekkada', 'సామాన్లు ఎక్కడ భద్రపరచవచ్చు', 'క్లోక్ రూమ్ ఎక్కడ'],
      bn: ['bag kothay rakha jabe', 'luggage kothay rakhbo', 'cloak room kothay', 'ব্যাগ কোথায় রাখতে পারি', 'মালপত্র কোথায় রাখব'],
      en: ['where can i keep my bag', 'where is the cloak room', 'where can i store luggage']
    },
    translations: {
      te: 'సామాన్లు లేదా బ్యాగులు ఎక్కడ భద్రపరచవచ్చు?',
      hi: 'सामान या बैग कहाँ सुरक्षित रख सकते हैं?',
      bn: 'ব্যাগ বা মালপত্র কোথায় নিরাপদে রাখতে পারি?',
      en: 'Where can I keep my luggage or bag safely?'
    },
    englishMeaning: 'Inquiring about cloak room or bag storage facility'
  },

  // 23. Ambiguity phrase: Money Bank vs River Bank
  {
    id: 'bank_money_direction',
    context: 'bank_money',
    variants: {
      hi: ['bank kahan hai', 'paisa nikalna hai bank kahan hai', 'बैंक कहाँ है', 'पैसा निकालने का बैंक कहाँ है'],
      te: ['bank ekkada undi', 'dabbulu theeyali bank ekkada', 'బ్యాంకు ఎక్కడ ఉంది'],
      bn: ['bank kothay', 'taka tolar bank kothay', 'ব্যাংক কোথায়'],
      en: ['where is the bank', 'where is the money bank', 'where can i find a bank']
    },
    translations: {
      te: 'డబ్బుల బ్యాంకు లేదా ఏటీఎం ఎక్కడ ఉంది?',
      hi: 'पैसों का बैंक या एटीएम कहाँ है?',
      bn: 'টাকার ব্যাংক বা এটিএম কোথায় আছে?',
      en: 'Where is the financial bank or ATM?'
    },
    englishMeaning: 'Asking for the location of a money bank'
  },
  {
    id: 'bank_river_direction',
    context: 'bank_river',
    variants: {
      hi: ['nadi ka kinaara kahan hai', 'ghat kahan hai', 'नदी का किनारा कहाँ है', 'घाट कहाँ है'],
      te: ['nadi theeram ekkada', 'revu ekkada', 'నదీ తీరం ఎక్కడ ఉంది'],
      bn: ['nodir teer kothay', 'ghat kothay', 'নদীর তীর কোথায়'],
      en: ['where is the river bank', 'where is the river ghat']
    },
    translations: {
      te: 'నదీ తీరం లేదా ఘాట్ ఎక్కడ ఉంది?',
      hi: 'नदी का किनारा या घाट कहाँ है?',
      bn: 'নদীর তীর বা ঘাট কোথায় আছে?',
      en: 'Where is the river bank or ghat?'
    },
    englishMeaning: 'Asking for the location of the river bank / river side'
  },

  // 24. Ambiguity phrase: Right direction vs Right / Correct
  {
    id: 'right_turn_direction',
    context: 'right_direction',
    variants: {
      hi: ['right side mudna hai kya', 'right kahan hai', 'right turn kis taraf hai', 'राइट साइड मुड़ना है क्या'],
      te: ['right ki vellala', 'kudi vaipu thiragala', 'రైట్ సైడ్ తిరగాలా'],
      bn: ['right e jete hobe', 'dan dike jabo', 'ডান দিকে ঘুরতে হবে কি'],
      en: ['should i turn right', 'which way is right side', 'take right turn']
    },
    translations: {
      te: 'కుడి వైపు మలుపు తిరగాలా?',
      hi: 'क्या दाहिनी तरफ (Right) मुड़ना है?',
      bn: 'ডান দিকে ঘুরতে হবে কি?',
      en: 'Should I take the right-hand turn?'
    },
    englishMeaning: 'Inquiring about taking the right-hand turn'
  },
  {
    id: 'right_correct_affirmation',
    context: 'right_correct',
    variants: {
      hi: ['kya yeh right hai', 'kya yeh theek hai', 'kya yeh sahi hai', 'क्या यह राइट है', 'क्या यह सही है'],
      te: ['idi right aa', 'idi sarainadena', 'ఇది రైటేనా', 'ఇది సరైనదేనా'],
      bn: ['eta ki right', 'eta ki thik', 'এটা কি সঠিক'],
      en: ['is this right', 'is this correct', 'am i right']
    },
    translations: {
      te: 'ఇది సరైనదేనా? కరెక్టేనా?',
      hi: 'क्या यह सही / ठीक है?',
      bn: 'এটা কি সঠিক / ঠিক?',
      en: 'Is this correct and accurate?'
    },
    englishMeaning: 'Asking whether something is correct'
  },

  // 25. Ambiguity phrase: Change (Coins) vs Change (Switch Train/Bus)
  {
    id: 'change_coins_currency',
    context: 'change_currency',
    variants: {
      hi: ['change hai kya', 'chhutte paise hain kya', 'khulle hain kya', 'चेंज है क्या', 'छुट्टे पैसे हैं क्या'],
      te: ['change unda', 'chillara unda', 'చేంజ్ ఉందా', 'చిల్లర డబ్బులు ఉన్నాయా'],
      bn: ['change achhe', 'khuchro achhe', 'চেঞ্জ আছে কি', 'খুচরো পয়সা আছে কি'],
      en: ['do you have change', 'do you have coins', 'give me change']
    },
    translations: {
      te: 'మీ దగ్గర చిల్లర డబ్బులు (చేంజ్) ఉన్నాయా?',
      hi: 'क्या आपके पास छुट्टे पैसे (चेंज) हैं?',
      bn: 'আপনার কাছে কি খুচরো পয়সা (চেঞ্জ) আছে?',
      en: 'Do you have coins / small cash change?'
    },
    englishMeaning: 'Asking for small currency or coin change'
  },
  {
    id: 'change_transfer_vehicle',
    context: 'change_transfer',
    variants: {
      hi: ['kahan change karna hai', 'gaadi kahan badalni hai', 'bus change kahan karni hai', 'कहाँ चेंज करना है', 'गाड़ी कहाँ बदलनी है'],
      te: ['ekkada bus change cheyali', 'ekkada marali', 'ఎక్కడ బస్సు చేంజ్ చేయాలి', 'ఎక్కడ మారాలి'],
      bn: ['kothay bus change korbo', 'gadi kothay bodlate hobe', 'কোথায় গাড়ি পরিবর্তন করতে হবে'],
      en: ['where to change bus', 'where do i transfer', 'where do i switch train']
    },
    translations: {
      te: 'నేను ఎక్కడ బస్సు / రైలు మారాలి (చేంజ్ చేయాలి)?',
      hi: 'मुझे कहाँ गाड़ी / बस बदलनी (चेंज करनी) होगी?',
      bn: 'আমাকে কোথায় গাড়ি / বাস বদলাতে হবে?',
      en: 'Where do I need to transfer or change vehicles?'
    },
    englishMeaning: 'Inquiring where to switch or transfer to another vehicle'
  }
];

/**
 * Checks if the text triggers any ambiguity rules.
 * Returns clarification payload if ambiguity is detected.
 */
export function checkAmbiguity(text, speakerLang = 'hi') {
  const norm = normalizeText(text);
  if (!norm) return null;

  for (const rule of AMBIGUITY_RULES) {
    const isTriggerLang = !rule.triggerLanguages || rule.triggerLanguages.includes(speakerLang);
    if (!isTriggerLang) continue;

    const matched = rule.patterns.some(pattern => pattern.test(norm));
    if (matched) {
      const qSpeaker = rule.questions[speakerLang] || rule.questions['en'];
      const qEnglish = rule.questions['en'];

      const optionEntries = Object.values(rule.options);
      const options = optionEntries.map(opt => ({
        id: opt.id,
        label: opt.labels[speakerLang] || opt.labels['en'],
        meaning: opt.meaning
      }));

      return {
        ruleId: rule.id,
        question: qEnglish,
        speakerQuestion: qSpeaker,
        options: options
      };
    }
  }

  return null;
}

/**
 * Generic question words and conversational stopwords across supported Indian languages and English.
 * These words must not alone trigger a phrasebook match without at least one meaningful content word.
 */
export const GENERIC_QUESTION_WORDS = new Set([
  // Telugu
  'ఎంత', 'ఏమి', 'ఏంటి', 'ఏం', 'ఎక్కడ', 'ఎప్పుడు', 'ఎలా', 'ఎందుకు', 'ఎవరు', 'ఇది', 'ఉంది', 'ఉన్నాయి',
  'entha', 'emi', 'enti', 'em', 'ekkada', 'eppudu', 'ela', 'evaru', 'idi', 'undi',
  // Hindi
  'कहाँ', 'कहा', 'किधर', 'कितना', 'कितने', 'कितनी', 'क्या', 'कब', 'कैसे', 'क्यों', 'कौन', 'है', 'हैं', 'थी', 'था',
  'kahan', 'kaha', 'kidhar', 'kitna', 'kitne', 'kya', 'kab', 'kaise', 'kyun', 'kaun', 'hai', 'hain', 'thi', 'tha',
  // Bengali
  'কোথায়', 'কোথাই', 'কত', 'কি', 'কী', 'কখন', 'কেমন', 'কেন', 'কে', 'আছে', 'হলো',
  'kothay', 'kothai', 'koto', 'ki', 'kokhon', 'kemon', 'keno', 'ke', 'achhe', 'holo',
  // English
  'what', 'where', 'how', 'much', 'many', 'when', 'why', 'which', 'who', 'is', 'are', 'the', 'this', 'that', 'there'
]);

/**
 * Calculates token-level Jaccard similarity and substring coverage.
 * Requires at least one meaningful (non-generic) token match unless strings are identical.
 */
function scoreMatch(normInput, normCandidate) {
  if (normInput === normCandidate) return 1.0;

  const inputTokens = normInput.split(' ').filter(Boolean);
  const candTokens = normCandidate.split(' ').filter(Boolean);

  if (inputTokens.length === 0 || candTokens.length === 0) return 0;

  const meaningfulInput = inputTokens.filter(t => !GENERIC_QUESTION_WORDS.has(t));
  const meaningfulCand = candTokens.filter(t => !GENERIC_QUESTION_WORDS.has(t));

  // If both input and candidate have meaningful tokens, at least one meaningful token MUST match!
  // Sharing only generic question words (e.g. 'ఎంత', 'how', 'kahan') is strictly rejected.
  if (meaningfulInput.length > 0 && meaningfulCand.length > 0) {
    let meaningfulMatchFound = false;
    for (const inToken of meaningfulInput) {
      for (const candToken of meaningfulCand) {
        if (inToken === candToken ||
           (inToken.length >= 4 && candToken.startsWith(inToken)) ||
           (candToken.length >= 4 && inToken.startsWith(candToken))) {
          meaningfulMatchFound = true;
          break;
        }
      }
      if (meaningfulMatchFound) break;
    }

    if (!meaningfulMatchFound) {
      return 0; // No meaningful content overlap
    }
  }

  // Check substring match only when meaningful overlap exists and length ratio is significant
  if (normCandidate.includes(normInput) || normInput.includes(normCandidate)) {
    const lenRatio = Math.min(normInput.length, normCandidate.length) / Math.max(normInput.length, normCandidate.length);
    if (lenRatio >= 0.5) {
      return 0.7 + 0.3 * lenRatio;
    }
  }

  const candSet = new Set(candTokens);

  let meaningfulIntersection = 0;
  for (const token of meaningfulInput) {
    for (const ct of meaningfulCand) {
      if (token === ct || (token.length >= 4 && ct.startsWith(token)) || (ct.length >= 4 && token.startsWith(ct))) {
        meaningfulIntersection++;
        break;
      }
    }
  }

  const totalMeaningful = meaningfulInput.length + meaningfulCand.length - meaningfulIntersection;
  if (totalMeaningful <= 0) return 0;

  const meaningfulScore = meaningfulIntersection / totalMeaningful;

  // Small bonus if generic question words also align
  let genericBonus = 0;
  for (const token of inputTokens) {
    if (GENERIC_QUESTION_WORDS.has(token) && candSet.has(token)) {
      genericBonus = 0.08;
      break;
    }
  }

  return Math.min(1.0, meaningfulScore + genericBonus);
}

/**
 * Finds the closest matching phrase from the offline phrasebook.
 * Can filter by clarified context if ambiguity was previously resolved.
 */
export function matchPhrase(text, sourceLang, clarifiedMeaning = null) {
  const normInput = normalizeText(text);
  if (!normInput) return null;

  let bestEntry = null;
  let bestScore = 0;

  for (const entry of PHRASEBOOK) {
    // If a clarified meaning or context was provided, prioritize matching contexts
    if (clarifiedMeaning) {
      const cm = clarifiedMeaning.toLowerCase();
      if (entry.context) {
        if (cm.includes('tomorrow') && entry.context !== 'kal_tomorrow') continue;
        if (cm.includes('yesterday') && entry.context !== 'kal_yesterday') continue;
        if (cm.includes('money') && entry.context !== 'bank_money') continue;
        if (cm.includes('river') && entry.context !== 'bank_river') continue;
        if (cm.includes('turn') && entry.context !== 'right_direction') continue;
        if (cm.includes('correct') && entry.context !== 'right_correct') continue;
        if (cm.includes('coin') && entry.context !== 'change_currency') continue;
        if (cm.includes('switch') && entry.context !== 'change_transfer') continue;
      }
    }

    // Check all variants in the source language, plus English and Hindi fallback variants
    const candidateVariants = [
      ...(entry.variants[sourceLang] || []),
      ...(entry.variants['en'] || []),
      ...(entry.variants['hi'] || [])
    ];

    for (const variant of candidateVariants) {
      const normCandidate = normalizeText(variant);
      const score = scoreMatch(normInput, normCandidate);

      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }
  }

  // Raised threshold: match must be strong (>= 0.55) to prevent accidental collisions
  if (bestEntry && bestScore >= 0.55) {
    return {
      entry: bestEntry,
      score: bestScore
    };
  }

  return null;
}
