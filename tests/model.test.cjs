const test = require('node:test');
const assert = require('node:assert/strict');
const { seed, day, friday, todayList, dueNow, move, addIdea, promote } = require('../preview/model.js');

// 按设备本地日历构造周三，避免 UTC 日期在不同时区跨日。
const now = new Date(2026, 11, 30, 23, 55);
const ids = data => todayList(data).map(p => p.id);

test('今日最多三件，第四件不能挤掉已有选择', () => {
  const data = seed(now);
  const initial = ids(data);
  assert.equal(initial.length, 3);
  const later = data.projects.find(p => p.state === 'later');
  const before = JSON.stringify(data);
  assert.ok(move(data, later.id, 'today', '', now));
  assert.equal(JSON.stringify(data), before);
  assert.equal(move(data, initial[0], 'today', '', now), '');
  assert.deepEqual(ids(data), initial);
  assert.equal(move(data, initial[0], 'later', '2026-12-31', now), '');
  assert.equal(move(data, later.id, 'today', '', now), '');
  assert.deepEqual(new Set(ids(data)), new Set([...initial.slice(1), later.id]));
  assert.equal(later.due, '');
});

test('暂缓拒绝空值、非标准日期、今天、过去及不存在的日期，卡片保持原位', () => {
  const data = seed(now);
  const [item] = todayList(data);
  const before = { ...item };
  for (const due of ['', '2027-1-2', '2026-12-30', '2026-12-29', '2027-02-29', '2027-04-31']) {
    assert.ok(move(data, item.id, 'later', due, now), due);
    assert.deepEqual(item, before);
  }
});

test('到期和逾期可回看，日期变化不会自动占用今日名额', () => {
  const data = seed(now);
  const [item] = todayList(data);
  assert.equal(move(data, item.id, 'later', '2027-01-01', now), '');
  assert.equal(item.due, '2027-01-01');
  assert.equal(dueNow(item, '2026-12-31'), false);
  assert.equal(dueNow(item, '2027-01-01'), true);
  assert.equal(dueNow(item, '2027-01-02'), true);
  assert.equal(ids(data).length, 2);
  assert.equal(item.state, 'later');
});

test('周五回看跨年正常，当天为周五则约到下一周', () => {
  assert.equal(day(now), '2026-12-30');
  assert.equal(friday(now), '2027-01-01');
  const fri = new Date(2027, 0, 1, 0, 5);
  assert.equal(friday(fri), '2027-01-08');
  assert.equal(friday(new Date(2027, 0, 2, 12)), '2027-01-08');
  const data = seed(fri);
  assert.equal(addIdea(data, '周末记录树影', fri), '');
  assert.equal(data.ideas[0].due, '2027-01-08');
});

test('灵感去掉首尾空白后去重，拒绝空内容和超长文本', () => {
  const data = seed(now);
  const count = data.ideas.length;
  assert.equal(addIdea(data, '  收集雨声  ', now), '');
  const first = { ...data.ideas[0] };
  assert.equal(first.text, '收集雨声');
  assert.equal(first.created, '2026-12-30');
  assert.equal(first.due, '2027-01-01');
  for (const input of ['收集雨声', '  收集雨声', '   ', '花'.repeat(161)]) {
    assert.ok(addIdea(data, input, now));
  }
  assert.equal(data.ideas.length, count + 1);
  assert.deepEqual(data.ideas[0], first);
  assert.equal(addIdea(data, '花'.repeat(160), now), '');
});

test('灵感只能转成一个项目，保留原文并进入回看，不改变今日选择', () => {
  const data = seed(now);
  const initial = ids(data);
  const count = data.projects.length;
  const note = '把每次散步听到的声音按季节做成一册小日历';
  assert.equal(addIdea(data, note, now), '');
  const { id } = data.ideas[0];
  assert.equal(promote(data, id, now), '');
  assert.equal(data.ideas.some(i => i.id === id), false);
  const project = data.projects.find(p => p.id === id);
  assert.equal(project.last, note);
  assert.equal(project.state, 'later');
  assert.equal(dueNow(project, day(now)), true);
  assert.ok(promote(data, id, now));
  assert.equal(data.projects.length, count + 1);
  assert.deepEqual(ids(data), initial);
});

test('完成后可以撤回，清除完成日期并保留行动内容', () => {
  const data = seed(now);
  const [item] = todayList(data);
  const before = { ...item };
  assert.equal(move(data, item.id, 'done', '', now), '');
  assert.equal(item.doneAt, '2026-12-30');
  assert.equal(item.state, 'done');
  assert.equal(dueNow(item, day(now)), false);
  assert.equal(ids(data).length, 2);
  assert.equal(move(data, item.id, 'today', '', now), '');
  assert.deepEqual(item, before);
});

test('完成后名额已被占用，撤回不能替换他人，可改约回看', () => {
  const data = seed(now);
  const [item] = todayList(data);
  const other = data.projects.find(p => p.state === 'later');
  assert.equal(move(data, item.id, 'done', '', now), '');
  assert.equal(move(data, other.id, 'today', '', now), '');
  const initial = ids(data);
  assert.ok(move(data, item.id, 'today', '', now));
  assert.equal(item.state, 'done');
  assert.equal(item.doneAt, '2026-12-30');
  assert.equal(move(data, item.id, 'later', friday(now), now), '');
  assert.equal(item.doneAt, '');
  assert.equal(item.due, '2027-01-01');
  assert.deepEqual(ids(data), initial);
});

test('同一毫秒内连续转项目再新增，身份仍然唯一', () => {
  const data = seed(now);
  assert.equal(addIdea(data,'第一颗种子',now),'');
  const oldId=data.ideas[0].id;
  assert.equal(promote(data,oldId,now),'');
  assert.equal(addIdea(data,'第二颗种子',now),'');
  assert.notEqual(data.ideas[0].id,oldId);
});
