/* 全站共用：推廣追蹤、瀏覽統計、課程開關；首頁另有報名表單。
   推廣連結 …/?ref=代碼：進站時記住代碼 30 天，填表時一併送出。
   Storage 名稱與原課程網站分開：同一個 github.io 網域會共用 localStorage */
(function(){
  var COURSES={genai:'生成式AI多媒體轉化與創作',promo:'AI驅動個人化促銷',line:'AI客服工具操作與回應管理',creative:'AI創意行銷素材生成'};
  // 已開放報名的課程（額滿關閉時用來隱藏標題區的「已開放報名」標籤）
  var REG_URL={'生成式AI多媒體轉化與創作':'https://www.niea-bizboost.tw/activity/5f2232ba-df3c-4519-98b4-10e1222af7a3','AI創意行銷素材生成':'https://www.niea-bizboost.tw/activity/db66d4ec-c51d-421c-949f-3e90b44df0b4'};
  var KEY='tc_ref', DAYS=30, ref='';
  var m=location.search.match(/[?&]ref=([^&#]*)/);
  if(m){
    try{ref=decodeURIComponent(m[1].replace(/\+/g,' '))}catch(e){ref=m[1]}
    ref=ref.replace(/[^\w一-鿿-]/g,'').slice(0,30);
    if(ref){try{localStorage.setItem(KEY,JSON.stringify({ref:ref,t:Date.now()}))}catch(e){}}
  }
  if(!ref){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Date.now()-s.t<DAYS*864e5)ref=s.ref}catch(e){}}

  // 瀏覽與點擊統計，後台「數據分析」可看
  var vid='';
  try{vid=localStorage.getItem('tc_vid')||'';if(!vid){vid=Date.now().toString(36)+Math.random().toString(36).slice(2,10);localStorage.setItem('tc_vid',vid)}}catch(e){}
  var utm=location.search.match(/[?&]utm_source=([^&#]*)/),src='';
  if(utm){try{src=decodeURIComponent(utm[1])}catch(e){src=utm[1]}}
  else if(document.referrer){try{var rh=new URL(document.referrer).hostname;if(rh!==location.hostname)src=rh.replace(/^www\./,'')}catch(e){}}
  var sw=Math.min(screen.width,screen.height),touch=matchMedia('(pointer:coarse)').matches;
  var device=touch&&sw<600?'mobile':touch&&sw<=1100?'tablet':'desktop';
  // 頁面代號：index＝首頁，其餘為課程頁（course-genai.html → genai）
  var pm=location.pathname.match(/course-(\w+)\.html$/),PAGE=pm&&COURSES[pm[1]]?pm[1]:'index';
  // 報名來源頁：記住最後看過的課程頁 30 天，填表時一併送出；沒看過課程頁就算首頁
  var fromPage='index';
  try{
    if(PAGE!=='index')localStorage.setItem('tc_page',JSON.stringify({p:PAGE,t:Date.now()}));
    var lp=JSON.parse(localStorage.getItem('tc_page')||'null');if(lp&&COURSES[lp.p]&&Date.now()-lp.t<DAYS*864e5)fromPage=lp.p;
  }catch(e){if(PAGE!=='index')fromPage=PAGE}
  function track(type,target){if(window.RegDB)RegDB.track({type:type,vid:vid,ref:ref,page:PAGE,target:target?String(target).slice(0,40):null,src:src.slice(0,60),device:device})}
  var WHERE={top:'首屏',course:'課程頁',notes:'注意事項',contact:'頁尾',apply:'表單'};
  function clickName(el){
    if(el.matches('button[type=submit]'))return '送出意願';
    var h=el.getAttribute('href')||'',sec=el.closest('section[id],header[id]');
    var where=el.closest('.nav')?'導覽列':el.closest('.mbar')?'手機底部列':sec?(WHERE[sec.id]||sec.id):'';
    if(/#apply$/.test(h))return '填寫意願按鈕・'+where;
    if(el.closest('.nav .links'))return '選單・'+el.textContent.trim();
    if(/^tel:/.test(h))return '撥打電話';
    if(/^mailto:/.test(h))return '寄 Email';
    if(/admin\.html/.test(h))return '';
    return (el.textContent.trim()||h).slice(0,24);
  }
  document.addEventListener('DOMContentLoaded',function(){track('view')});
  document.addEventListener('click',function(e){
    var el=e.target.closest('a[href],#regForm button[type=submit]');if(!el)return;
    var n=clickName(el);if(n)track('click',n);
  });

  var f=document.getElementById('regForm');

  // 依後台設定標示已關閉（額滿）的課程，首頁與課程頁都適用；實體、線上分開開關
  var MODE_OPEN={};
  document.addEventListener('DOMContentLoaded',function(){
    RegDB.batches().then(function(list){
      var openCount=0;
      list.forEach(function(b){
        MODE_OPEN[b.name]={'實體':b.onsite,'線上':b.online};
        if(b.onsite&&b.online){openCount++;return}
        if(b.open){
          // 只關閉其中一種上課方式
          openCount++;
          var only=b.onsite?'實體':'線上',shut=b.onsite?'線上':'實體';
          var c1=document.querySelector('[data-course-card="'+b.name+'"]');
          if(c1){var fl=c1.querySelector('.full');fl.textContent=shut+'名額已額滿，目前僅開放'+only+'報名';fl.hidden=false}
          document.querySelectorAll('.head [data-open-badge="'+b.name+'"]').forEach(function(x){x.textContent='僅開放'+only+'報名'});
          if(!f)return;
          var in1=f.querySelector('[name=batch][value="'+b.name+'"]');if(!in1)return;
          var st=in1.closest('label').querySelector('small.st');st.textContent=shut+'已額滿，僅開放'+only+'報名';st.classList.remove('open');st.classList.add('part');
          return;
        }
        var c=document.querySelector('[data-course-card="'+b.name+'"]');
        if(c){c.querySelector('.full').hidden=false;var ob=c.querySelector('[data-open-badge]');if(ob)ob.hidden=true}
        document.querySelectorAll('.head [data-open-badge="'+b.name+'"]').forEach(function(x){x.hidden=true});
        document.querySelectorAll('[data-pick="'+b.name+'"]').forEach(function(x){x.setAttribute('aria-disabled','true');x.textContent='已額滿'});
        if(!f)return;
        var inp=f.querySelector('[name=batch][value="'+b.name+'"]');if(!inp)return;
        inp.disabled=true;inp.checked=false;
        var lab=inp.closest('label');lab.classList.add('closed');
        lab.querySelector('small.st').textContent='已額滿，報名已截止';
      });
      if(f&&list.length&&!openCount){
        document.getElementById('regCard').innerHTML='<div class="done"><h3>本期報名已全數額滿</h3><p>感謝您的關注！如有疑問，歡迎來電 02-2332-8558 #355 洽詢朱小姐。</p></div>';
      }
    },function(){});
  });

  if(!f)return;
  f.addEventListener('focusin',function once(){f.removeEventListener('focusin',once);track('form_start')});
  f.ref.value=ref;

  function pick(name){
    var r=f.querySelector('[name=batch][value="'+name+'"]');
    if(r&&!r.disabled){r.checked=true;err('batch','')}
  }
  // 從課程頁帶入：index.html?course=line#apply
  var cm=location.search.match(/[?&]course=([a-z]+)/);
  if(cm&&COURSES[cm[1]])pick(COURSES[cm[1]]);
  // 首頁的「我有興趣」按鈕
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-pick]');if(a)pick(a.dataset.pick);
  });

  function err(name,msg){
    var el=f.querySelector('[data-err="'+name+'"]');if(el)el.textContent=msg||'';
    var inp=f.querySelector('[name="'+name+'"]');if(inp)inp.setAttribute('aria-invalid',msg?'true':'false');
    return !msg;
  }
  function val(n){return (f.elements[n].value||'').trim()}
  // 所選課程中，選定的上課方式已額滿關閉的課程
  function shutFor(batches,mode){return batches.filter(function(b){return MODE_OPEN[b]&&MODE_OPEN[b][mode]===false})}
  function modeMsg(batches,mode){
    var s=shutFor(batches,mode);if(!s.length)return '';
    var other=mode==='實體'?'線上':'實體',canOther=s.every(function(b){return MODE_OPEN[b][other]});
    return s.map(function(b){return '「'+b+'」'}).join('、')+mode+'名額已額滿'+(canOther?'，請改選'+other+'，或取消勾選該課程':'，請取消勾選該課程');
  }
  // 勾選課程或上課方式時即時提醒
  f.addEventListener('change',function(e){
    if(e.target.name!=='batch'&&e.target.name!=='mode')return;
    var m=f.querySelector('[name=mode]:checked');if(!m)return;
    var bs=[].map.call(f.querySelectorAll('[name=batch]:checked'),function(x){return x.value});
    err('mode',modeMsg(bs,m.value));
  });

  f.addEventListener('submit',function(e){
    e.preventDefault();
    var phone=val('phone').replace(/[\s()-]/g,'');
    var idNo=val('id_no').toUpperCase().replace(/\s/g,''),bday=val('birthday'),gender=f.querySelector('[name=gender]:checked');
    var company=val('company'),taxId=val('tax_id').replace(/\s/g,'');
    if(/^(無|没有|沒有|none|n\/a)$/i.test(company))company='無';
    if(/^(無|没有|沒有|none|n\/a)$/i.test(taxId))taxId='無';
    var batches=[].map.call(f.querySelectorAll('[name=batch]:checked'),function(x){return x.value}),mode=f.querySelector('[name=mode]:checked');
    var checks=[
      err('batch',batches.length?'':'請選擇有興趣的課程（可複選）'),
      err('mode',mode?modeMsg(batches,mode.value):'請選擇上課方式'),
      err('name',val('name')?'':'請填寫姓名'),
      err('gender',gender?'':'請選擇性別'),
      err('birthday',validBday(bday)?'':'請填寫正確的出生年月日（西元）'),
      err('id_no',validId(idNo)?'':'身分證字號格式不正確，請再確認'),
      err('phone',/^09\d{8}$/.test(phone)?'':'請填寫正確的手機號碼，09 開頭 10 碼'),
      err('email',/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))?'':'Email 格式不正確'),
      err('address',val('address').length>=5?'':'請填寫通訊地址'),
      err('tax_id',!taxId||taxId==='無'||/^\d{8}$/.test(taxId)?'':'統編為 8 位數字（選填，沒有可不填）'),
      err('agree',f.elements.agree.checked?'':'請勾選同意個人資料蒐集告知事項')
    ];
    if(!checks.every(Boolean)){
      var first=f.querySelector('[aria-invalid="true"]');
      if(first){(first.closest('.fld')||first.closest('fieldset')||first.closest('.pdpa')).scrollIntoView({behavior:'smooth',block:'center'});first.focus({preventScroll:true})}
      return;
    }

    var btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='送出中…';
    var old=document.getElementById('dupMsg');if(old)old.remove();
    function names(l){return l.map(function(b){return '「'+b+'」'}).join('、')}
    // 所選課程都已用相同 Email 或電話填過：提醒不需重複填寫
    function showDup(d,list){
      btn.disabled=false;btn.textContent='送出報名';
      var one=list.length===1;
      var box=document.createElement('div');box.id='dupMsg';box.className='dup';box.setAttribute('role','alert');
      box.innerHTML='<b>您已經報名過'+(one?'這門課':'所選的課程')+'了，不需要重複報名</b><p>系統查到相同的'+(d.email&&d.phone?' Email 與電話 ':d.email?' Email ':d.phone?'電話':' Email 或電話 ')+'已有'+esc(names(list))+'的報名紀錄。經濟部公告後會進行徵選，錄取後將另外通知上課（找不到信請看垃圾郵件匣）。</p><p>如需更改資料，或確認不是您本人報名，請洽朱小姐：02-2332-8558 #355。</p>';
      btn.parentNode.insertBefore(box,btn);
      box.scrollIntoView({behavior:'smooth',block:'center'});
    }
    function done(ok,skip){
      document.getElementById('regCard').innerHTML='<div class="done"><span class="ok-ic" aria-hidden="true">✓</span><h3>感謝您的報名！</h3><p>我們已收到您對'+esc(names(ok))+'的報名資料，已完成報名登記。經濟部公告後會進行徵選，錄取後將另外通知上課。</p>'+
        (skip.length?'<p>'+esc(names(skip))+'您先前已經填過，這次不重複登記。</p>':'')+
        '<p>還想報名其他課程？<a href="index.html#apply" onclick="location.reload()">再報名一門</a></p><p class="mail-tip"><b>📧 確認信已寄到您填寫的 Email</b>'+(ok.length>1?'所有課程合併在同一封信，':'')+'若幾分鐘內沒有收到，請到信箱的「垃圾郵件」或「促銷內容」資料夾找找看，並將寄件者設為「非垃圾郵件」，以免錯過錄取通知。</p></div>';
      document.getElementById('apply').scrollIntoView({behavior:'smooth'});
    }
    // 逐門課送出（一門課一筆資料），已填過的課程略過
    function submit(todo,skip,dupInfo){
      var ok=[],failed=[];
      todo.reduce(function(p,b){
        return p.then(function(){
          return RegDB.add({batch:b,mode:mode.value,name:val('name'),email:val('email'),phone:phone,ref:f.ref.value,page:fromPage,
            gender:gender.value,birthday:bday,id_no:idNo,address:val('address'),company:company||null,tax_id:taxId||null}).then(function(){ok.push(b)},function(e){
            if(e&&e.message==='DUPLICATE')skip.push(b);else failed.push(b);
          });
        });
      },Promise.resolve()).then(function(){
        if(ok.length){
          done(ok,skip);
          if(failed.length)alert(names(failed)+'送出失敗，可能剛額滿關閉，請重新整理頁面確認；或來電 02-2332-8558 #355 洽詢朱小姐。');
          return;
        }
        if(skip.length&&!failed.length){showDup(dupInfo||{},skip);return}
        btn.disabled=false;btn.textContent='送出報名';
        alert('送出失敗：所選課程可能剛額滿關閉，請重新整理頁面確認；或來電 02-2332-8558 #355 洽詢朱小姐。');
      });
    }
    // 重複填寫由資料庫在送出時擋下（不提供事先查詢，避免被拿來查別人有沒有報名）
    submit(batches,[],{});
  });
  // 身分證字號／居留證號（新式：第二碼 8、9）檢查碼
  function validId(v){
    if(!/^[A-Z][1289]\d{8}$/.test(v))return false;
    var n='ABCDEFGHJKLMNPQRSTUVXYWZIO'.indexOf(v[0])+10,sum=Math.floor(n/10)+(n%10)*9;
    for(var i=1;i<9;i++)sum+=Number(v[i])*(9-i);
    return (sum+Number(v[9]))%10===0;
  }
  function validBday(v){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
    var d=new Date(v+'T00:00:00'),y=d.getFullYear();
    return !isNaN(d)&&y>=1930&&d<new Date();
  }
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
})();
