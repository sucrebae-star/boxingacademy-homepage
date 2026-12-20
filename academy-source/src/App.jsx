import React,{useEffect,useRef,useState} from 'react';
import {branches,schedule,lessons,yeoksamParts,checked} from './data.mjs';
import geography from '../docs/korea-geography.json';
import LessonCarousel from './components/LessonCarousel.jsx';
import TypingAcademy from './components/TypingAcademy.jsx';
import RecordSystem from './components/RecordSystem.jsx';
import Philosophy from './components/Philosophy.jsx';
import WebUpdateNotice from './components/WebUpdateNotice.jsx';
import PressCarousel from './components/PressCarousel.jsx';
import VisitCounter from './components/VisitCounter.jsx';
import {parseRoute,motionBehavior} from './navigation.mjs';
import {classPhotoForScene,reconstructionCaption} from './jeonju-class-photos.mjs';
const isProduction=globalThis.__SITE_MODE__==='production';
const A=globalThis.__ASSETS__||{};
const media=p=>A[p]||p;
const arrow=<span aria-hidden="true">↗</span>;
const refreshScenes = {
 hero: 'assets/jeonju/refresh-20261119/group-boxing',
 kids: 'assets/jeonju/refresh-20261119/kids-group',
 passes: 'assets/jeonju/refresh-20261119/pass-guide',
};
const refreshPhotos = {
 [refreshScenes.hero]: {title:'여러 수강생이 함께 헤비백 기본 동작을 연습하는 장면',width:1280,height:720,mobileWidth:720,mobileHeight:405},
 [refreshScenes.kids]: {title:'코치와 함께 가드 자세를 연습하는 키즈복싱 수업',caption:'키즈복싱 AI 콘셉트 이미지',width:1280,height:720,mobileWidth:720,mobileHeight:405},
 [refreshScenes.passes]: {title:'피지컬 그룹 수업을 함께한 수강생들',width:1280,height:720,mobileWidth:720,mobileHeight:405},
};
const recordService = 'https://app.boxingacademy.pe.kr/record';
const jeonjuEvents = [
 {title:'30일 다이어트 챌린지',description:'인바디 측정으로 시작해 식사와 체중을 기록합니다. 기록시스템의 영양가이드에서 확인하세요.',href:recordService,action:'참여 방법 확인'},
 {title:'친구 소개',description:'친구에게 체험 안내를 공유하고 기록시스템의 나의 프로필에서 추천 현황을 확인하세요.',href:recordService,action:'추천 현황 확인'},
 {title:'우리 아이 첫 타자',description:'Windows PC나 Mac에서 웹으로 연습하고 첫 타자 기록을 남겨보세요.',href:'typing-academy.html',action:'타이핑사관학교 안내'},
];
function Picture({scene,alt,priority=false,className=''}){const refresh=refreshPhotos[scene];const photo=classPhotoForScene(scene)||refresh;return <picture className={`photo ${className}${photo?' class-photo':''}`}><source media={refresh?"(max-width:1000px)":"(max-width:700px)"} srcSet={media(scene+'-mobile.webp')} width={photo?.mobileWidth||1122} height={photo?.mobileHeight||1402}/><img src={media(scene+'-web.webp')} alt={photo?`${photo.title} · ${photo.caption||reconstructionCaption}`:alt} width={photo?.width||1672} height={photo?.height||941} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} decoding="async"/></picture>}
function Logo(){return <svg className="logo" viewBox="420 680 1680 1140" role="img" aria-label="복싱사관학교 공식 로고"><image href={media('assets/logo.png')} width="2500" height="2500"/></svg>}
function External({href,children,className='',...rest}){return <a className={className} href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children} {arrow}<span className="sr-only"> (외부 연결 · 인터넷 필요)</span></a>}
function Header({page}) {
 const [open,setOpen]=useState(false); const menu=useRef(null);
 useEffect(()=>setOpen(false),[page]);
 useEffect(()=>{const wide=matchMedia('(min-width:1001px)');const closeWide=()=>{if(wide.matches)setOpen(false)};wide.addEventListener('change',closeWide);return()=>wide.removeEventListener('change',closeWide)},[]);
 useEffect(()=>{if(!open)return;const handle=e=>{if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();setOpen(false);menu.current?.focus()}};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)},[open]);
 const brand=<a className="brand" href="#home"><Logo/><span>복싱사관학교<small>{branches[page]?.name||'BOXING ACADEMY'}</small></span></a>;
 return <header className="header"><div className="shell flex items-center justify-between">{isProduction?<div className="visit-brand-group">{brand}<VisitCounter/></div>:brand}<nav className="desktop-nav" aria-label="주 메뉴">{[['home','지점 선택'],['yeoksam','역삼본점'],['jeonju','전주효천관'],['collaboration','협업문의']].map(([id,label])=><a key={id} href={'#'+id} aria-current={page===id?'page':undefined}>{label}</a>)}</nav>{!isProduction&&<span className="preview-label">오프라인 시연본</span>}<button ref={menu} className="menu-toggle" aria-label={open?'메뉴 닫기':'메뉴 열기'} aria-expanded={open} aria-controls="mobile-nav" onClick={()=>setOpen(!open)}>{open?'닫기':'메뉴'} <span aria-hidden="true">{open?'×':'≡'}</span></button></div><nav hidden={!open} id="mobile-nav" className="mobile-nav shell" aria-label="모바일 메뉴">{[['home','지점 선택'],['yeoksam','역삼본점'],['jeonju','전주효천관'],['collaboration','협업문의']].map(([id,label])=><a key={id} href={'#'+id} aria-current={page===id?'page':undefined} onClick={()=>setOpen(false)}>{label}{arrow}</a>)}</nav></header>
}
const project=([lon,lat])=>[(lon-124.5)*94,(39.2-lat)*94];
const polygons=geography.feature.geometry.type==='Polygon'?[geography.feature.geometry.coordinates]:geography.feature.geometry.coordinates;
const outline=polygons.map(poly=>poly.map(ring=>ring.map((xy,i)=>{const [x,y]=project(xy);return `${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`}).join(' ')+'Z').join(' ')).join(' ');
function BranchMap({active,onActive}) {
 const places=[['yeoksam',project([127.0425632,37.5044742])],['jeonju',project([127.11,35.8])]];
 return <div className="map-wrap"><svg viewBox="0 0 610 600" className="branch-map" role="img" aria-labelledby="map-title map-desc"><title id="map-title">서울과 전주의 지점 위치</title><desc id="map-desc">대한민국에서 서울 역삼과 전주 효천의 대략적인 위치를 표시한 안내 그림입니다.</desc><path className="land" d={outline}/>{places.map(([id,xy])=><g key={id} className={active===id?'map-pin active':'map-pin'}><circle cx={xy[0]} cy={xy[1]} r="13"/><circle cx={xy[0]} cy={xy[1]} r="24" className="pin-ring"/></g>)}</svg><div className="map-legend"><p>서울과 전주에서 만나요</p>{places.map(([id])=><a href={'#'+id} key={id} onFocus={()=>onActive(id)} onMouseEnter={()=>onActive(id)} className={active===id?'active':''}>{branches[id].city}<span>{branches[id].name} ↗</span></a>)}<small>대략적인 위치 안내</small></div></div>
}
function Home() {
 const [active,setActive]=useState('yeoksam');
 return <><PressCarousel/><section className="portal shell"><div className="portal-heading"><h1 className="portal-title"><span data-reveal="line">처음의 용기,</span><span data-reveal="line">함께 쌓는 성장.</span></h1><p className="lead" data-reveal="rise">서울 역삼과 전주 효천에서,<br/>나에게 맞는 복싱을 시작하세요.</p></div><div className="portal-media"><figure className="portal-scene" data-reveal="image"><Picture scene="assets/yeoksam/mitt" priority alt="밝은 공간에서 코치와 미트 훈련을 하는 역삼 분위기의 AI 콘셉트 사진"/><figcaption><strong>서울, 역삼</strong><span>나의 속도로 익히는 복싱</span></figcaption></figure><figure className="portal-scene" data-reveal="image"><Picture scene="assets/jeonju/03-physical" priority alt="붉은 조명 아래 함께 전신 운동을 하는 전주 분위기의 AI 콘셉트 사진"/><figcaption><strong>전주, 효천</strong><span>함께 움직이며 쌓는 성장</span></figcaption></figure></div><div className="portal-selection"><BranchMap active={active} onActive={setActive}/><div className="branch-links" data-ui="branch-selector">{Object.entries(branches).map(([id,b])=><a href={'#'+id} key={id} className={active===id?'branch-choice active':'branch-choice'} onFocus={()=>setActive(id)} onMouseEnter={()=>setActive(id)}><span><small>{b.city}</small><strong>{b.name}</strong></span><span className="choice-detail">{b.tag}</span>{arrow}</a>)}<a className="collaboration-choice" href="#collaboration"><span>함께 만들고 싶은 일이 있나요?</span><strong>협업문의 {arrow}</strong></a></div></div></section><section className="home-story"><div className="shell"><div className="section-top"><h2 data-reveal="rise">잘하는 사람보다,<br/>시작하는 당신에게.</h2><p data-reveal="rise">낯선 동작은 코치와 차근차근.<br/>운동이 오랜만이어도 괜찮습니다.</p></div><div className="story-layout"><Picture scene="assets/yeoksam/bag" alt="샌드백으로 기본 동작을 연습하는 AI 콘셉트 사진"/><div className="story-copy"><h3 data-reveal="rise">오늘의 운동이<br/>내일의 자신감으로.</h3><p data-reveal="rise">자세와 스텝부터 배우는 복싱,<br/>서로의 페이스를 지켜주는 그룹 수업.<br/>나에게 맞는 시작을 함께 찾아보세요.</p><Picture scene="assets/jeonju/05-kids" alt="아이들이 함께 기본기를 배우는 AI 콘셉트 사진"/></div></div></div></section></>
}
function BranchNav({id,typing=false,record=false,philosophy=false}) {
 const b=branches[id];
 const nav=useRef(null);
 const sections=[['about','지점 소개'],...(id==='jeonju'?[['philosophy','지도 철학']]:[]),['programs','프로그램'],['pricing','이용요금'],...(id==='jeonju'?[['events','이벤트']]:[]),['guide',id==='jeonju'?'수업·시간표':'수업·이용안내'],['visit','오시는 길']];
 useEffect(()=>{if(typing||record)nav.current?.querySelector('.branch-tools')?.scrollIntoView({block:'nearest',inline:'end',behavior:'instant'})},[typing,record]);
 return <div className="branch-subnav"><nav ref={nav} className="shell" aria-label={b.name+' 섹션 메뉴'}>{sections.map(([target,label])=><a key={target} href={`#${id}/${target}`} aria-current={philosophy&&target==='philosophy'?'page':undefined}>{label}</a>)}{id==='jeonju'&&<a href="new-member-guide/">신규 회원 안내</a>}{id==='jeonju'&&<div className="branch-tools"><a className="branch-tool-link" href={typing?'#jeonju/typing':'typing-academy.html'} aria-current={typing?'page':undefined} onClick={e=>{if(!typing&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0){e.preventDefault();location.hash='jeonju/typing'}}}><img className="branch-tool-logo" src={media('assets/typing/20261102/app-icon.png')} width="128" height="128" alt="" aria-hidden="true"/><span>타이핑사관학교</span></a><a className="branch-tool-link" href={record?'#jeonju/record':'record-system.html'} aria-current={record?'page':undefined} onClick={e=>{if(!record&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0){e.preventDefault();location.hash='jeonju/record'}}}>기록시스템</a></div>}<External href={b.booking} className="subnav-booking">상담예약</External></nav></div>
}
function SectionHeading({label,title,children}){return <div className="section-top"><div><h2 data-reveal="rise">{title}</h2></div>{children&&<p data-reveal="rise">{children}</p>}</div>}
function PriceList({prices}) {
 return <div className="price-list">{prices.map(([title,price,desc])=><div className="price-row" key={title} data-reveal="rise">
  <h3>{title}</h3><p>{desc}</p><strong>{price}</strong>
 </div>)}</div>;
}

