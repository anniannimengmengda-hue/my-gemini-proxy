export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  // 1. 处理浏览器的跨域预检请求 (放行！)
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': '*',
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

  // 2. 撕掉国内 IP 的追踪快递单
  init.headers.delete("x-forwarded-for");
  init.headers.delete("x-real-ip");

  const newReq = new Request(url.toString(), init);
  const response = await fetch(newReq);

  // 3. 在谷歌的返回结果上，盖个允许跨域的章发回给 Chatbox
  const newResponse = new Response(response.body, response);
  newResponse.headers.set('Access-Control-Allow-Origin', '*');
  
  return newResponse;
}
