import { getCollection, type CollectionEntry } from 'astro:content';
import hrdk from '../assets/issuers/hrdk.png';
import kdata from '../assets/issuers/kdata.png';
import naver from '../assets/issuers/naver.png';
import toeic from '../assets/issuers/toeic.png';

export type Entry = CollectionEntry<'entries'>;
export type SectionId = Entry['data']['section'];

export const profile = {
  name: '전승환',
  nameEn: 'Seung-hwan Jeon',
  school: '영남대학교 컴퓨터학부 소프트웨어융합전공',
  email: 'fabronjeon@gmail.com',
  github: 'https://github.com/hwankr',
  velog: 'https://velog.io/@fabronjeon/posts',
};

export const siteTitle = `${profile.name} 포트폴리오`;

/** 화면에 놓이는 순서. 앞의 둘은 왼쪽 열, 뒤의 둘은 오른쪽 열 */
export const columns: { id: SectionId; title: string }[][] = [
  [
    { id: 'experience', title: '연구 및 실무 경험' },
    { id: 'award', title: '대외활동 및 수상' },
  ],
  [
    { id: 'certificate', title: '자격증 및 역량 평가' },
    { id: 'language', title: '어학' },
  ],
];

export const issuers = { hrdk, kdata, naver, toeic };

/** 화면 순서대로 늘어놓은 전체 항목. 상세의 이전 / 다음도 이 순서를 따른다 */
export async function getEntries(): Promise<Entry[]> {
  const rank = columns.flat().map((s) => s.id);
  const all = await getCollection('entries');
  return all.sort((a, b) => rank.indexOf(a.data.section) - rank.indexOf(b.data.section) || a.data.order - b.data.order);
}

/** 짧은 상세(자격증, 어학, 장학)는 좁은 창으로 연다 */
export const isShort = (e: Entry) => Boolean(e.data.info);
