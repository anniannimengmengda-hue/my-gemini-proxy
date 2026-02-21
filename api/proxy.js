export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  // 1. 终极跨域安检放行（针对复杂的 POST 聊天请求）
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        // 关键修复：必须明确允许这些 Chatbox 特有的头部标签，不能只写 *
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-goog-api-key, x-goog-api-client',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  const url = new URL(req.url);
  url.hostname = "generativelanguage.googleapis.com";

  const init = {
    method: req.method,
    headers: new Headers(req.headers),
  };
  
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = req.body;
  }

  // 2. 撕掉追踪单，并删掉可能引起冲突的 Host 头
  init.headers.delete("x-forwarded-for");
  init.headers.delete("x-real-ip");
  init.headers.delete("host");

  try {
    const response = await fetch(url.toString(), init);
    
    // 3. 完美回传打字机流式数据
    const newHeaders = new Headers(response.headers);
    newHeaders.set('Access-Control-Allow-Origin', '*');
    
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