function JeonjuPasses({branch}) {
 return <section className="prices jeonju-passes shell section-pad" id="jeonju-pricing">
  <SectionHeading title="이용요금">이용 기간과 총액을 확인하세요.</SectionHeading>
  <div className="jeonju-passes-layout">
   <div>
    <PriceList prices={branch.prices}/>
    <p className="price-note">3개월권 금액은 전체 이용 기간의 총액입니다. 등록 전 이용 조건과 추가 옵션을 확인해 주세요.</p>
   </div>
   <div className="jeonju-enroll">
    <Picture scene={refreshScenes.passes} alt="단체 피지컬 수업의 AI 재구성 이미지"/>
    <p className="caption">{reconstructionCaption}</p>
    <div className="jeonju-enroll-copy">
     <h3>상담·회원권 안내</h3>
     <p>처음 방문하시는 분은 상담예약을 이용해 주세요. 기존 회원은 기록시스템에 로그인해 회원권 메뉴를 확인할 수 있습니다.</p>
     <External href={branch.booking} className="button">처음 방문 · 상담예약</External>
     <External href={recordService} className="text-link">기존 회원 · 기록시스템 열기</External>
    </div>
   </div>
  </div>
 </section>;
}

function JeonjuEvents() {
 return <section className="jeonju-events section-pad" id="jeonju-events">
  <div className="shell">
   <SectionHeading title="체육관 이벤트">참여 기간과 혜택은 회원 공지에서 확인해 주세요.</SectionHeading>
   <div className="jeonju-event-grid">
    {jeonjuEvents.map(({title,description,href,action})=><article key={title}>
     <h3>{title}</h3><p>{description}</p>
     {href===recordService?<External className="text-link" href={href}>{action}</External>:<a className="text-link" href={href}>{action} {arrow}</a>}
    </article>)}
   </div>
  </div>
 </section>;
}

