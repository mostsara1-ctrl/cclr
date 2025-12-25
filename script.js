let db = JSON.parse(localStorage.getItem('distinctive_db')) || [];

function toggleTheme() { document.body.classList.toggle('dark-mode'); }

// محرك التلوين المتطور لفصل الشدة والتنوين والمدود
function colorizeText() {
    const text = document.getElementById('inputText').value;
    const charColor = document.getElementById('charColor').value;
    const mColor = document.getElementById('mad').value;
    const shColor = document.getElementById('shadda').value;
    const fSize = document.getElementById('fontSizeRange').value;
    const fFamily = document.getElementById('fontFamily').value;

    const colors = {
        '\u064E': document.getElementById('fatha').value, // فتحة
        '\u064F': document.getElementById('damma').value, // ضمة
        '\u0650': document.getElementById('kasra').value, // كسرة
        '\u0652': document.getElementById('sukun').value, // سكون
        '\u064B': document.getElementById('tanwin').value, // تنوين فتح
        '\u064C': document.getElementById('tanwin').value, // تنوين ضم
        '\u064D': document.getElementById('tanwin').value, // تنوين كسر
        '\u0651': shColor // الشدة
    };

    let html = "";
    const chars = Array.from(text);

    for (let i = 0; i < chars.length; i++) {
        let char = chars[i];
        let next = chars[i+1];
        let afterNext = chars[i+2];

        if (colors[char]) continue; // تخطي الحركات المعالجة

        // 1. معالجة الشدة + الحركة (مثلاً: بَّ)
        if (next === '\u0651' && afterNext && colors[afterNext]) {
            html += `<span style="color:${charColor}">${char}</span><span style="color:${shColor}">\u0651</span><span style="color:${colors[afterNext]}">${afterNext}</span>`;
            i += 2;
        } 
        // 2. معالجة الحرف + الحركة/التنوين/الشدة
        else if (next && colors[next]) {
            html += `<span style="color:${charColor}">${char}</span><span style="color:${colors[next]}">${next}</span>`;
            i++;
        } 
        // 3. معالجة حروف المد
        else if (['ا', 'و', 'ي', 'ى'].includes(char)) {
            html += `<span style="color:${mColor}">${char}</span>`;
        } 
        // 4. الحرف العادي
        else {
            html += `<span style="color:${charColor}">${char}</span>`;
        }
    }

    const res = document.getElementById('result');
    res.innerHTML = html;
    res.style.fontSize = fSize + 'px';
    res.style.fontFamily = fFamily;
    document.getElementById('printArea').innerHTML = html;
}

// القراءة الآلية
function speakText() {
    const text = document.getElementById('inputText').value;
    if (!text) return;
    window.speechSynthesis.cancel();
    const ut = new SpeechSynthesisUtterance(text);
    ut.lang = 'ar-SA';
    ut.rate = 0.8;
    window.speechSynthesis.speak(ut);
}

// استخراج النص من الصورة
async function processImage() {
    const file = document.getElementById('imageInput').files[0];
    if(!file) return;
    const worker = await Tesseract.createWorker('ara');
    const ret = await worker.recognize(file);
    document.getElementById('inputText').value = ret.data.text;
    await worker.terminate();
    colorizeText();
}

// الحفظ والأرشيف
function saveToApp() {
    const txt = document.getElementById('inputText').value;
    if(!txt) return;
    db.push({ text: txt, date: new Date().toLocaleString() });
    localStorage.setItem('distinctive_db', JSON.stringify(db));
    renderArchive();
}

function renderArchive() {
    const list = document.getElementById('archiveList');
    list.innerHTML = db.map((item, idx) => `
        <div class="archive-item">
            <span>${item.text.substring(0,25)}...</span>
            <button onclick="loadText(${idx})" style="background:var(--main); color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">فتح</button>
        </div>
    `).reverse().join('');
}

function loadText(idx) {
    document.getElementById('inputText').value = db[idx].text;
    colorizeText();
}

function openInNewWindow() {
    const content = document.getElementById('result').innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`<html dir="rtl"><body style="padding:50px; text-align:right;">${content}</body></html>`);
}

window.onload = () => { renderArchive(); colorizeText(); };