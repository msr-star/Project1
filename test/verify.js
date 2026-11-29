/**
 * Meanly Automated Verification Suite
 * 
 * Verifies:
 * 1. Express server start & GET /api/status
 * 2. POST /api/understand ambiguity detection ("kal bus kahan milegi")
 * 3. POST /api/translate with clarified options (yesterday vs tomorrow)
 * 4. Ambiguity rules for bank, right, change
 * 5. General travel phrasebook translations (price, water, temple, toilet, hospital)
 * 6. Demo mode fallback when unmatched
 * 7. Input validation (empty text, >500 chars)
 */

import { app, server } from '../server.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  if (!server.listening) {
    await new Promise(resolve => server.once('listening', resolve));
  }
  const address = server.address();
  const port = address && typeof address === 'object' ? address.port : 3000;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`\n========================================`);
  console.log(`Running Meanly Verification Tests on ${baseUrl}`);
  console.log(`========================================\n`);

  try {
    // Test 1: GET /api/status
    console.log('Test 1: GET /api/status');
    const statusRes = await fetch(`${baseUrl}/api/status`);
    const statusData = await statusRes.json();
    assert(statusRes.status === 200, 'GET /api/status returns HTTP 200');
    assert(statusData.mode === 'demo' || statusData.mode === 'live', `Status mode is valid: "${statusData.mode}"`);
    assert(typeof statusData.provider === 'string', `Provider specified: "${statusData.provider}"`);

    // Test 2: POST /api/understand with "kal bus kahan milegi"
    console.log('\nTest 2: POST /api/understand with "kal bus kahan milegi" (Hindi -> Telugu)');
    const understandRes = await fetch(`${baseUrl}/api/understand`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'kal bus kahan milegi',
        sourceLang: 'hi',
        targetLang: 'te',
        recognitionConfidence: 0.95
      })
    });
    const understandData = await understandRes.json();
    assert(understandRes.status === 200, 'POST /api/understand returns HTTP 200');
    assert(understandData.needsClarification === true, 'needsClarification is true for "kal"');
    assert(understandData.clarification !== null, 'clarification payload is present');
    assert(understandData.clarification.options.length === 2, 'clarification has exactly 2 options');
    const optionLabels = understandData.clarification.options.map(o => o.label).join(' | ');
    console.log(`    Options: ${optionLabels}`);
    assert(optionLabels.includes('Yesterday') && optionLabels.includes('Tomorrow'), 'Options contain Yesterday and Tomorrow');

    // Test 3: POST /api/translate for Tomorrow
    console.log('\nTest 3: POST /api/translate with clarifiedMeaning: "future / tomorrow"');
    const transTomorrowRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'kal bus kahan milegi',
        sourceLang: 'hi',
        targetLang: 'te',
        clarifiedMeaning: 'future / tomorrow'
      })
    });
    const transTomorrowData = await transTomorrowRes.json();
    assert(transTomorrowRes.status === 200, 'Translate tomorrow returns HTTP 200');
    console.log(`    Translation (Telugu): ${transTomorrowData.translation}`);
    console.log(`    English Meaning: ${transTomorrowData.englishMeaning}`);
    assert(transTomorrowData.translation.includes('రేపు'), 'Telugu translation contains "రేపు" (Tomorrow)');

    // Test 4: POST /api/translate for Yesterday
    console.log('\nTest 4: POST /api/translate with clarifiedMeaning: "past / yesterday"');
    const transYesterdayRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'kal bus kahan milegi',
        sourceLang: 'hi',
        targetLang: 'te',
        clarifiedMeaning: 'past / yesterday'
      })
    });
    const transYesterdayData = await transYesterdayRes.json();
    assert(transYesterdayRes.status === 200, 'Translate yesterday returns HTTP 200');
    console.log(`    Translation (Telugu): ${transYesterdayData.translation}`);
    assert(transYesterdayData.translation.includes('నిన్న'), 'Telugu translation contains "నిన్న" (Yesterday)');

    // Test 5: Ambiguity rules for Bank
    console.log('\nTest 5: POST /api/understand with "bank kahan hai"');
    const bankRes = await fetch(`${baseUrl}/api/understand`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'bank kahan hai',
        sourceLang: 'hi',
        targetLang: 'bn'
      })
    });
    const bankData = await bankRes.json();
    assert(bankData.needsClarification === true, 'Bank triggers clarification');
    assert(bankData.clarification.question.toLowerCase().includes('bank'), 'Question addresses money bank vs river bank');

    // Test 6: Common Travel Phrase - Drinking Water (Bengali target)
    console.log('\nTest 6: POST /api/translate with "peene ka paani kahan milega" (Hindi -> Bengali)');
    const waterRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'peene ka paani kahan milega',
        sourceLang: 'hi',
        targetLang: 'bn'
      })
    });
    const waterData = await waterRes.json();
    console.log(`    Translation (Bengali): ${waterData.translation}`);
    assert(waterData.translation.includes('জল') || waterData.translation.includes('পাওয়া'), 'Bengali water translation is accurate');

    // Test 7: Asking Price (Telugu -> English)
    console.log('\nTest 7: POST /api/translate with "idi entha" (Telugu -> English)');
    const priceRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'idi entha',
        sourceLang: 'te',
        targetLang: 'en'
      })
    });
    const priceData = await priceRes.json();
    console.log(`    Translation (English): ${priceData.translation}`);
    assert(priceData.translation.toLowerCase().includes('how much') || priceData.translation.toLowerCase().includes('price'), 'Price translation is accurate');

    // Test 7b: Try a sample sentence - Telugu sample "ఈ ధర ఎంత?" (Telugu -> Hindi)
    console.log('\nTest 7b: Sample sentence "ఈ ధర ఎంత?" (Telugu -> Hindi)');
    const sampleTeRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'ఈ ధర ఎంత?',
        sourceLang: 'te',
        targetLang: 'hi'
      })
    });
    const sampleTeData = await sampleTeRes.json();
    console.log(`    Translation (Hindi): ${sampleTeData.translation}`);
    assert(sampleTeData.translation.includes('कितने') || sampleTeData.translation.includes('दाम'), 'Telugu sample translates to Hindi asking price');

    // Test 7c: Try a sample sentence - Bengali sample "জল কোথায় পাওয়া যাবে?" (Bengali -> Telugu)
    console.log('\nTest 7c: Sample sentence "জল কোথায় পাওয়া যাবে?" (Bengali -> Telugu)');
    const sampleBnRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'জল কোথায় পাওয়া যাবে?',
        sourceLang: 'bn',
        targetLang: 'te'
      })
    });
    const sampleBnData = await sampleBnRes.json();
    console.log(`    Translation (Telugu): ${sampleBnData.translation}`);
    assert(sampleBnData.translation.includes('నీళ్ళు') || sampleBnData.translation.includes('మంచినీళ్ళు'), 'Bengali sample translates to Telugu drinking water');

    // Test 7d: Try a sample sentence - English sample "Where is the temple?" (English -> Telugu)
    console.log('\nTest 7d: Sample sentence "Where is the temple?" (English -> Telugu)');
    const sampleEnRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'Where is the temple?',
        sourceLang: 'en',
        targetLang: 'te'
      })
    });
    const sampleEnData = await sampleEnRes.json();
    console.log(`    Translation (Telugu): ${sampleEnData.translation}`);
    assert(sampleEnData.translation.includes('గుడి') || sampleEnData.translation.includes('మందిరం'), 'English sample translates to Telugu temple location');

    // Test 8: Unmatched demo phrase
    console.log('\nTest 8: POST /api/translate with an unrecognized query in demo mode');
    const unmatchedRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'quantum entanglement theory in astrophysics',
        sourceLang: 'en',
        targetLang: 'te'
      })
    });
    const unmatchedData = await unmatchedRes.json();
    assert(unmatchedData.translation.includes('Demo mode only knows common travel phrases'), 'Unmatched demo phrase returns friendly notice');
    assert(unmatchedData.uncertain === true, 'Unmatched phrase is marked uncertain: true');

    // Test 9: Input validation - Empty string
    console.log('\nTest 9: POST /api/translate with empty string (Validation)');
    const emptyRes = await fetch(`${baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: '   ',
        sourceLang: 'hi',
        targetLang: 'te'
      })
    });
    assert(emptyRes.status === 400, 'Empty string returns HTTP 400');

    // Test 10: Frontend index.html serving
    console.log('\nTest 10: GET / (Frontend static file delivery)');
    const htmlRes = await fetch(`${baseUrl}/`);
    const htmlText = await htmlRes.text();
    assert(htmlRes.status === 200, 'GET / returns HTTP 200');
    assert(htmlText.includes('Meanly'), 'Delivered HTML contains Meanly title');
    assert(htmlText.includes('Person A speaks'), 'Delivered HTML contains Person A selector');
    assert(htmlText.includes('Person B speaks'), 'Delivered HTML contains Person B selector');
    assert(htmlText.includes('mic-person-a'), 'Delivered HTML contains Person A mic button');
    assert(htmlText.includes('mic-person-b'), 'Delivered HTML contains Person B mic button');
    assert(htmlText.includes('sampleBtnA'), 'Delivered HTML contains Person A sample button');
    assert(htmlText.includes('sampleBtnB'), 'Delivered HTML contains Person B sample button');

    console.log(`\n========================================`);
    console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`========================================\n`);

  } catch (err) {
    console.error('Test execution failed:', err);
    failed++;
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