function Branch({id}) {
 const b=branches[id]; const isJeonju=id==='jeonju'; const [selected,setSelected]=useState(null);
 const heading=useRef(null); const trigger=useRef(null);
 function close(){setSelected(null);trigger.current?.focus({preventScroll:true});trigger.current?.scrollIntoView({behavior:motionBehavior(),block:'center'})}
 function choose(p,e){trigger.current=e.currentTarget;if(selected===p.id)close();else setSelected(p.id)}
 useEffect(()=>{if(!selected)return;const r=requestAnimationFrame(()=>{heading.current?.focus({preventScroll:true});heading.current?.closest('.program-details')?.scrollIntoView({behavior:motionBehavior(),block:'start'})});return()=>cancelAnimationFrame(r)},[selected]);
 const program=b.programs.find(p=>p.id===selected);
 const lessonTimes={'physical-training':'평일 10:00 · 19:00 · 21:00','adult-boxing':'평일 20:00','kids-boxing':'평일 15:00 · 17:00'};
 const lessonAudience={'physical-training':'전신 체력과 지구력을 기르고 싶은 분','adult-boxing':'성인 · 고학년 학생','kids-boxing':'초등학생 · 중학생'};
 const parts=isJeonju&&selected?lessons[selected].parts:yeoksamParts;
return <><BranchNav id={id}/>{isJeonju&&<PressCarousel/>}<section className="branch-intro shell"><div className="branch-copy"><a href="#home" className="back-link">← 지점 선택</a><p className="branch-name">{b.official}</p><h1>{b.title.map(t=><span key={t} data-reveal="line">{t}</span>)}</h1><p className="lead" data-reveal="rise">{b.description}</p><div className="actions"><External className="button" href={b.booking}>상담예약</External><a href={`#${id}/programs`} className="text-link">프로그램 살펴보기 {arrow}</a>{isJeonju&&<a href="#jeonju/pricing" className="text-link">이용요금 {arrow}</a>}</div><p className="hero-fact">{b.address}<br/>{b.hours[0].join(' ')} · <a href={'tel:'+b.phone.replaceAll('-','')}>{b.phone}</a></p></div><figure className="branch-hero" data-reveal="image"><Picture scene={isJeonju?refreshScenes.hero:b.hero} priority alt={b.name+'의 운동 분위기를 표현한 AI 콘셉트 사진'}/><figcaption className="caption">{id==='jeonju'?reconstructionCaption:'수업 이해를 돕기 위한 AI 콘셉트 사진'}</figcaption></figure></section>
<section className="intro-story shell section-pad" id={`${id}-about`}><p className="location-line" data-reveal="rise">{b.name}</p><div><h2 data-reveal="rise">{b.intro}</h2><p className="body-large" data-reveal="rise">{b.introText}</p>{id==='yeoksam'&&<p className="quiet" data-reveal="rise">네이버 소개에 안내된 지도진: 곽기성 코치 · 김광철 코치. 현재 수업 배정과 지도 일정은 방문 전 확인해 주세요.</p>}</div></section>
<section className="program-section section-pad" id={`${id}-programs`}><div className="shell"><SectionHeading title={id==='jeonju'?<>나에게 맞는 운동을<br/>찾아보세요.</>:<>복싱 수업의<br/>훈련 구성.</>}>{id==='jeonju'?<>수업 방식을 알고 나면,<br/>첫 시작이 한결 편안해집니다.</>:<>하나의 복싱 루틴에서<br/>기본기·타격·체력을 연결합니다.</>}</SectionHeading><div className="program-grid grid md:grid-cols-3 gap-6">{b.programs.map(p=><article className="program" key={p.id} data-reveal="rise"><Picture scene={isJeonju&&p.id==='kids-boxing'?refreshScenes.kids:p.scene} alt={p.name+' AI 콘셉트 사진'}/><h3>{p.name}</h3><p>{p.description}</p>{id==='jeonju'&&<p className="program-time">{lessonTimes[p.id]}</p>}<button className="program-open" aria-expanded={selected===p.id} aria-controls={id+'-details'} onClick={e=>choose(p,e)}>수업 자세히 보기 <span aria-hidden="true">{selected===p.id?'−':'+'}</span><span className="sr-only">: {p.name}</span></button><noscript><p>{p.detail}</p></noscript></article>)}</div><div hidden={!selected} id={id+'-details'} className="program-details" role="region" aria-labelledby={id+'-detail-title'} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}}>{program&&<><div className="detail-toolbar"><div><h3 id={id+'-detail-title'} ref={heading} tabIndex="-1">{program.name}</h3>{id==='jeonju'?<p className="detail-meta"><strong>{lessonTimes[selected]}</strong><span>{lessonAudience[selected]}</span></p>:<p className="detail-meta">복싱 수업의 훈련 구성 · 지도 방식과 일정은 상담에서 안내합니다.</p>}</div><button aria-label="수업 상세 닫기" onClick={close}>닫기 ×</button></div><p className="detail-description">{program.description}</p><div className="detail-program-switch" role="group" aria-label="다른 수업 선택">{b.programs.map(p=><button key={p.id} aria-pressed={p.id===selected} onClick={()=>setSelected(p.id)}>{p.name}</button>)}</div><LessonCarousel key={selected} parts={parts} program={selected}/><p className="caption">{id==='jeonju'?'사진은 실제 수업 구도를 참고한 AI 재구성 및 운동별 콘셉트 이미지입니다. 인물·시설 세부는 실제와 다를 수 있으며, 영상은 기존 실제 수업을 편집한 장면입니다.':'사진은 수업 이해를 돕기 위한 AI 콘셉트입니다.'}</p></>}</div></div></section>
{isJeonju?<><JeonjuPasses branch={b}/><JeonjuEvents/></>:<section className="prices shell section-pad" id={`${id}-pricing`}>
 <SectionHeading label="이용요금" title="내 운동에 맞는 선택.">이용 조건까지 확인하고<br/>편안하게 상담받으세요.</SectionHeading>
 <PriceList prices={b.prices}/><p className="price-note" data-reveal="rise">{b.priceNote}</p><External href={b.booking} className="text-link">예약·상담 안내 보기</External>
</section>}
<section className="guide section-pad" id={`${id}-guide`}><div className="shell"><SectionHeading title={id==='jeonju'?"나의 시간, 오늘의 운동.":"오늘의 운동을 준비하세요."}/>{id==='jeonju'?<div className="schedule-layout"><div className="schedule-intro"><Picture scene="assets/jeonju/06-morning" alt="아침 운동 분위기의 AI 콘셉트 사진"/><h3 data-reveal="rise">아침부터 저녁까지,<br/>나에게 맞는 시간.</h3></div><div className="timetable">{schedule.map(([time,name])=><div className="time-row" key={time} data-reveal="rise"><time>{time}</time><span>{name}</span></div>)}</div></div>:<div className="routine-banner"><Picture scene="assets/yeoksam/bag" alt="샌드백 훈련 AI 콘셉트 사진"/><div><h3 data-reveal="rise">오늘의 루틴,<br/>코치와 함께 차근차근.</h3><p data-reveal="rise">몸풀기 → 스텝·쉐도우 → 미트 → 샌드백.<br/>순서와 운동 강도는 코치와 확인합니다.</p></div></div>}<div className="hours-prepare" data-ui="operating-hours"><div><h3 data-reveal="rise">운영시간</h3>{b.hours.map(([day,time])=><div className="hours-row" key={day} data-reveal="rise"><span>{day}</span><strong>{time}</strong></div>)}<p className="quiet" data-reveal="rise">{b.hoursNote}</p></div><div><h3 data-reveal="rise">첫 방문 준비</h3><ol className="prepare-list">{b.visit.map(t=><li key={t} data-reveal="rise">{t}</li>)}</ol>{id==='jeonju'&&<Picture scene="assets/jeonju/07-first-visit" alt="실내용 운동화와 개인 줄넘기, 물병 준비물 콘셉트 사진"/>}</div></div></div></section>
{id==='yeoksam'&&<section className="news shell section-pad"><SectionHeading label="지점 소식" title="알아두면 좋은 안내."/><div className="news-list">{b.news.map(([t,d])=><article key={t} data-reveal="rise"><h3>{t}</h3><p>{d}</p></article>)}</div><External href="https://m.place.naver.com/place/2024734294/feed" className="text-link">네이버에서 최신 소식 보기</External></section>}
<section className="visit shell section-pad" id={`${id}-visit`}><SectionHeading label="오시는 길" title={b.name+'에서 만나요.'}/><div className="visit-grid"><div><p className="address" data-reveal="rise">{b.address}</p><p data-reveal="rise">{b.travel}</p><p data-reveal="rise">{b.parking}</p><ul className="amenities">{b.amenities.map(x=><li key={x} data-reveal="rise">{x}</li>)}</ul><External className="text-link" href={b.map}>네이버 지도 열기</External><p className="caption">지도·예약·SNS 등 외부 연결은 인터넷이 필요합니다.</p></div><div className="visit-contact"><h3 data-reveal="rise">나에게 맞는 시작을<br/>함께 찾아보세요.</h3><a className="phone" href={'tel:'+b.phone.replaceAll('-','')} data-reveal="rise">{b.phone}</a><External className="button" href={b.booking}>상담예약</External><div className="social-links"><External href={b.place}>네이버 플레이스</External><External href={b.instagram}>Instagram</External>{b.blog&&<External href={b.blog}>블로그</External>}{b.youtube&&<External href={b.youtube}>YouTube</External>}</div></div></div><details className="source-note"><summary>정보 출처와 확인일</summary><p>확인일 {checked}. 지점의 네이버 플레이스와 운영자 확인 자료를 참고했습니다. 역삼 회원권은 최신 가격표에 따라 전화 문의로 안내합니다. 전주 요금·시간표·대표 전화는 운영자가 확인한 자료를 사용했습니다. 행사·할인·지도 배정 등은 방문 전 확인해 주세요.</p><External href={b.source}>공식 정보 확인</External></details></section><div className="mobile-cta"><External href={b.booking} className="button">{b.name} 상담예약</External></div></>}
function Collaboration({proposal,setProposal}) {
 const {topic,text}=proposal; const [status,setStatus]=useState(''); const output=useRef(null);const preview=useRef(null);
 const draft=`[복싱사관학교 협업 제안]\n협업 분야: ${topic}\n\n제안 내용:\n${text||'(제안할 내용을 입력해 주세요.)'}\n\n담당자 / 회신 연락처:\n(전달 전에 작성해 주세요.)`;
 function update(field,value){setProposal(p=>({...p,[field]:value}));setStatus('')}
 async function copy(){try{await navigator.clipboard.writeText(draft);setStatus('문의 초안을 복사했습니다.')}catch{preview.current.open=true;output.current.focus();output.current.select();setStatus('초안이 선택되었습니다. 복사 단축키를 사용해 주세요.')}}
 return <section className="collab shell section-pad"><div className="collab-title"><h1 data-reveal="rise">운동으로 연결되는<br/>새로운 가능성.</h1><p className="lead" data-reveal="rise">함께 만들고 싶은 경험을 들려주세요.<br/>분야와 제안을 정리해 초안을 복사할 수 있습니다.</p></div><div className="collab-layout"><div className="collab-story"><Picture scene="assets/yeoksam/mitt" alt="코치와 복싱을 배우는 AI 콘셉트 사진"/><h2 data-reveal="rise">함께할 방식을<br/>구체적으로 그려봅니다.</h2><p>브랜드·콘텐츠부터 단체 운동까지.<br/>만들고 싶은 경험과 필요한 도움을 알려주세요.</p></div><div className="draft-form"><label htmlFor="topic">협업 분야</label><select id="topic" value={topic} onChange={e=>update('topic',e.target.value)}>{['브랜드·콘텐츠 협업','기업·단체 운동 제안','지역·커뮤니티 프로젝트','기타 제안'].map(x=><option key={x}>{x}</option>)}</select><label htmlFor="proposal">제안 내용</label><textarea id="proposal" rows="6" value={text} onChange={e=>update('text',e.target.value)} placeholder="어떤 경험을 함께 만들고 싶으신가요?" aria-describedby="draft-help"/><p id="draft-help" className="quiet">이 화면에서는 문의를 발송하지 않습니다. 작성 내용은 페이지를 이동해도 유지되며 창을 닫거나 새로고침하면 사라집니다.</p><button type="button" className="button" onClick={copy}>문의 초안 복사 {arrow}</button><p role="status" className="copy-status">{status}</p><details ref={preview} className="draft-preview"><summary>전달할 초안 미리보기</summary><label className="sr-only" htmlFor="draft">전달할 문의 초안</label><textarea id="draft" rows="10" readOnly ref={output} value={draft}/></details><p className="quiet">브랜드 공통 협업 전용 연락처는 확인 중입니다. 담당자를 확인한 뒤 복사한 초안을 전달해 주세요.</p></div></div></section>
}
function Footer(){return <footer><div className="shell"><div className="footer-top"><a className="brand" href="#home"><Logo/><span>복싱사관학교</span></a><div><h2>꾸준히 쌓이는 성장.</h2><p>지금, 나에게 맞는 시작을 찾아보세요.</p></div></div><div className="footer-links"><a href="#yeoksam">역삼본점 {arrow}</a><a href="#jeonju">전주효천관 {arrow}</a><a href="#collaboration">협업문의 {arrow}</a></div><div className="footer-notes"><p>{isProduction?'복싱사관학교 · 역삼본점 · 전주효천관':'오프라인 디자인 검토본 · '+checked}<br/>{isProduction?'가까운 곳에서 시작하는 나의 복싱.':'외부 예약·지도 연결에는 인터넷이 필요합니다.'}</p><p>운동 사진은 AI 콘셉트이며 실제 회원·시설 촬영을 의미하지 않습니다.<br/>수업 영상은 전주효천관 실제 수업 장면입니다.</p></div></div></footer>}
export default function App({initialRoute}={}) {
 const [route,setRoute]=useState(initialRoute||{page:'home',section:null}); const {page,section}=route;
 const isTyping=page==='jeonju'&&section==='typing';
 const isRecord=page==='jeonju'&&section==='record';
 const isPhilosophy=page==='jeonju'&&section==='philosophy';
 const [proposal,setProposal]=useState({topic:'브랜드·콘텐츠 협업',text:''});
 useEffect(()=>{
  const routeNow=()=>setRoute(parseRoute(location.hash||(initialRoute?.section?'#'+initialRoute.page+'/'+initialRoute.section:'')));routeNow();
  const repeat=e=>{const link=e.target.closest?.('a[href^="#"]');if(link&&link.getAttribute('href')===location.hash&&link.getAttribute('href')!=='#main'){e.preventDefault();routeNow()}};
  window.addEventListener('hashchange',routeNow);document.addEventListener('click',repeat);
  return()=>{window.removeEventListener('hashchange',routeNow);document.removeEventListener('click',repeat)};
 },[]);
 useEffect(()=>{
  document.title=(isPhilosophy?'지도 철학 · 복싱사관학교 효천본관':isTyping?'타이핑사관학교 · 효천본관':isRecord?'복싱사관학교 기록시스템 · 효천본관':branches[page]?.official||(page==='collaboration'?'복싱사관학교 협업문의':'복싱사관학교 · 지점 선택'))+(isProduction?'':' | 오프라인 시연본');
  const frame=requestAnimationFrame(()=>{const el=route.anchor?document.getElementById(route.anchor):section?document.getElementById(page+'-'+section):document.getElementById('main');if(section){const target=el?.querySelector('h1,h2,summary')||el;target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});el?.scrollIntoView({behavior:motionBehavior(),block:'start'})}else{window.scrollTo({top:0,behavior:'instant'});el?.focus({preventScroll:true})}});return()=>cancelAnimationFrame(frame);
 },[route]);
 useEffect(()=>{
  const root=document.querySelector('[data-page="'+page+'"]');if(!root)return;
  const elements=[...root.querySelectorAll('[data-reveal]')];
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window)){elements.forEach(el=>el.classList.add('seen'));return;}
  const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('seen');target.style.setProperty('--delay',Math.min([...target.parentElement.children].indexOf(target),2)*60+'ms');io.unobserve(target)}}),{threshold:.12});elements.forEach(el=>io.observe(el));return()=>io.disconnect();
 },[page,section]);
 return <><a className="skip-link" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}}>본문으로 이동</a><Header page={page}/><main id="main" tabIndex="-1"><div id="home" data-page="home" hidden={page!=='home'}>{(!initialRoute||!['typing','record'].includes(initialRoute.section)||page==='home')&&<Home/>}</div>{Object.keys(branches).map(id=><div id={id} data-page={id} hidden={page!==id} key={id}>{page===id&&(isTyping?<><BranchNav id={id} typing/><TypingAcademy/></>:isRecord?<><BranchNav id={id} record/><RecordSystem assets={A}/></>:isPhilosophy?<><BranchNav id={id} philosophy/><Philosophy article={route.article} assets={A}/></>:<Branch id={id}/>)}</div>)}<div id="collaboration" data-page="collaboration" hidden={page!=='collaboration'}>{page==='collaboration'&&<Collaboration proposal={proposal} setProposal={setProposal}/>}</div></main><Footer/><WebUpdateNotice blocked={Boolean(proposal.text.trim()||proposal.topic!=='브랜드·콘텐츠 협업')}/></>
}

