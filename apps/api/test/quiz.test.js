const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const app = require('../src/app');
const db = require('../src/config/database');
const { issueAccessToken } = require('../src/system/auth').service;

test('答题活动、作答进度与结果均通过后端持久化', async (t) => {
  const assetStore = require('../test-support/storage')(t);
  await require('../prisma/seed/quiz').seedAssets(assetStore);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const userId = `quiz-test-${randomUUID()}`;
  const token = issueAccessToken({ userId, roles: ['citizen'] });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = async (path, options = {}) => {
    const response = await fetch(`${origin}/api/quiz${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(options.headers || {}) },
    });
    return { status: response.status, ...(await response.json()) };
  };

  try {
    assert.equal((await request('/read', { headers: { Authorization: '' } })).status, 401);
    const initial = await request('/read');
    assert.equal(initial.status, 200);
    assert.ok(initial.data.events.length >= 4);
    assert.match(initial.data.events[0].imageUrl, /^\/api\/quiz\/assets\//);
    for (const type of ['city', 'science', 'culture', 'safety']) {
      const event = initial.data.events.find(item => item.id === type);
      assert.equal(new URL(event.recordThumbnailUrl, origin).pathname, `/api/quiz/assets/${type}-mine-approved`);
      const recordImage = await fetch(`${origin}${event.recordThumbnailUrl}`);
      assert.equal(recordImage.status, 200, `${type} 参与记录图片可访问`);
      assert.match(recordImage.headers.get('content-type'), /^image\//);
    }
    assert.equal(initial.data.events[0].questions[0].correct, undefined);

    const image = await fetch(`${origin}${initial.data.events[0].imageUrl}`);
    assert.equal(image.status, 200);
    assert.match(image.headers.get('content-type'), /^image\//);

    const activity = initial.data.events.find((event) => event.id === 'city');
    const started = await request('/start', { method: 'POST', body: JSON.stringify({ id: activity.id }) });
    assert.equal(started.status, 200);
    assert.equal(started.data.attempt.status, 'active');

    const answered = await request('/answer', { method: 'POST', body: JSON.stringify({ id: activity.id, index: 0, choices: [1] }) });
    assert.equal(answered.status, 200);
    assert.equal(answered.data.attempt.answers[0].correct, true);
    assert.deepEqual(answered.data.questions[0].correct, [1]);

    const advanced = await request('/next', { method: 'POST', body: JSON.stringify({ id: activity.id, index: 0 }) });
    assert.equal(advanced.status, 200);
    assert.equal(advanced.data.attempt.index, 1);
    assert.equal((await request('/read')).data.events.find((event) => event.id === activity.id).attempt.index, 1);

    const startedAt = new Date('2026-01-01T00:00:00Z');
    const deadline = new Date('2026-01-01T00:15:00Z');
    await db.quizAttempt.update({
      where: { userId_activityId: { userId, activityId: 'city' } },
      data: { startedAt, deadline },
    });
    await db.quizAttempt.createMany({ data: [
      { userId, activityId: 'science', startedAt, deadline: new Date('2026-01-01T00:10:00Z'), status: 'completed', reason: 'timeout', finishedAt: new Date('2026-02-01T00:00:00Z') },
      { userId, activityId: 'culture', startedAt, deadline, status: 'completed', reason: 'answered', finishedAt: new Date('2026-01-01T00:05:00Z') },
      { userId, activityId: 'safety', startedAt, deadline, status: 'completed', reason: 'timeout', finishedAt: deadline },
    ] });
    const unrelatedUserId = `${userId}-other`;
    const unrelated = await db.quizAttempt.create({ data: { userId: unrelatedUserId, activityId: 'city', startedAt, deadline } });
    t.after(() => db.quizAttempt.deleteMany({ where: { userId: unrelatedUserId } }));
    const refreshed = await request('/read');
    assert.equal(refreshed.status, 200);
    const events = refreshed.data.events;

    await t.test('重新打开超时答题时按原截止时间结算，而不是打开时间', () => {
      const city = events.find((event) => event.id === 'city');
      assert.equal(city.attempt.status, 'completed');
      assert.equal(city.attempt.reason, 'timeout');
      assert.equal(city.attempt.finishedAt, deadline.getTime());
      assert.equal(city.ranking.find((row) => row.id === 'me').seconds, 900);
      assert.equal(city.attempt.answers.length, 1);
    });
    await t.test('修复历史异常超时记录，并同步结果和排名用时', async () => {
      const science = events.find((event) => event.id === 'science');
      assert.equal(science.attempt.finishedAt, Date.parse('2026-01-01T00:10:00Z'));
      assert.equal(science.ranking.find((row) => row.id === 'me').seconds, 600);
      const saved = await db.quizAttempt.findUnique({ where: { userId_activityId: { userId, activityId: 'science' } } });
      assert.equal(saved.finishedAt.getTime(), Date.parse('2026-01-01T00:10:00Z'));
    });
    await t.test('不修改正常完成、正确超时和其他用户的记录，重复读取结果不变', async () => {
      assert.equal(events.find((event) => event.id === 'culture').attempt.finishedAt, Date.parse('2026-01-01T00:05:00Z'));
      assert.equal(events.find((event) => event.id === 'safety').attempt.finishedAt, deadline.getTime());
      assert.equal((await db.quizAttempt.findUnique({ where: { id: unrelated.id } })).status, 'active');
      assert.deepEqual((await request('/read')).data.events, events);
    });
    await t.test('尚未到期的答题不提前结算', async () => {
      await db.quizAttempt.update({
        where: { userId_activityId: { userId, activityId: 'city' } },
        data: { status: 'active', reason: null, finishedAt: null, startedAt: new Date(), deadline: new Date(Date.now() + 900000) },
      });
      const city = (await request('/read')).data.events.find((event) => event.id === 'city');
      assert.equal(city.attempt.status, 'active');
      assert.equal(city.attempt.finishedAt, null);
    });
  } finally {
    await db.quizAnswer.deleteMany({ where: { attempt: { userId } } }).catch(() => {});
    await db.quizAttempt.deleteMany({ where: { userId } }).catch(() => {});
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
