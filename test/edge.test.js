const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

const TASKS = [
  { id: 1, title: 'Gửi báo cáo', assignee_id: 2, due_date: '2026-12-10', done: false },
  { id: 2, title: 'Họp nhóm', assignee_id: 3, due_date: '2026-12-11', done: false },
  { id: 3, title: 'Đọc tài liệu', assignee_id: null, due_date: null, done: true },
];

test('GET /tasks: due_to không phải ngày có thật trả INVALID_QUERY (tiêu chí 15)', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const response = await app.call('GET', '/tasks?due_to=2026-02-30');
    assert.equal(response.status, 400);
    assert.equal(response.body.error.code, 'INVALID_QUERY');
  } finally {
    await app.close();
  }
});

test('GET /tasks: assignee_id bằng 0 trả INVALID_QUERY (tiêu chí 8, 14)', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const response = await app.call('GET', '/tasks?assignee_id=0');
    assert.equal(response.status, 400);
    assert.equal(response.body.error.code, 'INVALID_QUERY');
  } finally {
    await app.close();
  }
});

test('GET /tasks: assignee_id không có trong nhóm trả mảng rỗng (tiêu chí 13)', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const response = await app.call('GET', '/tasks?assignee_id=9');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, []);
  } finally {
    await app.close();
  }
});

test('GET /tasks: khoảng hạn một ngày gồm đúng việc hạn ngày đó (tiêu chí 11)', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const response = await app.call('GET', '/tasks?due_from=2026-12-10&due_to=2026-12-10');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body.map(task => task.id), [1]);
  } finally {
    await app.close();
  }
});

test('GET /tasks: ô tìm chỉ có khoảng trắng được xem là rỗng (tiêu chí 5, 6)', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const response = await app.call('GET', '/tasks?q=%20%20%20');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body.map(task => task.id), [1, 2, 3]);
  } finally {
    await app.close();
  }
});
