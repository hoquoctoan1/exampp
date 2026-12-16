/** Tạo phần tử. Nội dung luôn thành text node nên dữ liệu bài không thể chèn HTML. */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value === true) node.setAttribute(key, '');
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}

function clientId() {
  let id = localStorage.getItem('clientId');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('clientId', id);
  }
  return id;
}

export async function api(url, { method = 'GET', body, keepalive } = {}) {
  let res;
  try {
    res = await fetch(url, {
      method,
      keepalive,
      headers: { 'x-client-id': clientId(), ...(body && { 'content-type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Không kết nối được máy chủ.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Máy chủ trả lỗi ${res.status}.`);
  return data;
}
