import assert from 'node:assert/strict';
import { TtlCache } from '../utils/cache.js';
import { getBilibiliHotScore, mapBilibiliLiveItems, sortBilibiliItemsByHotScore } from './bilibili-live-source.js';
import { loadHotPayload, normalizePayload } from './hot-data.js';
import { loadReviewedHotData } from './reviewed-hot-source.js';

const cache = new TtlCache<string>(0);
assert.deepEqual(cache.getWithStatus(), { status: 'miss', value: null });
cache.set('payload');
assert.deepEqual(cache.getWithStatus(), { status: 'expired', value: null });

const payload = normalizePayload({
  updatedAt: '2026-06-06T08:00:00+08:00',
  sources: [
    {
      id: 'valid',
      name: 'Valid',
      type: 'video',
      description: 'valid source',
      sourceUrl: '#',
      items: Array.from({ length: 10 }, (_, index) => ({
        rank: index + 1,
        title: `Item ${index + 1}`,
        url: '#待补充',
        itemType: 'video',
        score: 80,
        scoreBreakdown: { impact: 24, discussion: 22, timeliness: 16, sourceAuthority: 18 },
        tags: ['AI 工具'],
        audiences: ['AI 学习者'],
        summary: 'summary'
      }))
    },
    {
      id: 'broken',
      name: 'Broken',
      type: 'video',
      description: 'broken source',
      sourceUrl: '#',
      items: []
    }
  ]
});

assert.equal(payload.sources[0].items.length, 10);
assert.equal(payload.sources[1].id, 'broken');
assert.equal(payload.sources[1].error, true);
assert.deepEqual(payload.sources[1].items, []);

const reviewedPayload = normalizePayload(await loadReviewedHotData());
assert.equal(reviewedPayload.sources.length, 3);
for (const source of reviewedPayload.sources) {
  assert.equal(source.items.length, 10);
}

delete process.env.BILIBILI_LIVE_SOURCE;
const defaultPayload = await loadHotPayload({ refresh: true });
const reviewedBilibili = reviewedPayload.sources.find((source) => source.id === 'bilibili');
const defaultBilibili = defaultPayload.sources.find((source) => source.id === 'bilibili');
assert.equal(defaultPayload.updatedAt, reviewedPayload.updatedAt);
assert.equal(defaultBilibili?.items[0]?.title, reviewedBilibili?.items[0]?.title);

const liveBilibiliSource = mapBilibiliLiveItems(
  Array.from({ length: 10 }, (_, index) => ({
    bvid: `BVTEST${index}`,
    title: `<em class="keyword">AI</em> item ${index + 1}`,
    desc: index === 0 ? '-' : `desc ${index + 1}`,
    tname: '计算机技术',
    owner: {
      name: 'Test Owner'
    },
    tag: 'AI,人工智能,编程',
    play: index === 1 ? 1_000_000 : 1_000 + index,
    like: index === 1 ? 50_000 : 100 + index,
    favorites: index === 1 ? 20_000 : 50 + index,
    video_review: index === 1 ? 2_000 : 10 + index
  }))
);

assert.equal(liveBilibiliSource.id, 'bilibili');
assert.equal(liveBilibiliSource.items.length, 10);
assert.equal(liveBilibiliSource.items[0].url, 'https://www.bilibili.com/video/BVTEST0');
assert.equal(liveBilibiliSource.items[0].title, 'AI item 1');
assert.deepEqual(liveBilibiliSource.items[0].tags, ['计算机技术', 'AI']);
assert.equal(liveBilibiliSource.items[0].score, liveBilibiliSource.items[0].scoreBreakdown.impact + liveBilibiliSource.items[0].scoreBreakdown.discussion + liveBilibiliSource.items[0].scoreBreakdown.timeliness + liveBilibiliSource.items[0].scoreBreakdown.sourceAuthority);
assert.equal(getBilibiliHotScore({ bvid: 'BVLOW', title: 'AI low', play: 1 }), 1);
assert.equal(getBilibiliHotScore({ bvid: 'BVHOT', title: 'AI hot', play: 1, like: 2, favorites: 3, video_review: 4, review: 5 }), 33);
assert.equal(
  sortBilibiliItemsByHotScore([
    { bvid: 'BVLOW', title: 'AI low', play: 1 },
    { bvid: 'BVHOT', title: 'AI hot', play: 100 }
  ])[0].bvid,
  'BVHOT'
);

console.log('normalizePayload isolates invalid sources');
console.log('TtlCache reports miss and expired states');
console.log('reviewed hot source loads three validated sources');
console.log('default hot payload uses reviewed JSON without live source mutation');
console.log('bilibili live source maps filtered popular JSON into HotSource');
