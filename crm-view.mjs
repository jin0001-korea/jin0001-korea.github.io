// CRM 문자(미등록 리드 재접촉) 문안·설정 편집 화면(2026-11-29 사장 지시).
// 발송 파이프라인 구축 전 — 여기 저장된 문안을 발송기가 읽는다. 저장소는 public.slope_crm_settings_store RPC.
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const CRM_DEFAULTS=Object.freeze({
  msg_seg1:`문의 주신 스키 강습 상담이 아직 연결되지 않았습니다.
전화가 어려우시면 카카오톡으로 편하게 문의하실 수 있습니다.
#{카톡링크}
#{업체명}`,
  msg_seg2_first:`(광고) #{업체명}
#{고객명}님, 상담 주셨던 강습 일정 검토에 도움 되실까 하여 안내드립니다.
#{희소문구}
궁금한 점은 카카오톡으로 편하게 물어봐 주세요. #{카톡링크}
무료수신거부 #{수신거부번호}`,
  msg_seg2_offer:`(광고) #{업체명}
#{고객명}님, 상담하셨던 강습 관련 장비 할인권(3,000원)을 보내드립니다.
예약 시 "할인권 받았어요"라고 말씀해 주세요.
#{희소문구}
카카오톡 문의 #{카톡링크}
무료수신거부 #{수신거부번호}`,
  msg_seg3_final:`(광고) #{업체명}
#{고객명}님, 강습 일정은 결정하셨을까요?
궁금한 점은 언제든 카카오톡으로 연락 주세요. #{카톡링크}
무료수신거부 #{수신거부번호}`,
  kakao_nudge_first_catch:`🎿 채널 친구만 받는 혜택이 있어요!

🎁 리프트권 30~50% 서든세일 — 뜨면 친구에게 가장 먼저 알림
📸 강습 사진·영상도 카카오채널로 바로 전달받으세요

👆 채팅방 왼쪽 위 'Ch+' 버튼 한 번이면 추가 완료!`,
  kakao_nudge_first_risen:`⛷️ 채널 친구만 받는 혜택이 있어요!

🎁 셀프예약 최저가 '취소표 땡처리 특가' — 이번 달 주말·주중에 뜨면 가장 먼저 알림
📸 강습 사진·영상도 카카오채널로 바로 전달받으세요

👆 채팅방 왼쪽 위 'Ch+' 버튼 한 번이면 추가 완료!`,
  kakao_nudge_remind:`#{업체명}입니다 😊 문의하신 내용은 잘 해결되셨을까요?
궁금한 점은 이 채팅에 편하게 남겨 주세요.

📸 강습 사진·영상 전달과 🎁 특가 알림은 채널 친구에게만 드려요.
왼쪽 위 'Ch+' 버튼으로 미리 추가해 두세요!`,
  scarcity_catch_a:'특가 12월·1월 주말 잔여 타임 3개 — 12월 20일 이후는 주말 배정이 어렵습니다.',
  scarcity_catch_b:'',
  scarcity_catch_c:'',
  scarcity_risen_a:'셀프예약 1:1 선착순 9.9만원 — 12월 20일 이후는 주말 배정이 어렵습니다.',
  scarcity_risen_b:'',
  scarcity_risen_c:'',
  link_kakao_catch:'',
  link_kakao_risen:'',
  optout_number:'',
  cap_weekly:'2',
  send_hours:'11:00, 14:00',
});

const FIELDS=[
  {key:'msg_seg1',label:'① 상담 미연결 D+3 — 정보성 1통 (동의 없이도 발송 가능, 할인 문구 금지)',rows:5,
   help:'폼 남겼지만 통화 80초 미만인 고객. 할인·혜택 단어가 들어가면 광고가 되어 불법입니다. 이 1통 이후 반복 발송 금지.'},
  {key:'msg_seg2_first',label:'② 상담 후 미등록 D+3 — 광고 (수신동의자만)',rows:7,
   help:'(광고) 표기와 무료수신거부는 반드시 유지. 08:00~20:50 외 발송 금지.'},
  {key:'msg_seg2_offer',label:'③ 상담 후 미등록 D+7 — 장비 할인권 (수신동의자만)',rows:7},
  {key:'msg_seg3_final',label:'④ D+14 마지막 확인 — 이후 발송 중단 (수신동의자만)',rows:6,
   help:'이 메시지 이후 해당 고객에게는 시즌 안내 외 발송하지 않습니다.'},
  {key:'kakao_nudge_first_catch',label:'⑤ 카카오 채널추가 유도 — 캐치 1차 (방당 1회, 권유 버튼 없는 방만 텍스트)',rows:4,
   help:"매일 11:30 자동(시즌 9/1~3/10). 이미 친구인 방은 건너뛰고, '채널추가 요청하기' 버튼이 있는 방은 공식 버튼으로 나갑니다."},
  {key:'kakao_nudge_first_risen',label:'⑥ 카카오 채널추가 유도 — 라이즌 1차',rows:4},
  {key:'kakao_nudge_remind',label:'⑦ 카카오 3일 무응답 리마인드 (방당 1회로 끝, #{업체명} 치환)',rows:4},
];

