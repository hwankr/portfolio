import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const row = z.object({ label: z.string(), value: z.string(), strong: z.boolean().default(false) });

const entries = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/entries' }),
  schema: z.object({
    /** 목록과 상세의 제목 */
    title: z.string(),
    /** 브라우저 탭에 쓰는 짧은 이름. 없으면 title */
    tab: z.string().optional(),
    section: z.enum(['experience', 'award', 'certificate', 'language']),
    /** 구역 안에서 놓이는 순서 */
    order: z.number(),
    /** 목록 오른쪽에 보이는 날짜 */
    date: z.string(),
    /** 목록에서 제목 아래 한 줄 */
    note: z.string(),
    /** 상세에서 제목 아래: 파란 글씨의 결과와 기간 */
    result: z.string(),
    period: z.string(),
    /** 공식 아이콘: 소속 기관, 상장을 준 기관, 자격증 발급처. 없으면 구역의 선 아이콘 */
    issuer: z.enum(['dip', 'hrdk', 'kdata', 'kdfs', 'kimft', 'modoo', 'ncloud', 'toeic', 'topcit', 'upstage', 'woonhae', 'yu']).optional(),
    icon: z.enum(['scholarship']).optional(),
    /** 상세 맨 위 그림 */
    art: z.enum(['lecture', 'route', 'split', 'cems', 'imask', 'dive']).optional(),
    /** 상세 맨 위 그림 아래 설명 */
    caption: z.string().optional(),
    facts: z.array(row).default([]),
    /** 자리(학부연구생) 안에서 한 프로젝트 */
    project: z.object({ name: z.string(), facts: z.array(row) }).optional(),
    /** 자격증처럼 표 하나로 끝나는 정보 */
    info: z.object({ title: z.string(), rows: z.array(row) }).optional(),
  }),
});

export const collections = { entries };
