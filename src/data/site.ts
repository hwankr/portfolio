import { getCollection, type CollectionEntry } from 'astro:content';
import dip from '../assets/issuers/dip.png';
import hrdk from '../assets/issuers/hrdk.png';
import kdata from '../assets/issuers/kdata.png';
import kdfs from '../assets/issuers/kdfs.png';
import kimft from '../assets/issuers/kimft.png';
import modoo from '../assets/issuers/modoo.png';
import ncloud from '../assets/issuers/ncloud.png';
import toeic from '../assets/issuers/toeic.png';
import topcit from '../assets/issuers/topcit.png';
import upstage from '../assets/issuers/upstage.png';
import woonhae from '../assets/issuers/woonhae.png';
import yu from '../assets/issuers/yu.png';

export type Entry = CollectionEntry<'entries'>;
export type SectionId = Entry['data']['section'];

export type Lang = 'ko' | 'en';

export const profile = {
  nameEn: 'Seung-hwan Jeon',
  email: 'fabronjeon@gmail.com',
  github: 'https://github.com/hwankr',
  velog: 'https://velog.io/@fabronjeon/posts',
};

/** 언어마다 다른 글. 항목의 내용(content/entries)은 아직 한국어 하나뿐이다 */
export const text = {
  ko: {
    home: '/',
    /** 브라우저 탭과 단독 페이지에 쓰는 이름 */
    person: '전승환',
    tab: '전승환 | 포트폴리오',
    school: '영남대학교 컴퓨터학부 소프트웨어융합전공',
    sections: { experience: '연구 및 실무 경험', award: '대외활동 및 수상', certificate: '자격증 및 역량 평가', language: '어학' },
    prev: '이전', next: '다음', close: '닫기', open: '자세히 보기',
    theme: '블랙과 화이트 바꾸기', pageNav: '페이지 이동', otherEntries: '다른 항목',
  },
  en: {
    home: '/en/',
    person: 'Seung-hwan Jeon',
    tab: 'Seung-hwan Jeon | Portfolio',
    school: 'Software Convergence Major, School of Computer Science and Engineering, Yeungnam University',
    sections: { experience: 'Research & Work Experience', award: 'Activities & Awards', certificate: 'Certifications & Assessments', language: 'Languages' },
    prev: 'Previous', next: 'Next', close: 'Close', open: 'View details',
    theme: 'Switch between black and white', pageNav: 'Page navigation', otherEntries: 'Other entries',
  },
} as const;

/** 화면에 놓이는 순서. 앞의 둘은 왼쪽 열, 뒤의 둘은 오른쪽 열 */
export const columns: SectionId[][] = [['experience', 'award'], ['certificate', 'language']];

/** 상세를 열었을 때의 탭 이름 */
export const entryTab = (e: Entry, lang: Lang) => `${e.data.tab ?? e.data.title} | ${text[lang].person}`;

/** 공식 아이콘. dip 대구디지털혁신진흥원, hrdk 한국산업인력공단, kdata 한국데이터산업진흥원, kdfs 한국디지털포렌식학회,
    kimft 한국해양수산연수원, modoo 모두의창업, ncloud 네이버 클라우드, woonhae 운해장학재단, yu 영남대학교 */
export const issuers = { dip, hrdk, kdata, kdfs, kimft, modoo, ncloud, toeic, topcit, upstage, woonhae, yu };

/** 화면 순서대로 늘어놓은 전체 항목. 상세의 이전 / 다음도 이 순서를 따른다 */
export async function getEntries(): Promise<Entry[]> {
  const rank = columns.flat();
  const all = await getCollection('entries');
  return all.sort((a, b) => rank.indexOf(a.data.section) - rank.indexOf(b.data.section) || a.data.order - b.data.order);
}

/** 짧은 상세(자격증, 어학, 장학)는 좁은 창으로 연다 */
export const isShort = (e: Entry) => Boolean(e.data.info);

/** 항목별 단독 페이지에 넘길 값. 두 언어의 [slug].astro 가 함께 쓴다 */
export async function entryPaths() {
  const all = await getEntries();
  return all.map((entry, i) => ({
    params: { slug: entry.id },
    props: { entry, prev: all[(i - 1 + all.length) % all.length], next: all[(i + 1) % all.length] },
  }));
}