const META=[
  {key:'scarcity_catch_a',label:'희소문구 — 캐치 A (#{희소문구} 자리에 로테이션)',type:'text',
   help:'A·B·C 중 입력된 것들을 발송 건마다 번갈아 씁니다. 실제 잔여·배정 상황과 일치해야 합니다(표시광고법).'},
  {key:'scarcity_catch_b',label:'희소문구 — 캐치 B',type:'text'},
  {key:'scarcity_catch_c',label:'희소문구 — 캐치 C',type:'text'},
  {key:'scarcity_risen_a',label:'희소문구 — 라이즌 A',type:'text'},
  {key:'scarcity_risen_b',label:'희소문구 — 라이즌 B',type:'text'},
  {key:'scarcity_risen_c',label:'희소문구 — 라이즌 C',type:'text'},
  {key:'link_kakao_catch',label:'카카오채널 링크 — 캐치 (#{카톡링크})',type:'url',help:'캐치 pf.kakao.com/_aiQuG · 라이즌 pf.kakao.com/_JxabMG (입력 완료)'},
  {key:'link_kakao_risen',label:'카카오채널 링크 — 라이즌',type:'url'},
  {key:'optout_number',label:'무료수신거부 번호 (080)',type:'text'},
  {key:'sender_catch',label:'문자 발신번호 — 캐치',type:'text'},
  {key:'sender_risen',label:'문자 발신번호 — 라이즌',type:'text'},
  {key:'sender_coconut',label:'문자 발신번호 — 코코넛',type:'text'},
  {key:'cap_weekly',label:'같은 고객 주간 발송 상한(통)',type:'number'},
  {key:'send_hours',label:'발송 시각 (연결률 최고: 11시·14시)',type:'text'},
];

export function renderCrmPage({settings,loading,error,saving}={}){
  if(loading)return '<section class="panel"><div class="panel-body" role="status">CRM 설정을 불러오고 있습니다…</div></section>';
  if(error)return `<section class="panel"><div class="panel-body"><p role="alert">${esc(error)}</p><button class="btn secondary" type="button" data-crm-retry>다시 불러오기</button></div></section>`;
  const value=key=>esc(settings?.[key]??CRM_DEFAULTS[key]??'');
  return `<section class="panel"><div class="panel-body">
    <div class="info-box" style="margin-bottom:16px;"><span><strong>발송 규칙 (법정 의무)</strong><br>
    · 광고 문자는 <strong>수신동의 기록이 있는 고객에게만</strong> — 상담 문의만 한 고객은 동의 없이는 ①번 1통까지만 가능<br>
    · (광고) 표기 + 업체명·연락처 + 무료수신거부 번호 필수 · <strong>08:00~20:50</strong>만 발송 · 수신거부자 영구 제외<br>
    · 변수: #{고객명} #{업체명} #{카톡링크} #{희소문구} #{수신거부번호}</span></div>
    <form id="crm-form">
    ${FIELDS.map(f=>`<label class="field"><span class="field-label">${esc(f.label)}</span><textarea name="${f.key}" rows="${f.rows}" maxlength="900" style="width:100%;font:inherit;">${value(f.key)}</textarea>${f.help?`<span class="field-help">${esc(f.help)}</span>`:''}</label>`).join('')}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:6px;">
    ${META.map(f=>`<label class="field"><span class="field-label">${esc(f.label)}</span><input name="${f.key}" type="${f.type}" value="${value(f.key)}" maxlength="300">${f.help?`<span class="field-help">${esc(f.help)}</span>`:''}</label>`).join('')}
    </div>
    <div class="modal-footer" style="margin-top:14px;"><button type="button" class="btn secondary" data-crm-reset>기본 문안으로 되돌리기</button><button type="submit" class="btn primary" ${saving?'disabled':''}>${saving?'저장 중…':'설정 저장'}</button></div>
    </form></div></section>`;
}

export function collectCrmForm(form){
  const data={};const fd=new FormData(form);
  for(const {key} of [...FIELDS,...META]){const v=String(fd.get(key)??'').trim();if(v)data[key]=v.slice(0,900);}
  return data;
}
