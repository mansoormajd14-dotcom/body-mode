'use strict';
(()=>{
const catalog=new Map(window.foodDB.map(r=>[r[0],r]));
const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/٫/g,'.').replace(/[ً-ْـٰ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^a-z0-9.ء-ي ]/g,' ').replace(/\s+/g,' ').trim();
const aliases=new Map(),labels=new Map(),defaultsById=new Map();
function add(id,names,grams){
 const [english,arabic]=names.split('|');labels.set(id,[english,arabic]);defaultsById.set(id,grams||100);
 for(const phrase of names.split('|')){const k=normalize(phrase);if(!aliases.has(k))aliases.set(k,id)}
}
const common=`
171477;100;Roast chicken breast|صدر دجاج مشوي|chicken|chicken breast|chicken breasts|grilled chicken|grilled chicken breast|cooked chicken|دجاج|جاج|صدر دجاج|صدر جاج|صدور دجاج|صدر فراخ|دجاج مشوي|فراخ|دجاج مطبوخ|صدر دجاج مطبوخ|صدر الدجاج
171077;100;Raw chicken breast|صدر دجاج نيء|raw chicken|دجاج ني|صدر دجاج ني
172388;100;Roast chicken thigh|فخذ دجاج مشوي|chicken thigh|فخذ دجاج|ورك دجاج
171054;100;Roast chicken meat|دجاج محمر|roast chicken|فراخ مشوية
168878;158;Cooked white rice|أرز أبيض مطبوخ|rice|white rice|cooked rice|basmati rice|rice cooked|رز|ارز|رزي ابيض|رز ابيض|ارز ابيض|رز مطبوخ|ارز مطبوخ|رز بسمتي|ارز بسمتي|الرز|الارز
168877;100;Dry white rice|أرز أبيض نيء|dry rice|raw rice|uncooked rice|رز ني|ارز نيء|رز جاف
169704;100;Cooked brown rice|أرز بني مطبوخ|brown rice|رز بني|ارز بني
173424;50;Boiled egg|بيضة مسلوقة|egg|eggs|boiled eggs|hard boiled egg|بيض|بيضه|بيض مسلوق|بيضة|بيضات|بيض مسلوقه|بيضات مسلوقات|بيض مسلوقين
171287;50;Raw egg|بيض نيء|raw eggs|بيض ني
173423;46;Fried egg|بيض مقلي|fried eggs|بيضة مقلية|بيض عيون
172187;61;Scrambled egg|بيض مخفوق|scrambled eggs
172183;33;Egg white|بياض البيض|egg whites|بياض بيضة
173944;118;Banana|موزة|bananas|موز|موزات
171688;182;Apple|تفاحة|apples|تفاح|تفاحات
167762;100;Strawberries|فراولة|strawberry|فريز
167765;100;Watermelon|بطيخ
168191;24;Medjool date|تمرة مجدول|dates|date|تمرة|تمر|تمر مجدول|تمرات
169097;131;Orange|برتقالة|oranges|برتقال
169910;100;Mango|مانجا|مانجو
174683;100;Grapes|عنب
168153;69;Kiwi|كيوي
169118;178;Pear|كمثرى|اجاص
169124;100;Pineapple|أناناس
169134;100;Pomegranate|رمان
169928;100;Peach|خوخ|دراق
171711;100;Blueberries|توت أزرق
173021;50;Fresh figs|تين|fig
171705;100;Avocado|أفوكادو|افوكادو
172454;100;Hummus|حمص بطحينة|حمص|حمص بالطحينة|حمص مطحون
173757;100;Boiled chickpeas|حمص حب|chickpeas|حمص مسلوق
172455;17;Falafel|فلافل|falafel ball|falafel balls|حبة فلافل|حبات فلافل|طعمية
170189;15;Tahini|طحينة|طحينيه|طحيني
174915;60;White pita|خبز عربي|pita|pita bread|bread|خبز|رغيف|عيش|رغيف خبز|خبز ابيض|كماج
174916;60;Whole wheat pita|خبز عربي أسمر|خبز اسمر
172688;28;Whole wheat bread|خبز قمح كامل|brown bread|توست اسمر
174924;25;White sandwich bread|خبز توست|white bread|توست|توست ابيض
169737;100;Cooked pasta|معكرونة مطبوخة|pasta|macaroni|spaghetti|مكرونة|معكرونة|باستا|سباغيتي|مكرونه مسلوقه
173904;40;Dry rolled oats|شوفان جاف|oats|rolled oats|شوفان
170287;100;Cooked bulgur|برغل مطبوخ|bulgur|برغل
168917;100;Cooked quinoa|كينوا مطبوخة|quinoa|كينوا
169700;100;Cooked couscous|كسكس مطبوخ|couscous|كسكس|كسكسي
172421;100;Boiled lentils|عدس مطبوخ|lentils|عدس|عدس مسلوق
175194;100;Cooked kidney beans|فاصوليا حمراء|kidney beans|فاصوليا
171413;13.5;Olive oil|زيت زيتون|زيت الزيتون
173410;14;Salted butter|زبدة مملحة|butter|زبدة
171265;244;Whole milk|حليب كامل الدسم|milk|حليب|حليب بقر
171284;100;Plain yogurt|لبن زبادي|yogurt|yoghurt|لبن|زبادي|لبن رائب
170894;100;Nonfat Greek yogurt|زبادي يوناني خالي الدسم|greek yogurt|greek yoghurt|لبن يوناني|زبادي يوناني
171304;100;Whole Greek yogurt|لبن يوناني كامل الدسم
173420;30;Feta cheese|جبنة فيتا|feta|جبنه بيضا|جبنة بيضاء
172182;100;Cottage cheese|جبنة قريش|جبن قريش
170845;30;Mozzarella|موزاريلا|جبنة موزاريلا
171794;100;Cooked ground beef 90% lean|لحم بقري مفروم مطبوخ|ground beef|beef|لحم مفروم|لحمه مفرومه|لحم بقري|لحمة|لحم
174030;100;Raw ground beef 90% lean|لحم بقري مفروم نيء|raw ground beef
172544;100;Grilled ground lamb|لحم غنم مشوي|lamb|لحم خروف|لحم غنم
173709;100;Tuna in water, drained|تونة بالماء مصفاة|tuna|canned tuna|تونة|تونا|علبة تونة
175168;100;Cooked Atlantic salmon|سلمون مطبوخ|salmon|سلمون|سمك سلمون|سلمون مشوي
175177;100;Cooked tilapia|بلطي مشوي|tilapia|سمك بلطي
172475;100;Firm tofu|توفو|tofu
170438;100;Boiled potato|بطاطا مسلوقة|potato|potatoes|boiled potatoes|بطاطس|بطاطا|بطاطس مسلوقة
170026;100;Raw potato|بطاطا نيئة|raw potatoes
169836;100;French fries|بطاطا مقلية|fries|بطاطس مقلية
168483;100;Baked sweet potato|بطاطا حلوة مشوية|sweet potato|بطاطا حلوة
170457;123;Tomato|بندورة|tomatoes|طماطم|بندوره|بندورة حمرا
168409;100;Cucumber|خيار|خيارة
169247;100;Romaine lettuce|خس|lettuce
170393;61;Carrot|جزرة|carrots|جزر
170379;100;Broccoli|بروكلي
168462;100;Spinach|سبانخ
169228;100;Eggplant|باذنجان|aubergine
169251;100;Mushrooms|فطر|مشروم
169291;100;Zucchini|كوسا
169975;100;Cabbage|ملفوف|كرنب
169986;100;Cauliflower|زهرة|قرنبيط
169999;100;Sweet corn|ذرة|corn
169145;100;Beetroot|شمندر|بنجر
170000;110;Onion|بصلة|بصل
169230;3;Garlic|ثوم
170108;100;Red bell pepper|فلفل أحمر حلو|فليفلة
168558;30;Pickle|مخلل خيار|مخلل
170567;28;Almonds|لوز
170187;28;Walnuts|جوز|عين جمل
170184;28;Pistachios|فستق حلبي
172430;28;Peanuts|فول سوداني
174266;16;Peanut butter|زبدة فول سوداني|زبدة الفول السوداني
169640;21;Honey|عسل
169655;4;Sugar|سكر
173468;1;Table salt|ملح|salt
170273;25;Dark chocolate|شوكولاتة داكنة|شوكولاته دارك
169593;5;Unsweetened cocoa|كاكاو|cocoa
173292;100;Cheese pizza|بيتزا جبنة|pizza|بيتزا
171890;237;Black coffee|قهوة سادة|coffee|قهوة|قهوه سوداء
173227;237;Black tea|شاي أسود|tea|شاي
173647;250;Water|ماء|مي|مياه
174852;330;Cola|كولا|coke|كوكاكولا
167747;15;Lemon juice|عصير ليمون
`;
for(const line of common.trim().split('\n')){const [id,g,names]=line.split(';');if(catalog.has(+id))add(+id,names,+g)}
const recipes=[
 ['Chicken shawarma wrap|ساندويش شاورما دجاج|شاورما|شاورما دجاج|شاورما فراخ|chicken shawarma|shawarma|shawarma sandwich',[[171477,110],[174915,60],[170189,15],[168558,20],[170457,30],[171413,5]]],
 ['Mujaddara|مجدرة|مجدرة رز|mujadara',[[172421,110],[168878,100],[170000,35],[171413,10]]],
 ['Chicken and rice|دجاج مع رز|رز ودجاج|رز مع دجاج|chicken rice|rice and chicken',[[171477,150],[168878,158],[171413,5]]],
 ['Fattoush|فتوش',[[170457,70],[168409,60],[169247,50],[174915,25],[171413,10],[167747,12]]],
 ['Arabic salad|سلطة عربية|salad|سلطة|سلطه خضار',[[170457,90],[168409,70],[170000,20],[171413,5],[167747,10]]],
 ['Lentil soup|شوربة عدس|شربة عدس',[[172421,100],[170000,20],[170393,30],[171413,5],[173647,160]]],
 ['Falafel sandwich|ساندويش فلافل|سندويشة فلافل',[[174915,60],[172455,68],[172454,30],[170457,30],[168558,15]]],
 ['Chicken maqluba|مقلوبة دجاج|مقلوبة|maqluba',[[168878,150],[171477,100],[169228,65],[169986,50],[171413,12]]],
 ['Chicken kabsa|كبسة دجاج|كبسة|kabsa',[[168878,170],[172388,120],[170457,30],[170000,20],[171413,10]]],
 ['Shakshuka|شكشوكة|شكشوكه',[[171287,100],[170457,120],[170000,30],[170108,30],[171413,8]]],
 ['Oats with milk|شوفان بالحليب|oatmeal with milk',[[173904,40],[171265,200]]]
];
const sum=(items)=>Array.from({length:21},(_,i)=>items.some(([id])=>catalog.get(id)[3][i]==null)?null:items.reduce((s,[id,g])=>s+catalog.get(id)[3][i]*g/100,0));
recipes.forEach(([names,parts],i)=>{const id=-1-i,g=parts.reduce((s,v)=>s+v[1],0);catalog.set(id,[id,names.split('|')[0],[],sum(parts).map(v=>v==null?null:v*100/g),parts]);add(id,names,g)});
const lookup=Array.from(catalog.values(),r=>[r[0],normalize(r[1])]);
const tokens=new Map(Object.entries({'صدر':'breast','الدجاج':'chicken','الدجاجه':'chicken','دجاج':'chicken','جاج':'chicken','فراخ':'chicken','مقلي':'fried','مقليه':'fried','مشوي':'grilled','مشويه':'grilled','مسلوق':'boiled','مسلوقه':'boiled','مطبوخ':'cooked','مطبوخه':'cooked','خام':'raw','نيء':'raw','ني':'raw','بقر':'beef','بقري':'beef','لحم':'meat','سمك':'fish','تونه':'tuna','حبوب':'cereal','ارز':'rice','رز':'rice','مكرونه':'pasta','بيض':'egg','لبن':'yogurt','زبادي':'yogurt','حليب':'milk','جبنه':'cheese','جبن':'cheese','شوربه':'soup','عصير':'juice','برتقال':'orange','تفاح':'apple','موز':'banana','كعك':'cake','كيك':'cake','شوكولاته':'chocolate','خبز':'bread','خضار':'vegetables','عدس':'lentils','فاصوليا':'beans','زبده':'butter','طماطم':'tomato','بندوره':'tomato','بطاطا':'potatoes','بطاطس':'potatoes','سلطه':'salad','صلصه':'sauce','لوز':'almonds','زيت':'oil','مثلج':'frozen','مجمد':'frozen','معلب':'canned','مجفف':'dried','مجففه':'dried','سكر':'sugar','زيتون':'olives','فول':'beans','حمص':'chickpeas','حلو':'sweet','مكسرات':'nuts','شوفان':'oats','ماء':'water','مياه':'water','روبيان':'shrimp','جمبري':'shrimp','لبنه':'yogurt','مربى':'jam','عنب':'grapes','فراوله':'strawberries','اناناس':'pineapple','افوكادو':'avocados','مشمش':'apricots','كرز':'cherries','سمسم':'sesame','زبيب':'raisins','جزر':'carrots','بط':'duck','ديك':'turkey','بروتين':'protein','ايس':'ice','كريم':'cream','وجبه':'meal','فلفل':'pepper','فول سوداني':'peanuts','صويا':'soy','صويا':'soy','بسكويت':'cookies','شوفان':'oats','برجر':'hamburger','همبرغر':'hamburger','برغر':'hamburger','بيتزا':'pizza','شيبس':'chips','شاي':'tea','قهوه':'coffee','خيار':'cucumber','سبانخ':'spinach'}));
function search(q){
 const word=normalize(q);if(!word)return [];
 const ids=new Set();const exact=aliases.get(word);if(exact)ids.add(exact);
 for(const [k,id] of aliases)if(k.startsWith(word)||k.includes(' '+word))ids.add(id);
 const terms=word.split(' ').map(t=>tokens.get(t)||tokens.get(t.replace(/^ال/,''))||t);
 if(terms.length&&ids.size<12)for(const [id,desc] of lookup){if(terms.every(t=>desc.includes(t)))ids.add(id);if(ids.size>=12)break}
 return [...ids].slice(0,12)
}
const digits={'واحد':1,'واحده':1,'اثنين':2,'اثنتين':2,'اتنين':2,'ثلاث':3,'ثلاثه':3,'اربع':4,'اربعه':4,'خمس':5,'خمسه':5,'نص':.5,'نصف':.5,'ربع':.25,'one':1,'two':2,'three':3,'four':4,'five':5,'half':.5,'a':1,'an':1};
function parseOne(raw){
 let q=normalize(raw.replace(/1\/2|½/g,'0.5').replace(/1\/4|¼/g,'0.25')).replace(/^(اكلت|تناولت|شربت|i ate|i had|i drank) /,'').replace(/^(بيضتين|بيضتان)( مسلوقتين)?$/,'2 بيض').replace(/^موزتين$/,'2 موز').replace(/^تفاحتين$/,'2 تفاح');
 const first=q.split(' ')[0];if(Object.hasOwn(digits,first))q=digits[first]+' '+q.slice(first.length).trim();
 const match=q.match(/(\d+(?:\.\d+)?)\s*(kilograms?|grams?|kg|g\b|oz\b|cups?|tablespoons?|tbsp|teaspoons?|tsp|pieces?|slices?|كيلوغرام|كيلو|كغم|كغ|جرامات|جرام|غرامات|غرام|غم|جم|غ(?= |$)|ج(?= |$)|اكواب|كوب|كاس|ملاعق كبيره|ملعقه كبيره|ملعقه صغيره|حبات|حبه|شرائح|شريحه)?/);
 let count=match?+match[1]:1,unit=match?.[2]||'';
 if(match)q=q.replace(match[0],' ').replace(/\s+/g,' ').trim();
 const stand=q.match(/^(cup|tbsp|tsp|كوب|كاس|ملعقه كبيره|ملعقه صغيره|حبه|شريحه) /);
 if(stand){unit=stand[1];q=q.slice(stand[0].length)}
 q=q.replace(/^(of |من )/,'').replace(/\.$/,'');
 const ids=search(q),id=ids[0];if(!id)return {q,ids};
 let factor=defaultsById.get(id)||100;
 const portion=catalog.get(id)[2];
 const measure=/كوب|كاس|اكواب|cup/.test(unit)?'cup':/tablespoon|tbsp|كبيره/.test(unit)?'tbsp':/teaspoon|tsp|صغيره/.test(unit)?'tsp':/شريح|شرائح|slice/.test(unit)?'slice':'';
 if(measure){factor=portion.find(([key])=>key.toLowerCase().startsWith(measure))?.[1];if(!factor)return {q,ids,unsupported:true}}
 else if(/kg|كيلو|كغ/.test(unit))factor=1000;
 else if(unit==='oz')factor=28.3495;
 else if(unit&&!/pieces?|حبه|حبات/.test(unit))factor=1;
 return {q,id,ids,g:+(factor*count).toFixed(2),exact:aliases.has(q)||normalize(catalog.get(id)[1])===q}
}
function spokenAmounts(text){
 const numbers={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
 const ar={'عشره':10,'عشرين':20,'ثلاثين':30,'اربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'ثمانين':80,'تسعين':90};
 return text.replace(/\b(?:one|two|three|four|five|six|seven|eight|nine|a) hundred(?:[ -]+(?:and[ -]+)?(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|one|two|three|four|five|six|seven|eight|nine))?\b|\b(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/gi,m=>{
 const words=m.toLowerCase().split(/[ -]+/);return words[1]==='hundred'?(numbers[words[0]]||1)*100+(numbers[words.at(-1)]||0):numbers[words[0]]
 }).replace(/\b(\d+0)[ -](one|two|three|four|five|six|seven|eight|nine)\b/gi,(_,n,w)=>Number(n)+numbers[w.toLowerCase()]).replace(/(^|\s)(مئة|مائة|مئه|مئتين|مائتين|ميتين|مية|ميه)(?:\s+و\s*(عشرة|عشرين|ثلاثين|أربعين|اربعين|خمسين|ستين|سبعين|ثمانين|تسعين))?(?=\s|$)/g,(_,gap,h,t)=>gap+((h.endsWith('تين')?200:100)+(ar[normalize(t||'')]||0)))
 .replace(/(^|\s)حبتين\s+/g,(_,gap)=>gap+'2 ').replace(/(^|\s)كوبين\s+/g,(_,gap)=>gap+'2 كوب ')
 .replace(/(موزة|تفاحة|بيضة|موزه|تفاحه|بيضه)\s+واحد[ةه]/g,'$1')
 .replace(/\bone and a half\b/gi,'1.5').replace(/\bhalf (?:a |an )?/gi,'0.5 ')
 .replace(/\s*,\s*(?:and\s+|و\s*)/gi,' + ').replace(/\bwith\b/gi,' + ')
}
function parseText(raw){
 const text=spokenAmounts(raw.trim().replace(/(\d)\s*½/g,'$1.5')).replace(/[.,،]\s*و(?=[ء-ي])/g,' و').replace(/[.!؟?]+$/,'');if(aliases.has(normalize(text)))return [parseOne(text)];
 return text.split(/\s*(?:\+|،|,|;|\n|\band\b|\sو(?!احد)\s*|\sمع\s+)\s*/i).filter(Boolean).map(parseOne)
}
window.mealEngine={search,parseText,sum,catalog};
const nutrientLabels=['Calories · kcal','Protein · g','Carbs · g','Fat · g','Fiber · g','Sugars · g','Sodium · mg','Saturated fat · g','Cholesterol · mg','Potassium · mg','Calcium · mg','Iron · mg','Magnesium · mg','Phosphorus · mg','Zinc · mg','Vitamin A · µg','Vitamin C · mg','Vitamin D · µg','Vitamin B12 · µg','Folate · µg','Water · g'];
const arLabels=['السعرات الحرارية','البروتين · غ','الكربوهيدرات · غ','الدهون · غ','الألياف · غ','السكريات · غ','الصوديوم · ملغ','دهون مشبعة · غ','الكوليسترول · ملغ','البوتاسيوم · ملغ','الكالسيوم · ملغ','الحديد · ملغ','المغنيسيوم · ملغ','الفوسفور · ملغ','الزنك · ملغ','فيتامين أ · مكغ','فيتامين ج · ملغ','فيتامين د · مكغ','فيتامين ب١٢ · مكغ','الفولات · مكغ','الماء · غ'];
const title=(id,ar)=>labels.get(id)?.[ar?1:0]||catalog.get(id)[1];
let draftDate='',draftQuery='',draftLanguage='ar-IL',draftMic='';
window.captureMealDraft=()=>{
 if(!by('food-finder')||saving)return;
 draftQuery=by('food-query').value;
 draftLanguage=by('voice-language').value;
 draftMic='';
 draftDate=by('mealdate')?.value||''
};
let items=[],arabic=false,rec=null,unmatched=[],saving=false;
const loc=(a,b)=>arabic?b:a;
const by=id=>document.getElementById(id);
const round=n=>n==null?'—':Math.round(n*100)/100;
function nutrition(values,ar){
 return values.map((v,i)=>'<div><span>'+esc((ar?arLabels:nutrientLabels)[i])+'</span><b>'+round(v)+'</b></div>').join('')
}
function drawMeal(){
 const chosenDate=by('mealdate')?.value||draftDate||today();
 const target=by('meal-preview');if(!target)return;
 target.dir=arabic?'rtl':'ltr';
 const rows=items.map(([id,g],i)=>{
 const r=catalog.get(id),servings=[[loc('Default portion','حصة مقترحة'),defaultsById.get(id)||100],...r[2]];
 return '<div class=foodline><div><b>'+esc(title(id,arabic))+'</b><small>'+esc(id<0?loc('Estimated recipe','وصفة تقديرية'):r[1])+'</small></div><label>'+loc('Grams','غرام')+'<input aria-label="'+loc('Grams','غرام')+'" type=number step=any min=0.1 max=5000 value="'+g+'" data-grams="'+i+'"></label><button aria-label="Remove ingredient" data-remove="'+i+'">×</button><select aria-label="Portion" data-port="'+i+'"><option value="">'+loc('Change serving size','تغيير الحصة')+'</option>'+servings.map(([name,grams])=>'<option value="'+grams+'">'+esc(name)+' · '+grams+' g</option>').join('')+'</select>'+(id<0?'<button class="link wide" data-split="'+i+'">'+loc('Edit recipe ingredients','تعديل مكونات الوصفة')+'</button>':'')+'</div>'
 }).join('');
 target.innerHTML=rows+(items.length?'<div id=food-totals></div><label class=mealdate>'+loc('Meal date','تاريخ الوجبة')+'<input id=mealdate type=date value="'+chosenDate+'" max="'+today()+'"></label><button id=save-food class=primary>'+loc('Save meal','حفظ الوجبة')+'</button>':'');
 target.querySelectorAll('[data-grams]').forEach(input=>input.oninput=()=>{items[+input.dataset.grams][1]=input.valueAsNumber;calculate()});
 target.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{items.splice(+b.dataset.remove,1);drawMeal()});
 target.querySelectorAll('[data-port]').forEach(sel=>sel.onchange=()=>{if(sel.value){items[+sel.dataset.port][1]=+sel.value;drawMeal()}});
 target.querySelectorAll('[data-split]').forEach(b=>b.onclick=()=>{const i=+b.dataset.split,[id,g]=items[i];
 if(items.length-1+catalog.get(id)[4].length>18){toast('Remove an ingredient before expanding this recipe.');return}
 if(!Number.isFinite(g)||g<.1||g>5000){toast('Check the recipe weight.');return}
 items.splice(i,1,...catalog.get(id)[4].map(([k,m])=>[k,round(m*g/defaultsById.get(id))]));drawMeal()});
 if(items.length){calculate();by('save-food').onclick=saveFood}
}
function calculate(){
 const valid=items.every(([id,g])=>Number.isFinite(g)&&g>=.1&&g<=5000);
 by('save-food').disabled=!valid||saving;
 if(!valid){by('food-totals').textContent=loc('Enter 0.1–5,000 g per food.','أدخل من ٠٫١ إلى ٥٠٠٠ غرام لكل صنف.');return}
 const v=sum(items);
 by('food-totals').innerHTML='<div class=nutri-grid>'+nutrition(v.slice(0,4),arabic)+'</div><details><summary>'+loc('Fiber, vitamins & minerals','الألياف والفيتامينات والمعادن')+'</summary><div class="nutri-grid smallgrid">'+nutrition(v,arabic).split('</div>').slice(4).join('</div>')+'</div><p>'+loc('— means a value is missing for at least one ingredient.','الشرطة تعني أن بيانات أحد المكونات غير متوفرة.')+'</p></details>'
}
async function saveFood(){
 if(saving||!by('mealdate').value||!by('mealdate').reportValidity())return;
 window.captureMealDraft();saving=true;by('save-food').disabled=true;
 by('food-finder').inert=true;by('save-food').textContent=loc('Saving…','جارٍ الحفظ…');
 const v=sum(items).map(n=>n==null?null:round(n));
 const name=items.map(([id,g])=>title(id,arabic)+' '+g+'g').join(' + ').slice(0,90);
 const payload={name,calories:v[0],protein:v[1],carbs:v[2],fat:v[3],nutrients:v,portions:items.map(([id,g])=>[id,round(g)])};
 try{
 const date=by('mealdate').value;
 await saveEntry('meal',date+':'+crypto.randomUUID(),payload);items=[];draftDate=draftQuery='';await pullEntries();save();
 if(page===5)render();toast('Meal saved · تم الحفظ')
 }catch(e){message(e)}finally{saving=false;if(by('food-finder')){by('food-finder').inert=false;drawMeal()}}
}
function pushRows(rows){
 if(rows.length+items.length>18){toast('Up to 18 ingredients per meal.');return false}
 items.push(...rows);drawMeal();return true
}
function findFood(add=false){
 const field=by('food-query'),raw=field.value.trim(),result=by('food-results');result.replaceChildren();if(!raw)return;
 arabic=/[ء-ي]/.test(raw);result.dir=arabic?'rtl':'ltr';
 const parsed=parseText(raw);
 if(!parsed.length)return;
 if(add&&parsed.every(t=>t.id&&t.exact)){
 if(pushRows(parsed.map(t=>[t.id,t.g])))field.value='';return
 }
 const t=parsed.find(t=>!t.exact)||parsed[0];
 if(t.unsupported||!t.ids.length||parsed.length>1&&!parsed.every(p=>p.exact)){
 result.textContent=t.unsupported?loc('That measure is unknown. Enter grams.','هذه الحصة غير معروفة. أدخل الوزن بالغرام.'):loc('No exact match for “'+t.q+'”. Try one ingredient at a time or use manual entry.','لا توجد مطابقة دقيقة لـ «'+t.q+'». جرّب مكوّناً واحداً أو الإدخال اليدوي.');return
 }
 if(!add&&parsed.every(t=>t.exact&&t.id&&t.g>0&&t.g<=5000)){
 const v=sum(parsed.map(t=>[t.id,t.g]));
 const preview=document.createElement('div');preview.className='voice-estimate';
 preview.innerHTML='<strong>'+loc('Estimated meal · check portions','تقدير الوجبة · راجع الكميات')+'</strong><p>'+parsed.map(t=>esc(title(t.id,arabic))+' · '+t.g+' g').join(' + ')+'</p><div class=nutri-grid>'+nutrition(v.slice(0,4),arabic)+'</div><details><summary>'+loc('Fiber, vitamins & minerals','الألياف والفيتامينات والمعادن')+'</summary><div class="nutri-grid smallgrid">'+nutrition(v,arabic).split('</div>').slice(4).join('</div>')+'</div></details>';
 result.append(preview);if(parsed.length>1)return
 }
 if(parsed.length>1){result.textContent=loc('Review '+parsed.length+' ingredients with Add.','اضغط إضافة لمراجعة المكونات.');return}
 t.ids.forEach(id=>{const b=document.createElement('button');b.type='button';b.className='food-choice';
 const g=t.id===id?t.g:defaultsById.get(id)||100;
 b.innerHTML='<span>'+esc(title(id,arabic))+'</span><small>'+g+' g · '+Math.round(catalog.get(id)[3][0]*g/100)+' kcal</small>';
 b.onclick=()=>{if(!pushRows([[id,g]]))return;field.value='';result.replaceChildren()};result.append(b)})
}
async function listMics(){
 const menu=by('food-mic');
 if(!menu||!navigator.mediaDevices?.enumerateDevices)return;
 try{
 const choices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId&&!['default','communications'].includes(d.deviceId));
 const selected=menu.value||draftMic;
 menu.replaceChildren(new Option('Default microphone · الافتراضي',''));
 choices.forEach((d,i)=>menu.add(new Option(d.label||'Microphone '+(i+1),d.deviceId)));
 if(choices.some(d=>d.deviceId===selected))menu.value=selected;
 menu.hidden=!choices.length
 }catch{}
}
async function checkInput(){
 const field=by('food-results'),menu=by('food-mic'),ar=by('voice-language').value.startsWith('ar');
 const say=(en,arabic)=>field.textContent=ar?arabic:en;
 if(rec||saving)return;
 const controls=['speak-food','voice-language','meal-audio','try-voice','check-input','food-mic'].map(by);
 let context,stream;
 try{
 controls.forEach(el=>el.disabled=true);
 say('Checking input for 3 seconds. No recording.','فحص الصوت لمدة ٣ ثوانٍ دون تسجيل.');
 context=new AudioContext();
 const started=context.resume();
 stream=await navigator.mediaDevices.getUserMedia({audio:menu.value?{deviceId:{exact:menu.value}}:true,video:false});
 await started;if(!field.isConnected)return;
 listMics();
 const analyser=context.createAnalyser();analyser.fftSize=1024;
 context.createMediaStreamSource(stream).connect(analyser);
 const samples=new Float32Array(analyser.fftSize),meter=document.createElement('meter');
 meter.min=0;meter.max=1;meter.style.width='100%';field.append(meter);
 let peak=0;
 for(let i=0;i<60&&field.isConnected;i++){
 await new Promise(done=>setTimeout(done,50));
 analyser.getFloatTimeDomainData(samples);
 const rms=Math.sqrt(samples.reduce((n,x)=>n+x*x,0)/samples.length);
 peak=Math.max(peak,rms);meter.value=Math.min(1,rms*14);
 }
 if(peak>.001)say('Microphone input detected. Tap Mic to dictate.','تم اكتشاف صوت. اضغط تحدث لإملاء وجبتك.');
 else say('Microphone connected, but no clear sound. Check mute or select another input.','الميكروفون متصل لكن الصوت ضعيف. تحقق من الكتم أو اختر ميكروفوناً آخر.');
 }catch(e){
 say(e.name==='NotAllowedError'?'Microphone permission blocked. Allow access or choose an audio file.':'Input unavailable. Check your device or choose an audio file.',e.name==='NotAllowedError'?'إذن الميكروفون محظور. اسمح بالوصول أو اختر ملفاً صوتياً.':'تعذر الوصول للصوت. تحقق من الجهاز أو اختر ملفاً صوتياً.');
 const help=main.querySelector('.mic-help');if(help)help.open=true
 }finally{stream?.getTracks().forEach(t=>t.stop());context?.close().catch(()=>{});controls.forEach(el=>el.disabled=false)}
}
window.setupFoodMic=()=>{
 by('speak-food').onclick=dictate;
 by('voice-language').onchange=()=>{draftLanguage=by('voice-language').value};
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech)by('speak-food').style.display='none';
};
function dictate(){
 const field=by('food-query'),button=by('speak-food'),lang=by('voice-language'),out=by('food-results'),ar=lang.value.startsWith('ar');
 if(rec){try{rec.stop()}catch{}return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech)return;
 const input=rec=new Speech(),before=field.value;
 input.lang=lang.value;input.interimResults=false;input.continuous=false;
 const observer=new MutationObserver(()=>{if(!button.isConnected){input.abort();reset()}});
 let timer;
 const reset=()=>{observer.disconnect();clearTimeout(timer);if(rec!==input)return;rec=null;lang.disabled=false;button.textContent='Mic · تحدث';button.setAttribute('aria-pressed','false')};
 input.onresult=e=>{if(!field.isConnected||field.value!==before)return;field.value=e.results[0][0].transcript.trim().replace(/رزي أبيض/g,'رز أبيض');findFood(false)};
 input.onend=reset;
 input.onerror=()=>{out.textContent=ar?'تعذر التعرف على الصوت. استخدم إملاء لوحة المفاتيح أو اكتب الوجبة.':'Speech unavailable. Try keyboard dictation or type your meal.';reset()};
 try{input.start();lang.disabled=true;button.textContent='Stop · إيقاف';button.setAttribute('aria-pressed','true');observer.observe(main,{childList:true});timer=setTimeout(()=>input.stop(),10000)}
 catch{input.onerror()}
}
window.mountFood=()=>{
 const block=document.createElement('section');block.className='panel food-finder';block.id='food-finder';
 block.innerHTML='<small>Food finder · حاسبة الطعام</small><h2>What did you eat?</h2><p>Type or dictate a food in Arabic or English. Check the suggested grams before saving.</p><div class=food-search><input id=food-query dir=auto autocomplete=off aria-label="Food name or ingredients" placeholder="200 g chicken + كوب رز"><button class=primary id=add-food>Add · إضافة</button></div><div class=tools><select id=voice-language aria-label="Voice language"><option value="ar-IL">العربية</option><option value="en-US">English</option></select><button id=speak-food>Mic · تحدث</button><button data-sample="بيضتين + رغيف خبز">بيضتين + رغيف خبز</button><button data-sample="Chicken shawarma">Chicken shawarma</button></div><div id=food-results role=status></div><p>Mic uses browser speech recognition, which may send audio to your browser provider. You can also use keyboard dictation or type.</p><p dir=rtl>قد يرسل المتصفح صوتك إلى مزوّد خدمة التعرف على الكلام. يمكنك أيضاً استخدام إملاء لوحة المفاتيح أو الكتابة.</p><div id=meal-preview></div><p class=source-note>Estimates from <a target=_blank rel=noopener href="https://fdc.nal.usda.gov/download-datasets/">USDA FoodData Central</a> · SR Legacy. Mixed dishes use editable recipes. Review the transcript before adding food.</p>';
 main.querySelector('.lead').after(block);block.inert=saving;
 by('voice-language').value=draftLanguage;by('food-query').value=draftQuery;if(draftQuery)findFood(false);
 by('food-query').oninput=()=>findFood();by('food-query').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();findFood(true)}};
 by('add-food').onclick=()=>findFood(true);setupFoodMic();
 block.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{by('food-query').value=b.dataset.sample;findFood(true)});
 drawMeal();
 const logged=(db.meals||[]).filter(m=>m.date===today()&&Array.isArray(m.nutrients));
 if(logged.length){
 const total=nutrientLabels.map((_,i)=>logged.some(m=>!Number.isFinite(m.nutrients[i]))?null:logged.reduce((n,m)=>n+m.nutrients[i],0));
 const daily=document.createElement('details');daily.className='panel space';daily.innerHTML='<summary>Detailed nutrition today · '+logged.length+' calculated meals</summary><p>Excludes manually entered meals. A dash means incomplete data.</p><div class="nutri-grid smallgrid">'+nutrition(total,false)+'</div>';
 logged.forEach(m=>{if(!Array.isArray(m.portions))return;const b=document.createElement('button');b.className='outline';b.textContent='Reuse · '+m.name;b.onclick=()=>{pushRows(m.portions.filter(v=>Array.isArray(v)&&catalog.has(v[0])&&Number.isFinite(v[1])));block.scrollIntoView()};daily.append(b)});block.after(daily)
 }
};
})();

